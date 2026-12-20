# Blanket Run: build blueprint

Winter Hacks, Dec 17 (8 AM IST) to Dec 20 (midnight IST), 2026. Team of 4.

> This is a design only. Write all project code from scratch after the clock starts.
>
> **Dec 12 note:** sections 1 to 12 are the original plan. Where they disagree with the Pre-Code Technical Specification further down, the specification wins (see "Corrections and open decisions" at the end).

## 1. Problem and users

Volunteer groups collect blankets and jackets, but stock, shelter needs and pickups change faster than a chat group or spreadsheet can track. The result is double claims, wasted trips and unmet needs.

| User | Needs to |
|---|---|
| Coordinator | Record stock and needs, approve requests, see what is unmet |
| Volunteer | See open pickups, claim one, mark it delivered |
| Shelter contact | Report a need by message (the coordinator pastes it in) |

**One-line pitch:** when a shelter's needs change on a cold night, the delivery plan adjusts and nothing is promised twice.

### What the NSS experience showed

Source: a team member who volunteered in NSS at NIT Raipur in first and second year. This is one person's account, to be checked with current members.

| Finding | Effect on the product |
|---|---|
| Drives covered people and street dogs | Needs say whether they are for people or animals |
| Stock was recorded in paper diaries | Quick stock entry, one line per item |
| Needs came from members, students and regular shelter visits | "Report a spot" and scheduled visits |
| Updates ran through WhatsApp groups | "Share to WhatsApp" on each pickup |
| Students used their own vehicles | No route optimisation |
| Supplies were always short | Priority-based allocation is the heart of the product |
| Volunteers worked in teams | Several people can join one pickup |
| Food was distributed and programmes were run | Food item type, programme visits |
| Coordination was the most frustrating part | **Headline: everyone sees who is doing what, and what changed** |
| Messages were Hindi, English and mixed, mostly typed | Text intake first, voice after |

### Additions from these findings (core, build with levels 1 to 3)

| Addition | Owner | Done when |
|---|---|---|
| Report a spot: location, people or dogs, rough count, coordinator approves | A and C | An approved report appears as a need |
| Regular shelter visits and programme visits, with a schedule | A and C | Upcoming visits are listed with who is going |
| Team pickups: others can join a claimed pickup; coordinator can assign named people | A and C | Everyone on a pickup sees the same status |
| "What changed" feed, and notice to affected volunteers when a plan changes | B and C | A replan shows who is affected |
| Share a pickup to WhatsApp (share link with prefilled text) | C | The message opens with pickup details |
| Quick stock entry and food item type | C and A | A line is entered in under 10 seconds |

Joining a pickup does not reserve more stock. Only the first claim runs the stock transaction. Give food an expiry time and do not allocate expired food.

## 2. Scope, in build order

Finish and test each level before starting the next.

| Level | Feature | Done when |
|---|---|---|
| 1 | Stock, needs, claims, delivery status | Two browsers claim the same pickup and only one succeeds |
| 2 | Matching engine | Plan suggests pickups, and urgent shelters are served first when stock is short |
| 3 | Live replanning | A changed need updates open pickups on all screens without refresh |
| 4 | Message intake agent | A Hindi or English message becomes a draft request to approve |
| 5 | Stress test | Concurrent claims run with zero overbooking, results recorded |
| 6 | Auto-release of stale claims | An uncollected claim reopens after the time limit |
| 7 | Waiting-time priority | A shelter left unmet moves up the queue |
| 8 | Hindi voice notes | A recording becomes a draft request to approve |

If behind on Saturday, drop in this order: 8, 7, 6, 4, 3. Level 5 stays, since it proves level 1.

### Tier 2: advanced features

Start these only when levels 1 to 5 are deployed and passing. Build in this order.

| Level | Feature | AWS | Owner | Done when |
|---|---|---|---|---|
| 9 | Sign-in and permissions for coordinator, volunteer, shelter | Cognito, Cedar via Amazon Verified Permissions | A | A volunteer cannot approve a draft |
| 10 | Escalation of unclaimed urgent pickups: remind, then alert the coordinator | Step Functions, web push | A | An ignored pickup escalates on its own |
| 11 | Cold-night forecast raises priority, with the reason shown | EventBridge, Lambda, a weather API | B | A forecast drop changes the plan |
| 12 | Photo of a donation pile becomes a draft stock count | S3, image-capable model on Bedrock | D | A person corrects and approves the count |
| 13 | Spoken Hindi confirmation to the shelter | Amazon Polly (check Hindi voice in your region) | C and D | The shelter hears what is coming |
| 14 | Live volunteer tracking (consent per pickup) | API Gateway + Lambda, DynamoDB TTL, WebSockets (+ optional Amazon Location Service) | A, B, C | Volunteer shares location on pickup; coordinator & destination shelter see ETA/marker; stops on delivery |

Level 9 replaces the access code. Build it early on Saturday, since retrofitting sign-in late is risky.

**Out of scope:** route optimisation, turn-by-turn navigation, chat, payments, hardware. *(Optional map display only enters in Level 14 after Levels 1-5 pass.)*

## 3. Architecture

```
React app (Amplify Hosting)
   |  REST                          ^  WebSocket updates
   v                                |
API Gateway (HTTP API)       API Gateway (WebSocket API)
   |                                ^
   +--> Lambda: stock, needs, claims|
   |         |                      |
   |         v                      |
   |      DynamoDB --Streams--> Lambda: broadcast
   |         ^
   +--> Lambda: planner (min-cost flow)
   |
   +--> Lambda: intake (Strands agent --> model on Amazon Bedrock)
```

- Backend in Python, deployed with AWS SAM.
- Distances are straight-line, from latitude and longitude. No maps API.
- Coordinator actions need an access code checked on the server. Cognito is a stretch goal.
- Demo data: real public places in Raipur, invented people and contacts, and no personal data. See Start.md section 4 for the message test set.

## 4. Data model (DynamoDB)

Separate tables are easier to explain than a single-table design.

| Table | Key | Fields |
|---|---|---|
| Sites | siteId | type (collection or shelter), name, lat, lng |
| Stock | siteId, itemType | available |
| Needs | siteId, itemType | outstanding, urgency (1 to 3), updatedAt |
| Pickups | pickupId | fromSite, toSite, itemType, qty, status, volunteer, planVersion |
| Drafts | draftId | rawText, parsed request, status |
| Connections | connectionId | role, expiresAt |

Pickup status: `suggested -> claimed -> collected -> delivered`, or `cancelled`.

## 5. Claiming without double booking

A claim is one `TransactWriteItems` call:

1. Pickup: set to `claimed`, only if still `suggested` and the plan version matches.
2. Stock: subtract `qty`, only if `available >= qty`.
3. Need: subtract `qty` from `outstanding`, only if `outstanding >= qty`.

If any condition fails, nothing is written and the volunteer sees "Already taken or changed", with a refreshed list.

- Use a client request token so a retried request does not claim twice.
- Retry transaction conflicts a few times with a short random delay. Do not retry failed conditions.
- Cancelling a claim returns the quantities in another transaction, conditional on status still being `claimed`.

