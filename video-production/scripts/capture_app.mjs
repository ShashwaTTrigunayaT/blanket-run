import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = 'https://main.d2n06frn843j2w.amplifyapp.com';
const OUT = path.resolve('public/recordings');
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--window-size=1920,1080'],
  defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 },
});

const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error') console.log('PAGE ERR:', m.text().slice(0, 200)); });

await page.goto(URL, { waitUntil: 'networkidle2', timeout: 90000 });
await sleep(2000);

const nameInput = await page.$('input[placeholder="e.g. Asha or Rohan"]');
if (!nameInput) {
  await page.screenshot({ path: path.join(OUT, 'debug_signin.png') });
  console.log('LOGIN_FORM_NOT_FOUND');
  await browser.close();
  process.exit(1);
}

await nameInput.type('Asha');
const buttons = await page.$$('button');
for (const b of buttons) {
  const txt = await page.evaluate((el) => el.textContent.trim(), b);
  if (txt === 'Coordinator') { await b.click(); break; }
}
await sleep(400);
const codeInput = await page.$('input[placeholder="blanket2026"]');
if (codeInput) await codeInput.type('blanket2026');
for (const b of await page.$$('button')) {
  const type = await page.evaluate((el) => el.getAttribute('type'), b);
  if (type === 'submit') { await b.click(); break; }
}

await sleep(6500);
await page.screenshot({ path: path.join(OUT, 'app_tonight.png') });

const navInfo = await page.evaluate(() =>
  Array.from(document.querySelectorAll('aside nav button')).map((b) => ({
    title: b.getAttribute('title'),
    text: b.textContent.trim().replace(/\s+/g, ' '),
  }))
);
console.log('NAV:', JSON.stringify(navInfo));

const wanted = [
  ['board', 'Board'],
  ['inbox', 'Inbox'],
  ['live', 'Live'],
  ['reports', 'Reports'],
  ['stock', 'Stock'],
  ['needs', 'Needs'],
  ['places', 'Places'],
  ['visits', 'Visits'],
  ['people', 'People'],
  ['updates', 'Updates'],
];

for (const [id, label] of wanted) {
  const clicked = await page.evaluate((want) => {
    const btns = Array.from(document.querySelectorAll('aside nav button'));
    const b = btns.find((x) => (x.getAttribute('title') || '').toLowerCase() === want.toLowerCase())
      || btns.find((x) => x.textContent.trim().toLowerCase().startsWith(want.toLowerCase()));
    if (!b) return false;
    b.click();
    return true;
  }, label);
  if (!clicked) { console.log('NAV_MISS:', label); continue; }
  await sleep(3000);
  await page.screenshot({ path: path.join(OUT, `app_${id}.png`) });
  console.log('CAPTURED', id);
}

await browser.close();
console.log('DONE');
