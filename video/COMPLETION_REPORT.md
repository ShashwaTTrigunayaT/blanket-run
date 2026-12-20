# Blanket Run — Video Completion Report (v2)

**Status:** Complete. Final v2 film rendered and technically verified (honest limits listed below).  
**Final video:** `video/output/Blanket_Run_Final.mp4` (copy also in `video-production/output/`)  
**Thumbnail:** `video/output/Blanket_Run_Thumbnail.jpg` (copy also in `video-production/output/`)  
**Source project:** `video-production/`  
**Previous cut:** kept at `video-production/output/Blanket_Run_v1_backup.mp4` for reference.

## Verified technical facts

| Check | Result |
|---|---|
| Duration | `208.341` seconds (3:28.34; user approved up to 3:30) |
| Resolution | 1920 × 1080, 16:9 |
| Frame rate | 30 FPS |
| Video codec | H.264 (`yuv420p`), CRF 18 |
| Audio codec | AAC stereo, 48 kHz, 192 kbps target (observed overall bit rate 1,828,479 bps) |
| File size | 47,618,418 bytes (47.6 MB) |
| Composition | 6,250 frames across 10 scenes |
| Narration | 10 scene MP3s, 183.44s total (mutagen-measured, word-boundary timings) + real recorded Polly clip 6.48s in Scene 8 |
| Subtitles | Burned-in caption cues generated from Edge TTS word-boundary timestamps (`src/captions.json`), plus Hindi + English cue for the recorded Polly clip |
| App icon | Official Material Symbols Outlined `volunteer_activism` icon on pink gradient tile (opening, TopBar, closing, thumbnail) |
| Playback check | `ffprobe` confirms complete H.264 video and AAC stereo audio streams; 13 frames were extracted from the encoded MP4 across the full duration with the bundled ffmpeg; 4 encoded frames (0:27, 2:11, 2:40, 3:26) were inspected, plus 18+ Remotion stills during production |
| Limit check | 208.341s is 1.66s under the 3:30 (210s) cap the user allowed for v2; the original 180s plan cap was explicitly relaxed by the user |

## Scene timing (final v2)

| # | Scene | Start | Duration | Output |
|---|---|---|---|---|
| 1 | Cinematic opening | 0:00.00 | 10.03s | Real app icon, winter photo, snow, logo, tagline |
| 2 | The problem | 0:10.03 | 20.40s | Changing needs, short stock (39/55/16), colliding claims; attributed NIT Raipur NSS survey strip with top pain point |
| 3 | Product reveal | 0:30.43 | 11.27s | Real coordinator screens: Tonight, Board, Stock, Needs, Inbox, Places, Reports, Visits, People, Updates — each with a page callout |
| 4 | Intelligent allocation | 0:41.70 | 25.00s | Min-cost flow network with priority badges + real planner output + solver breakdown (priority formula, unmet weight, route cost, expired-food rule, real priority scores/weights) |
| 5 | Atomic claims & replanning | 1:06.70 | 26.10s | Board replay (200 OK / 409 replay) + real recorded 409 JSON; idempotency key; four-write TransactWriteItems; solver-verified Raipur +3 result (55→58, 16→19, routes 10→13 and 5→2); recorded WS payload + real Updates REPLAN row |
| 6 | AI-powered intake | 1:32.80 | 22.33s | Real Inbox screen + recorded Hindi voice draft; photo intake workflow illustration; real captured Hinglish draft; missing-field abstain case (qty `null`) |
| 7 | Weather & live coordination | 1:55.13 | 24.48s | 9.2°C vs 10.0°C threshold; clearly labelled illustrative `weatherBoost = 1` card; recorded 403 `SHARING_OFF`; recorded 200 ping (2,695 m, 8 min) with fixed recorded ETA |
| 8 | Automation & security | 2:19.61 | 25.31s | Stale-claim timer (configured timeout); waiting-time +1/+2; real captured 403 FORBIDDEN; actual Updates reminder/escalation rows; real recorded Polly clip with Hindi + English subtitles; real People and Updates screens |
| 9 | AWS architecture | 2:44.92 | 18.95s | Animated architecture diagram with moving packet dots and a JWT→Cedar auth pulse |
| 10 | Engineering proof & close | 3:03.87 | 24.45s | 50 claims → 1 success, 35 rejected, 0 overbooked, 0 HTTP 500 (+14 HTTP 503 footnote); 14/14 unit tests; 15/15 curated smoke and 51/70 dev (72.9% strict 4-field exact) shown separately; closing with real icon and live app URL |

