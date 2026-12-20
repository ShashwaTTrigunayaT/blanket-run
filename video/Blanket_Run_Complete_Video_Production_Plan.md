# Blanket Run --- Complete Cinematic Video Production Plan

## Project overview

**Project:** Blanket Run --- Intelligent Winter Relief Coordination\
**Event:** Amazon Winter Hacks 2026\
**Target duration:** 2:55--3:00 minutes (maximum 180 seconds)\
**Resolution:** 1920 × 1080\
**Aspect ratio:** 16:9\
**Frame rate:** 30 FPS\
**Format:** MP4\
**Narration:** Professional English AI voice\
**Visual direction:** Cinematic storytelling + premium product
presentation + technical explainer

### The objective

Create a complete, professionally produced product film that explains
the winter-relief coordination problem, introduces Blanket Run,
demonstrates the real application, explains its strongest engineering
capabilities, and ends with credible technical proof.

This must not be a basic screen recording, slideshow, or collection of
disconnected feature demonstrations. It should feel like a polished
startup product launch film.

The central message is:

> **When a shelter's needs change on a cold night, the delivery plan
> adjusts and nothing is promised twice.**

The narrative should follow:

**Human problem → Blanket Run → Intelligent allocation → Reliability →
AI-assisted intake → Live coordination → AWS architecture → Engineering
proof.**

------------------------------------------------------------------------

# 1. Understand the actual project first

Before producing video assets, inspect the repository and README
thoroughly.

Understand:

-   The application's purpose and target users.
-   The frontend, backend, APIs and database.
-   The actual deployed AWS architecture.
-   All 14 implemented levels and how they work.
-   The main user journeys.
-   Which workflows can be demonstrated reliably in the deployed
    application.
-   Existing branding, colours, typography and UI design.

Use the README and source code as the technical source of truth.

**Do not invent features, integrations, workflows, test results or
impact claims.** If a feature cannot be demonstrated reliably, explain
it with an accurate technical animation and label it appropriately.

## Project facts to preserve

Blanket Run is a winter relief coordination platform that helps
volunteer groups track donated blankets, jackets and perishable food;
route scarce stock to urgent shelters and street-animal locations; and
coordinate pickups without double-booking.

The README documents 14 implemented levels:

1.  Atomic claims and stock/needs safety.
2.  Min-cost flow matching engine.
3.  Live replanning and WebSockets.
4.  Bilingual intake agent for Hindi, Hinglish and English.
5.  Concurrency stress test.
6.  Automatic release of stale claims.
7.  Waiting-time priority.
8.  Hindi voice-note processing.
9.  Sign-in and Cedar-based role permissions.
10. Unclaimed-pickup escalation.
11. Cold-night forecast priority boost.
12. Donation-pile photo analysis.
13. Spoken Hindi shelter confirmation.
14. Consent-based volunteer tracking and ETA.

The README documents these engineering results:

-   50 simultaneous claims.
-   1 successful claim.
-   35 rejected claims.
-   0 overbooked claims.
-   0 HTTP 500 errors.
-   14/14 unit tests passed.

Preserve the exact meaning and limitations of these results. Do not
imply that the 35 rejected requests account for every unsuccessful
request; the README also records 14 HTTP 503 responses caused by the
Free-tier Lambda concurrency cap.

------------------------------------------------------------------------

# 2. Creative direction

Combine three visual styles.

## A. Cinematic winter storytelling

Use for the opening and problem statement.

Visual direction:

-   Cold winter-night atmosphere.
-   Restrained cinematic lighting.
-   Winter-relief context.
-   Slow, controlled camera movement.
-   Atmospheric sound design.
-   Emotionally engaging but not melodramatic.

Use licensed footage or generated footage that supports the story. Do
not present generic footage as actual Blanket Run field activity.

## B. Premium product presentation

Use for the product reveal and application walkthrough.

Visual direction:

-   Actual application shown inside an elegant browser frame.
-   Smooth zooms and camera moves.
-   Carefully highlighted UI elements.
-   Animated information cards.
-   Subtle parallax and depth.
-   Clean typography.
-   Smooth transitions between workflows.

The real application must remain the hero. Motion graphics should
clarify the interface, not obscure it.

## C. Technical motion graphics

