import os
from playwright.sync_api import sync_playwright

URL = "https://main.d2n06frn843j2w.amplifyapp.com/"
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "screenshots")
os.makedirs(OUT_DIR, exist_ok=True)

PAGES = [
    ("02_tonight", "Tonight"),
    ("03_board", "Board"),
    ("04_inbox", "Inbox"),
    ("05_live", "Live"),
    ("06_reports", "Reports"),
    ("07_stock", "Stock"),
    ("08_needs", "Needs"),
    ("09_places", "Places"),
    ("10_visits", "Visits"),
    ("11_people", "People"),
    ("12_updates", "Updates"),
]

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, channel="msedge")
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(1200)
    page.screenshot(path=os.path.join(OUT_DIR, "01_signin.png"), full_page=True)

    # Sign in as Coordinator
    page.locator('input[placeholder*="Asha"]').fill("Asha")
    page.get_by_role("button", name="Coordinator").click()
    page.locator('input[type="password"]').fill("blanket2026")
    page.get_by_role("button", name="Continue").click()
    page.wait_for_timeout(2500)

    for fname, label in PAGES:
        btn = page.locator("aside nav button", has_text=label).first
        if btn.count() > 0:
            btn.click()
            page.wait_for_timeout(1400)
        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(300)
        page.screenshot(path=os.path.join(OUT_DIR, f"{fname}_top.png"))
        scroll_h = page.evaluate("document.documentElement.scrollHeight")
        if scroll_h > 920:
            page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
            page.wait_for_timeout(400)
            page.screenshot(path=os.path.join(OUT_DIR, f"{fname}_scroll.png"))
        page.screenshot(path=os.path.join(OUT_DIR, f"{fname}_full.png"), full_page=True)
        print("Captured", fname, "scrollHeight=", scroll_h)

    browser.close()
print("ALL_SCREENSHOTS_DONE ->", OUT_DIR)
