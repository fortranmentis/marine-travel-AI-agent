# Validation record — updated 2026-12-09 (Asia/Seoul)

## v0.10 scheduling and traveler workflows — 2026-12-09

- **Regression:** 216 Python and 28 Node.js tests passed. Chromium covered the origin selector, calendar download, share link, and failed/clarifying/successful chat recovery against both SQLite and an isolated PGlite/PostGIS PostgreSQL-compatible server. The service test uses synthetic venues and forecasts. A synthetic completed journey also copied from SQLite with its plan revision and an idempotent rerun. Native PostgreSQL/PostGIS coverage is configured in CI.
- **60 paired synthetic cases:** greedy and matrix-only both placed 185 out of 240 requested visits. The CP-SAT pilot placed 197 out of 240. All variants preserved 40 fixed bookings and had zero checked venue-rule violations. Among 48 equal-visit pairs, measured simulated travel totals were 13,471 vs. 13,375 seconds. Matrix-only used 637 individual route lookups plus 48 matrices versus 637 individual lookups in the baseline. The pilot used 671 individual lookups plus 48 matrices. This evidence supports keeping rollout opt-in and does not establish an end-to-end speed gain.
- **Live providers and model:** a public OSRM car request returned an 8×8 table. One live Incheon mainland car scenario used CP-SAT and scheduled two visits. TourAPI introduction data for eight places entered the local review queue. The configured Ollama model selected the expected tool with schema-valid arguments in eight synthetic Korean prompts. No tool was executed during that model benchmark. Qwen also extracted indoor and exhibition preferences, market exclusion and an 800 m walking cap from one prompt, and selected a replacement restricted to the second day's afternoon from another.
- **Deployment and source boundaries:** production OIDC tokens, a live independent PostgreSQL cluster, the local Langfuse dataset upload, separate extraction/embedding models, and warning/tide credentials were unavailable in this checkout. SQLite vectors and provider contracts were checked with synthetic data. [Setup and limits](docs/ADVANCEMENT.md)

## Traveler recovery, evidence and source refresh — 2026-12-09

- **Regression:** 197 Python tests, 28 Node tests and a Chromium traveler check. The browser tested deferred graph loading, a failed chat request, a question without a new plan and a successful revision, with recovery after reload. The browser used a synthetic scenario.
- **Provider refresh:** 27,886 TourAPI records through legal-region queries and 290 sea-travel forecast records. One tourism record was omitted because its identifier was missing. The sea-travel snapshot covers December 9–15. All four reviewed venues matched current catalog IDs.
- **Live itinerary smoke:** the same one-visit request completed with recorded success in 2.08 seconds for rules and 30.59 seconds for the configured Ollama model. The AI execution recorded one Ollama call and `build_itinerary`. These are single-run request timings. The transport credential file configured for this checkout was unavailable.

## v0.9 LangGraph service — 2026-11-02

- **Offline:** 195 Python and 28 Node tests pass. Fourteen new service/storage cases cover real SQLite checkpoint pause/resume, bounded rechecks, fixed bookings, fresh weather on resume, capability auth, stale replies, persistent revisions/undo, failed replan preservation, explicit retry, startup interruption, TTL/capacity cleanup, missing-plan expiry and idempotent registration. Browser helpers reject malformed recovery references and hide choices outside pending status. Provider/model data in these tests is synthetic.
- **Synthetic browser + real HTTP:** labelled localhost fixture rain/walking constraints produced 1/3 visits and a choice. After restarting that fixture and reloading the same tab, the pending choice and locked edit controls returned. Explicitly allowing transit produced 3/3 visits and unlocked edits. At 390px the document width was 375px. A separate real HTTP stream closed after its first ticket (0.053s); polling recovered its completed pending result. [Pending](docs/langgraph-v09-pending.png), [mobile](docs/langgraph-v09-mobile.png), [resumed](docs/langgraph-v09-resumed.png).
- **Production stack:** actual Qwen request completed in 35.689s with a warning-bearing execution summary, 13 steps and the three expected LangGraph tools. Local Langfuse returned 14 observations including two generations under the same run/trace ID; explicit input/output fields remained empty. After app container recreation, the browser restored the completed two-visit plan and downloaded its persisted PDF (66,071 bytes). [Live restoration](docs/langgraph-v09-live.png), [sanitized evidence](reports/v09-service-check.json).
- **Limits:** live Qwen used a non-rainy forecast; the rain branch evidence is synthetic. This is not a model explanation-quality or safety benchmark. Raw graph recovery state stays local for two hours and is richer than the seven-day telemetry. Cross-device recovery, hosted LangGraph, automatic weather monitoring and resumable free-form chat are not claimed.

## v0.8.2 planning policy — 2026-11-02