## The 11 approved v2 additions — where each lives

1. **Scene 5 replan result** — solver-verified +3 Raipur need: needed 55→58, unmet 16→19, 6 suggested pickups, NIT Main Gate → Raipur Junction 10→13, NIT Main Gate → Vivekanand 5→2. Computed by running the actual `backend/planner/solver.py` on the captured snapshot; labelled as a simulated need change.
2. **Scene 4 priority breakdown** — formulas and real priority scores/weights for all five needs.
3. **Scene 5 idempotency + 409 feedback** — `claim#pickup#clientRequestToken` key, four writes in one transaction, real captured 409 JSON.
4. **Scene 6 Hinglish + missing-field draft** — real `drf_seed_3` Hinglish draft (27 blankets, Hostel Road) and missing `qty` → `null` case labelled as README smoke benchmark case 09.
5. **Scene 7 weather boost + consent gate/ETA** — labelled illustrative boost card; recorded 403 without consent; recorded 200 ping with 2,695 m / 8 min ETA.
6. **Scene 8 RBAC 403 + stale release + escalation + Web Push** — real 403 FORBIDDEN capture, configured claim timeout, actual reminder/escalation Updates rows, Step Functions → WebSocket + Web Push wording; real Polly clip playback.
7. **Scene 2 NSS survey attribution** — attributed to the NIT Raipur NSS volunteer survey with README figures (2–4 coordinators, 10–25 volunteers/night, 5–10 blankets/trip) and top pain point, without inventing a sample size.
8. **Scene 3 per-page callouts** — callout pill for each of the 10 real pages.
9. **Scene 9 moving packets + JWT→Cedar pulse** — packet dots travelling on flow paths; auth pulse from client to Cognito + Verified Permissions; label "JWT → Cedar check".
10. **Scene 10 benchmarks + live app URL** — separate 15/15 smoke and 51/70 dev (72.9%) cards with holdout caveat; closing shows `https://main.d2n06frn843j2w.amplifyapp.com`.
11. **Subtitles throughout** — every narration cue is captioned; subtitles are burned in above the bottom safe zone; the Hindi Polly clip has a Hindi transcript and English translation.

## Pacing and dead-air fix

- In v1, scene durations were fixed at 12–23s while narration was shorter, so several scenes held with nothing left to say. In v2, every scene duration is computed as audio lead-in + measured narration duration + optional real Polly clip + a short hold tail, with tails trimmed evenly to stay under 210s. Final total: 208.32s (encoded 208.341s).
- Scene switch whooshes were regenerated from the new timeline; chimes were moved to the new opening and closing positions.
- All scene code was adjusted to end its animation phases before the scene ends, with no leftover blank holds.

## Real data and recorded evidence used

- `/tonight` capture at Plan v2: summary `{available: 39, needed: 55, unmet: 16}`, 9 pickups (6 suggested, 1 claimed, 1 collected, 1 delivered); real priority scores 4, 2, 2, 1, 5.
- Actual solver run on captured `/stock` + `/needs` with Raipur Junction need 20→23: summary available 39, needed 58, unmet 19; Main Gate → Raipur 13 blanket (was 10), Vivekanand 5→2; other routes unchanged.
- Recorded HTTP 409: `CONFLICT_ALREADY_TAKEN` / "Already taken or changed" / `planVersion: 0` / `refreshSuggested: true` (stale/already-collected claim on `pk_live_1`).
- Recorded HTTP 403 RBAC: `FORBIDDEN` / "Role 'volunteer' is not permitted to perform replan" on `POST /pickups/pk_5966bffab1/assign` using the quick-access role; on-screen note clarifies that Cognito tokens use Cedar policies.
- Recorded HTTP 403 sharing: `SHARING_OFF` / "Location sharing is not active for this pickup" on `pk_live_2`.
- Recorded HTTP 200 location ping: `{"ok": true, "distanceToShelterM": 2695, "nearArrival": false, "etaMinutes": 8}`, with `sharingActive: true` and `etaLabel: "about 8 min away"` on `pk_live_1`. The ping wrote a real `Location` row for `pk_live_1` (2-hour TTL); no other live data was mutated for capture.
- Recorded Polly audio `polly_real.mp3` (6.48s) from `GET /pickups/pk_live_1/confirmation-audio`; `textHi`: "नमस्ते। Raipur Junction Rain Basera के लिए 10 कंबल आ रहे हैं। Asha रास्ते में हैं।"
- Real Inbox capture: Hinglish `drf_seed_3` "Bhai 27 kmbl rkhe h hostel road cycle stand pr, tmrw pick kr lena" → `stock_offer` / `blanket` / `qty: 27` / `site_nit_hostel`; Hindi voice draft `drf_seed_2` used in Phase A.
- Real Updates rows: REPLAN `"Plan v2: 6 suggested, 16 unmet"`; `ESCALATION_REMIND` "Reminder sent for unclaimed urgent pickup 8 jacket -> AIIMS Raipur Night Shelter"; `ESCALATION_ALERT` "Escalated unclaimed urgent pickup 10 blanket -> Raipur Junction Rain Basera to coordinator".
- README benchmark results: 15/15 smoke (curated), 51/70 dev (72.9% strict four-field exact match); holdout not reported. The smoke case 09 example is labelled as documented benchmark data, not a live call.
- Weather code behaviour: threshold 10.0°C; `weatherBoost = 1` added to shown priorityScore and escalation urgency for active needs on cold nights, then triggers a replan; min-cost unmet weight unchanged. Snapshot has `weatherBoost = 0`, and the card says no live boost was recorded today.

