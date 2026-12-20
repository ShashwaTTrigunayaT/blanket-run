# Blanket Run

**When a shelter's needs change on a cold night, the delivery plan adjusts and nothing is promised twice.**

Winter relief coordination platform built for **Winter Hacks 2026** (Dec 17–20, 2026) on AWS (`ap-southeast-2`). Helps student volunteer groups (e.g. NIT Raipur NSS) track donated blankets, jackets, and perishable food, route scarce stock to the highest-urgency shelters and street animal spots via min-cost flow, and claim pickups atomically with zero double-booking.

---

## Live Deployment (`ap-southeast-2`)
- **Frontend (AWS Amplify Hosting):** https://main.d2n06frn843j2w.amplifyapp.com
- **HTTP API (API Gateway v2):** `https://dh7nm2hbg6.execute-api.ap-southeast-2.amazonaws.com`
- **WebSocket API (API Gateway v2):** `wss://47hvi8opk9.execute-api.ap-southeast-2.amazonaws.com/prod`
- **Coordinator Access Code (demo):** `blanket2026`

---

## Architecture (AWS Serverless)

```text
React + Tailwind (AWS Amplify Hosting)
   │  REST (HTTP)                          ▲  WebSocket (live push)
   ▼                                       │
API Gateway (HTTP API)              API Gateway (WebSocket API)
   │                                       ▲
   ├──► Lambda: ApiFunction                │
   │       │  TransactWriteItems           │
   │       ▼                               │
   │    DynamoDB (10 Tables) ──Streams──► Lambda: BroadcastFunction
   │       ▲
   ├──► Lambda: Planner (networkx.min_cost_flow + PLANNER_LOCK)
   ├──► Lambda: AutoReleaseFunction (EventBridge 1-min schedule)
   ├──► Lambda: EscalationFunction ◄── Step Functions (EscalationStateMachine)
   ├──► Lambda: WeatherForecastFunction (EventBridge 6-hr Open-Meteo check)
   └──► Lambda: IntakeFunction (Amazon Transcribe hi-IN + Bedrock / Gemini)
           ▲
           ├── S3 VoiceBucket (Hindi audio notes & donation pile photos)
           ├── Cognito UserPool + Amazon Verified Permissions (Cedar RBAC)
           └── Amazon Polly (hi-IN spoken shelter confirmations)
```

---

## Implemented Levels (Levels 1–14 End-to-End)
- **Level 1 — Atomic Claims & Stock/Needs Safety:** `DynamoDB.TransactWriteItems` across `Pickups`, `Stock`, `Needs`, and `Idempotency` (4-op transaction with `TransactionConflict` jitter retry and `409 Conflict` on lost races).
- **Level 2 — Min-Cost Flow Matching Engine:** `networkx.min_cost_flow` per `itemType`, routing scarce stock by `(priorityScore, people > animals, distance)` while ignoring expired food (`expiresAtEpoch <= now + 3600`).
- **Level 3 — Live Replanning & WebSockets:** `PLANNER_LOCK` serialized replanner + DynamoDB Streams pushing `PLAN_REPLANNED`, `PICKUP_UPDATED`, `DRAFT_CREATED`, and `REPORT_CREATED` to connected browsers.
- **Level 4 — Bilingual Intake Agent:** Parses Hindi (Devanagari), Hinglish, and English messages into pending coordinator drafts without modifying live stock/needs or guessing missing fields (`missingFields`).
- **Level 5 — Concurrency Stress Test:** Verified live against API Gateway + Lambda + DynamoDB (`tests/stress/stress_claim.py`): `50` simultaneous claims → **`1` winner (`200 OK`), `35` rejected (`409`), `0` overbooked, `0` `500` errors** (`14` `503`s from the Free-tier `10` Lambda concurrency cap).
- **Level 6 — Auto-Release of Stale Claims:** EventBridge 1-minute schedule (`AutoReleaseFunction`) atomically cancels uncollected claims after `CLAIM_TIMEOUT_SEC` and triggers a replan.
- **Level 7 — Waiting-Time Priority:** Needs accumulate up to `+2` waiting bonus (`1` per unmet day) in `priorityScore`.
- **Level 8 — Hindi Voice Notes:** Presigned S3 upload + Amazon Transcribe (`hi-IN`) → structured intake draft.
- **Level 9 — Sign-In & Cedar RBAC:** Amazon Cognito (`UserPool`, `coordinator` / `volunteer` / `shelter` groups) + Amazon Verified Permissions (`PolicyStore` with Cedar policies) + Quick Access fallback.
- **Level 10 — Unclaimed Pickup Escalation:** AWS Step Functions (`EscalationStateMachine`) sends `PICKUP_REMINDER` and escalates `PICKUP_ESCALATED` to coordinators over WebSockets & browser Web Push.
- **Level 11 — Cold-Night Forecast Priority Boost:** EventBridge 6-hour schedule (`WeatherForecastFunction`) checks Open-Meteo and boosts active need `priorityScore` on cold nights (`<= 10°C`).
- **Level 12 — Donation Pile Photo Count:** Presigned S3 photo upload + Amazon Bedrock Vision (`converse`) → pending `stock_offer` draft.
- **Level 13 — Spoken Hindi Shelter Confirmation:** Amazon Polly (`Kajal` / `Aditi` `hi-IN`) synthesizes spoken delivery confirmations for shelters.
- **Level 14 — Live Volunteer Tracking & ETA:** Consent-based `watchPosition` GPS sharing (`SharingTable`, `LocationsTable` with TTL), Haversine ETA, interactive Leaflet + OSRM road map, and bilingual Shelter ETA.

