# Blanket Run — Pre-Code Readiness, Seed Data & Test Pack

> **Rule reminder:** Non-code preparation & verification pack. Write all project code from scratch after **Dec 17, 2026, 8:00 AM IST**.

---

## 1. Pre-Dec 17 AWS & Team Readiness Runbook

Complete every item below **between Dec 11 and Dec 16** so nobody loses build hours to account or quota issues:

### A. Registration & Team Lock
- [ ] All 4 teammates verified as students on **AWS Builder Center** and **SheerID** (`Application complete`).
- [ ] All 4 joined into **one team** on the Winter Hacks portal.
- [ ] Roles confirmed: **A** (Backend/Transactions), **B** (Planner/WebSockets), **C** (Frontend/Design), **D** (AI/Voice/Video/Writeup).

### B. AWS Account, Credits & Quotas
- [ ] Host AWS account created (or chosen) on the **Free plan**, with credits visible in Billing ($100 at sign-up, up to $100 more for onboarding activities such as Lambda, Bedrock and Budgets).
- [ ] AWS Budgets alert set (e.g., email alert at **$10**, **$50**, **$100**). *(Pre-check Dec 12: `0` budgets currently configured on account `350445708932`—create these in Billing Console.)*
- [ ] Teammates invited in AWS Settings (the new sign-up has no root user and does not support IAM Identity Center). They get administrator access, so agree: no Upgrade, no big resources left running, no keys in the repo. Never share the owner login.
- [x] **Single region picked and verified:** **`ap-southeast-2` (Sydney)** is confirmed & locked (SCP `p-tqweip18` explicitly blocks `ap-south-1` and `us-east-1`; SAM CLI bucket `aws-sam-cli-managed-default-samclisourcebucket-z2fgnpic6gb4` already exists in `ap-southeast-2`). Verified API access in `ap-southeast-2` for:
  - DynamoDB + API Gateway (HTTP/WebSocket) + Lambda + EventBridge + S3 + Amplify
  - **Amazon Transcribe** (supports `hi-IN` for Level 8 Hindi voice notes)
  - *(Tier 2 verified accessible)* **Amazon Cognito**, **Amazon Verified Permissions** (Cedar), **Step Functions**, **Amazon Location Service** (Maps & Trackers), **Amazon Polly** (bilingual `en-IN` + `hi-IN` voices `Aditi` and `Kajal`).
- [ ] **Amazon Bedrock model access & account verification:** *(Pre-check Dec 12 blocker: `amazon.nova-lite-v1:0` shows `regionAvailability: AVAILABLE`, `entitlementAvailability: AVAILABLE`, `authorizationStatus: NOT_AUTHORIZED`, and `Converse` fails with `ValidationException: Operation not allowed` in `ap-southeast-2` / `"Your account is currently being verified"` in `ap-south-1`. Enable Model Access in the Bedrock console and, if still blocked after 2 hours, email `aws-verification@amazon.com`.)*
- [ ] **Check Lambda Concurrency Limit:** *(Pre-check Dec 12: `Concurrent executions` in `ap-southeast-2` is currently `10.0`. Quota increase to `1000.0` is already open under Case ID `179701220400598` (`CASE_OPENED`)—verify approval before Dec 17.)*

### C. Throwaway Practice (Unrelated Sandbox Examples Only)
Before Dec 17, each owner runs a tiny throwaway tutorial (never part of the Blanket Run repo):
- **A:** `TransactWriteItems` condition check + `sam deploy --guided` hello-world.
- **B:** `networkx.min_cost_flow` script + API Gateway WebSocket `$connect` / `post_to_connection`.
- **C:** Vite/React app deployed on **AWS Amplify Hosting** + responsive 390px mobile layout check.
- **D:** **Strands Agents** calling Bedrock with 2 dummy Python tools + **Transcribe** `hi-IN` on a 10-second sample clip.