Use for explaining the engineering.

Visual direction:

-   Animated allocation networks.
-   Resource-flow diagrams.
-   Transaction and conflict visualisations.
-   Moving data flows.
-   AI processing pipelines.
-   Weather-priority visualisation.
-   GPS and ETA map visualisation.
-   Accurate AWS architecture diagram.

Animations must explain the actual implementation rather than merely
decorate the screen.

------------------------------------------------------------------------

# 3. Final video structure

The following timing is the final target. Keep the complete rendered
video at or below 180 seconds.

  ---------------------------------------------------------------------------
  Scene                           Time             Duration Main content
  --------------- -------------------- -------------------- -----------------
  1\. Cinematic             0:00--0:12               12 sec Winter atmosphere
  opening                                                   and logo

  2\. The problem           0:12--0:28               16 sec Changing needs,
                                                            limited stock,
                                                            coordination

  3\. Product               0:28--0:43               15 sec Introduce Blanket
  reveal                                                    Run and real
                                                            dashboard

  4\. Intelligent           0:43--1:08               25 sec Min-cost flow and
  allocation                                                scarce-resource
                                                            distribution

  5\. Reliability           1:08--1:33               25 sec Atomic claims,
  and replanning                                            conflict
                                                            rejection, live
                                                            updates

  6\. AI-powered            1:33--1:53               20 sec Hindi voice and
  intake                                                    donation photo
                                                            workflows

  7\. Live                  1:53--2:13               20 sec Weather,
  coordination                                              volunteer
                                                            tracking and ETA

  8\. Automation            2:13--2:28               15 sec Stale-claim
  and security                                              release, RBAC,
                                                            escalation, Polly

  9\. AWS                   2:28--2:43               15 sec Accurate
  architecture                                              serverless
                                                            architecture

  10\.                      2:43--3:00               17 sec Stress-test
  Engineering                                               results, tests
  proof and close                                           and final brand
  ---------------------------------------------------------------------------

The timings are targets. Adjust narration and transitions to fit
naturally, but do not exceed the hackathon's confirmed three-minute
limit.

------------------------------------------------------------------------

# 4. Scene-by-scene creative brief and narration

## Scene 1 --- Cinematic opening (0:00--0:12)

### Visuals

-   Begin on a dark screen.
-   Introduce subtle winter ambience.
-   Reveal a cinematic winter-night environment.
-   Show restrained winter-relief imagery.
-   Reveal the Blanket Run logo.
-   Display the tagline: **"When needs change, relief adapts."**

### Narration

"On a cold winter night, a blanket can mean the difference between
discomfort and warmth. But getting the right resources to the right
people is not always simple."

### Production notes

Keep this short and memorable. Do not spend too much of the three-minute
runtime on stock footage.

## Scene 2 --- The problem (0:12--0:28)

### Visuals

Show three concise situations:

1.  A shelter's needs change.
2.  Available donations are insufficient for all requests.
3.  Multiple volunteers may attempt to claim the same stock.

Use simple animated diagrams and typography:

-   Changing shelter needs.
-   Limited donated resources.
-   Conflicting pickup claims.
-   Uncoordinated deliveries.

### Narration

"Volunteer groups collect blankets, jackets and food. But the challenge
begins after collection. Shelter requirements change, resources become
scarce, and volunteers need to coordinate deliveries without conflicting
claims."

## Scene 3 --- Introducing Blanket Run (0:28--0:43)

### Visuals

Transition from the problem animation into the actual deployed
application.

Show:

-   Main dashboard.
-   Navigation.
-   Inventory or stock overview.
-   Shelter needs.
-   Allocation overview, where available.

Use an animated browser frame and controlled camera movement. Keep the
interface readable.

### Narration

"Meet Blanket Run, a winter relief coordination platform that connects
volunteers, available stock and urgent needs through one intelligent
system."

## Scene 4 --- Intelligent allocation (0:43--1:08)

**Priority: Critical differentiator.**

### Visuals

Create an animated network with:

-   Multiple shelters and animal locations.
-   Different requirements and urgency levels.
-   Limited available stock.
-   Connections showing the allocation plan.

Explain the actual min-cost flow logic. Briefly highlight:

-   Priority score.
-   People-versus-animals ordering.
-   Distance.
-   Waiting-time bonus.
-   Exclusion of expired food.

Transition into the actual planner output in the application.

### Narration

"At the heart of Blanket Run is a min-cost flow optimisation engine. It
evaluates available resources against shelter needs, urgency, distance
and waiting time. When donations are limited, it calculates an
allocation plan to help route scarce stock where it is most needed."

### Accuracy

Use a scenario consistent with the actual planner. Do not claim that the
algorithm guarantees a globally optimal social outcome beyond its
implemented cost and priority logic.

## Scene 5 --- Atomic claims and real-time replanning (1:08--1:33)

**Priority: Critical differentiator.**

### Visuals

Demonstrate the actual workflow:

1.  Show an available pickup.
2.  Show one volunteer successfully claiming it.
3.  Show a second attempt for the same pickup.
4.  Show the conflicting claim being rejected.
5.  Show the updated state on the application.
6.  Show a change in shelter requirements triggering replanning and live
    updates.

Use concise callouts:

-   Atomic transaction.
-   Conflict rejected.
-   No double-booking.
-   Live plan update.

### Narration

"An allocation plan is only useful if it can be executed reliably.
Blanket Run uses atomic database transactions to prevent duplicate
pickup claims. When requirements change, real-time updates help
connected participants stay in sync and the delivery plan can be
recalculated."

### Accuracy

Use a real demonstration or a technically faithful animation. Do not
fake a successful live transaction.

## Scene 6 --- AI-powered multilingual intake (1:33--1:53)

### Visuals

Demonstrate two real workflows:

**Voice intake** - Show a Hindi voice note. - Animate an audio
waveform. - Show transcription. - Show the structured coordinator
draft. - Show missing fields if applicable.

**Donation photo intake** - Show an uploaded donation-pile photograph. -
Show the actual image-processing workflow. - Show the pending
stock-offer draft.

On-screen text:

**"From voice and images to structured information."**

### Narration

"Volunteers can report updates in Hindi, Hinglish or English. Voice
notes are transcribed and AI-assisted extraction prepares structured
drafts. Donation photographs can also be analysed to create stock-offer
drafts, while coordinators retain control over what enters the live
system."

### Accuracy

The README documents Amazon Transcribe and Bedrock Vision, with Gemini
also referenced for intake. Show only the integration actually used by
the demonstrated workflow. Do not imply that an unverified model is part
of the deployed path.

## Scene 7 --- Weather intelligence and live coordination (1:53--2:13)

### Visuals

Show:

1.  A weather card with the temperature dropping to the configured
    threshold.
2.  An active need receiving a priority boost.
3.  A volunteer sharing location with consent.
4.  A map with route and ETA.
5.  A shelter ETA view, if available.

### Narration

"Blanket Run also responds to changing conditions. Weather forecasts can
increase the priority of active needs on colder nights. With
consent-based volunteer location sharing, shelters and coordinators can
view estimated arrival times and follow delivery progress."

### Accuracy

The README specifies a cold-night threshold of 10°C or below. Do not
imply continuous tracking without consent.

## Scene 8 --- Automation and security (2:13--2:28)

This is a compact montage. Do not turn it into four separate long
explanations.

### Show these capabilities

-   **Automatic stale-claim release:** An uncollected claim expires,
    stock becomes available again, and replanning is triggered.
-   **Waiting-time priority:** A need accumulates a waiting bonus, up to
    +2.
-   **Role-based access:** Briefly distinguish Coordinator, Volunteer
    and Shelter permissions.
-   **Automated escalation:** A pickup reminder progresses to
    coordinator escalation.
-   **Spoken confirmation:** Briefly show an Amazon Polly Hindi
    confirmation if time permits.

### Narration

"Automated claim release, waiting-time priority, role-based permissions
and escalation workflows add another layer of operational reliability.
Spoken Hindi confirmations help make delivery communication more
accessible."

### Accuracy

Use the actual configured timeout, role permissions and escalation
workflow. Do not invent a reminder schedule or claim that every role can
perform actions it cannot.

## Scene 9 --- AWS architecture (2:28--2:43)

### Visuals

Build an animated diagram based on the actual README architecture.

Show the major paths:

-   React and Tailwind frontend hosted on AWS Amplify.
-   API Gateway HTTP API and WebSocket API.
-   Lambda functions.
-   DynamoDB and DynamoDB Streams.
-   Broadcast Lambda.
-   EventBridge scheduled functions.
-   Step Functions escalation workflow.
-   S3 for audio and donation photos.
-   Cognito and Amazon Verified Permissions.
-   Amazon Transcribe, Bedrock and Polly.

Animate the data moving through the actual connections.

### Narration

"Built on AWS serverless infrastructure, Blanket Run combines API
Gateway, Lambda and DynamoDB with real-time WebSockets. EventBridge and
Step Functions automate operational workflows, while AWS identity and AI
services support secure, intelligent coordination."

### Accuracy

Do not draw every service as directly connected to every other service.
Follow the architecture in the README and source code.

## Scene 10 --- Engineering proof and closing (2:43--3:00)

### Visuals

Use a dark, clean results screen.

Display:

**50 SIMULTANEOUS CLAIMS**

Then reveal the documented results:

-   1 successful claim.
-   35 rejected claims.
-   0 overbooked claims.
-   0 HTTP 500 errors.

Then display:

**14/14 UNIT TESTS PASSED**

Finish with the Blanket Run logo and tagline.

### Narration

"In our documented concurrency test, fifty simultaneous claims produced
zero overbooked pickups and zero server errors. Fourteen unit tests
passed. Blanket Run. When a shelter's needs change on a cold night, the
delivery plan adjusts and nothing is promised twice."

### Accuracy

The README also records 14 HTTP 503 responses caused by the Free-tier
Lambda concurrency cap. Do not present the test as having zero rejected
or throttled requests. The 14/14 result refers specifically to unit
tests.

------------------------------------------------------------------------

# 5. Feature coverage requirements

All 14 implemented levels must be represented somewhere in the video,
but they do not all need individual scenes.

    Level Feature                                Where to show
  ------- -------------------------------------- ---------------
        1 Atomic claims and stock/needs safety   Scene 5
        2 Min-cost flow matching                 Scene 4
        3 Live replanning and WebSockets         Scene 5
        4 Multilingual intake agent              Scene 6
        5 Concurrency stress test                Scene 10
        6 Automatic stale-claim release          Scene 8
        7 Waiting-time priority                  Scene 8
        8 Hindi voice notes                      Scene 6
        9 Cognito and Cedar RBAC                 Scene 8 and 9
       10 Step Functions escalation              Scene 8 and 9
       11 Cold-night weather priority            Scene 7
       12 Donation photo analysis                Scene 6
       13 Spoken Hindi confirmation              Scene 8
       14 Volunteer tracking and ETA             Scene 7

## Feature priority

Give the most visual attention to:

1.  Min-cost flow allocation.
2.  Atomic claims and concurrency protection.
3.  Real-time replanning.
4.  Multilingual AI intake.
5.  Donation photo analysis.
6.  Volunteer tracking and ETA.

Represent the remaining features with concise, accurate demonstrations
or architecture callouts.

Do not waste time on lengthy demonstrations of basic login, ordinary
CRUD operations, generic API calls, installation instructions or
dependency lists.

------------------------------------------------------------------------

# 6. Actual application recording plan

The real application must be demonstrated. Do not replace it with static
mockups.

**Deployed frontend:**\
https://main.d2n06frn843j2w.amplifyapp.com

**Demo coordinator access code from README:**\
`blanket2026`

Use the demo access code only in the private recording workflow. Never
display credentials or access codes in the final video.

## Record these workflows

  -----------------------------------------------------------------------
  Recording                           Required content
  ----------------------------------- -----------------------------------
  Dashboard                           Main system overview

  Inventory                           Available blankets, jackets and
                                      food

  Shelter needs                       Requirements and urgency

  Planner                             Actual allocation result

  Pickup                              Successful claim and conflict
                                      rejection

  Replanning                          Changed needs and updated plan

  Voice intake                        Hindi voice processing and draft

  Photo intake                        Donation image analysis and draft

  Weather                             Cold-night priority change

  Tracking                            Consent-based location, map and ETA

  Confirmation                        Spoken Hindi confirmation

  Automation                          Stale-claim release and escalation,
                                      if safely demonstrable

  Access control                      Coordinator, Volunteer and Shelter
                                      permissions
  -----------------------------------------------------------------------