- **Offline:** 181 Python and 26 Node tests pass, including 20 data-driven eligibility cases and 13 integration cases for weather-time overlap, morning outdoor/afternoon indoor placement, empty indoor supply, fixed conflicts, route failures, walking caps, children/rests, group buffers, stale weather, provenance validation, closed food, replacement atomicity and unconfirmed ferry returns. [Inputs/expectations](docs/PLANNING_RULES.md), [executable JSON](docs/planning-scenarios.json).
- **Evidence boundary:** scenarios use synthetic forecasts, reviewed facts and routes. No production indoor venue classifications, new live weather accuracy benchmark or ferry operating guarantee are asserted. The 60% precipitation probability, 8m/s wind and walking/rest thresholds are product assumptions, not scientific or official safety standards. One existing Starlette/httpx deprecation warning remains.
- **Live model/UI:** a real Qwen `build_itinerary` request completed with a warning-bearing execution summary in 35.676 seconds. The sunny November 3 Incheon draft retained the selected relaxed pace, two 60-minute tourist visits and two 30-minute rests. Venue types remained explicitly unverified. [Sanitized summary](reports/v082-smoke.json), [desktop](docs/rules-v082-desktop.png), [mobile](docs/rules-v082-mobile.png). At 390px the document width was 375px. This does not constitute live rain-transition validation.
- **Model prose limit:** the free-form explanation used an unsupported comfort phrase despite the system instruction. The structured schedule/venue evidence and explicit unverified labels, rather than that phrase, are the validation evidence. This patch does not establish model explanation accuracy or safety judgments.

## v0.8.1 reliability — 2026-11-02

- **Offline:** 148 Python and 26 Node tests pass. New scenarios exercise old active runs amid newer completions, active/step snapshot limits, idempotent connection release, cancellation before first read, replay regression, stale responses after logout, rapid visibility changes, invalid-auth retry termination, temporary-error backoff, bounded active-priority cache and exactly-once observation closure.
- CI and documented Node commands now execute both test files; the added lifecycle tests are not omitted from CI.
- These tests use deterministic fakes and isolated SQLite files. They do not by themselves prove live network recovery or provider availability.
- **Live HTTP:** eight sequential connections to the deployed SSE endpoint received snapshots and returned the connection count to zero after every close. Invalid authentication returned 401 without allocating a connection. [Sanitized results](reports/v081-stream-check.json).
- **Browser recovery:** invalid-token submission closed the private operator view; authenticating again restored the graph. After restarting the local app container, the already-open operator page reconnected and restored its graph without a page reload. [Recovery screenshot](docs/reliability-v081.png). This exercises a local restart, not every possible network failure.
- **Scope:** no new model-quality or provider-availability benchmark was performed for this patch. Langfuse duplicate-completion and usage validation are covered by isolated SDK fakes; the preceding v0.8 section records actual ingestion evidence.


## v0.8 live graphs and Langfuse — 2026-11-02

- **Offline:** 143 Python and 18 Node tests passed. New coverage includes graph repeats/bounds/parent edges/idempotence, SSE Korean chunks/heartbeats/auth, bounded feed clients/gaps, trace parentage, input/output omission, token counters, fail-soft Langfuse and expiry retry after local pruning. Existing Starlette/httpx deprecation warning remains.
- **Local Langfuse:** 4.72.0 OSS web/worker with dedicated PostgreSQL, ClickHouse, Redis and MinIO. Public health and authenticated project query returned 200. Only its UI port 3000 is published on loopback; storage/cache ports remain internal. Images are pinned, including MinIO by digest.
- **Real Qwen + SSE:** model status `ok`, warning-bearing execution due to missing photo evidence, 17 step updates, ten execution steps, first public event at 1.428 seconds. A matching operator SSE connection observed the same run before completion.
- **Real ingestion:** 11 Observations v2 rows included two generations under the same trace ID as the local run ID. Explicit `core,basic,usage,metadata,io` fields confirmed empty raw input/output and two generations with token usage. [Sanitized evidence](reports/v08-observability-check.json).
- **UI:** desktop graph rendering, real in-progress blue nodes, completion colors, node duration selection and same-run Langfuse navigation were checked. On a 390px mobile viewport, travel/ops page scroll width was 375px after the selector-width fix. [Desktop](docs/graph-v08-ops.png), [mobile](docs/graph-v08-mobile.png), [Langfuse](docs/langfuse-v08.png).
- **Limits:** Langfuse export is asynchronous and best-effort; pre-integration history is not backfilled. OSS built-in retention is not claimed; the app queues its own expired trace IDs for official batch deletion. Seven-day physical deletion timing has not been measured. Model pricing is not configured.


## v0.7 workflows — 2026-11-02

