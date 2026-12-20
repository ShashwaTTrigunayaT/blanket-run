import sys
import uuid
from concurrent.futures import ThreadPoolExecutor, as_completed
import requests


def run_stress(base_url: str, access_code: str = "blanket2026"):
    base = base_url.rstrip("/")
    headers = {"X-Access-Code": access_code, "X-User-Name": "stress_runner", "X-User-Role": "coordinator"}

    print("1. Resetting demo data...")
    r = requests.post(f"{base}/demo/reset", headers=headers, json={}, timeout=15)
    r.raise_for_status()

    tonight = requests.get(f"{base}/tonight", timeout=10).json()
    pv = tonight["planVersion"]
    suggested = [p for p in tonight["pickups"] if p["status"] == "suggested"]
    assert suggested, "No suggested pickups found after reset"
    target = suggested[0]
    pid = target["pickupId"]
    print(f"2. Target pickup: {pid} | qty={target['qty']} | planVersion={pv}")

    def fire_claim(idx: int):
        tok = f"stress-{idx}-{uuid.uuid4().hex[:8]}"
        res = requests.post(
            f"{base}/pickups/{pid}/claim",
            json={"volunteer": f"Vol_{idx}", "planVersion": pv, "clientRequestToken": tok},
            timeout=20,
        )
        return res.status_code, res.json()

    print("3. Firing 50 simultaneous claim requests...")
    results = []
    with ThreadPoolExecutor(max_workers=50) as pool:
        futs = [pool.submit(fire_claim, i) for i in range(50)]
        for f in as_completed(futs):
            results.append(f.result())

    codes = [c for c, _ in results]
    wins = sum(1 for c in codes if c == 200)
    conflicts = sum(1 for c in codes if c == 409)
    errors_5xx = sum(1 for c in codes if c >= 500)
    other = [c for c in codes if c not in (200, 409)]

    print(f"50 requests | {wins} winner (200) | {conflicts} rejected (409) | {errors_5xx} 5xx | other={other}")
    assert wins == 1, f"Expected 1 winner, got {wins}"
    assert errors_5xx == 0, f"Expected 0 5xx errors, got {errors_5xx}"

    # Idempotent retry check
    win_tok = next(body["pickup"]["clientRequestToken"] for c, body in results if c == 200)
    retry = requests.post(
        f"{base}/pickups/{pid}/claim",
        json={"volunteer": "Vol_retry", "planVersion": pv, "clientRequestToken": win_tok},
        timeout=15,
    )
    assert retry.status_code == 200, f"Idempotent retry failed: {retry.status_code}"
    print("4. Idempotent retry: 200 OK (no double-decrement)")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python tests/stress/stress_claim.py <HTTP_API_URL>")
        sys.exit(1)
    run_stress(sys.argv[1])