## 6. Matching engine

Solve one min-cost flow problem per item type. All quantities and costs are integers.

**Nodes**
- Each collection point supplies its `available` stock.
- Each shelter demands its `outstanding` need.
- A dummy "unmet" source supplies the total demand.
- A dummy "surplus" sink absorbs the total supply.

**Arcs**

| From | To | Cost per item |
|---|---|---|
| Collection point | Shelter | distance in units of 100 m |
| Collection point | Surplus | 0 |
| Unmet | Shelter | P x urgency |
| Unmet | Surplus | 0 |

Set `P` larger than the biggest distance cost. Then available stock is used before a need is left unmet, and when stock is short, higher urgency wins over shorter distance.

**Replanning**
- Claimed pickups stay fixed. Their quantities are already subtracted.
- Delete old `suggested` pickups, solve again, write new ones with the next `planVersion`.
- Run only one replan at a time (a conditional lock item). If changes arrive during a run, run once more afterwards.
- If a need drops below what is already claimed, flag it for the coordinator. Do not cancel silently.

`networkx.min_cost_flow` is a reasonable starting point.

**Test cases:** enough stock; short stock with different urgencies; zero stock; a need reduced after a claim; two equal-cost choices.

**Waiting-time priority**
- `priority = urgency + waiting bonus`, where the bonus is 1 for each full day a need stays unmet, up to 2.
- Use `P x priority` in place of `P x urgency`.
- Store `unmetSince` on each need and reset it when the need is met.

**Auto-release**
- A scheduled Lambda (EventBridge) finds claims not collected within the limit (2 hours; shorten it for the demo).
- It cancels each one with the same transaction as a manual cancel, only if status is still `claimed`, then replans.

## 7. Message intake agent

Input: `"Bhaiya aaj raat 20 kambal aur chahiye, Raipur station rain basera"`

Output draft:

```json
{"intent": "need", "shelter": "Raipur Junction Rain Basera", "itemType": "blanket", "qty": 20, "change": "add", "urgency": 3}
```

- The agent has one tool to look up known shelters and one to create a draft. It cannot change needs.
- The coordinator edits and approves every draft.
- If the shelter or quantity is unclear, leave it blank and ask. Never guess.
- Voice notes: upload to S3, transcribe with Amazon Transcribe (`hi-IN`), then use the same agent and approval step. Show the transcript beside the draft.
- Prepare 15 test messages (Hindi, English, mixed, vague) and record how many parse correctly.

## 8. Screens

1. **Coordinator board:** stock by site, needs with urgency, unmet total.
2. **Open pickups** (phone first): from, to, quantity, distance, claim button.
3. **My pickups:** collected and delivered buttons.
4. **Inbox:** paste a message, review the draft, approve.

## 9. Team split and schedule

| Role | Owns |
|---|---|
| A: Backend | Tables, claim and cancel transactions, auto-release, stress test |
| B: Matching and live updates | Planner, priority, replanning, WebSockets |
| C: Frontend | All screens, phone layout, design |
| D: AI and delivery | Agent, voice notes, user interviews, video, writeup |

In the first two hours on Thursday, agree the API requests, responses and table fields together, so nobody waits on anyone.

| Day | A: Backend | B: Matching | C: Frontend | D: AI and delivery |
|---|---|---|---|---|
| Thu 17 | SAM deploy, tables, stock and needs | Planner and test cases | App on Amplify, board and pickups with mock data | Text intake agent |
| Fri 18 | Claim transaction, clash test (level 1) | Planner wired to data, replanning | Connect real API, My pickups | Inbox flow, approval |
| Sat 19 | Auto-release | WebSockets, waiting priority | Live updates, polish | Voice notes, video script, first recording |
| Sun 20 | Stress test | Fixes | Usability test with an outsider | Final video and writeup |

Merge and deploy at least twice a day. Feature freeze Sunday noon, submit by 8 PM.

## 10. Before Dec 17 (no project code)

- [ ] All four register with their own accounts and verify student status. Join one team.
- [ ] Assign roles A to D. Each person practises their own services.
- [ ] Practise for tier 2: Cognito, Verified Permissions, Step Functions, web push, Polly.
- [ ] Decide which AWS account hosts the project and give each member their own IAM access.
- [ ] Create the AWS account, check credits, set a budget alert.
- [ ] Check that you can call a model on Bedrock in your region, and what it costs.
- [ ] Check your Lambda concurrency limit. New accounts can have a low one, which affects the stress test.
- [ ] Practise on throwaway examples: DynamoDB transactions, SAM deploy, WebSocket API, Amplify, Strands.
- [ ] Talk to current NSS friends. Confirm the findings, ask for one real incident, and ask permission to quote.
- [ ] Ask one or two of them to try the app on Sunday.
- [ ] Talk to an NGO or campus group that collects winter clothes. Note one real incident.

## 11. Demo video (under 3 minutes)

| Time | Show |
|---|---|
| 0:00-0:20 | The person and the cold-night problem, from a team member's NSS experience: coordination was the hard part |
| 0:20-1:00 | A message arrives, is approved, and the plan updates |
| 1:00-1:40 | Two phones claim the last stock for two teams, only one wins, teammates join |
| 1:40-2:10 | Short stock: the urgent shelter is served first |
| 2:10-2:40 | Architecture and stress test results, naming the AWS services |
| 2:40-2:55 | Who would use it and what is next |

## 12. Submission checklist

- [ ] Public repo with a README
- [ ] Demo video on YouTube (public or unlisted), checked in a signed-out browser, AWS visible
- [ ] Writeup: problem, build, where AWS fits
- [ ] AI coding tools listed
- [ ] Libraries and templates credited, with licences that allow their use

Check the official rules again before submitting: https://www.wemakedevs.org/aws/rules

---

# Blanket Run — Pre-Code Technical Specification

> **Rule reminder:** Design & contract only. Do not write application code before **Dec 17, 2026, 8:00 AM IST**.
> This document resolves every schema, API, state-machine, and screen-priority decision before Thursday's kickoff so Roles A, B, C, and D can build in parallel from hour one.

---

## 1. UI Screen Priority & Role Ownership

Reconciling all mockup screens in `User Interface/stitch_blanket_run_platform/` with the 4-day timeline:

| Priority | Screen (`User Interface/` folder) | Purpose | Owner | Build Window |
|---|---|---|---|---|
| **P0** | `1. Sign in` | Role selection (`Coordinator` / `Volunteer`) + server-checked access code (replaced by Cognito in Level 9 if reached) + English/Hindi toggle | C (UI), A (Auth) | Thu AM |
| **P0** | `2. Tonight` | Stock vs. needed summary, unmet count, min-cost flow suggestions, `"Claim this line"`, apply/discard replan | C (UI), B (Planner) | Thu–Fri |
| **P0** | `3. Board` | `"Who is doing what"` — Open, Assigned, On the way, Overdue, Done; claim, join team, assign, collect, deliver, cancel, WhatsApp share | C (UI), A (Tx) | Thu–Fri |
| **P0** | `4. Inbox` | Paste message / upload voice note → Original vs. Editable draft → Add/Replace → Approve/Reject | C (UI), D (Agent) | Fri–Sat |
| **P0** | `6. Stock` | Quick 1-line stock entry by site + item type + food expiry (`expiresAt`); optional photo count in Tier 2 | C (UI), A (API) | Thu |
| **P0** | `7. Needs` | Needs list filtered by `All` / `People` / `Animals` and urgency `HIGH` / `MEDIUM` / `LOW`; quick add/edit need | C (UI), A (API) | Thu |
| **P1** | `5. Reports` | `"Report a spot"` queue (`New` / `Approved` / `Rejected`) — approve into a Need or reject with reason | C, A | Sat |
| **P1** | `11. Updates` | Chronological `"What changed"` activity feed (claims, replans, approvals, cancellations) | C, B | Sat |
| **P1** | `8. Places` | Collection points, Shelters, and Spots (name, landmark, contact, lat/lng) | C, A | Sat |
| **L14** | `12. Live` & `mobile_12..18` | Level 14 consent-based volunteer location sharing, arrival prompt, Coordinator Live view, and Shelter EN/HI ETA view | C, A, B | Post-L5 (Sat/Sun) |
| **P2** | `2. Tonight ("What if")` | Interactive dry-run simulation without saving (`POST /plan/simulate`) | B, C | Stretch |
| **P2** | `9. Visits` | Scheduled regular shelter & programme visits | A, C | Stretch |
| **P2** | `10. People` | Member roster, pending join requests, delivery history | A, C | Stretch |

### Status Label Mapping (Backend ↔ UI)
| Backend `Pickups.status` | UI `3. Board` Filter / Pill | Allowed Next Transitions |
|---|---|---|
| `suggested` | `Open` | `claimed` (volunteer claims), `cancelled` (replaced on replan) |
| `claimed` | `Assigned` *(or `Overdue` if `now - claimedAt > claimTimeoutSec`)* | `collected` (volunteer picks up), `cancelled` (manual cancel or auto-release; the planner then writes fresh `suggested` pickups) |
| `collected` | `On the way` | `delivered` (volunteer drops off) |
| `delivered` | `Done` | Terminal |
| `cancelled` | *(Hidden from active board; logged in `Updates`)* | Terminal |

---

## 2. DynamoDB Data Model

All tables live in **`ap-southeast-2` (Sydney)** (verified unlocked for DynamoDB, Lambda, API Gateway v2, S3, Transcribe, and Amazon Location Service; Strands intake agent uses Bedrock if quota clears or free-tier Gemini API). Every item uses explicit attribute names and ISO-8601 UTC timestamps (`2026-12-17T14:30:00Z`) plus epoch seconds where TTL or math is needed.

### Core Tables (P0)

#### 1. `Sites`
- **PK:** `siteId` (string, e.g., `site_campus_store`)
- **Attributes:**
  - `type`: `"collection"` | `"shelter"` | `"spot"`
  - `name`: string (e.g., `"NIT Raipur Main Gate"`, `"Raipur Junction Rain Basera"`)
  - `landmark`: string (e.g., `"Near Gate 2"`)
  - `contactName`: string
  - `contactPhone`: string *(invented demo data only)*
  - `lat`: number (decimal)
  - `lng`: number (decimal)
  - `active`: boolean
  - `createdAt`: string (ISO-8601)

#### 2. `Stock`
- **PK:** `siteId` (string)
- **SK:** `stockKey` (string — format: `{itemType}#{batchId}`, where non-perishable items use `default` as `batchId`, e.g., `blanket#default`, `jacket#default`, and food batches use expiry/ID e.g. `food#20261218T0200Z_01` so batches with different expiry times never collide)
- **Attributes:**
  - `itemType`: `"blanket"` | `"jacket"` | `"food"`
  - `available`: integer (`>= 0`)
  - `expiresAtEpoch`: integer | null *(required when `itemType == "food"`, null otherwise)*
  - `updatedAt`: string (ISO-8601)

#### 3. `Needs`
- **PK:** `siteId` (string)
- **SK:** `needKey` (string — format: `{itemType}#{targetGroup}`, e.g., `blanket#people`, `food#animals`)
- **Attributes:**
  - `itemType`: `"blanket"` | `"jacket"` | `"food"`
  - `targetGroup`: `"people"` | `"animals"`
  - `outstanding`: integer (`>= 0`, unallocated + suggested demand remaining after claims)
  - `urgency`: integer (`1` = LOW, `2` = MEDIUM, `3` = HIGH)
  - `unmetSinceEpoch`: integer | null *(set when `outstanding > 0` and not already set; reset to `null` when `outstanding == 0`)*
  - `overclaimedQty`: integer (`>= 0`, non-zero if coordinator reduced total need below already-claimed pickups)
  - `note`: string | null
  - `updatedAt`: string (ISO-8601)

#### 4. `Pickups`
- **PK:** `pickupId` (string, ULID/UUID)
- **GSIs:**
  - `GSI1` (`status` PK, `createdAt` SK) — fast fetch of `suggested` / active pickups
  - `GSI2` (`leadVolunteer` PK, `updatedAt` SK) — `"My pickups"`
- **Attributes:**
  - `fromSiteId`: string
  - `fromSiteName`: string *(denormalized for fast UI render)*
  - `toSiteId`: string
  - `toSiteName`: string
  - `stockKey`: string *(exact `Stock` SK to decrement)*
  - `needKey`: string *(exact `Needs` SK to decrement)*
  - `itemType`: `"blanket"` | `"jacket"` | `"food"`
  - `targetGroup`: `"people"` | `"animals"`
  - `qty`: integer (`> 0`)
  - `distanceUnits`: integer *(straight-line distance in units of 100 m)*
  - `urgency`: integer (`1`..`3`)
  - `priorityScore`: integer *(urgency + waiting bonus)*
  - `status`: `"suggested"` | `"claimed"` | `"collected"` | `"delivered"` | `"cancelled"`
  - `planVersion`: integer
  - `leadVolunteer`: string | null
  - `teamMembers`: list of strings *(includes `leadVolunteer` plus anyone who joined)*
  - `assignedBy`: string | null *(set if coordinator assigns)*
  - `clientRequestToken`: string | null *(idempotency token of winning claim)*
  - `claimedAtEpoch`: integer | null
  - `collectedAtEpoch`: integer | null
  - `deliveredAtEpoch`: integer | null
  - `shelterToken`: string *(random capability token for shelter-scoped read-only `GET /pickups/{id}/location`)*
  - `createdAt`: string (ISO-8601)
  - `updatedAt`: string (ISO-8601)