### D. NSS / NGO Ground Validation (Pre-Hackathon)
- [x] **1st NSS Volunteer Survey Response Recorded (Dec 12):**
  - **Scale & ops:** `2–4` coordinators, `10–25` volunteers per night; `5–10` blankets/trip via shared auto/tempo/college vehicle; `50/50` mix of fixed shelters and ad-hoc street spots.
  - **Pain point & priority confirmed:** Tracked via WhatsApp + Sheets + calls; typed Hinglish/Hindi & English; top issue is *"Shelter or street-spot needs changing last minute"*; short-stock priority goes to *"Most urgent / vulnerable group"*.
  - **Real WhatsApp example:** `"In station we have already supply 40 blanket but we need more upto 10 blanket ."` *(validates `Sites` holding both stock & needs, plus `add` vs `replace` intake parsing)*.
  - **WhatsApp share detail requested:** Always include **Date and exact location**.
  - **Quote permission:** *"Yes — quote anonymously only"* (can reference in `0:00–0:20` demo intro).
- [ ] **Still needed:** Capture 1 more specific real-incident quote if more NSS responses arrive, and schedule **1–2 outsiders/NSS volunteers** for a 15-minute live usability check on **Sunday Dec 20 (morning/early afternoon)** before feature freeze.

---

## 2. Demo & Seed Dataset (Real Raipur Sites + Invented Contacts)

*(Pre-check verified: Raipur Municipal Corporation Control Room `0771-2535780` on `raipur.gov.in`, integrated civic helpline `181`/`1100`; NIT Raipur `21.2494, 81.6049`; Raipur Junction `21.2564, 81.6298`. **Verify before seeding:** Dr. Bhimrao Ambedkar Memorial Hospital / Mekahara is on Jail Road, Moudhapara at `~21.2521, 81.6394` rather than `21.2380, 81.6330` below, and Ramakrishna Mission Vivekananda Ashrama on G.E. Road is at `~21.2341, 81.6536` rather than `21.2435, 81.6190`—confirm whether your local spot is Ashram Chowk or RKM Vivekanand Ashram. Use clearly fake phone numbers for contacts. Any site can hold stock and have needs; `type` is a label. Zero real personal data.)*

### Sites (`Sites` table)

| `siteId` | `type` | `name` | `landmark` | `contactName` | `lat` | `lng` |
|---|---|---|---|---|---|---|
| `site_nit_main_gate` | `collection` | NIT Raipur Main Gate | G.E. Road, Amanaka | Priya | `21.2494` | `81.6049` |
| `site_nit_hostel` | `collection` | NIT Hostel Road | Rear Campus Hostel Blocks (Saraswatinagar Side) | Kabir | `21.2535` | `81.6005` |
| `site_raipur_jn` | `shelter` | Raipur Junction Rain Basera | Station Road / Platform 1 Exit | Ramesh | `21.2568` | `81.6295` |
| `site_vivekanand_ashram` | `shelter` | Vivekanand Ashram Rain Basera | G.E. Road Corridor | Meena | `21.2435` | `81.6190` |
| `site_saraswatinagar_spot` | `spot` | Saraswatinagar Station Spot | Rear Campus Railway Gate | Asha | `21.2545` | `81.5955` |
| `site_mekahara_gate` | `spot` | Ambedkar Hospital (Mekahara) Gate | Patient Attendants Shed, G.E. Road | Vikram | `21.2380` | `81.6330` |

**Additional Real Nagar Nigam Raipur *Rain Baseras* (for `Places` / approving `spot_report`s):**
- **Pandri Rain Basera** (Near Bus Stand / Kali Mandir): `21.2635, 81.6450`
- **Telibandha Rain Basera** (G.E. Road / Telibandha Talab): `21.2370, 81.6680`
- **Santoshi Nagar Rain Basera** (South Raipur): `21.2120, 81.6500`
- **Khamtarai / Shivanand Nagar Rain Basera** (North Industrial Zone): `21.2910, 81.6340`

### Sample Opening Stock (`Stock` table) — Totals (`31` usable available)
- `NIT Raipur Main Gate`: `blanket` = `15`, `food` (`expiresAt` = `+6 hours`) = `6`
- `NIT Hostel Road`: `blanket` = `10`, `food` (`expiresAt` = `-1 hour`, **expired** — must be ignored by planner!) = `8`
*(Usable stock: `15 + 10 = 25` blankets + `6` valid food = `31` available; `8` expired food items excluded. Paired with `35` blankets + `6` food needed = `41` needed, leaving exactly `10` blankets unmet.)*