---

## Verification & Evaluation Results

### Unit Tests (`tests/unit/`)
- **14/14 passed** (`pytest tests/unit/ -v`):
  - `test_planner.py` (**5/5**): `T1` enough stock, `T2` short stock mixed urgencies, `T3` expired food ignored, `T4` overclaim preservation, `T5` equal-distance waiting-time tiebreak.
  - `test_auth_rbac.py` (**4/4**): Volunteer/Shelter RBAC restrictions, Cognito JWT group extraction, and Verified Permissions `ALLOW`/`DENY` enforcement.
  - `test_escalation.py` (**3/3**): Step Functions `remind` / `alert` escalation flow.
  - `test_tier2_features.py` (**2/2**): Cold-night weather boost & warm-night no-op.

### Level 4 Intake Agent Evaluation (`tests/eval/run_eval.py`)
- **15-Case Smoke Benchmark (`Start.md`):** **`15/15` (100%)** — including abstain cases (`09`, `10`, `11`, `15`).
- **70-Message Dev Evaluation (`survey/survey_dev_70.json`):** **`51/70` (`72.9%` strict 4-field exact match)**:
  - **By Intent:** `stock_offer` `12/13`, `need` `21/32`, `spot_report` `6/11`, `pickup_update` `10/12`, `unclear` `2/2`
  - **By Language:** `Hinglish` `39/52`, `English` `7/12`, `Devanagari` `5/6`
- *(30-message holdout preserved separately in `survey/survey_holdout_30.json`.)*

### Survey Dataset & NSS Validation Notes
- `survey/survey.json` contains 100 winter-drive coordination messages collected and labelled by the team (`persona_name` stripped from public copy).
- Ground-checked with an NIT Raipur NSS volunteer survey (`2–4` coordinators, `10–25` volunteers/night, `5–10` blankets/trip, top pain point: last-minute shelter/spot need changes).

---

## Local Setup & Commands

```powershell
# Backend unit tests (all 14 tests)
.\.venv\Scripts\pytest.exe tests\unit\ -v

# Fast SAM build & deploy (with shared DepsLayer)
sam build --build-dir .aws-sam\build_layer --cached --parallel
sam deploy --template-file .aws-sam\build_layer\template.yaml --stack-name blanket-run --region ap-southeast-2 --capabilities CAPABILITY_IAM --resolve-s3 --no-confirm-changeset

# Stress test (Level 5)
.\.venv\Scripts\python.exe tests\stress\stress_claim.py https://dh7nm2hbg6.execute-api.ap-southeast-2.amazonaws.com

# Intake eval (Level 4)
.\.venv\Scripts\python.exe tests\eval\run_eval.py https://dh7nm2hbg6.execute-api.ap-southeast-2.amazonaws.com --all70

# Frontend local dev
cd frontend
npm install
npm run dev
```

---

## Attribution & Licenses
- **AI Coding & Design Tools Used:** Antigravity AI coding assistant (Google DeepMind) and **Google Stitch** (UI design mockups in `User Interface/`, regenerated into React/Tailwind after Dec 17, 8:00 AM IST).
- **Open-Source Libraries & Assets:**
  - Backend: `boto3` (Apache-2.0), `networkx` (BSD-3-Clause), `requests` (Apache-2.0), `pytest` (MIT)
  - Frontend: `react` & `react-dom` (MIT), `vite` (MIT), `tailwindcss` (MIT), `Noto Sans` (OFL-1.1), `Material Symbols Outlined` (Apache-2.0)
