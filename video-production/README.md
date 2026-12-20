# Blanket Run — Video Production Project

Complete Remotion project for the Blanket Run product film (Winter Hacks 2026), v2 with full subtitles, real app icon and captured real data.
The application code is untouched and lives outside this folder.

## Outputs

| Deliverable | Path |
|---|---|
| Final MP4 (1920×1080, 30 FPS, 3:28) | `output/Blanket_Run_Final.mp4` (also copied to `../video/output/`) |
| YouTube thumbnail | `output/Blanket_Run_Thumbnail.jpg` (also copied to `../video/output/`) |
| Narration script | `../video/Blanket_Run_Narration_Script.md` |
| Storyboard | `../video/Blanket_Run_Storyboard.md` |
| Completion report | `../video/COMPLETION_REPORT.md` |

## Quick start

```powershell
cd video-production
npm install
npm run dev        # open Remotion Studio to preview scenes
npm run render     # render the full MP4 to output/Blanket_Run_Final.mp4
```

On Windows with Google Chrome installed, add:

```powershell
--browser-executable="C:/Program Files/Google/Chrome/Application/chrome.exe"
```

The full requirement list is in `../video/Blanket_Run_Complete_Video_Production_Plan.md`. The user approved a runtime up to 3:30 for v2; the final cut is 3:28.32.

## Project structure

```text
video-production/
├── public/
│   ├── audio/            narration per scene, real Polly clip, music bed, ambience, SFX
│   ├── images/           generated winter photography used in the film
│   └── recordings/       real app screenshots (user captures + automation captures)
├── data/                 captured live API data/responses used as on-screen evidence
├── scripts/
│   ├── generate_audio.py narration + word-boundary captions + timing generator
│   ├── capture_app.mjs   optional Puppeteer capture of the deployed app
│   ├── make_music.py     original synthesized ambient bed + SFX
│   └── make_thumbnail.mjs thumbnail screenshot (1920×1080 JPEG)
├── src/
│   ├── components/       ui.tsx, BrowserFrame.tsx, CaptionLayer.tsx
│   ├── scenes/           Scene01Opening … Scene10ProofClose
│   ├── Root.tsx          composition, audio mix, captions and timing
│   ├── timing.json       scene start, duration and audio offset (208.32 seconds)
│   ├── narration.json    narration text and measured durations
│   ├── captions.json     word-synced subtitle cues per scene
│   ├── index.ts          Remotion entry point
│   └── theme.ts          shared colours and typography
├── output/               rendered MP4, thumbnail, logs (backup of v1 kept as Blanket_Run_v1_backup.mp4)
└── tsconfig.json
```

## Scene timing

| Scene | Start | Duration |
|---|---|---|
| 1. Cinematic opening | 0.0s | 10.03s |
| 2. The problem | 10.03s | 20.40s |
| 3. Product reveal (real app tour) | 30.43s | 11.27s |
| 4. Intelligent allocation | 41.70s | 25.00s |
| 5. Atomic claims & real-time replanning | 66.70s | 26.10s |
| 6. AI-powered multilingual intake | 92.80s | 22.33s |
| 7. Weather intelligence & live coordination | 115.13s | 24.48s |
| 8. Automation & security | 139.61s | 25.31s |
| 9. AWS architecture | 164.92s | 18.95s |
| 10. Engineering proof & closing | 183.87s | 24.45s |

Total: **208.32 seconds** (3:28.32; user-approved cap is 3:30 = 210 seconds).

## Audio and subtitles

- Narration: `edge-tts` neural voice `en-US-AndrewNeural`, rate `+4%`, pitch `-2Hz`.
- Regenerate narration, word timings and `timing.json` / `captions.json`: `python scripts/generate_audio.py` (needs `edge-tts`, `mutagen`). Scene durations are set to narration duration + short scene tail so no scene sits without narration; tails are trimmed to keep the film under 3:30.
- Subtitles are burned in by `CaptionLayer` for every narration cue, using Edge TTS word-boundary timestamps; the real Polly clip in Scene 8 has a Hindi transcript + English translation cue.
- Real recorded Polly clip: `public/audio/polly_real.mp3` (6.48s), from `GET /pickups/pk_live_1/confirmation-audio`; metadata in `data/polly_pk_live_1.json`.
- Music and SFX are original synthesized assets made by `scripts/make_music.py` (needs `numpy`), so there are no third-party music licences.
- The music bed is mixed under narration with fades; narration is separate per scene.

## Visual assets and accuracy

- Real application screens come from `../screenshots/` (user-supplied coordinator captures) plus automation captures of the deployed Amplify app in `public/recordings/app_*.png`.
- The app icon is the official Material Symbols Outlined `volunteer_activism` icon (fetched from the Google Material Symbols short-term release endpoint) on the pink gradient tile; it is used in the opening, TopBar, closing card and thumbnail.
- Winter imagery is the generated project photography from `frontend/public/` plus the generated opening image. No external stock footage is used.
- `data/` contains the genuine captured API evidence used on screen: `/tonight`, `/pickups`, `/updates`, `/stock`, `/needs`, `/sites`, `/inbox`, `/live`; HTTP captures for RBAC 403, claim 409, sharing 403 and a recorded location ping 200; and Polly metadata.
- Real values and labels:
  - Plan v2 snapshot: 39 available, 55 needed, 16 unmet, 6 suggested pickups (of 9 total), 9 pickups in `/tonight`.
  - Raipur Junction +3 solver run: computed locally with the actual `backend/planner/solver.py` on the captured snapshot; result needed 58, unmet 19, Main Gate → Raipur Junction 10→13, Main Gate → Vivekanand 5→2. It is labelled as a simulated need change.
  - Benchmarks: 15/15 curated smoke benchmark (including missing-field abstain cases) separated from 51/70 dev evaluation (72.9% strict 4-field exact match); holdout not reported.
  - Weather boost card is labelled illustrative; today's snapshot has `weatherBoost = 0`.
  - The consent tracking section shows recorded 403 `SHARING_OFF` and 200 ping responses with a fixed recorded ETA (8 min, 2,695 m), not a live countdown.
  - Recording note: the captured ping wrote a real `Location` row for `pk_live_1` (2-hour TTL); no other live data was mutated for capture.
- The sign-in screenshot (`01_signin.png`) is not used because it displays the demo access code; credentials never appear in the film. Closing shows only the public Amplify URL.
- Replays and workflows that are illustrations are labelled on screen (Board claim replay, photo intake, weather boost illustration, stale-claim countdown). Real captures, solver output and recorded audio are labelled as such.

## Requirements

- Node.js 18+ (built with Node 24)
- Python 3.10+ only for regenerating narration/timing
- Google Chrome or Remotion's headless shell
- Remotion 4.0.550, React 19, TypeScript 5+