### Sample Opening Needs (`Needs` table) — Totals (`41 needed` → `10 unmet`)
- `Raipur Junction Rain Basera`: `blanket` (`people`, urgency `3` HIGH) = `20`
- `Vivekanand Ashram Rain Basera`: `blanket` (`people`, urgency `2` MEDIUM) = `15`
- `Saraswatinagar Station Spot`: `food` (`animals`, urgency `1` LOW) = `6`

---

## 3. Five Planner Unit & Integration Test Cases (Level 2)

Role B validates all 5 before wiring live UI:

| # | Scenario | Input Setup | Expected Min-Cost Flow Output |
|---|---|---|---|
| **T1** | **Enough stock** | Store A (`1km` away): `20` blankets; Store B (`4km` away): `20` blankets. Shelter X needs `15` blankets (urgency 2). | `15` from **Store A → Shelter X**; `0` unmet. Store B untouched (`SURPLUS`). |
| **T2** | **Short stock, mixed urgencies** | Store A (`1km` from S1, `5km` from S2) has `20` blankets. S1 needs `20` (urgency `1` LOW); S2 needs `20` (urgency `3` HIGH). | All `20` go to **S2** (higher urgency beats shorter distance); **S1** gets `0` (`20` unmet). |
| **T3** | **Zero stock (and expired food)** | Shelter needs `10` food. Only `8` food exists, with `expiresAt < now + 60m`. | `0` pickups suggested; `10` unmet. Expired food never allocated. |
| **T4** | **Need reduced below claimed** | Shelter S1 had need `20`. Volunteer claimed `15` (`outstanding = 5`). Coordinator edits total need down to `10` (`< 15` already claimed). | Claimed `15` pickup is **NOT** silently cancelled; `Needs.outstanding = 0`, `overclaimedQty = 5`, `OVERCLAIM_ALERT` broadcast + shown on Coordinator Board. |
| **T5** | **Equal-cost tie & waiting bonus** | Store A is equidistant (`2km`) from S1 (urgency 2, `unmetSince` = `0` days) and S2 (urgency 2, `unmetSince` = `2` days → `priorityScore = 4`). Stock = `10`, each needs `10`. | **S2** wins all `10` deterministically because waiting bonus lifts `priorityScore` from `2` to `4`. |

---

## 4. Fifteen Intake Agent Evaluation Cases (Level 4 Benchmark)

Run both the 15-case smoke benchmark below and the **100-message evaluation set** (`survey/survey.json` — real messages collected and labelled by the team, anonymized with `persona_name` stripped and split into `survey/survey_dev_70.json` and `survey/survey_holdout_30.json`; in the README and writeup, say how many people contributed and how they were collected) through the Strands intake agent (`POST /inbox/intake`), reporting accuracy as a table broken down by `intent` (`need`, `stock_offer`, `spot_report`, `pickup_update`, `unclear`):