#### 5. `Drafts`
- **PK:** `draftId` (string)
- **GSI1:** `status` PK, `createdAt` SK
- **Attributes:**
  - `sourceType`: `"message"` | `"voice"` | `"photo"`
  - `rawText`: string
  - `transcript`: string | null *(for voice notes)*
  - `mediaS3Key`: string | null
  - `parsed`: map:
    - `intent`: `"need"` | `"stock_offer"` | `"spot_report"` | `"pickup_update"` | `"unclear"`
    - `siteId`: string | null
    - `siteName`: string | null
    - `itemType`: `"blanket"` | `"jacket"` | `"food"` | null
    - `targetGroup`: `"people"` | `"animals"` | null
    - `qty`: integer | null *(if a range like `"15-25"` is given, use upper bound `25` and flag in `confidenceNote`)*
    - `change`: `"add"` | `"replace"` | null *(only applies when `intent == "need"`; `null` for `pickup_update`)*
    - `urgency`: integer | null (`1`..`3`)
    - `expiresInHours`: integer | null *(optional, for perishable food `stock_offer` drafts)*
    - `missingFields`: list of strings *(e.g. `["siteId", "qty"]`)*
    - `confidenceNote`: string | null
  - `status`: `"pending"` | `"approved"` | `"rejected"`
  - `reviewedBy`: string | null
  - `createdAt`: string (ISO-8601)
  - `updatedAt`: string (ISO-8601)