## Recording guidelines

-   Use synthetic demonstration data.
-   Use consistent browser dimensions.
-   Keep text readable.
-   Avoid unnecessary mouse movement.
-   Avoid broken screens, loading errors and empty states.
-   Hide personal information and credentials.
-   Capture only workflows that genuinely work.
-   Record clean takes with a short pause before and after each action.
-   Save raw recordings separately from edited clips.

Use OBS Studio or another reliable screen recorder. Browser automation
may be used for repeatable workflows, but verify the resulting footage.

------------------------------------------------------------------------

# 7. Recommended production toolchain

  -----------------------------------------------------------------------
  Responsibility          Preferred tool          Purpose
  ----------------------- ----------------------- -----------------------
  Main production agent   Antigravity             Inspect, plan,
                                                  implement and
                                                  coordinate production

  Video framework         Remotion                Build and render
                                                  animated scenes

  Animation               React, CSS and          Reusable motion
  implementation          JavaScript              components

  Voice generation        ElevenLabs              Professional narration

  Cinematic footage       Runway or licensed      Opening atmosphere and
                          footage                 supporting visuals

  Screen recording        OBS Studio              Real application
                                                  workflows

  Video processing        FFmpeg                  Audio mixing, encoding
                                                  and final processing

  Final review/editing    DaVinci Resolve         Optional final polish
                                                  and quality control
  -----------------------------------------------------------------------

Official resources:

-   Remotion: https://www.remotion.dev/
-   Remotion documentation: https://www.remotion.dev/docs/
-   ElevenLabs: https://elevenlabs.io/
-   Runway: https://runwayml.com/
-   OBS Studio: https://obsproject.com/
-   FFmpeg: https://ffmpeg.org/
-   DaVinci Resolve:
    https://www.blackmagicdesign.com/products/davinciresolve

Do not force every tool into the workflow. Antigravity should use the
simplest reliable combination. If a paid service or API key is required,
ask before incurring costs. Do not expose API keys in source code or
video assets.

------------------------------------------------------------------------

# 8. Remotion project structure

Create a separate video-production directory. Do not modify or break the
existing application.

Suggested structure:

``` text
video-production/
├── public/
│   ├── footage/
│   ├── recordings/
│   ├── audio/
│   ├── images/
│   └── branding/
├── src/
│   ├── compositions/
│   ├── scenes/
│   │   ├── Opening/
│   │   ├── Problem/
│   │   ├── ProductReveal/
│   │   ├── Allocation/
│   │   ├── Reliability/
│   │   ├── AIIntake/
│   │   ├── Tracking/
│   │   ├── Automation/
│   │   ├── Architecture/
│   │   └── Closing/
│   ├── components/
│   │   ├── BrowserFrame/
│   │   ├── AnimatedText/
│   │   ├── Transitions/
│   │   ├── FeatureCards/
│   │   ├── NetworkGraph/
│   │   ├── ArchitectureDiagram/
│   │   └── Audio/
│   └── Root.tsx
├── scripts/
├── output/
└── README.md
```

Create reusable components for:

-   Scene transitions.
-   Animated typography.
-   Browser frames.
-   UI callouts.
-   Network graphs.
-   Resource-flow animations.
-   Architecture diagrams.
-   Map and ETA overlays.
-   Audio and narration timing.

Keep scene timing configurable so the final runtime can be adjusted
without rewriting every scene.

------------------------------------------------------------------------

# 9. Voice and sound design

## Narration style

Use a natural, confident and professional English voice.

Desired qualities:

-   Clear pronunciation.
-   Moderate speaking speed.
-   Credible technology-founder delivery.
-   Slightly emotional opening.
-   Confident technical explanation.
-   Memorable closing.

Avoid exaggerated advertising language and robotic delivery.

## Audio production

Include:

-   Professional voiceover.
-   Subtle cinematic background music.
-   Restrained winter ambience in the opening.
-   Light UI and transition sound effects.
-   Smooth audio transitions.
-   Balanced loudness.

Music must never overpower narration.

Use properly licensed music and sound effects. Keep narration in
separate scene-level audio files so individual scenes can be adjusted
independently.

------------------------------------------------------------------------