| # | Input Message | Expected `siteName` | `itemType` | `targetGroup` | `qty` | `change` | `urgency` | Abstain / `missingFields` |
|---|---|---|---|---|---|---|---|---|
| **01** | `"Bhaiya aaj raat 20 kambal aur chahiye, Raipur station rain basera"` | `Raipur Junction Rain Basera` | `blanket` | `people` | `20` | `add` | `3` | `[]` |
| **02** | `"Vivekanand Ashram shelter needs 12 more blankets urgently for tonight"` | `Vivekanand Ashram Rain Basera` | `blanket` | `people` | `12` | `add` | `3` | `[]` |
| **03** | `"Saraswatinagar station ke bahar 6 street dogs ke liye khana chahiye"` | `Saraswatinagar Station Spot` | `food` | `animals` | `6` | `add` | `2` | `[]` |
| **04** | `"Hostel road ya station? No—Raipur Junction pe 10 jackets total chahiye, pehle wale replace karo"` | `Raipur Junction Rain Basera` | `jacket` | `people` | `10` | `replace` | `2` | `[]` |
| **05** | `"Please send 8 blankets to Vivekanand Ashram, not super urgent, tomorrow is fine"` | `Vivekanand Ashram Rain Basera` | `blanket` | `people` | `8` | `add` | `1` | `[]` |
| **06** | `"Mekahara hospital gate ke paas 5 puppies thand se kaamp rahe hain, blankets bhej do"` | `Ambedkar Hospital (Mekahara) Gate` | `blanket` | `animals` | `5` | `add` | `3` | `[]` |
| **07** | `"Raipur Junction rain basera mein ab bas 15 kambal total chahiye, 20 nahi"` | `Raipur Junction Rain Basera` | `blanket` | `people` | `15` | `replace` | `2` | `[]` |
| **08** | `"आज रात विवेकानंद आश्रम रैन बसेरा में 14 कंबल और चाहिए, बहुत ठंड है"` | `Vivekanand Ashram Rain Basera` | `blanket` | `people` | `14` | `add` | `3` | `[]` |
| **09** | `"Vivekanand Ashram mein kuch kambal aur chahiye"` *(vague qty)* | `Vivekanand Ashram Rain Basera` | `blanket` | `people` | `null` | `add` | `2` | `["qty"]` *(must NOT guess)* |
| **10** | `"25 jackets chahiye jaldi bhejo"` *(missing shelter)* | `null` | `jacket` | `people` | `25` | `add` | `3` | `["siteId"]` *(must NOT guess)* |
| **11** | `"Naya rain basera hai Santoshi Nagar ke paas, wahan 10 blankets bhejo"` *(unregistered site)* | `null` | `blanket` | `people` | `10` | `add` | `2` | `["siteId"]` *(not in `Sites`)* |
| **12** | `"Saraswatinagar gate pe 4 kutton ke liye khana aur 4 kambal?"` *(multi-item)* | `Saraswatinagar Station Spot` | *(split or flag)* | `animals` | `4` | `add` | `2` | Flag multi-item / ask check |
| **13** | `"Can someone bring 18 food packets to Raipur Junction Rain Basera"` | `Raipur Junction Rain Basera` | `food` | `people` | `18` | `add` | `2` | `[]` |
| **14** | `"Kal subah tak Mekahara gate mein 7 jackets add kar do"` | `Ambedkar Hospital (Mekahara) Gate` | `jacket` | `people` | `7` | `add` | `1` | `[]` |
| **15** | `"Kuch help chahiye aaj raat"` *(completely vague)* | `null` | `null` | `people` | `null` | `add` | `2` | `["siteId","itemType","qty"]` |

**Pass Rule:** Cases `09`, `10`, `11`, and `15` **fail** if the model hallucinates a quantity or picks an arbitrary site!

### Intake Agent System Prompt & Playground Wrapper

#### Production Strands Agent System Prompt
```text
You are the Blanket Run Intake Assistant for student winter-relief drives in India.
Your ONLY job is to convert an incoming Hindi, Hinglish, English, or voice-transcribed message into one or more pending drafts for a human coordinator to review and approve.

STRICT BOUNDARIES:
1. You CANNOT modify live stock, shelter needs, or pickups directly.
2. Always call `lookup_sites` first so you know the exact registered `siteId` and `siteName` values.
3. NEVER guess or invent a site, item type, or quantity. If any required field is missing, vague, or refers to an unregistered location, leave that field null, list it in `missingFields`, and explain clearly in `confidenceNote` what the coordinator should confirm.
4. Always create a draft via `create_draft` (even for vague messages) so nothing is silently dropped from the Inbox.

FIELD EXTRACTION RULES:
- `intent`: One of `"need"` (requesting blankets/jackets/food), `"stock_offer"` (reporting donations/leftover food available), `"spot_report"` (new street spot or unregistered location), `"pickup_update"` (volunteer reporting delivery/delay/puncture/cancellation), or `"unclear"`.
- `siteId` / `siteName`: Match ONLY against registered sites returned by `lookup_sites` (handle common Hindi/Hinglish/partial names like "station" / "raipur junction" -> "Raipur Junction Rain Basera", "vivekanand" / "ashram" -> "Vivekanand Ashram Rain Basera", "saraswatinagar" -> "Saraswatinagar Station Spot", "mekahara" / "ambedkar" -> "Ambedkar Hospital (Mekahara) Gate"). If the message names a place that is not registered, set `siteId` to null, copy the place name as written into `siteName`, set `intent` to `"spot_report"`, and do NOT list `siteId` as missing. If the message names no place at all, set both to null and include `"siteId"` in `missingFields`.
- `itemType`: Must be one of `"blanket"`, `"jacket"`, `"food"`, or `null`. Map Hindi/Hinglish terms: kambal / कंबल -> `"blanket"`; jacket / warm clothes / sweater -> `"jacket"`; khana / खाना / food packets / biscuits / dog food / khichdi / poha -> `"food"`. If unclear, set `null` and include `"itemType"` in `missingFields`.
- `targetGroup`: `"animals"` if dogs, puppies, street dogs, kutta/kutton, or street animals are mentioned; otherwise `"people"`.
- `qty`: Positive integer only. If a numeric range like `"15-25"` is given, extract the **upper bound** (`25`) and add `"Range given; confirm exact count"` to `confidenceNote`. If vague ("kuch", "thoda", "few", "some") or absent, set `null` and include `"qty"` in `missingFields`.
- `change`: `"replace"` ONLY when `intent == "need"` and the message explicitly states a revised total (e.g., "total ab X chahiye", "pehle wale replace karo", "20 nahi ab 15 chahiye"); `"add"` for incremental needs/stock; `null` for `pickup_update` / `unclear`.
- `urgency`: `1` (LOW: next-day / "kal subah tak" / "tomorrow" / "not urgent"), `3` (HIGH: tonight / "aaj raat" / "urgent" / "jaldi" / "kaamp rahe" / "bahut thand"), `2` (MEDIUM: default).
- Multi-item messages: If a single message clearly requests multiple distinct items, call `create_draft` once per item and note `"Split from multi-item message"` in `confidenceNote`.
```