- **Offline:** 135 Python and 13 Node tests pass, including component atomicity/preservation, shared lock, bootstrap, retry cooldown/cap, job deduplication, auth separation, secret omission, interrupted-run recovery, seven-day cleanup and fail-soft traveler summaries. One existing Starlette/httpx deprecation warning remains.
- **Docker:** app built with Playwright Chromium and Nanum Gothic; app and n8n 2.45.7 run on loopback-only ports 8001/5678. Compose syntax and app health checked. A simultaneous native validation server caused SQLite cross-OS access failure; it was stopped before successful container validation. The documented deployment requires one backend against the shared data directory.
- **Live collection:** independent tourism job collected 7,644 rows; sea-travel job collected 290 rows. Both validated and atomically saved; [sanitized evidence](reports/v07-sync-check.json).
- **n8n:** manual branch requested the internal job, polled through completion and reached the success node. Only after that success, the five-minute schedule was published and n8n restarted. The scheduled policy avoids provider calls when current data is already present. See [workflow](workflows/marine-refresh.json) and [operational guide](docs/WORKFLOWS.md).
- **Qwen:** actual `qwen3.8:27b-mtp-q8_0` request returned its first public progress event in 0.127 seconds, then completed in 18.286 seconds with model status `ok` and ten execution steps. Missing photo evidence made its execution summary warning-bearing. This is a smoke observation, not a model-quality benchmark; [stream evidence](reports/v07-qwen-check.json).
- **Source boundary:** the first Gangneung request failed because its fixed tourism gateway was absent from the latest upstream catalog. Its failure remained visible; the successful check used an enabled Incheon region. No guessed replacement gateway or falsely verified travel conditions were introduced.
- **UI:** Desktop and 390px mobile checks passed; mobile ops document width was 390px, and the travel page was 375px. [Operator records](docs/ops-v07-runs.png), [mobile ops](docs/ops-v07-mobile.png), [progress dialog](docs/progress-v07.png). Mermaid structure and pipeline render locally; operator auth, run details, persisted records after reload and published n8n editor were checked. Captures are dated evidence, not live service guarantees.


## v0.6 official transport APIs — 2026-10-16

- **Offline regression:** 123 Python and 12 Node.js tests passed. Python emits one existing Starlette/httpx deprecation warning. Tests isolate external transport credentials and use mocks; these are not live-provider evidence.
- **Live providers:** all seven services authenticated successfully. The [sanitized report](reports/transport-connections.json) records operation codes/counts: KOMSA 4 rows; TAGO terminal query 27; nearby stops 10; current arrivals 8; route info 1, ordered stops 132 and positions 26; subway station search 13, weekday departures 113 and exit bus links 7. Counts are time-specific observations.
- **Live Qwen:** both new typed tools, `get_ferry_timetable` and `get_nearby_transport`, executed successfully. This is a tool-call smoke check, not an accuracy benchmark.
- **Ferry integration:** October 17 Deokjeokdo references returned 8 rows, 8 exact departure matches, 2 shared-arrival flags and 4 reference pairs. The HTTP island draft retained 2 tourism visits and conditional access; no ferry slots or verified round-trip claims were invented.
- **Missing data:** a Saturday subway query returned no timetable rows, while the checked weekday returned 113. No data is not evidence of no service. Live arrivals are not applied as future-day schedules.
- **Source findings:** intermediate-destination arrival times can repeat; some terminal names/addresses conflict. The integration retains flags and excludes affected reference pairs; it does not correct source facts by inference or use unverified terminal addresses for navigation.
- **Mobile:** at a 390px viewport, the dialog measured 337px wide with 320px scroll width; the page scroll width was 375px. No horizontal overflow was observed. [Mobile evidence](docs/transport-api-mobile.jpg).
- **UI:** desktop stop → arrivals → route/positions and subway lookup were exercised against the local HTTP service; the dated ferry panel displayed its reference/verification limits. See the screenshots and [API quality contract](docs/TRANSPORT_API.md).
- **Limits:** full multimodal routing remains browser-backed. Arrival accuracy, terminal transfers, holiday exceptions, booking availability and complete ferry round trips remain unverified. Operating hours and child suitability are unchanged limitations.


## v0.5.1 conditional island tourism — 2026-10-16

- **111 Python + 11 Node tests passed**; frontend syntax and `git diff --check`
  passed. The existing Starlette/httpx deprecation warning remains. New regressions
  cover all five pilot scopes, exact-ID joins, source-region forecasts, future
  date isolation, unknown/cancelled access, no fabricated ferry slots, fixed-visit
  boundaries, scoped food, replacement and undo preserving access state.
- Real local API generated tourism visits in all five newly enabled scopes:
  Baengnyeongdo 2; Deokjeokdo 2; Jeungdo 2; Heuksando 1; Geomundo 1. Source and
  route limits reduced the last two requests below the requested two visits.
  No slots were invented to meet that count. Available adjacent car routes were
  returned for the first three; one-visit days have no inter-visit route.
- Real KOMSA public observations at **11:30 KST** yielded exact licensed-route
  matches 4 / 8 / not requested / 9 / 4 respectively. These are all matching
  observations, including non-operating/historical departures, not usable
  outbound/return pairs. Arrival, reservation and mainland access flags stayed
  false. Jeungdo uses the documented bridge classification without inventing a
  ferry; no mainland approach was verified. No reviewed island manifest enabled.
