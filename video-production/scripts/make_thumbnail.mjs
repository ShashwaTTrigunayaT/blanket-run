import puppeteer from 'puppeteer-core';
import path from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const root = process.cwd();
const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1920px; height: 1080px; overflow: hidden;
    font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
    background: #180D1C; position: relative;
  }
  .bg { position: absolute; inset: 0; background-image: url('file:///${root.replace(/\\/g, '/')}/public/images/signin_hero.jpg'); background-size: cover; background-position: center 35%; transform: scale(1.04); }
  .shade { position: absolute; inset: 0; background: linear-gradient(100deg, rgba(24,13,28,0.96) 0%, rgba(36,16,42,0.86) 48%, rgba(36,16,42,0.42) 100%); }
  .glow { position: absolute; right: -120px; top: -140px; width: 760px; height: 760px; border-radius: 50%; background: radial-gradient(circle, rgba(219,39,119,0.32), transparent 66%); }
  .wrap { position: absolute; inset: 0; padding: 92px 104px; display: flex; flex-direction: column; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 22px; }
  .mark { width: 88px; height: 88px; border-radius: 26px; background: linear-gradient(135deg, #F472B6 0%, #BE185D 100%); display: flex; align-items: center; justify-content: center; box-shadow: 0 18px 50px rgba(190,24,93,0.5); }
  .brand span { font-size: 46px; font-weight: 800; color: #fff; letter-spacing: -1px; }
  .chip { margin-left: auto; padding: 14px 28px; border-radius: 99px; background: rgba(255,255,255,0.09); border: 1px solid rgba(255,255,255,0.2); color: rgba(255,255,255,0.86); font-size: 22px; font-weight: 650; letter-spacing: 1px; }
  h1 { font-size: 128px; line-height: 0.98; letter-spacing: -5px; font-weight: 800; color: #fff; max-width: 1260px; }
  h1 em { font-style: normal; color: #F9A8D4; }
  .sub { margin-top: 34px; font-size: 40px; line-height: 1.3; font-weight: 600; color: #E9B3E9; max-width: 1180px; }
  .bottom { display: flex; align-items: flex-end; justify-content: space-between; gap: 32px; }
  .pills { display: flex; gap: 16px; flex-wrap: wrap; }
  .pill { padding: 16px 28px; border-radius: 99px; font-size: 24px; font-weight: 700; color: #fff; background: rgba(255,255,255,0.08); border: 1px solid rgba(244,114,182,0.35); }
  .pill.hot { background: linear-gradient(100deg, #DB2777, #D473D4); border-color: transparent; box-shadow: 0 16px 40px rgba(219,39,119,0.38); }
  .proof { display: flex; gap: 18px; }
  .stat { background: rgba(24,13,28,0.72); border: 1px solid rgba(255,255,255,0.16); border-radius: 22px; padding: 20px 28px; text-align: center; backdrop-filter: blur(6px); }
  .stat b { display: block; font-size: 48px; font-weight: 800; color: #fff; line-height: 1; }
  .stat i { display: block; font-style: normal; margin-top: 8px; font-size: 17px; font-weight: 600; color: rgba(255,255,255,0.68); letter-spacing: 0.6px; }
</style>
</head>
<body>
  <div class="bg"></div>
  <div class="shade"></div>
  <div class="glow"></div>
  <div class="wrap">
    <div class="brand">
      <div class="mark">
        <svg width="58" height="58" viewBox="0 -960 960 960" fill="none">
          <path d="M640-440 474-602q-31-30-52.5-66.5T400-748q0-55 38.5-93.5T532-880q32 0 60 13.5t48 36.5q20-23 48-36.5t60-13.5q55 0 93.5 38.5T880-748q0 43-21 79.5T807-602L640-440Zm0-112 109-107q19-19 35-40.5t16-48.5q0-22-15-37t-37-15q-14 0-26.5 5.5T700-778l-60 72-60-72q-9-11-21.5-16.5T532-800q-22 0-37 15t-15 37q0 27 16 48.5t35 40.5l109 107ZM280-220l278 76 238-74q-5-9-14.5-15.5T760-240H558q-27 0-43-2t-33-8l-93-31 22-78 81 27q17 5 40 8t68 4q0-11-6.5-21T578-354l-234-86h-64v220ZM40-80v-440h304q7 0 14 1.5t13 3.5l235 87q33 12 53.5 42t20.5 66h80q50 0 85 33t35 87v40L560-60l-280-78v58H40Zm80-80h80v-280h-80v280Zm520-546Z" fill="white"/>
        </svg>
      </div>
      <span>Blanket Run</span>
      <div class="chip">Winter Hacks 2026 · NIT Raipur NSS</div>
    </div>
    <div>
      <h1>When needs change,<br/><em>relief adapts.</em></h1>
      <div class="sub">Intelligent winter relief coordination on AWS.<br/>Min-cost flow. Atomic claims. Zero double-booking.</div>
    </div>
    <div class="bottom">
      <div class="pills">
        <div class="pill hot">Blanket Run</div>
        <div class="pill">AWS Serverless</div>
        <div class="pill">Live app demo</div>
      </div>
      <div class="proof">
        <div class="stat"><b>50</b><i>SIMULTANEOUS CLAIMS</i></div>
        <div class="stat"><b>0</b><i>OVERBOOKED</i></div>
        <div class="stat"><b>14/14</b><i>UNIT TESTS</i></div>
      </div>
    </div>
  </div>
</body>
</html>`;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--hide-scrollbars', '--force-device-scale-factor=1'],
  defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 800));
await page.screenshot({ path: path.join(root, 'output', 'Blanket_Run_Thumbnail.jpg'), type: 'jpeg', quality: 92 });
await browser.close();
console.log('thumbnail done');