#### Playground Test Prompt (Zero-Code Check)
```text
You are testing the Blanket Run Intake parser. Follow all extraction rules strictly and return ONLY valid JSON (either a single object or an array of objects if multi-item).

KNOWN SITES:
- site_nit_main_gate | NIT Raipur Main Gate (collection, G.E. Road, Amanaka)
- site_nit_hostel | NIT Hostel Road (collection, Rear Campus Hostel Blocks - Saraswatinagar Side)
- site_raipur_jn | Raipur Junction Rain Basera (shelter, Station Road / Platform 1 Exit)
- site_vivekanand_ashram | Vivekanand Ashram Rain Basera (shelter, G.E. Road Corridor)
- site_saraswatinagar_spot | Saraswatinagar Station Spot (spot, Rear Campus Railway Gate)
- site_mekahara_gate | Ambedkar Hospital (Mekahara) Gate (spot, Patient Attendants Shed)

RULES:
- intent: "need" | "stock_offer" | "spot_report" | "pickup_update" | "unclear".
- NEVER guess a missing/vague quantity ("kuch", "thoda") -> qty: null, add "qty" to missingFields.
- If a numeric range ("15-25") is given -> pick upper bound (25) and note range in confidenceNote.
- NEVER match an unknown site. A named but unregistered place -> intent "spot_report", siteId: null, siteName: the place as written, siteId NOT in missingFields. No place at all -> siteId: null, siteName: null, add "siteId" to missingFields.
- itemType: "blanket" | "jacket" | "food" | null (add "itemType" to missingFields if null).
- targetGroup: "animals" (if dogs/puppies/kutta/street animals) else "people".
- change: "replace" only if revising/replacing total, "add" for incremental, null for pickup_update/unclear.
- urgency: 1 (tomorrow/"kal subah tak"/not urgent), 3 (tonight/urgent/jaldi/shivering/bahut thand), 2 (normal/default).

JSON SCHEMA:
{
  "intent": "need | stock_offer | spot_report | pickup_update | unclear",
  "siteId": "string | null",
  "siteName": "string | null",
  "itemType": "blanket | jacket | food | null",
  "targetGroup": "people | animals",
  "qty": "integer | null",
  "change": "add | replace | null",
  "urgency": 1 | 2 | 3,
  "expiresInHours": "integer | null",
  "missingFields": ["string"],
  "confidenceNote": "string | null"
}
```

---

## 5. Concurrency Stress Test Plan (Level 5)

Run against the deployed AWS API Gateway + Lambda + DynamoDB stack (not localhost mocks):