- Real Qwen request returned `ok` with `build_itinerary: ok` after one rejected
  tool argument set. The final plan retained `conditional_island` and unknown
  access. This is one recovery observation, not a tool-use quality benchmark.
- Browser checked active national island buttons, explicit pilot-island names,
  Deokjeokdo generation, the persistent caveat/actual observation card and the
  action opening the complete Incheon table. Desktop/mobile document widths
  were 1265/375px in 1280/390px viewports, with no horizontal page overflow.
  [Desktop](docs/island-draft-desktop.jpg), [mobile](docs/island-draft-mobile.jpg).
- A one-page Deokjeokdo Korean PDF was generated and text-checked for the
  unconfirmed-access warning, then rendered with Poppler and visually inspected.
  Island title, forecast, visits, transfers and caveats fit without clipping.
- The new scopes map inspected tourism IDs to pilot islands; these are not
  official KHOA polygons or complete island inventories. An exploratory PATIS
  detail screen displayed port times for one Yeosu sailing, but consistent data
  for every pilot route was not established and no PATIS-based pairing was added.
  A non-pilot TourAPI port coordinate was inconsistent with its address and was
  excluded from approach verification; no guessed coordinate correction was made.
- Full dated round trips, terminal coordinates, port access, vehicle shipping,
  lodging, reservations, future timetable integration and more island records
  remain work. See [contract](docs/ISLAND_DRAFTS.md). Repeat live probes explicitly
  with `python scripts/check_island_drafts.py --ai`; local reports remain ignored.

## v0.5 PDF, attraction filtering and actual ferry operations — 2026-10-16

- **102 Python + 11 Node tests passed** on the final source. Existing
  Starlette/httpx deprecation warning remains. Frontend syntax and
  `git diff --check` passed. Offline CI uses synthetic/mocked sources; the PDF
  unit fixture uses Helvetica for portability and is not Korean-font evidence.
- New regressions cover generic-facility exclusions and retained museum/gallery
  categories; initial plans and rejected replacements; ferry table/header/date/
  freshness failures, malformed rows, operation labels, unknown arrivals/seats,
  cache clone isolation, API validation and the sixth typed model tool; PDF
  contents, XML escaping, day-window weather, missing fonts, revision conflict,
  expiry and no-store headers; exact licensed-route filtering in the UI.
- Existing tourism catalog profile: 10,102 records, 5,176 tourism-type candidates,
  **81 exclusions / 5,095 retained before region/access checks**. Category names
  were checked against the actual TourAPI categoryCode2 response. This is a
  dated selection-policy audit, not a new collection or venue-quality check.
  [Aggregate only](docs/v05-profile.json); credentials/raw source data are excluded.
- Actual Playwright Chromium operated the KOMSA public office selector/search and
  read **77 Incheon departures**, source time **11:14 KST** on October 16. Earlier
  native Qwen request to the configured `qwen3.8:27b-mtp-q8_0` returned `ok` and
  `get_ferry_operations: ok` against the 10:57 source observation. This verifies
  one office/day and one native tool request, not all jurisdictions or reliability.
- Source departure time, vessel, route, direction, origin, operation classification
  and departure status were retained. Arrival, destination, seats and fare remain
  unknown. No reviewed island route was enabled and no reservation was made.
  The model receives at most 12 representative rows with an explicit truncation
  note; the web table can show all returned rows. [Contract](docs/API-v05.md).
- Actual rule-generated Jeju northeast plan exported through the revision-specific
  endpoint: **one A4 page, 61,828 bytes**, Korean text and embedded Korean TTF.
  Poppler-rendered final page was visually inspected: visits, weather, restaurant,
  adjacent car transfers, caveats and metadata fit without clipping. Browser PDF
  button also downloaded a Korean-named attachment. That earlier browser sample
  preceded the final spacing refinement; final layout was checked from the API PDF.
- Desktop 1280px and mobile 390px views were inspected. The ferry office selector,
  real rows and exact licensed-route filter worked (선수-주문: 12 rows). The PDF
  button returned to its enabled state after download. Mobile document width was
  375px within the 390px viewport, without horizontal page overflow.
  [Ferry panel](docs/v05-ferries.jpg), [PDF button](docs/v05-desktop.jpg),
  [mobile](docs/v05-mobile.jpg). Screenshots preserve their observation timestamps.
- Re-run live checks explicitly with `python scripts/check_v05.py --ai` against
  a running local server; outputs go to ignored `.tmp/` and `output/pdf/`.
  Source-page reuse/capacity, future ferry timetables, arrivals, round-trip access,
  inventory, bookings, operator/child conditions and warnings remain unverified.

## Inline travel cards — 2026-10-16

