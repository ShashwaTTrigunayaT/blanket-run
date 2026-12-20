# Blanket Run — Scene-by-Scene Storyboard (v2)

**Runtime:** 208.32 seconds (3:28.32) · 1920×1080 · 30 FPS  
**Source:** `video-production/src/Root.tsx` and `src/scenes/Scene*.tsx`  
**Timing file:** `video-production/src/timing.json`  
**Subtitles:** Burned-in caption layer (`src/components/CaptionLayer.tsx`, cues in `src/captions.json`) synced to Edge TTS word boundaries.

| # | Scene | Start | Duration | Visual content | Assets / data | Levels covered |
|---|---|---|---|---|---|---|
| 1 | Cinematic opening | 0:00 | 10.03s | Cold winter night; volunteers carrying blankets; slow zoom and snow; real app icon (`volunteer_activism`) and tagline "When needs change, relief adapts." | `images/signin_hero.jpg`, CSS snow, `LogoMark` | Brand / context |
| 2 | The problem | 0:10.03 | 20.40s | Three cards: changing shelter needs, limited donations (39/55/16 from plan v2), two volunteers colliding on the same claim (409); NSS survey attribution strip with top pain point | CSS/SVG animation | Problem framing |
| 3 | Product reveal | 0:30.43 | 11.27s | Tour of 10 real coordinator screens (Tonight, Board, Stock, Needs, Inbox, Places, Reports, Visits, People, Updates), each with a page callout | `recordings/02_tonight_top.png` … `12_updates_top.png` | Real app overview |
| 4 | Intelligent allocation | 0:41.70 | 25.00s | Stock→need network with priority badges and animated flows (expired food excluded); then real Tonight planner output beside the solver breakdown: priority formula, unmet weight, route cost, expiry rule, real priority scores/weights | CSS/SVG network + `recordings/app_tonight.png` + captured snapshot | Levels 2, 7 |
| 5 | Atomic claims & replanning | 1:06.70 | 26.10s | Real Board replay (200 OK / 409 replay) + real recorded 409 JSON; idempotency key; four-write `TransactWriteItems` diagram; simulated +3 need with solver-verified results (55→58, 16→19, routes 10→13 and 5→2); recorded WS payload and real Updates REPLAN row | `recordings/03_board_top.png`, captured data | Levels 1, 3, 6 |
| 6 | AI-powered intake | 1:32.80 | 22.33s | Real Inbox screen + captured Hindi voice draft pipeline; photo-to-draft workflow illustration; real Hinglish draft (27 blankets, Hostel Road) and missing-field abstain example (quantity `null`) | `recordings/04_inbox_top.png`, `images/blanket_pile.jpg`, `/inbox` capture | Levels 4, 8, 12 |
| 7 | Weather & live coordination | 1:55.13 | 24.48s | Forecast 14.6→9.2°C across 10.0°C threshold; illustrative `weatherBoost = 1` card (clearly labelled, not a live boost); consent OFF → recorded 403 `SHARING_OFF`; consent ON → recorded 200 ping (2,695 m, 8 min ETA) at fixed recorded position | CSS + SVG map from real site coordinates | Levels 11, 14 |
| 8 | Automation & security | 2:19.61 | 25.31s | Stale-claim release timer (configured timeout); waiting-time +1/+2; real recorded 403 FORBIDDEN on volunteer assign; actual reminder/escalation rows from Updates; real recorded Polly Hindi clip with waveform and `textHi`; real People and Updates screens | `recordings/11_people_top.png`, `12_updates_top.png`, `audio/polly_real.mp3` | Levels 6, 7, 9, 10, 13 |
| 9 | AWS architecture | 2:44.92 | 18.95s | Animated diagram with moving packet dots and a JWT→Cedar auth pulse: Amplify → API Gateway HTTP/WS → Lambda functions → DynamoDB + Streams → Broadcast → WS push; EventBridge → AutoRelease/Weather; Step Functions → Escalation; S3, Cognito + Verified Permissions, Transcribe, Bedrock Vision, Polly, Open-Meteo | CSS + SVG diagram | Architecture (all levels) |
| 10 | Engineering proof & close | 3:03.87 | 24.45s | 50 simultaneous claims → 1 success, 35 rejected, 0 overbooked, 0 HTTP 500 (+14 HTTP 503 footnote); 14/14 unit tests; separate benchmark cards (15/15 curated smoke vs 51/70 dev, 72.9% strict 4-field exact); closing card with real icon, tagline and live app URL | Motion graphics + `images/shelter_door.jpg` | Levels 1, 5 |

## Transition plan

- 0.4s fade in/out between scenes with a subtle scale settle; whoosh at each scene boundary synced to the new timeline.
- Background: deep plum gradient (`#190D1D` → `#25112B`).
- Typography: Segoe UI (headings/body), Cascadia Code for code and numeric proof.
- Palette: pink `#DB2777`, light pink `#F472B6`, French mauve `#D473D4`, light mauve `#E9B3E9`, cream `#FDF7FB`, plum text `#3B1A3B`. Real app icon uses the pink gradient tile `#F472B6 → #BE185D`.
- Audio: one narration track per scene, original ambient music bed (fade in/out), winter ambience in the opening, low-volume chimes and whooshes; real recorded Polly clip at the end of Scene 8.
- Subtitles: bottom-center dark caption band (white text, safe zone reserved at the bottom of every scene); Hindi + English two-line caption for the Polly clip.