# 10. Visual design specifications

  Element            Direction
  ------------------ ------------------------------------------
  Overall style      Cinematic, premium, modern
  Opening            Dark winter atmosphere
  Product scenes     Clean, polished application presentation
  Technical scenes   Clear diagrams and data flows
  Typography         Modern sans-serif
  Headings           Large and bold
  Body text          Short and readable
  Motion             Smooth, controlled and purposeful
  Transitions        Zoom, fade and movement
  UI                 Actual application recordings
  Sound              Cinematic but restrained

Avoid:

-   Excessive particle effects.
-   Too many moving elements at once.
-   Unnecessary 3D objects.
-   Long paragraphs on screen.
-   Generic stock footage throughout.
-   Fake application interfaces.
-   Animations that make text or the product difficult to see.

------------------------------------------------------------------------

# 11. Production workflow and approval gates

Do not render the entire video before reviewing the creative direction
and samples.

  Stage   Work                                             Approval
  ------- ------------------------------------------------ ----------
  1       Inspect repository, README and application       Required
  2       Confirm feature accuracy and story               Required
  3       Finalise narration and storyboard                Required
  4       Record actual application workflows              Required
  5       Produce a 15-second opening sample               Review
  6       Produce a 20-second product walkthrough sample   Review
  7       Build the remaining Remotion scenes              Review
  8       Generate and integrate narration                 Review
  9       Add music, ambience and sound effects            Review
  10      Render the full video                            Required
  11      Watch the complete rendered video                Required
  12      Fix issues and export final MP4                  Required

The two early samples should establish the visual quality before the
full production is rendered.

Do not stop after producing a storyboard, sample or preview. The
requested deliverable is the complete final video.

------------------------------------------------------------------------

# 12. Final deliverables

Produce:

1.  **Final MP4 video** --- 1920 × 1080, 16:9, 30 FPS, no longer than
    180 seconds.
2.  **Complete narration script** --- final spoken words, organised by
    scene.
3.  **Scene-by-scene storyboard** --- visual direction and timing.
4.  **Remotion source code** --- complete, reusable video project.
5.  **Animation components** --- organised and reusable.
6.  **Video thumbnail** --- suitable for YouTube.
7.  **Production assets** --- organised footage, recordings, audio and
    graphics, subject to their licences.
8.  **README for the video project** --- setup, dependencies and render
    instructions.

Save outputs in a separate folder and preserve the existing application.

------------------------------------------------------------------------

# 13. Final quality-control checklist

Before declaring the task complete, verify:

-   [ ] Video is no longer than 180 seconds.
-   [ ] Export is 1920 × 1080 and 16:9.
-   [ ] Final MP4 plays from beginning to end.
-   [ ] Actual application workflows are shown.
-   [ ] All 14 implemented levels are represented.
-   [ ] Min-cost flow is explained accurately.
-   [ ] Atomic claims are demonstrated accurately.
-   [ ] Real-time replanning is demonstrated accurately.
-   [ ] Voice and photo intake are represented accurately.
-   [ ] Weather priority and volunteer tracking are accurate.
-   [ ] Automation and role permissions are represented accurately.
-   [ ] AWS architecture matches the implementation.
-   [ ] Stress-test figures are correct and contextualised.
-   [ ] Unit-test result is described correctly.
-   [ ] Narration is synchronised.
-   [ ] Music does not overpower narration.
-   [ ] Text is readable.
-   [ ] No credentials or private information are exposed.
-   [ ] No unlicensed assets are used.
-   [ ] Complete video has been watched and reviewed.

------------------------------------------------------------------------

# 14. The creative principle to preserve

The three strongest ideas are:

## INTELLIGENCE

Blanket Run uses min-cost flow to allocate scarce resources according to
the implemented priority and cost logic.

## RELIABILITY

Atomic transactions prevent duplicate pickup claims, supported by a
documented concurrency stress test.

## ADAPTABILITY

When shelter needs and conditions change, the system can replan and
communicate updates.

Everything else supports these three ideas.

The video must make judges understand the human problem, see the real
product, appreciate the engineering and trust the evidence.

**Do not make the video feel like 14 disconnected features. Make it feel
like one intelligent system solving one meaningful winter-relief
coordination problem.**