- **77 Python + 10 Node tests passed**; existing Starlette/httpx warning remains.
  Frontend regressions cover slot-ID pairing independent of route order, meal/cafe
  links, car/walk/mixed transit modes, missing coordinates/routes/distance, insufficient
  gaps, non-destination breaks and suppression of ground legs over scheduled ferries.
- Actual local Jeju northeast rule plan displayed Hamdeok Beach → travel card →
  Hunnam restaurant → travel card → Seoubong trail. Source car durations/distances
  were 1 minute/215m and 2 minutes/494m when rounded for display. These observations
  are not real-time traffic or driving feasibility guarantees.
- Desktop 1280px and mobile 390px layouts had no horizontal overflow
  (document widths 1265px / 375px). [Desktop](docs/inline-transfer-desktop.jpg) /
  [mobile](docs/inline-transfer-mobile.jpg) show the actual Jeju itinerary.
- Segment-map action highlighted exactly one route path. Photo captions were absent,
  while the plan-level photo-credit disclosure was present and initially closed.
- The ferry proposal describes a small reviewed-route pilot, separate timetable,
  observed operation status and booking data, and an optional public-screen adapter.
  No ferry data collection, reservation or island activation was added.

## Playwright transit checks — 2026-10-16

- **77 Python + 6 Node tests passed** with `--basetemp=.tmp/pytest-transit-walk`.
  Existing Starlette/httpx deprecation warning remains. No transit API calls are
  allowed in the new browser-provider regression fixtures.
- Offline coverage includes bus/subway transfers, missing distance/fare, later-day
  exclusion, unsupported modes/layouts, directional memory cache and clone isolation,
  future departure metadata, coordinate validation, request count/deadline limits,
  explicit failure, rejected replacement preserving revision, progress events and
  short-leg selection of a walking graph before browser lookup.
- Real Playwright Chromium read the public Naver Map UI for four public-coordinate
  pairs: Incheon Station–Wolmi Park, Busan Station–Haeundae Beach,
  Gangneung Station–Gyeongpo Beach, and Seoul Station–Jamsil Station.
  Three returned bus sections; the last returned subway lines 4 and 2 with one transfer.
  These are individual observations, not nationwide availability or timetable validation.
- The live `/api/transit/route` result preserved the requested October 18 departure,
  reported lookup-time data separately, and returned `departure_time_applied=false`,
  `schedule_verified=false`, no distance/geometry, and a source-map link.
- Final real Qwen `qwen3.8:27b-mtp-q8_0` NDJSON request returned `ok`,
  `build_itinerary: ok`, two tourism visits and one restaurant in Songdo/downtown.
  Both adjacent legs were short walking routes from FOSSGIS, explicitly labelled.
  Progress arrived before the final response (17.42s for this single observation).
- Desktop 1280px and mobile 390px views displayed the mixed-mode planner, actual
  walking map and reference-time caveats without horizontal overflow
  (document widths 1265px / 375px). See [desktop](docs/browser-transit-desktop.jpg)
  and [mobile](docs/browser-transit-mobile.jpg). Those screenshots show walking legs,
  not a claim that bus line geometry was obtained.
- Installed Playwright/Chromium locally. The live check is rerunnable with
  `python scripts/check_browser_transit.py --ai` against a running local server;
  its report stays under ignored `.tmp/`. Offline CI does not require Chromium.
- Travel-date timetable selection, source collection/reuse permission, accessibility,
  seats, ferry schedules and production capacity remain unverified. See
  [adapter contract and limitations](docs/BROWSER_TRANSIT.md).

## v0.4 national sea-travel checks — 2026-10-16

- **57 Python + 5 Node tests passed**; Python used
  `--basetemp=.tmp/pytest-national-final`. Existing Starlette/httpx deprecation warning remains.
  `git diff --check` and frontend syntax checks passed.
- New regressions cover source province/municipality joins (including the two 고성군
  names), unknown regions, marine activity scope, offshore planning gates, exact
  forecast-name selection, per-feed freshness, cultural preference under poor sea
  outlooks, missing/ferry road access, revision preservation on rejected replacement,
  region API readiness/date validation, daily `일` versus half-day source resolution,
  and atomic national collection with retained old-feed timestamps.
- Live collection: **10,102 records / 10,102 distinct IDs** from ten coastal provincial
  TourAPI catalogs, 10,073 coordinate-range passes; **29 sea-travel regions / 232 rows**.
  Snapshot: `2026-10-16T00:16:24.353847+09:00`. [Aggregate](docs/national-profile.json).
  October 16–17 provide morning/afternoon rows (58/day), October 18–21 daily rows
  (`predcNoonSeCd=일`, 29/day). Daily rows are used as daily outlooks with no fabricated
  morning/afternoon detail. Other marine feeds retain October 15 collection times.
- Live rule API: Gangneung and northeast Busan each returned HTTP 200, two tourism
  visits and one nearby meal, with both adjacent road legs available and within their
  time gaps (5.78s / 5.26s single observations). Missing cafe slots remain omitted.
