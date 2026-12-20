import asyncio
import json
import os
import re
import edge_tts
from mutagen.mp3 import MP3

VOICE = "en-US-AndrewNeural"
RATE = "+4%"
PITCH = "-2Hz"
OUT = os.path.join("public", "audio")
os.makedirs(OUT, exist_ok=True)

# Scene id, spoken narration, audio lead-in, scene tail, optional real Polly clip gap.
SCENES = [
    (
        "scene01",
        "On a cold winter night, a blanket can mean the difference between discomfort and warmth. But getting the right resources to the right people is not always simple.",
        0.6, 1.0, None,
    ),
    (
        "scene02",
        "Volunteer groups collect blankets, jackets and food. But the challenge begins after collection. Shelter requirements change, resources become scarce, and volunteers need to coordinate deliveries without conflicting claims. An NSS volunteer survey confirmed the top pain point: last-minute shelter and spot need changes.",
        0.7, 1.5, None,
    ),
    (
        "scene03",
        "Meet Blanket Run, a winter relief coordination platform that connects volunteers, available stock and urgent needs through one intelligent system. Every screen reads the same live plan.",
        0.55, 0.9, None,
    ),
    (
        "scene04",
        "At the heart of Blanket Run is a min-cost flow optimisation engine. It evaluates available resources against shelter needs, urgency, distance and waiting time. When donations are limited, it calculates an allocation plan to help route scarce stock where it is most needed. Urgency and waiting days set priority. People needs carry extra weight, distance sets cost, and food expiring soon is ignored.",
        0.7, 1.4, None,
    ),
    (
        "scene05",
        "An allocation plan is only useful if it can be executed reliably. Blanket Run uses atomic database transactions to prevent duplicate pickup claims. When requirements change, real-time updates help connected participants stay in sync and the delivery plan can be recalculated. Four writes share one transaction and an idempotency key. When Raipur Junction's need rises by three, unmet need moves from sixteen to nineteen.",
        0.7, 1.3, None,
    ),
    (
        "scene06",
        "Volunteers can report updates in Hindi, Hinglish or English. Voice notes are transcribed and AI-assisted extraction prepares structured drafts. Donation photographs can also be analysed to create stock-offer drafts, while coordinators retain control over what enters the live system. Hinglish works too. A vague message leaves quantity empty instead of guessing.",
        0.7, 1.2, None,
    ),
    (
        "scene07",
        "Blanket Run also responds to changing conditions. Weather forecasts can increase the priority of active needs on colder nights. With consent-based volunteer location sharing, shelters and coordinators can view estimated arrival times and follow delivery progress. No consent, no location update. With sharing on, a recorded ping returns two point seven kilometres and an eight minute ETA.",
        0.7, 1.4, None,
    ),
    (
        "scene08",
        "Automated claim release, waiting-time priority, role-based permissions and escalation workflows add another layer of operational reliability. Spoken Hindi confirmations help make delivery communication more accessible. A volunteer gets forbidden when assigning a pickup. Real escalations appear in Updates.",
        0.6, 0.9, 0.45,
    ),
    (
        "scene09",
        "Built on AWS serverless infrastructure, Blanket Run combines API Gateway, Lambda and DynamoDB with real-time WebSockets. EventBridge and Step Functions automate operational workflows, while AWS identity and AI services support secure, intelligent coordination.",
        0.7, 1.3, None,
    ),
    (
        "scene10",
        "In our documented concurrency test, fifty simultaneous claims produced zero overbooked pickups and zero server errors. Fourteen unit tests passed. Blanket Run. When a shelter's needs change on a cold night, the delivery plan adjusts and nothing is promised twice. Separately, on the seventy-message dev set, exact four-field match was fifty-one out of seventy.",
        0.7, 3.2, None,
    ),
]

POLLY_FILE = os.path.join(OUT, "polly_real.mp3")
POLLY_HI = "नमस्ते। Raipur Junction Rain Basera के लिए 10 कंबल आ रहे हैं। Asha रास्ते में हैं।"
POLLY_EN = "Hello. 10 blankets are on the way to Raipur Junction Rain Basera. Asha is on the way."


def join_words(words):
    out = ""
    for w in words:
        t = (w.get("text") or "").strip()
        if not t:
            continue
        if not out:
            out = t
        elif re.match(r"^[,.;:!?%)\]]", t):
            out += t
        else:
            out += " " + t
    return re.sub(r"\s+", " ", out).strip()