#### 6. `Connections`
- **PK:** `connectionId` (string)
- **Attributes:**
  - `role`: `"coordinator"` | `"volunteer"` | `"shelter"`
  - `userName`: string
  - `siteId`: string | null *(set for `role == "shelter"` so Level 14 events only push to that shelter's pickups)*
  - `pickupId`: string | null *(optional filter for shelter view)*
  - `expiresAtEpoch`: integer *(DynamoDB TTL attribute, e.g., +12h)*

#### 7. `PlannerState` (Control / Lock Table or single-item config table)
- **PK:** `stateId` (`"PLANNER_LOCK"`)
- **Attributes:**
  - `planVersion`: integer *(monotonically incremented each published plan)*
  - `isRunning`: boolean
  - `needsRerun`: boolean
  - `unmetTotal`: integer
  - `availableTotal`: integer
  - `neededTotal`: integer
  - `lockAcquiredAtEpoch`: integer *(stale-lock safety if a Lambda crashes)*

#### 8. `Idempotency` (Short-lived claim/action deduplication)
- **PK:** `tokenKey` (string — e.g., `{action}#{pickupId}#{clientRequestToken}`)
- **Attributes:**
  - `responseCode`: integer
  - `responseBody`: string (JSON)
  - `expiresAtEpoch`: integer *(TTL: 24 hours)*

### P1 Tables (Saturday)

#### 9. `Reports` ("Report a spot")
- **PK:** `reportId` (string)
- **Attributes:** `siteName`, `landmark`, `siteId` (optional), `targetGroup`, `itemType`, `qty`, `urgency`, `reportedBy`, `status` (`"new"` | `"approved"` | `"rejected"`), `rejectionReason`, `createdAt`.

#### 10. `Updates` ("What changed" feed)
- **PK:** `feedKey` (`"FEED"`), **SK:** `timestamp#updateId` *(allows descending query with `ScanIndexForward=false`)*
- **Attributes:** `actor`, `actionType` (`"CLAIM"` | `"CANCEL"` | `"COLLECT"` | `"DELIVER"` | `"REPLAN"` | `"APPROVE_DRAFT"` | `"APPROVE_REPORT"` | `"AUTO_RELEASE"` | `"OVERCLAIM"`), `summary`, `pickupId`, `affectedUsers[]`, `expiresAtEpoch` (optional TTL).

### Level 14 Tables (Live Volunteer Tracking, Post-Levels 1–5)

#### 11. `Sharing`
- **PK:** `pickupId` (string), **SK:** `userId` (string)
- **Attributes:** `consentAt` (ISO-8601), `active` (boolean), `stoppedAt` (ISO-8601 | null)

#### 12. `Locations`
- **PK:** `pickupId` (string), **SK:** `userId` (string)
- **Attributes:** `lat` (number), `lng` (number), `accuracy` (number), `recordedAtEpoch` (integer), `expiresAtEpoch` (integer — DynamoDB TTL `<= 24h` after pickup end; also deleted immediately on `deliver`/`cancel`)

---

## 3. REST API Contract (API Gateway HTTP API)

### Common Headers & Error Format
- **Auth (Levels 1–8):** `X-User-Name: <name>`, `X-User-Role: coordinator|volunteer|shelter`, `X-Access-Code: <code>` *(coordinator endpoints verify `X-Access-Code` against server secret; shelter read-only tracking uses `X-Shelter-Token: <pickup.shelterToken>` or `?token=...` scoped strictly to that pickup's destination `toSiteId`; Tier 2 Level 9 replaces with `Authorization: Bearer <CognitoJWT>`).*
- **CORS (API Gateway HTTP API & S3 Presigned PUT):** `AllowOrigins: ["*"]` during hackathon (or Amplify domain), `AllowMethods: ["GET","POST","PUT","OPTIONS"]`, `AllowHeaders: ["Content-Type","X-User-Name","X-User-Role","X-Access-Code","X-Client-Token","X-Shelter-Token","Authorization"]`.
- **Idempotency (mutating claim/cancel):** `X-Client-Token: <uuid>` (or `clientRequestToken` in JSON body).
- **Standard Error Body:**
  ```json
  {
    "error": "CONFLICT_ALREADY_TAKEN",
    "message": "Already taken or changed",
    "planVersion": 14,
    "refreshSuggested": true
  }
  ```

### Endpoints

| Method & Path | Role | Purpose | Request Body | Success Response | Key Errors |
|---|---|---|---|---|---|
| `POST /auth/verify` | Any | Verify role & coordinator code | `{"name":"Asha","role":"coordinator","accessCode":"..."}` | `200 {"ok":true,"role":"coordinator","name":"Asha"}` | `401` invalid code |
| `GET /tonight` | Any | Dashboard totals + active plan flow + open pickups | Query: `?itemType=&targetGroup=` | `200 {"planVersion":14,"summary":{"available":31,"needed":41,"unmet":10},"pickups":[...],"overclaimedAlerts":[...]}` | — |
| `GET /sites` | Any | List all sites | Query: `?type=collection\|shelter\|spot` | `200 {"sites":[...]}` | — |
| `POST /sites` | Coord | Create collection point, shelter, or spot | `{"type":"shelter","name":"...","landmark":"...","contactName":"...","contactPhone":"...","lat":21.25,"lng":81.63}` | `201 {"site":{...}}` | `400` validation |
| `GET /stock` | Any | List stock by site (flags expired food) | Query: `?siteId=` | `200 {"stock":[...]}` | — |
| `POST /stock` | Coord | Quick 1-line stock add/set; triggers replan | `{"siteId":"...","itemType":"food","delta":20,"expiresAt":"2026-12-18T02:00:00Z"}` | `200 {"stock":{...},"replanTriggered":true}` | `400` negative result |
| `GET /needs` | Any | List needs with urgency & waiting bonus | Query: `?targetGroup=&urgency=` | `200 {"needs":[...]}` | — |
| `POST /needs` | Coord | Add or replace need; triggers replan | `{"siteId":"...","itemType":"blanket","targetGroup":"people","qty":20,"change":"add","urgency":3,"note":"..."}` | `200 {"need":{...},"overclaimedQty":0,"replanTriggered":true}` | `400` invalid qty |
| `GET /pickups` | Any | List pickups (Board & My Pickups) | Query: `?status=&volunteer=&urgency=&q=` | `200 {"planVersion":14,"pickups":[...]}` | — |
| `POST /pickups/{id}/claim` | Any | Atomic claim (`suggested` → `claimed`) | `{"volunteer":"Rohan","planVersion":14,"clientRequestToken":"uuid"}` | `200 {"pickup":{...},"planVersion":14}` | `409` taken/changed, `404` |
| `POST /pickups/{id}/join` | Any | Join claimed/collected pickup without touching stock | `{"volunteer":"Meera"}` | `200 {"pickup":{...}}` | `409` invalid status |
| `POST /pickups/{id}/assign` | Coord | Assign volunteer(s) to pickup | `{"leadVolunteer":"Rohan","teamMembers":["Rohan","Meera"],"planVersion":14}` | `200 {"pickup":{...}}` | `409` changed |
| `POST /pickups/{id}/collect` | Vol/Coord | Mark `claimed` → `collected` | `{"volunteer":"Rohan"}` | `200 {"pickup":{...}}` | `409` invalid status |
| `POST /pickups/{id}/deliver` | Vol/Coord | Mark `collected` → `delivered` | `{"volunteer":"Rohan"}` | `200 {"pickup":{...}}` | `409` invalid status |
| `POST /pickups/{id}/cancel` | Vol/Coord | Atomic rollback (`claimed` → `cancelled` + restore stock/need + replan) | `{"volunteer":"Rohan","reason":"..."}` | `200 {"cancelled":true,"replanTriggered":true}` | `409` not `claimed` |
| `POST /plan/replan` | Coord | Force replan now | `{}` | `200 {"planVersion":15,"suggestedCount":6,"unmetTotal":10}` | — |
| `POST /plan/simulate` | Coord | **P2:** Dry-run `"What if"` without writing DB | `{"hypotheticalStock":[...],"hypotheticalNeeds":[...]}` | `200 {"summary":{...},"pickups":[...]}` | — |
| `GET /inbox` | Coord | List intake drafts | Query: `?status=pending` | `200 {"drafts":[...]}` | — |
| `POST /inbox/intake` | Coord | Parse Hindi/English text via Strands agent → Draft | `{"rawText":"Bhaiya aaj raat 20 kambal..."}` | `201 {"draft":{...}}` | `422` empty text |
| `POST /inbox/voice-upload-url` | Coord | Presigned S3 PUT URL for audio note | `{"filename":"note.webm","contentType":"audio/webm"}` | `200 {"uploadUrl":"...","s3Key":"..."}` | — |
| `POST /inbox/voice` | Coord | Transcribe (`hi-IN`) + run Strands agent → Draft | `{"s3Key":"..."}` | `201 {"draft":{...}}` | `500` transcribe fail |
| `POST /inbox/{draftId}/approve` | Coord | Save edited draft → updates `Needs` + replans | `{"siteId":"...","itemType":"blanket","targetGroup":"people","qty":20,"change":"add","urgency":3}` | `200 {"draft":{...},"need":{...},"replanTriggered":true}` | `400` missing fields, `409` already reviewed |
| `POST /inbox/{draftId}/reject` | Coord | Reject draft | `{"reason":"Duplicate"}` | `200 {"draft":{...}}` | `409` already reviewed |
| `GET /reports` | Any | **P1:** List spot reports | Query: `?status=new` | `200 {"reports":[...]}` | — |
| `POST /reports` | Any | **P1:** Submit `"Report a spot"` | `{"siteName":"...","landmark":"...","targetGroup":"animals","itemType":"blanket","qty":6,"urgency":2,"reportedBy":"..."}` | `201 {"report":{...}}` | `400` validation |
| `POST /reports/{id}/approve` | Coord | **P1:** Convert report → `Site` (if new) + `Need` + replan | `{"qty":6,"urgency":2}` | `200 {"report":{...},"need":{...}}` | `409` already reviewed |
| `POST /reports/{id}/reject` | Coord | **P1:** Reject report with reason | `{"reason":"Already covered"}` | `200 {"report":{...}}` | `409` |
| `GET /updates` | Any | **P1:** Fetch latest `"What changed"` events | Query: `?limit=50` | `200 {"updates":[...]}` | — |
| `POST /demo/reset` | Coord | Reset DynamoDB & re-seed `31/41/10` demo state | `{}` | `200 {"reset":true,"planVersion":1}` | `401` |
| `POST /pickups/{id}/sharing` | Team | **L14:** Toggle location sharing consent | `{"active":true}` | `200 {"pickupId":"...","userId":"...","active":true,"consentAt":"..."}` | `403` not on team |
| `POST /pickups/{id}/location` | Team | **L14:** Push latest GPS point (rate-limited `1 / 5s / user`) | `{"lat":21.251,"lng":81.615,"accuracy":18}` | `200 {"ok":true,"distanceToShelterM":820,"nearArrival":false}` | `403` sharing off, `429` rate limit |
| `GET /pickups/{id}/location` | Coord / Shelter | **L14:** Latest lead position, last seen & `"about X min"` ETA | Query: `?token=<shelterToken>` | `200 {"sharingActive":true,"leadFirstName":"Asha","lastSeenSec":14,"etaMinutes":12,"etaLabel":"about 12 min away","position":{"lat":21.251,"lng":81.615}}` | `403` wrong shelter/token |
| `GET /live` | Coord | **L14:** All active tracking teams (`All\|Collecting\|Delivering\|Late`) | Query: `?filter=All` | `200 {"teams":[{"pickupId":"...","leadName":"Asha","teamMembers":["Asha","Ravi"],"status":"Delivering","fromSite":{...},"toSite":{...},"lat":21.251,"lng":81.615,"lastSeenSec":14,"etaMinutes":12,"isLate":false}]}` | `403` |

---

## 4. Transactional Claiming & State Safety

### 4.1 Atomic Claim (`POST /pickups/{id}/claim`)
1. Check `Idempotency` table for `claim#{pickupId}#{clientRequestToken}` — if found, return stored response immediately.
2. Read the `Pickups` item to get `fromSiteId`, `stockKey`, `toSiteId`, `needKey`, `qty`, `planVersion`.
3. Verify request `planVersion == pickup.planVersion` (if mismatched, return `409` immediately with latest pickups).
4. Execute **one** `DynamoDB.TransactWriteItems` call with 4 operations (3 core + idempotency record):
   - **Update `Pickups`:** `SET #status = :claimed, leadVolunteer = :vol, teamMembers = :team, claimedAtEpoch = :now, clientRequestToken = :tok, updatedAt = :iso`
     **Condition:** `#status = :suggested AND planVersion = :pv`
   - **Update `Stock`:** `SET available = available - :qty, updatedAt = :iso`
     **Condition:** `available >= :qty` *(and if `itemType == "food"`, `expiresAtEpoch > :now`)*
   - **Update `Needs`:** `SET outstanding = outstanding - :qty, updatedAt = :iso`
     **Condition:** `outstanding >= :qty`
   - **Put `Idempotency`:** `ConditionExpression: attribute_not_exists(tokenKey)`
5. **Error handling:**
   - On `TransactionCanceledException`: inspect `CancellationReasons`.
     - If `TransactionConflict` is present and no `ConditionalCheckFailed` occurred: retry up to **3 times** with random jitter (`25ms–120ms`).
     - If any `ConditionalCheckFailed` occurred: **do not retry**. Return `409 Conflict` with `"Already taken or changed"` and fresh open pickups.
     - If conflicts persist after 3 retries, re-read the pickup. If it is no longer `suggested`, return `409`. Otherwise keep retrying with exponential backoff up to 5 times, then return `409 {"error":"BUSY","refreshSuggested":true}`. Never return a `5xx` for a lost race.

### 4.2 Atomic Cancel / Auto-Release
- Executed by volunteer/coordinator (`POST /pickups/{id}/cancel`) and by the EventBridge auto-release Lambda when `status == "claimed"` and `now - claimedAtEpoch > claimTimeoutSec` (2 hours in production; configurable env var e.g. `120` seconds for demo).
- One `TransactWriteItems` call:
  1. **Update `Pickups`:** `SET #status = :cancelled, updatedAt = :iso` | **Condition:** `#status = :claimed`
  2. **Update `Stock`:** `SET available = available + :qty, updatedAt = :iso`
  3. **Update `Needs`:** `SET outstanding = outstanding + :qty, updatedAt = :iso`
- On success (and on `POST /pickups/{id}/deliver`), stop any active Level 14 `Sharing`, delete `Locations` items for that `pickupId`, broadcast `sharing.stopped`, log an `Updates` entry, and trigger `replan`.

### 4.3 Team Join (`POST /pickups/{id}/join`)
- **Single-item `UpdateItem`** on `Pickups` only (never modifies `Stock` or `Needs`):
  - `SET teamMembers = list_append(teamMembers, :volList), updatedAt = :iso`
  - **Condition:** `(#status IN (:claimed, :collected)) AND NOT contains(teamMembers, :vol)`

---

## 5. Matching Engine & Replanning Specification

Run **one independent min-cost flow solve per `(itemType)`** across valid, non-expired stock and positive `outstanding` needs.

### 5.1 Inputs & Filtering
- **Valid stock:** Every `Stock` row with `available > 0`. For `itemType == "food"`, require `expiresAtEpoch > now + 3600` (at least 60 min buffer before expiry).
- **Active needs:** Every `Needs` row with `outstanding > 0`.
  - Waiting-time bonus: `waitingDays = floor((now - unmetSinceEpoch) / 86400)` if `unmetSinceEpoch` is set, else `0`.
  - `priorityScore = urgency + min(2, waitingDays)` (range `1` to `5`).
  - *(Note: `urgency` stays `1..3`, `priorityScore` rises up to `5` as days unmet accumulate.)*

### 5.2 Graph Construction (`networkx.min_cost_flow`)
- **Distance cost:** Haversine distance in meters between `fromSite` and `toSite`, converted to integer units of `100 m`: `distCost = max(1, round(distance_m / 100))`.
- **Penalty constant `P`:** Set `P = 10000` (assuming straight-line city distances < 100 km = `1000` units, `P` strictly dominates distance so `1` unit of `priorityScore` always beats any intra-city distance difference).
- **Nodes & demands (`demand` in NetworkX = inflow minus outflow, so supplies are negative, demands are positive):**
  - Each valid collection batch `(siteId, stockKey)` → demand `-available`
  - Each shelter need `(siteId, needKey)` → demand `+outstanding`
  - `UNMET` dummy source → demand `-totalNeed`
  - `SURPLUS` dummy sink → demand `+totalSupply`
  - *(Total sum of node demands = `0` guaranteed.)*
- **Arcs:**
  - `(collection batch) → (shelter need)`: `capacity = min(available, outstanding)`, `weight = distCost`
  - `(collection batch) → SURPLUS`: `capacity = available`, `weight = 0`
  - `UNMET → (shelter need)`: `capacity = outstanding`, `weight = P * priorityScore`
  - `UNMET → SURPLUS`: `capacity = totalNeed`, `weight = 0`
- *(Note on `food` expiry tie-breaking: if desired, add a tiny expiry tie-breaker or sort batches soonest-expiring first so expiring food is allocated before fresher batches.)*
- **Any site may hold stock and have needs.** `type` is only a label. Build supply from `Stock` rows and demand from `Needs` rows, and skip any arc whose from-site equals its to-site.
- **People versus animals at equal priority (team decision):** recommended `weight = P * (2 * priorityScore + (1 if people else 0))`, so people win ties and `P` still dominates distance.

### 5.3 Replanning & Lock Protocol
1. Try conditional update on `PlannerState` (`"PLANNER_LOCK"`):
   - `SET isRunning = true, lockAcquiredAtEpoch = :now`
   - **Condition:** `isRunning = false OR lockAcquiredAtEpoch < :staleCutoff`
   - If condition fails (another replan is active): set `needsRerun = true` and return immediately.
2. While holding lock:
   - Read current `Sites`, `Stock`, `Needs`, and `Pickups` (`status = "suggested"`).
   - **Claimed/collected pickups are never touched.** Their quantities were already subtracted from `Stock` and `Needs` at claim time.
   - Check if any `Needs` row has `overclaimedQty > 0` (meaning a coordinator lowered a need below already-claimed pickups) and surface it in `overclaimedAlerts` + `Updates` feed—never silently cancel a claimed pickup.
   - Compute `nextVersion = currentPlanVersion + 1`.
   - Solve min-cost flow per `itemType`, write new `suggested` pickups with `planVersion = nextVersion`, mark old `suggested` pickups as `cancelled` (or delete them), and update `PlannerState.planVersion = nextVersion` and summary totals.
3. Release lock cleanly:
   - Atomically check `needsRerun`: if `true`, reset `needsRerun = false` and run one more pass; otherwise set `isRunning = false`.

---

## 6. Real-Time WebSocket Protocol

- **Connect:** `wss://<ws-api-id>.execute-api.ap-southeast-2.amazonaws.com/prod?role=volunteer&name=Rohan&siteId=&pickupId=` → writes `Connections` item (`siteId` required when `role=shelter`).
- **Auth on connect:** a shelter connection must present a valid shelter token, checked at `$connect`; never trust a bare `siteId` query value. Coordinator connections need the access code. For REST, prefer the `X-Shelter-Token` header to `?token=`, because URLs end up in logs.
- **Trigger:** `DynamoDB Streams` on `Pickups`, `Needs`, `Stock`, `PlannerState`, `Drafts`, `Sharing`, and `Locations` invoke `broadcast` Lambda.
- **Broadcast Event Envelope:**
  ```json
  {
    "type": "PLAN_REPLANNED",
    "planVersion": 15,
    "summary": { "available": 31, "needed": 41, "unmet": 10 },
    "message": "Raipur Junction Rain Basera need updated (+20 blankets)",
    "affectedVolunteers": ["Rohan"],
    "timestamp": "2026-12-17T15:02:11Z"
  }
  ```
- **Event Types:** `PLAN_REPLANNED`, `PICKUP_UPDATED`, `DRAFT_CREATED`, `REPORT_CREATED`, `OVERCLAIM_ALERT`, `STALE_CLAIM_RELEASED`, plus Level 14 `team.moved`, `team.arrived`, `sharing.stopped`.
- **Level 14 Recipient Scoping:** `team.moved`, `team.arrived`, and `sharing.stopped` are sent **only** to `role == "coordinator"`, the pickup's `teamMembers`, or `role == "shelter"` where `connection.siteId == pickup.toSiteId` (and shelter payloads include lead's first name + ETA only).
- **Resilience:** Whenever a client WebSocket reconnects or receives a `planVersion` jump (`incoming > local + 1`), the frontend fetches `GET /tonight` and `GET /pickups` to ensure zero missed updates.

---

## 7. Strands Intake Agent Specification (Level 4 & 8)

- **Allowed Tools (strict read/draft boundary):**
  1. `lookup_sites()` → returns known `{siteId, name, landmark, type}` from `Sites`.
  2. `create_draft(intent, siteId, siteName, itemType, targetGroup, qty, change, urgency, expiresInHours, missingFields, confidenceNote)` → writes to `Drafts` with `status = "pending"`.
- **Forbidden:** The agent has **no tool** to write to `Needs`, `Stock`, `Reports`, or `Pickups`.
- **Intent Classification & Coordinator Routing (on `Approve`):**
  - `need` → updates `Needs` + triggers replan (if `siteId` is `null`/unregistered, coordinator routes to `Reports` as a spot report).
  - `stock_offer` → updates `Stock` + triggers replan.
  - `spot_report` → creates a `Reports` entry (new location or street sighting needing verification).
  - `pickup_update` → logs delivery/delay/puncture/cancellation notice to `Updates` (and alerts coordinator if delayed/cancelled).
  - `unclear` → stays in Inbox with `missingFields` highlighted for coordinator follow-up.
- **Deterministic Extraction Rules:**
  - Support Hindi (Devanagari), Hinglish (Romanized Hindi), English, and mixed text.
  - **Ranges (`"15-25"`):** Pick the **upper bound** (`25`) and add `"Range given — confirm exact count"` in `confidenceNote`.
  - **Change mode (`need` only):** Detect `"replace"` only when revising an existing total (*"total ab X chahiye"*, *"20 nahi, 15"*); otherwise `"add"`.
  - **Target group:** `"animals"` if dogs/puppies/street animals mentioned (*kutta, street dog, dog*), otherwise `"people"`.
  - **Urgency:** `3` (HIGH: tonight / *"aaj raat"* / *"urgent"* / *"jaldi"* / *"shivering"* / *"kaamp rahe"*); `1` (LOW: next-day / *"kal subah tak"* / *"tomorrow"*, even if mixed with polite hurry); `2` (MEDIUM: default).
  - **Abstain rule:** If `site` does not match a known site clearly, or `qty`/`itemType` is missing or vague (*"kuch kambal"*, *"thoda"*), leave that field `null`, populate `missingFields`, and set `confidenceNote`. **Never guess.**

---

## 8. Agreed Repo Layout (Ready for Thu Dec 17, 8 AM)

```text
blanket-run/
+-- README.md                 # Setup, architecture, AI tools & license credits
+-- template.yaml             # AWS SAM template (Tables, HTTP API, WS API, Lambdas, EventBridge)
+-- survey/                   # survey.json: the 100-message intake evaluation set (names removed)
+-- backend/
|   +-- shared/               # DynamoDB client, models, auth check, Haversine, ws broadcast helper
|   +-- handlers/             # stock, needs, sites, pickups (claim/cancel/join), reports, updates, ws
|   +-- planner/              # min_cost_flow solver + lock replanner Lambda
|   +-- auto_release/         # EventBridge scheduled stale-claim canceller
|   \-- intake_agent/         # Strands agent + Transcribe helper
+-- frontend/                 # React + Tailwind (Warm Civic Utility tokens) on AWS Amplify
|   \-- src/
|       +-- api/              # Typed HTTP + WebSocket client
|       +-- i18n/             # EN / HI strings
|       \-- pages/            # SignIn, Tonight, Board, Inbox, Stock, Needs, Reports, Places, Updates
+-- tests/
|   +-- unit/                 # Planner 5 cases, transaction mocks
|   +-- eval/                 # 15 Hinglish intake benchmark runner
|   \-- stress/               # Async concurrent claim stress test
\-- docs/                     # Blueprint, architecture diagram, demo script
```

---

# Live volunteer tracking (level 14)

Design only. Write all code from Dec 17, 8 AM IST. Build this after levels 1 to 5 are deployed and passing.

## 1. Goal

During an active pickup, the coordinator and the receiving shelter can see where the team is, like a delivery tracker. It supports the headline: everyone can see who is doing what, and what changed.

## 2. Rules (build these in, not as extras)

- **Consent per pickup.** Sharing starts only when a volunteer taps "Share my location" after claiming or joining. They can stop any time.
- **Active pickups only.** Sharing stops automatically on `delivered` or `cancelled`.
- **Least exposure.** Coordinators see all active teams. A shelter sees only the lead's position, only for its own pickup.
- **Short memory.** Keep only the latest position per person. Delete the history within 24 hours of the pickup ending.
- **Visible state.** A "Sharing location" banner with a Stop button stays on screen.
- **No sharing, no penalty.** Volunteers who decline can still claim and complete pickups.
- Demo with your own team's phones only.

## 3. How tracking works

1. Volunteer taps Share. The browser asks for location permission.
2. The page reads the position every 10 to 15 seconds (browser Geolocation API, with high accuracy on). It sends only if the position moved more than about 20 m or 60 seconds passed.
3. `POST /pickups/{id}/location` stores the point and publishes `team.moved`.
4. Coordinator and shelter screens move the marker. Show "last seen" age; grey it after 2 minutes.
5. Arrival check: within about 100 m of the destination, suggest "Mark delivered?" for the volunteer to confirm. Never mark it automatically.

**Limits to design around**
- Browsers pause location when the screen is off or the tab is in the background. Tell volunteers to keep the screen on, and show "last seen".
- GPS can be off by tens of metres indoors.
- Pages must be on HTTPS (Amplify provides it).
- A native app could track in the background. Out of scope for four days.

## 4. AWS pieces

| Need | Service | Note |
|---|---|---|
| Receive positions | API Gateway + Lambda | Validate that the sender is on the team and sharing is on |
| Latest position | DynamoDB with expiry | Simple and cheap, and enough for the demo |
| Map display | Amazon Location Service map | Check region availability and cost first |
| Geofence / device tracker | Amazon Location Service tracker and geofences | Optional upgrade over the DynamoDB table |
| Live push | API Gateway WebSocket | Events below |
| Cleanup | DynamoDB TTL, plus delete on pickup end | |

Start with the DynamoDB version. Move to the Location Service tracker only if the map works and time remains.

## 5. Data

| Table | Key | Fields |
|---|---|---|
| Sharing | pickupId / userId | consentAt, active |
| Locations | pickupId / userId | lat, lng, accuracy, recordedAt, expiresAt |

## 6. API

| Method and path | Role | Send | Get back |
|---|---|---|---|
| POST /pickups/{id}/sharing | team member | active | sharing state |
| POST /pickups/{id}/location | team member with sharing on | lat, lng, accuracy | ok |
| GET /pickups/{id}/location | coordinator, or the destination shelter (lead only) | | position, last seen, estimated arrival |
| GET /live | coordinator | | latest position per active team |

Errors: 403 if not on the team or sharing is off. Rate limit to one write every 5 seconds per user.

## 7. WebSocket events

`team.moved`, `team.arrived`, `sharing.stopped`. Send only to the people allowed to see that pickup.

## 8. Estimated arrival

Straight-line distance divided by an assumed speed (bike 15 km/h, car 25 km/h in town), labelled "about". No routing service.

## 9. Screens

- **Volunteer, My pickups:** Share switch, "Sharing location" banner, Stop button, short explanation of what is shared and for how long.
- **Coordinator, Live page:** map with team markers (initials, "last seen"), square markers for sites, dashed line to destination with ETA; right panel with team, status, WhatsApp, Reassign; filters All, Collecting, Delivering, Late. Empty state "No teams sharing right now".
- **Shelter, what is coming:** "Team is about 12 min away", small map, lead's first name only.

## 10. Build order and owners

| Step | Owner | Done when |
|---|---|---|
| Consent switch and sharing state | C and A | Turning it off stops writes |
| Location endpoint and storage | A | Points save and expire |
| WebSocket events | B | A second browser sees the marker move |
| Coordinator Live page and map | C | Two teams show correctly |
| Shelter view with ETA | C | Shelter sees only its own lead |
| Arrival prompt | B | Prompt appears near the destination |

## 11. Tests

- Decline permission: the pickup still works.
- Stop sharing, then check that no further points save.
- A volunteer on another team cannot read a position (expect 403).
- A shelter cannot see another shelter's pickup.
- Delivered pickup: points removed or expired.
- Phone screen off for 3 minutes: marker shows "last seen" and then recovers.

## 12. Before Dec 17

- [ ] Check Amazon Location Service availability, free allowance, cost and terms in your region.
- [ ] Try the Geolocation API on a throwaway page, on two phones.
- [ ] Decide the demo route (for example, NIT Hostel Road to NIT Raipur Main Gate along G.E. Road).

## 13. Demo (about 20 seconds)

A teammate walks with a phone while the coordinator's laptop shows the marker following, then the shelter screen shows "about 5 min away". Say clearly that location is shared only with consent, during the pickup.

## 14. Cut line

If late: drop the Location Service map for a simple list with "last seen", then drop the shelter view. Keep the consent and delete-after-pickup rules in every version.

---

## Corrections and open decisions (Dec 12)

Nothing was removed. Edits made in this pass: the banner at the top, the status mapping row, two planner notes in 5.2, the retry rule in 4.1, and the auth line in section 6.

1. **Superseded sections.** Original section 4 (data model) and section 8 (screens) are replaced by the specification's sections 2 and 1.
2. **Sites can hold stock and have needs.** The 100-message set asks for items at NIT Main Gate and NIT Hostel Road, which the seed marks `collection`. Treat `type` as a label only.
3. **Names must match exactly.** The seed, the agent prompt and the test messages all use "Ambedkar Hospital (Mekahara) Gate". The old seed name did not match, so name lookup would have failed.
4. **Unregistered place rule (decided here):** a message that names an unregistered place gets `intent = spot_report`, `siteId = null`, `siteName` as written, and `siteId` is not listed as missing. A message with no place at all gets `siteId` in `missingFields`. Start.md was updated to match.
5. **Region locked (`ap-southeast-2`); Bedrock pending authorization.** CLI pre-check on account `350445708932` confirmed `ap-southeast-2` (Sydney) is the active allowed region (`ap-south-1` and `us-east-1` are blocked by Org SCP `p-tqweip18`). All Core + Tier 2 services (including Polly bilingual `hi-IN` voices `Aditi`/`Kajal`) are accessible in `ap-southeast-2`. However, Bedrock `Converse` currently fails (`authorizationStatus: NOT_AUTHORIZED` / account verification pending), and Lambda concurrency is `10.0` with Case `179701220400598` (`CASE_OPENED` for `1000.0`). Prefer Bedrock once verification clears; if still blocked, escalate to `aws-verification@amazon.com` and ask on Discord before using any fallback.
6. **Free plan limits.** Check which services your Free plan account can use. If one needs a Paid plan upgrade, decide as a team first, since charges can start beyond credits after an upgrade.
7. **Team access.** The new sign-up has no root user and no IAM Identity Center. Teammates are invited in AWS Settings with administrator access, so agree the rules: no Upgrade, no leftover big resources, no keys in the repo.
8. **Frontend load.** Role C owns up to 13 pages. Give B or D a few (Stock, Needs, Updates), and do the Level 14 pages last.
9. **Stitch output.** The `User Interface/` folder is fine as sketches. Do not commit exported code before 8 AM IST on Dec 17; regenerate it after the start and list Stitch among your AI tools.
10. **Message set wording & pre-check status.** `survey/survey.json` has been anonymized (`persona_name` stripped), schema-normalized (`expiresInHours` across all 100 rows, unregistered `spot_report` `siteName` populated, `ID 18`/`62`/`71`/`73`/`76` edge cases aligned), and split 70/30 into `survey/survey_dev_70.json` and `survey/survey_holdout_30.json`. In the README, writeup and video, say how many people contributed and how it was collected, and get permission before quoting any real NSS member.
11. **Pre-check verification notes:** Verified RMC Control Room `0771-2535780` (`raipur.gov.in`, plus `181`/`1100`), NIT Raipur (`21.2494, 81.6049`), and Raipur Junction (`21.2564, 81.6298`). Before seeding, verify Mekahara (`Jail Road, Moudhapara ~21.2521, 81.6394` vs `21.2380, 81.6330` in `Start.md`) and Vivekanand Ashram (`21.2341, 81.6536` vs `21.2435, 81.6190`). Use clearly fake numbers for demo contacts.
12. **UI mockup audit note:** The 30 Stitch HTML sketches in `User Interface/stitch_blanket_run_platform/` inline their Tailwind/HTML rather than using the `@components/*.html` files referenced in `blanket_run_design_system.md`, and `3. Board` sketches omit explicit `Mark collected` and `Share to WhatsApp` card buttons—remember to include both when building the live React screens after Dec 17.