- Real Qwen `qwen3.8:27b-mtp-q8_0` request for northeast Busan returned `ok` with
  `get_marine_conditions: ok`, `build_itinerary: ok`, region preserved and two visits.
  First stage: 0.07s; final: 33.4s. These are observations, not performance benchmarks.
- Live October 18 Gangneung daily outlook returned `나쁨` / `daily`. Its draft selected
  갈골한과체험전시관 and 강릉올림픽뮤지엄 (culture type 14) and a nearby meal, with the poor
  outlook notice. This does not validate operating hours, indoor status or land-weather suitability.
- Browser: 29 comparison cards, 24 draft-ready regions, province filters linked to
  form selection, Gangneung candidate-to-plan flow, half-day/daily labels, actual
  source dates, existing readable icons, and 1280px / 390px layouts checked.
  No horizontal page overflow at either viewport. [Desktop](docs/national-desktop.jpg),
  [mobile](docs/national-mobile.jpg), [Gangneung draft](docs/national-plan.jpg).
- Five offshore forecast regions remain forecast-only. Public transit and live ferry
  operations remain unverified without separate keys and reviewed schedules.
  Nationwide refers to supported named sea-travel regions, not every municipality.
  The service remains a local prototype; data is not included in Git.

## Readability update — 2026-10-15

- Sea-travel outlook cards now use inline SVG grade symbols, explicit grade text,
  a five-step legend and outlined current step. Unknown/stale grades have a
  separate neutral presentation. Mudflat activity cards share the grade badge.
- Computed browser fonts: body 16px, card body 15px, form labels 14px;
  prominent grade 23px on desktop / 22px on mobile. Supporting text was enlarged.
- Browser validation at 1280px and 390px: no horizontal page overflow, all five
  grades visible, current grade matched the actual returned outlook. Screenshot:
  [desktop](docs/readability-desktop.jpg), [mobile](docs/readability-mobile.jpg).
- Existing five Node tests passed; new frontend modules passed syntax checks;
  `git diff --check` passed. This presentation-only update does not revalidate
  provider availability or change forecast/scheduling rules.

## v0.3 implementation checks — current work

- Python **49 passed** (`--basetemp=.tmp/pytest-v03-final`); Node **5 passed**.
  One existing Starlette/httpx deprecation warning remains. Default sandbox temp
  permissions initially blocked three fixtures; an explicit workspace basetemp resolved this.
- Regression coverage includes daily time/lock bounds, child count/age consistency,
  major visit counts and shortages, exact TourAPI food categories and radius filters,
  unavailable meal routes, foot-graph isolation, missing transit keys, ODsay section
  parsing and redacted failures, ordinal sea-index missing coverage, dated ferry
  round trips/check-in/cancellations/expired reviews, and KOMSA filter/success parsing.
- Live TourAPI `categoryCode2` returned the food/cafe codes documented in
  [API-v03.md](docs/API-v03.md). Existing local catalog includes 284 content-type-39
  records. Source classification can disagree with actual menus; the UI explicitly
  labels it and displays available `detailIntro2` menu/hours without claiming calendar validation.
- A real foot route returned `available`, 433.8m / 347.1s from the separate FOSSGIS
  foot graph. A live couple/walk/Chinese-food request to `/api/chat/stream` using
  `qwen3.8:27b-mtp-q8_0` returned `ok` with `build_itinerary: ok`, 2 tourism visits,
  one cafe and one meal. First stage arrived after **0.11s**, final result after
  **33.31s** (single observation, not a performance benchmark). All 3 adjacent
  walking legs were available and fit their time gaps; total 1,291.1m / 1,032.9s.
- Browser checks covered solo defaults, group defaults, 2 child age fields,
  different daily time inputs, generated foot routes/markers, food/cafe photos and
  menu/hours, 24-hour weather arrows and horizontal scroll. At 1280px the hourly
  strip was 740px wide with 1,618px content; at 390px it was 308px wide. Page width
  did not exceed viewport width. [PC](docs/weather-v03.jpg), [mobile](docs/mobile-v03.jpg),
  [full interface](docs/interface-v03.jpg). A stale browser-module export during
  development was resolved by consistent versioned module/style URLs.
- ODsay and KOMSA keys are **not configured**. Adapter tests use synthetic responses;
  no live public-transport trip or ferry island has been verified or enabled.
  Ferry support is reviewed passenger day-trip scheduling and connection preparation,
  not overnight trips, car shipping, ticket availability or live cancellation monitoring.
- Food hours, cuisine accuracy, group capacity, warning bulletins, venue age suitability
  and mainland-to-port access remain unverified. Car scheduling still uses heuristic
  insertion with subsequent actual-route warnings. This is a local prototype.

Earlier sections below are historical v0.2 validation records.

## Documentation refresh checks — re-run in this work

On October 15, 2026 (Asia/Seoul), the current checkout passed:

- `.venv/Scripts/python.exe -m pytest -q --basetemp=.tmp/pytest-readme-refresh`: **37 passed**.
- `node --test tests/web.test.mjs`: **4 passed**.
- Pytest reported one `StarletteDeprecationWarning` about its TestClient HTTP backend.
- Documentation verification and local visual checks are described below. GitHub page
  rendering was not verified remotely.

### Local data profile — inspected in this refresh

The existing `data/catalog.json`, collected at `2026-10-15T16:42:01.930293+09:00`,
was inspected without refreshing the source APIs:

| Measure | Observed result |
| --- | ---: |
| Tourism records / distinct content IDs | 513 / 513 |
| Empty IDs / duplicate IDs | 0 / 0 |
| Basic coordinate-range pass / fail | 511 / 2 |
| Planning content types before regional filtering | 185 |
| Regional candidates: Yeongjong–Yongyu / Ganghwa / Songdo–urban | 29 / 57 / 60 |
| National marine forecast rows across eight feeds | 3,827 |

The coordinate screen checks finite numeric values and `33 < lat < 39`, `124 < lon < 132`;
it is not positional verification. Candidate counts use `tourism_candidates(limit=200)`.
Forecast rows are not unique site counts. Feed-level counts and forecast-date ranges
are documented in [DATA.md](docs/DATA.md) and the [aggregate profile](docs/data-profile.json).

이번 작업에서 기존 수집 파일의 ID·좌표 범위·유형·권역별 후보·해양 행 수를 재집계했습니다.
원천 API 재수집, 지오코딩 정확도, 가족 적합성을 확인한 결과는 아닙니다.

### Documentation and visual checks — performed in this refresh

- Seven Markdown documents passed checks for local link targets, anchors and balanced
  code fences. Seven SVG assets parsed without active content or external resources.
- The aggregate profile passed total/count arithmetic checks; `git diff --check` passed.
- The hero, overview strip and workflow SVGs were rasterized with Sharp and visually
  inspected. Both READMEs were rendered locally with Marked and headless Chrome using
  a GitHub-like stylesheet: no missing images or horizontal page overflow at 1280px.
- English top/feature views and Korean feature views were visually inspected. This is
  a local documentation preview, not verification of GitHub's sanitizer, Mermaid renderer,
  dark mode or mobile README behavior. Remote GitHub rendering and CI remain unchecked.

The test runs above use synthetic data and mocked dependencies. No live source
collection, Ollama inference, route request or live application browser session was
performed during this documentation refresh. The earlier live observations below
are inherited development records, not freshly verified service status.

이번 문서 작업에서는 Python 37개·프런트엔드 4개 오프라인 테스트, 로컬 카탈로그 프로파일,
문서 링크·SVG 검사, 1280px 로컬 README 렌더링을 확인했습니다. 아래 실제 API·모델·앱
브라우저 관찰은 기존 개발 기록이며 이번 작업에서 재검증하지 않았습니다.

## Historical limitations — v0.2

- Operators, age restrictions, hours, bookings, warning bulletins and on-site access are unverified.
- OSRM road routes and exact-ID TourAPI photos are implemented. Driving estimates exclude traffic;
  ferry routes and parking access remain unsupported or unverified.
- Initial scheduling uses straight-line candidate filtering and duration assumptions; subsequent
  enrichment may report travel-gap warnings. Replacement checks adjacent road-route feasibility.
- Marine slots require favorable, current marine forecasts. Missing weather remains unknown;
  it does not independently block every index-based provisional marine candidate.
- Weather is for a representative tourism point, not every visit. The 8 m/s wind cutoff and
  visit/buffer durations are prototype heuristics, not validated safety thresholds.
- Plans live in one process for two hours, capped at 128 entries. There is no authentication,
  shared multi-worker registry, stream reconnect endpoint or production/load evaluation.
- No comprehensive family-suitability, accessibility, device-matrix or Korean LLM evaluation
  establishes reliability. Model prose can diverge from the structured evidence.

## Existing v0.2 release checks — historical development record

- Python regression suite: **37 passed**. Frontend Node tests: **4 passed**.
- The live browser received task status before Qwen completed the itinerary. Closing
  the progress dialog did not interrupt generation; the completed draft still rendered.
- Live photos loaded for tourism visits, with Type3 source/license links. Marine
  venues without an explicit tourism ID displayed placeholders instead of guessed photos.
- OSRM returned a real driving route from Geojampo Beach to Mashian: 1,427.7 meters,
  160.9 seconds. This is one source response, not a traffic-aware accuracy benchmark.
- A browser replacement changed Geojampo Beach to Geojampo Pier without regenerating
  the trip. Undo restored the original visit, route and photo. Fixed visits preserve
  location and image metadata; locked slots reject replacement on the server.