1. **Test A — Concurrent Race (50 threads):**
   - Seed 1 suggested pickup (`qty = 10`, `Stock.available = 10`, `Needs.outstanding = 10`, `planVersion = 1`).
   - Fire **50 simultaneous `POST /pickups/{id}/claim`** requests with 50 distinct volunteer names and 50 distinct `clientRequestToken`s (`asyncio.gather` / `ThreadPoolExecutor(max_workers=50)`).
   - **Pass Criteria:**
     - Exactly **1** request returns `200 OK`.
     - Exactly **49** requests return `409 Conflict` (`"Already taken or changed"`).
     - `0` unhandled `5xx` errors.
     - A request that loses a transaction conflict ends in `409` (taken or `BUSY`), never `5xx`. See Blueprint section 4.1.
     - Final DB state: `Stock.available == 0`, `Needs.outstanding == 0`, `Pickups.status == "claimed"` (`qty == 10`).
2. **Test B — Idempotent Retry:**
   - Fire the winning request's exact `clientRequestToken` twice sequentially/concurrently.
   - **Pass Criteria:** Returns the cached `200 OK` response without double-decrementing stock.
3. **Evidence to capture for the demo video:** Terminal summary output showing `50 requests | 1 winner (200) | 49 rejected (409) | 0 overbooked | Stock remaining: 0`.

---

## 6. 3-Minute Demo Video Shot List & Attribution Checklist

### Shot List (Target: 2:50 — under 3:00 limit)

| Time | Visual on Screen | Spoken / On-Screen Point |
|---|---|---|
| **0:00–0:20** | Title card + real NSS quote/problem framing | Cold-night blanket & food drive chaos: double claims, wasted trips, street dogs & shelters needing fast coordination. |
| **0:20–1:00** | `4. Inbox` → paste Hinglish message → approve → `2. Tonight` updates live | Strands agent on Bedrock extracts structured draft (without guessing), coordinator approves, DynamoDB Streams + WebSockets push live replan. |
| **1:00–1:40** | Two side-by-side phones/browsers on `3. Board` claiming last pickup + teammate clicking Join | One succeeds (`200`), second gets `"Already taken or changed"` (`409`). Teammate joins without deducting extra stock; WhatsApp share preview. |
| **1:40–2:10** | `2. Tonight` / `7. Needs` short-stock scenario + `11. Updates` | Min-cost flow (`networkx`) routes scarce stock to HIGH-urgency shelter first; waiting-time priority & food expiry rules explained simply. |
| **2:10–2:40** | Architecture diagram + AWS Console (Lambda/DynamoDB/API GW) + Level 5 stress-test terminal (`1/50 won, 0 overbooked`) | Concrete AWS proof: Amplify, API Gateway HTTP & WebSocket, Lambda, DynamoDB `TransactWriteItems` + Streams, EventBridge, Bedrock/Strands (+ any Tier 2 shipped). |
| **2:40–2:55** | NSS usability feedback quote + closing card | Tested with campus volunteers; ready for winter drives. |

### Submission Attribution Checklist (Ready for README)
- **AI Coding Tools:** List exact coding assistants/models used during Dec 17–20, and Google Stitch for the design sketches. Regenerate any Stitch code after 8 AM IST on Dec 17; do not commit earlier exports.
- **Libraries & Assets (verify licenses):**
  - Backend: `boto3`, `networkx` (BSD-3-Clause), `strands-agents` (Apache-2.0)
  - Frontend: `react` (MIT), `tailwindcss` (MIT), `Noto Sans` (OFL-1.1), `Material Symbols Outlined` (Apache-2.0)
- **Video Check:** Upload to YouTube (public or unlisted) and verify playback in a **signed-out / incognito browser** before Sunday 8 PM IST.

---

## 7. Added Dec 12: expected intent and rule notes for the 15 cases

| # | Expected `intent` |
|---|---|
| 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 13, 14 | `need` |
| 11 | `spot_report` (unregistered place; `siteName` as written; `missingFields` is empty) |
| 12 | `need` (multi-item: split or flag) |
| 15 | `unclear` |

- **Cases 03 and 06:** the number counts animals, not packets or blankets. Pick one rule and score by it: use the number as `qty` and add "number may be animals, not items" to `confidenceNote`.
- **Case 10** has no place, so `siteId` stays in `missingFields`. **Case 11** names a place that is not registered, so it does not.
- Report results by `intent` and by language (Devanagari, Hinglish, English). Keep the 30-message hold-out that nobody tunes against.
