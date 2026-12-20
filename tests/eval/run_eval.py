import json
import re
import sys
import time
from collections import defaultdict
from pathlib import Path
import requests

SMOKE_15 = [
    ("01", "Bhaiya aaj raat 20 kambal aur chahiye, Raipur station rain basera", "need", "site_raipur_jn", "blanket", "people", 20, "add", 3, False),
    ("02", "Vivekanand Ashram shelter needs 12 more blankets urgently for tonight", "need", "site_vivekanand_ashram", "blanket", "people", 12, "add", 3, False),
    ("03", "Saraswatinagar station ke bahar 6 street dogs ke liye khana chahiye", "need", "site_saraswatinagar_spot", "food", "animals", 6, "add", 2, False),
    ("04", "Hostel road ya station? No—Raipur Junction pe 10 jackets total chahiye, pehle wale replace karo", "need", "site_raipur_jn", "jacket", "people", 10, "replace", 2, False),
    ("05", "Please send 8 blankets to Vivekanand Ashram, not super urgent, tomorrow is fine", "need", "site_vivekanand_ashram", "blanket", "people", 8, "add", 1, False),
    ("06", "Mekahara hospital gate ke paas 5 puppies thand se kaamp rahe hain, blankets bhej do", "need", "site_mekahara_gate", "blanket", "animals", 5, "add", 3, False),
    ("07", "Raipur Junction rain basera mein ab bas 15 kambal total chahiye, 20 nahi", "need", "site_raipur_jn", "blanket", "people", 15, "replace", 2, False),
    ("08", "आज रात विवेकानंद आश्रम रैन बसेरा में 14 कंबल और चाहिए, बहुत ठंड है", "need", "site_vivekanand_ashram", "blanket", "people", 14, "add", 3, False),
    ("09", "Vivekanand Ashram mein kuch kambal aur chahiye", "need", "site_vivekanand_ashram", "blanket", "people", None, "add", 2, True),
    ("10", "25 jackets chahiye jaldi bhejo", "need", None, "jacket", "people", 25, "add", 3, True),
    ("11", "Naya rain basera hai Santoshi Nagar ke paas, wahan 10 blankets bhejo", "spot_report", None, "blanket", "people", 10, "add", 2, False),
    ("12", "Saraswatinagar gate pe 4 kutton ke liye khana aur 4 kambal?", "need", "site_saraswatinagar_spot", None, "animals", 4, "add", 2, False),
    ("13", "Can someone bring 18 food packets to Raipur Junction Rain Basera", "need", "site_raipur_jn", "food", "people", 18, "add", 2, False),
    ("14", "Kal subah tak Mekahara gate mein 7 jackets add kar do", "need", "site_mekahara_gate", "jacket", "people", 7, "add", 1, False),
    ("15", "Kuch help chahiye aaj raat", "unclear", None, None, "people", None, None, 2, True),
]


def detect_lang(text: str) -> str:
    if re.search(r"[\u0900-\u097F]", text):
        return "Devanagari"
    tl = text.lower()
    if any(w in tl for w in ["kambal", "khana", "bhai", "yaar", "chahiye", "bhej", "hain", "ke paas", "mein", "aaj", "thand", "kal ", "suno", "arre", "kr ", "rkhe", "kardo", "bhaiya", "logo", "raat"]):
        return "Hinglish"
    return "English"


def call_intake(base_url: str, raw_text: str, access_code: str = "blanket2026") -> dict:
    url = f"{base_url.rstrip('/')}/inbox/intake"
    headers = {"X-Access-Code": access_code, "X-User-Name": "eval", "X-User-Role": "coordinator"}
    for attempt in range(4):
        r = requests.post(url, headers=headers, json={"rawText": raw_text}, timeout=30)
        if r.status_code == 201:
            return r.json()
        time.sleep(2 * (attempt + 1))
    r.raise_for_status()
    return {}


def run_smoke_15(base_url: str):
    print("\n=== 15-CASE SMOKE BENCHMARK ===")
    passed = 0
    for cid, text, exp_int, exp_sid, exp_item, exp_grp, exp_qty, exp_chg, exp_urg, must_abstain in SMOKE_15:
        res = call_intake(base_url, text)
        p = res["draft"]["parsed"]
        drafts = res.get("drafts", [res["draft"]])
        ok = p.get("intent") == exp_int and p.get("siteId") == exp_sid and p.get("qty") == exp_qty and p.get("targetGroup") == exp_grp
        if cid == "12":
            ok = p.get("intent") == exp_int and p.get("siteId") == exp_sid and p.get("targetGroup") == exp_grp and (len(drafts) >= 2 or p.get("qty") == 4)
        if cid in ("09", "10", "15") and not p.get("missingFields"):
            ok = False
        if cid == "11" and p.get("missingFields"):
            ok = False
        if ok:
            passed += 1
        print(f"Case {cid}: {'PASS' if ok else 'FAIL'} | got=({p.get('intent')}, {p.get('siteId')}, {p.get('itemType')}, {p.get('qty')}, missing={p.get('missingFields')})")
    print(f"Smoke 15 Score: {passed}/15")


def run_dev_70(base_url: str):
    print("\n=== 70-MESSAGE DEV EVALUATION (survey/survey_dev_70.json) ===")
    items = json.loads(Path("survey/survey_dev_70.json").read_text(encoding="utf-8"))
    by_intent = defaultdict(lambda: [0, 0])
    by_lang = defaultdict(lambda: [0, 0])
    total_ok = 0

    for idx, row in enumerate(items, 1):
        gt = row["ground_truth"]
        res = call_intake(base_url, row["raw_text"])
        p = res["draft"]["parsed"]
        intent_ok = p.get("intent") == gt["intent"]
        site_ok = p.get("siteId") == gt["siteId"]
        qty_ok = p.get("qty") == gt["qty"]
        item_ok = p.get("itemType") == gt["itemType"]
        ok = intent_ok and site_ok and qty_ok and item_ok

        by_intent[gt["intent"]][1] += 1
        by_lang[detect_lang(row["raw_text"])][1] += 1
        if ok:
            total_ok += 1
            by_intent[gt["intent"]][0] += 1
            by_lang[detect_lang(row["raw_text"])][0] += 1
        if idx % 10 == 0:
            print(f"Processed {idx}/{len(items)}...")

    print(f"Overall exact match: {total_ok}/{len(items)} ({100*total_ok/len(items):.1f}%)")
    print("By intent:", {k: f"{v[0]}/{v[1]}" for k, v in by_intent.items()})
    print("By language:", {k: f"{v[0]}/{v[1]}" for k, v in by_lang.items()})


if __name__ == "__main__":
    base = sys.argv[1] if len(sys.argv) > 1 else "https://dh7nm2hbg6.execute-api.ap-southeast-2.amazonaws.com"
    run_smoke_15(base)
    if "--all70" in sys.argv:
        run_dev_70(base)