- A 1280px desktop viewport used side-by-side visit photos. At a 390px mobile viewport,
  photos moved above content and document width equaled viewport content width (no
  horizontal page overflow). Browser map tiles, weather cards and photo loading were
  inspected. This is not a complete accessibility/device matrix audit.
- Optional media/route failures, ferry routes, time-gap violations, stale revisions,
  registry expiration/eviction, photo ID/license checks and stream parsing have
  synthetic regression coverage. Actual provider outages were not induced.
- Public route requests are throttled and cached. OSM attribution remains visible.
- Weather summaries describe trip hours at the labeled representative forecast point;
  warnings remain unchecked. Operating hours, age limits and local restrictions remain
  unverified. The initial heuristic schedule can still have route-time warnings;
  replacement rejects new adjacent route violations rather than moving other visits.
- The status stream contains task descriptions, not internal model reasoning. The
  model's final prose can still contain inaccurate wording or mixed-language fragments.
- Screen captures: `docs/progress-v02.jpg`, `docs/preview-v02.jpg`, `docs/mobile-v02.jpg`.
- Final browser checks confirmed that replacing a day-two visit selects day two on
  the map, and keyboard selection of a day-one card selects its day-one route.
  No browser console errors were reported in these checks.

The following sections retain the original v0.1 checks for historical context.

## Historical v0.1: live source checks

- TourAPI resolved Incheon area code `2`; full collection returned 513 distinct
  content IDs. These are mixed tourism entries, not 513 family-approved attractions.
- Marine collection reached reported totals: beach 500, sea splitting 59,
  rock fishing 1,750, seasickness 382, scuba 180, mudflat 126, surfing 540,
  sea travel 290. These are national forecast records, not Incheon site counts.
- Counts were checked across every page. The snapshot was published atomically.
- Marine forecast dates in the mudflat snapshot span October 15–21.
- Weather returned forecasts using a coordinate-derived KMA grid and an available
  issue time. This does not verify weather warnings or every visited location.
- Original connection-check results: `reports/data_connections.json`.
- The original sea-travel endpoint lacked the final `2`; the official schema's
  `fcstSeaTripv2` endpoint was used without changing the supplied credential file.

## Historical v0.1: local LLM and application

- Server reported Ollama `0.33.1`; the supplied Qwen model is installed.
- Synthetic tool selection and response round trip passed.
- Live Korean request for an October 16–17 Yeongjong family trip caused Qwen to call
  `build_itinerary` successfully. One direct run took approximately 31.9 seconds,
  including tool execution and final explanation. This is not a latency benchmark.
- The draft placed a Mashian mudflat candidate at 13:30–14:30, within the source
  forecast window 12:10–15:10, leaving lunch, preparation and changing blocks.
- Actual swimming records marked `폐장` are not scheduled.
- Rule-based HTTP planning and the Korean browser form were exercised locally.
- The browser's AI button completed a real Qwen tool call. A fixed tourism visit
  remained at its original time on regeneration, and an excluded place disappeared.
  No browser console errors were reported in that flow. Desktop layout was inspected;
  mobile layout and accessibility have not received a full manual audit.
- `.env`, local snapshots and live conversation reports are excluded from Git.
  Known supplied key values were checked against staged contents before publication.

## Historical v0.1: automated checks

Offline pytest scenarios cover forecast windows, lunch adjustment, time bounds,
unfavorable/missing/closed forecasts, adverse rain, stale snapshots, reservation and
exclusion preservation, incomplete/repeated pagination, atomic refresh failure,
KMA reference grid conversion, HTTP validation, rejected tools, and model fallback.

The local release check passed **22 tests**. One dependency deprecation warning
recommends a future TestClient HTTP backend change; it did not fail the checks.

JavaScript syntax and Python compilation were checked. GitHub Actions is configured;
a local passing test run does not by itself establish remote CI success.

## Historical v0.1: limitations at that version

This section preserves the earlier version's boundaries. Its statements about absent
road routes and unused photos were superseded by v0.2; see the current limitations above.

- No verified operator age restrictions, booking availability, hours or closures.
- No warning-bulletin integration, real driving routes, ferry routes or capacity tests.
- The regional boxes and straight-line distance filters are heuristics. No equivalent
  marine conditions are inferred between nearby tourism and forecast points.
- Unknown weather does not become a favorable forecast; a marine candidate can still
  appear as provisional based on its index, with explicit missing-check notices.
- The 8 m/s hourly wind cutoff and all durations/buffers are prototype planning
  heuristics, not officially validated safety thresholds.
- Travel comfort and age-specific suitability have not been evaluated with families.
- LLM prose is not formally grounded or safety-certified. An early live answer used
  a comfort assessment beyond verified evidence; the prompt now explicitly prohibits
  such assessments, but this does not guarantee compliance.
- No image publication, public deployment, booking or notification was performed.
- Photo API credentials were checked; photo content is not used in this version.
- No multi-user load, GPU scaling, comprehensive multi-turn evaluation or production
  availability test has been performed.