def build_cues(words, audio_start, max_chars=48, max_words=9):
    cues = []
    cur = []
    cur_chars = 0
    for w in words:
        t = (w.get("text") or "").strip()
        if not t:
            continue
        add = len(t) + (1 if cur else 0)
        is_punct_break = bool(re.search(r"[.?!]$", t))
        cur.append(w)
        cur_chars += add
        if cur_chars >= max_chars or len(cur) >= max_words or (is_punct_break and len(cur) >= 3):
            cues.append(make_cue(cur, audio_start))
            cur = []
            cur_chars = 0
    if cur:
        cues.append(make_cue(cur, audio_start))
    # avoid overlapping cues
    for i in range(len(cues) - 1):
        if cues[i]["end"] > cues[i + 1]["start"]:
            cues[i]["end"] = round(max(cues[i]["start"] + 0.6, cues[i + 1]["start"] - 0.02), 2)
    return cues


def make_cue(words, audio_start):
    start = words[0]["offset"] / 1e7
    end = (words[-1]["offset"] + words[-1]["duration"]) / 1e7 + 0.18
    return {
        "start": round(audio_start + start, 2),
        "end": round(audio_start + end, 2),
        "text": join_words(words),
    }


def norm_word(s):
    return re.sub(r"[^a-z0-9]+", "", s.lower())


async def synth(sid, text, path):
    comm = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH, boundary="WordBoundary")
    tokens = [(m.group(0), norm_word(m.group(0))) for m in re.finditer(r"\S+", text)]
    words = []
    ptr = 0
    with open(path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                raw = chunk["text"]
                n = norm_word(raw)
                display = raw
                if n:
                    j = ptr
                    while j < len(tokens):
                        if tokens[j][1] == n:
                            display = tokens[j][0]
                            ptr = j + 1
                            break
                        j += 1
                words.append({
                    "offset": chunk["offset"],
                    "duration": chunk["duration"],
                    "text": display,
                })
    return words


async def main():
    meta = []
    captions = {}
    polly_dur = round(MP3(POLLY_FILE).info.length, 2) if os.path.exists(POLLY_FILE) else 0
    for sid, text, lead, tail, polly_gap in SCENES:
        path = os.path.join(OUT, f"{sid}.mp3")
        words = await synth(sid, text, path)
        dur = round(MP3(path).info.length, 2)
        cues = build_cues(words, lead)
        extra = 0.0
        if polly_gap is not None and polly_dur > 0:
            p_start = lead + dur + polly_gap
            cues.append({
                "start": round(p_start, 2),
                "end": round(p_start + polly_dur, 2),
                "text": POLLY_HI,
                "sub": POLLY_EN,
            })
            extra = polly_gap + polly_dur
        scene_dur = round(lead + dur + extra + tail, 2)
        meta.append({
            "id": sid,
            "file": f"audio/{sid}.mp3",
            "duration": dur,
            "audioStart": lead,
            "tail": tail,
            "sceneDuration": scene_dur,
            "pollyGap": polly_gap,
            "pollyDuration": polly_dur if polly_gap is not None else 0,
            "text": text,
        })
        captions[sid] = cues
        print(sid, "narr", dur, "scene", scene_dur, "cues", len(cues))
        await asyncio.sleep(0.2)

    # Build timeline; keep safely under 3:30 by trimming dead-air tails (never narration).
    cap = 208.5

    def recompute():
        for mm in meta:
            extra_m = 0.0 if mm["pollyGap"] is None else mm["pollyGap"] + mm["pollyDuration"]
            mm["sceneDuration"] = round(mm["audioStart"] + mm["duration"] + extra_m + mm["tail"], 2)

    recompute()
    while sum(m["sceneDuration"] for m in meta) > cap:
        cands = [m for m in meta if m["tail"] > 0.6001]
        if not cands:
            break
        for m in cands:
            m["tail"] = round(max(0.6, m["tail"] - 0.02), 2)
        recompute()
    print("timeline fitted under", cap, "-> total", round(sum(m["sceneDuration"] for m in meta), 2))

    scenes = []
    cursor = 0.0
    for m in meta:
        scenes.append({
            "id": m["id"],
            "start": round(cursor, 2),
            "duration": m["sceneDuration"],
            "audioStart": m["audioStart"],
            "narration": m["duration"],
            "pollyGap": m["pollyGap"],
            "pollyDuration": m["pollyDuration"],
        })
        cursor += m["sceneDuration"]

    timing = {
        "fps": 30,
        "width": 1920,
        "height": 1080,
        "totalSeconds": round(cursor, 2),
        "scenes": scenes,
    }
    with open(os.path.join("src", "timing.json"), "w", encoding="utf-8") as f:
        json.dump(timing, f, ensure_ascii=False, indent=2)
    with open(os.path.join("src", "narration.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
    with open(os.path.join("src", "captions.json"), "w", encoding="utf-8") as f:
        json.dump(captions, f, ensure_ascii=False, indent=2)
    print("TOTAL NARRATION", round(sum(m["duration"] for m in meta), 2))
    print("TOTAL SCENE TIME", round(cursor, 2), "(fps frames:", round(cursor * 30), ")")


asyncio.run(main())