## Honest limits and notes

- **Not watched with audio end-to-end.** The agent verified the encoded MP4 with `ffprobe` and inspected extracted frames and Remotion stills, but did not listen to the audio mix in a player. Music level vs narration should be checked once by ear.
- **Audio placement is programmatic.** Narration is placed from `timing.json`; the Polly clip starts at scene 8 local time 18.21s as timed in Root. The clip's presence is wired to `public/audio/polly_real.mp3`; the agent could not listen to confirm volume balance.
- **Illustrations are labelled.** The Board claim replay, photo intake pipeline, stale-claim countdown, weather boost card and schematic map are labelled as replays/illustrations. The real app screenshots, real captured responses, real solver output, actual Updates rows and recorded Polly audio are labelled as real/recorded.
- **Capture bug in old tooling noted.** The existing `capture_app.mjs` role button matcher was unreliable; v2 uses the user-supplied real coordinator screenshots plus existing deployed captures. No new automated coordinator capture was needed.
- **Credentials are never shown.** The sign-in screenshot with the demo access code is excluded; only the public Amplify URL appears in the closing.
- **No speedup claim.** Render time for v2 was about 20 minutes on this machine; no comparison is claimed.
- **V1 backup kept.** `video-production/output/Blanket_Run_v1_backup.mp4` is the previous 2:58 cut, kept only for reference; `video/output/Blanket_Run_Final.mp4` is the new v2 film.

## Final quality-control checklist

- [x] Runtime within approved 3:30 limit — measured 208.341s.
- [x] 1920×1080, 16:9, 30 FPS — confirmed by ffprobe.
- [x] H.264 + AAC stereo 48 kHz — confirmed by ffprobe.
- [x] Complete streams — ffprobe reads full video/audio; 13 frames extracted across the encoded file.
- [x] Real app screens and real icon used — coordinator screenshots + deployed captures + official `volunteer_activism` icon.
- [x] All 11 approved additions implemented.
- [x] Subtitles throughout — generated from word boundaries; safe zone verified in stills and encoded frames.
- [x] Dead air removed — scene durations follow narration duration; phases rescaled to scene ends.
- [x] No fabricated live ETA changes, allocation results, 403s or WebSocket events — each is either recorded data, solver output labelled as simulated, or an illustration labelled as such.
- [x] No credentials or access codes shown.
- [x] Benchmarks clearly separated (smoke vs dev) with holdout caveat.
- [x] NSS figures attributed to the survey; no invented sample size.
- [x] Closing includes live app URL `https://main.d2n06frn843j2w.amplifyapp.com`.
- [ ] Audio balance not verified by ear.
- [ ] Full 3:28 not watched in a GUI player by the agent (frames were inspected instead).

## Differences from the suggested toolchain

- **Voice:** Edge neural TTS (`en-US-AndrewNeural`) instead of ElevenLabs, because no ElevenLabs API key was available; plus the real recorded Amazon Polly clip for the Hindi confirmation.
- **Cinematic footage:** Existing/generated project winter photography; no external stock footage.
- **Screen recording:** User-supplied coordinator screenshots + deployed app captures, not OBS video recordings. Interaction sequences are labelled animations.
- **Music/SFX:** Original synthesized tracks by `scripts/make_music.py`; no third-party licensing.
- **Subtitles:** Burned in (not a separate SRT file) using Edge TTS word-boundary timing; `src/captions.json` is retained as source data.
