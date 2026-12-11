<div align="center">

<img src="docs/assets/banner.svg?v=2026-12-11" alt="바다결 — Read the coast. Plan the day. Marine Travel AI Agent." width="100%">

# Marine Travel AI Agent

### Public data → Bounded tools → A journey you can inspect

**바다결** brings tourism, marine forecasts and weather into a travel draft for solo travelers, couples, families and groups.

[English](README.md) | [한국어](README.ko.md)

[Latest changes](docs/releases/v0.10.0.md) · [Explore the interface](#preview) · [Quick start](#quick-start) · [Data foundation](#data-foundation) · [Validation](#validation)

![Local preview: 0.10.0](docs/assets/version.svg)
![Python: 3.11+](docs/assets/python.svg)
![Backend: FastAPI](docs/assets/fastapi.svg)
![LLM runtime: Ollama](docs/assets/ollama.svg)

</div>

![29 sea-travel forecast regions, eight typed tools, eight retained marine feeds, 266 offline tests](docs/assets/at-a-glance.svg)

## About

**Marine Travel AI Agent** combines Korean tourism records, marine activity forecasts and coordinate-based weather forecasts into provisional travel itineraries. Its Korean interface, **바다결**, supports **one- to three-day car or walking trips** across **29 nationwide forecast-linked scopes: 25 ground/bridge scopes and four conditional on-island scopes**, with the existing Incheon presets retained.

The engineering focus is **a traceable path from source records to a structured itinerary**. Ollama selects typed tools. Python applies time-window and reservation rules and summarizes the structured schedule. The interface exposes routes, source links, forecast timestamps and unresolved checks.

> **GitHub code baseline · December 9 update.** The v0.10.0 section below describes the local preview reviewed on December 11. Follow [Quick start](#quick-start) to run the published code.

## v0.10.0 local preview

- Pick a start point on the map and check the first leg, edit a visit within a selected time window, or export a calendar and create a read-only share link.
- Compare the current planner, routing matrix and car-optimization pilot with 60 synthetic itineraries. The optimizer is available as an opt-in for onshore car trips.
- The setup guide covers warning and tide evidence, TourAPI venue guidance and review, forecast watches, model roles, PostgreSQL/PostGIS queues and OIDC. [v0.10 setup and limits](docs/ADVANCEMENT.md)

The React and TypeScript traveler workspace compares available forecasts by date and shows transfers from the selected origin. Preview an itinerary edit within a date and time range before confirming it. Save the plan as PDF or a calendar file, or create a trimmed share link available for up to seven days.

In a checkout that contains the v0.10 source, use Node.js 22 to run `npm --prefix frontend ci` and `npm --prefix frontend run build` before starting the app. FastAPI serves the built workspace. Set `MARINE_UI=legacy` to use the earlier interface. [Release notes](docs/releases/v0.10.0.md)

## December 9 update

- Same-tab recovery now preserves the last saved itinerary when a chat edit fails. Successful revisions get their own recovery reference.
- Forecast coverage for the selected date and tourism data freshness have separate indicators. TourAPI collection uses legal-area codes and creates a catalog backup before replacing tourism data.
- Four pilot venue reviews show source links and review dates. Rule-only requests can run while the AI request lane is busy. [Highlights, fixes, validation and notes](docs/releases/2026-12-09.md)

## v0.9 — LangGraph journeys connected to the service

Form-based AI and rule-only requests now use a local LangGraph workflow: build → validate → wait for a traveler choice when weather/walking causes a shortage → revalidate → finish. Up to two rechecks preserve fixed bookings; transport changes require an explicit choice. SQLite checkpoints and revisioned plans restore after reload/restart for up to two hours. Cytoscape and Langfuse receive allowlisted node events; n8n still handles collection. [Behavior, endpoints, recovery and limits](docs/LANGGRAPH.md).

![Synthetic rain: restored choice after server restart](docs/langgraph-v09-pending.png)

The screenshot uses explicitly labelled synthetic weather, venues and routes. Real Qwen/service evidence is listed separately in [VALIDATION.md](VALIDATION.md).

## Current capabilities

| Area | Implemented behavior | Evidence / boundary |
| --- | --- | --- |
| Journey workflow | Build, validate, pause for a choice, recheck and finish; initial build plus at most two rechecks. | [LangGraph service](docs/LANGGRAPH.md); free-form chat uses the separate bounded tool loop. |
| Traveler recovery | Same-tab reload recovery; SQLite checkpoints, revisioned edits and undo survive restart within retention limits. | Running work becomes interrupted on restart and needs explicit retry; pending choices stay pending. |
| Weather and pace | Rain/wind eligibility, reviewed venue facts, walking budgets, rest and fixed bookings share deterministic rules. | [Planning scenarios](docs/PLANNING_RULES.md); missing indoor evidence can reduce visits. |
| Execution visibility | Cytoscape stage/model/tool graph, authenticated operator SSE and local Langfuse traces. | [Observability](docs/OBSERVABILITY.md); telemetry excludes raw prompts, reasoning and outputs. |
| Data operations | n8n policy checks, independent daily sea-travel and weekly tourism refresh, seven-day execution summaries. | [Workflows](docs/WORKFLOWS.md); automation requires a running PC and Docker engine. |
| Travel review | Maps, photos, transfer cards, PDF, visit replacement/locking/undo, transport and ferry references. | [Transport APIs](docs/TRANSPORT_API.md); complete dated ferry access remains unverified. |

**December 9, 2026 snapshot:** The collection saved 27,886 tourism records and 290 sea-travel rows, with forecasts spanning December 9–15. The regional endpoint reported 29 scopes enabled for itinerary requests. For current availability, select a date in the app. [Validation record](VALIDATION.md)

### Using the journey flow

1. Select a region, dates, daily hours, party, travel mode and pace, then enter fixed bookings and exclusions.
2. Start **AI로 여행 그리기** or **AI 없이 데이터로 초안 만들기**. Both form buttons use the same graph and deterministic validation.
3. If weather or walking constraints leave too few visits on a day, review the available choices: keep the constraints, reduce visits or explicitly allow transit. Only applicable choices appear.
4. Inspect the sources and unresolved checks, then edit eligible visits or export the stored plan as PDF. Reload the same tab to recover within the two-hour/capacity limits; lost browser recovery information cannot be reconstructed from a login.

<details>
<summary><strong>Earlier releases · v0.8.2 through v0.3</strong></summary>

## v0.8.2 — weather-aware scheduling scenarios

Twenty executable eligibility scenarios and thirteen integration cases cover rain, wind, opening windows, reviewed age/capacity limits, walking burden, reservations, meals and ferry uncertainty. AI and rule-only plans share deterministic rules; travelers can choose a pace. Rainy slots require source-reviewed indoor supply and may have fewer visits when that evidence is missing. This patch does not certify nationwide venue conditions. [Inputs, expected results and review setup](docs/PLANNING_RULES.md).

## v0.8.1 — live connection reliability

Active work is prioritized when reconnecting, completed graph nodes cannot revert to running from replayed events, and authentication failures stop reconnect attempts and clear private operator state. Stream slots are released safely on disconnect, including before the first event. Langfuse observations close once per step. [Behavior and limits](docs/OBSERVABILITY.md#v081-reliability).

## New in v0.8 — Live AI graphs + local Langfuse

Cytoscape.js now visualizes actual stage/model/tool events in the travel popup and result. The authenticated operator page follows AI executions over SSE. The same execution ID links to local Langfuse traces, with model timing and reported token counts; prompts, reasoning and outputs remain unrecorded.

[Setup, privacy and failure behavior](docs/OBSERVABILITY.md) · [Live validation](reports/v08-observability-check.json) · [Langfuse](http://127.0.0.1:3000)

![Actual AI execution graph](docs/graph-v08-ops.png)

<details><summary>Langfuse trace and traveler progress graph</summary>

![Langfuse trace with empty raw input/output](docs/langfuse-v08.png)

![Live traveler progress graph](docs/graph-v08-progress.png)

</details>

## New in v0.7 — Workflows you can inspect

**Docker Compose + n8n**, independent daily sea-travel / weekly tourism collection, real AI progress, and seven-day SQLite execution summaries. Travelers see their current request; operators use the separate `/ops` page for diagrams, freshness, step timings, errors and collection retries. Only summaries are retained, never prompts, reasoning tokens or provider credentials.

[Deployment, authentication and recovery](docs/WORKFLOWS.md) · [Operations UI](http://127.0.0.1:8001/ops) · [n8n](http://127.0.0.1:5678)

![Published n8n refresh pipeline](docs/n8n-v07.png)

<details><summary>Operator records and mobile freshness view</summary>

![Operator execution records](docs/ops-v07-runs.png)

![Mobile data freshness](docs/ops-v07-mobile.png)

</details>

```mermaid
flowchart LR
    User[Traveler] --> API[FastAPI]
    API --> Graph[LangGraph workflow]
    Graph --> Model[Qwen / Ollama]
    Graph --> Checkpoints[(Two-hour checkpoints)]
    Model --> Tools[Typed tools]
    Tools --> Plan[Schedule validation]
    Plan --> Result[Maps, photos, PDF]
    Scheduler[n8n: five-minute policy check] --> Jobs[Collection jobs]
    Jobs --> Check[Validate and atomically save]
    Check --> Catalog[Tourism / marine catalog]
    Catalog --> Tools
    API --> Ledger[(Seven-day SQLite summaries)]
    Jobs --> Ledger
    Ledger --> Ops[Operator UI]
```

**Verified integration snapshot, November 2, 2026:** 7,644 tourism records and 290 sea-travel rows across 29 forecast regions. Fresh source data can remove an exact tourism gateway ID; affected draft regions remain unavailable. Forecast coverage is not a guarantee that every region has a usable tourism draft.

## New in v0.6 — Official transport API evidence

Seven authenticated services now provide nearby stops, current bus arrivals, route stops and vehicle positions, subway reference timetables, and dated ferry references. Open **교통 API · 정류소·지하철 조회**, a visit’s **주변 교통(API)**, or **여행일 배편 시간표** in the Korean UI. Qwen can call two additional typed tools.

Ferry departures are reconciled by date, vessel, port and departure minute. Arrival inconsistencies are flagged; reference round trips are **not automatically applied**. Seats, bookings, terminal access and arrival accuracy remain unverified. General transit routing continues through the existing browser provider.

[API setup, quality gates and endpoints](docs/TRANSPORT_API.md) · [Live validation evidence](reports/transport-connections.json)

![Dated ferry API references with explicit verification limits](docs/transport-api-ferry.jpg)

## New in v0.5.1 — Island tourism drafts

Previously disabled offshore selections now provide explicit pilot tourism drafts:
**Incheon northwest → Baengnyeongdo; Incheon southwest → Deokjeokdo; Sinan
northeast → Jeungdo; Sinan southwest → Heuksando; Yeosu islands → Geomundo.**
Jeungdo uses a bridge-connected scope; the other four return `conditional_island`.

The planner uses exact island attraction IDs, local routes and the selected
region's sea-travel outlook. Today's related KOMSA observations appear beside the
draft. **Daily hours are planned time on the island; ferry crossings, mainland
access, lodging and vehicle shipping are unconfirmed.** Future travel dates do
not reuse today's sailings. PDF, replacement and undo retain this access caveat.
[Pilot scope, data contract and remaining work](docs/ISLAND_DRAFTS.md).

![Deokjeokdo tourism draft with explicit ferry access caveat](docs/island-draft-desktop.jpg)

## Added in v0.5

| Feature | Behavior and boundary |
| --- | --- |
| **Save itinerary as PDF** | Export the current stored revision with Korean text, daily visits, weather, meals and transfer details. Photos and interactive maps remain in the web view. |
| **More focused attraction candidates** | Exclude generic culture halls, libraries, public facilities and sports venues from automatic suggestions; retain museums, galleries, memorials and exhibitions. The current catalog excludes 81 of 5,176 tourism-type records before regional/access filtering. This is a selection policy, not a venue-quality assessment. |
| **Actual ferry operations** | Playwright reads the public KOMSA screen for today's departures, vessels, routes and operation status. Select an operations office and filter by licensed route. A sixth typed tool, `get_ferry_operations`, makes the same observation available to Qwen. |

**Ferry scope:** today's observed departures do not establish arrival times, future timetables, seats or bookings. The adapter leaves these unknown. v0.5.1 provides conditional island tourism drafts, while complete dated round-trip access remains unverified. [Setup, endpoints and limits](docs/API-v05.md).

![v0.5 actual ferry operations panel, filtered to a licensed route](docs/v05-ferries.jpg)

## National coverage retained from v0.4

Compare morning/afternoon or daily sea-travel grades across **29 forecast regions**, select a province and region, then request a local trip draft. **25 scopes now support ground/bridge tourism and four support conditional island drafts**; the latter require independent round-trip verification. The atomic collection covers **10,102 TourAPI records in ten coastal provinces**; only eligible local candidates enter a draft.

Poor sea outlooks prioritize eligible cultural-attraction candidates after facility exclusions. Source grades, missing coverage, route checks and the actual forecast-date range stay visible. Search regions are application filters, not official forecast polygons. See [coverage, API and collection details](docs/API-v04.md).

## Added in v0.3

Daily time windows, attraction counts, party types and child counts; nearby meals by TourAPI cuisine and cafe breaks; horizontally scrollable weather; daily and whole-trip sea-travel outlooks. Walking uses a separate OSRM foot graph.

**Transit now uses Playwright and the rendered Naver Map UI without a transit API key.** It shows lookup-time reference routes, not travel-date timetable verification. Install Chromium with `python -m playwright install chromium`. See [browser setup and limits](docs/BROWSER_TRANSIT.md). The separate reviewed round-trip scheduler has no enabled manifest; conditional on-island drafts are available as described above.

Current v0.4 captures: [national comparison](docs/national-desktop.jpg), [mobile](docs/national-mobile.jpg), [Gangneung draft](docs/national-plan.jpg). Earlier v0.3 captures: [full interface](docs/interface-v03.jpg), [weather scrolling](docs/weather-v03.jpg), [390px mobile](docs/mobile-v03.jpg). The main preview shows v0.9 recovery/choice screens; the expandable gallery retains v0.2 development captures.

</details>

## Preview

<table>
<tr>
<td width="68%" valign="top">
<img src="docs/langgraph-v09-live.png" alt="v0.9 real Qwen itinerary restored after application restart">
<p><strong>Plan with context.</strong> Restore the persisted journey, inspect the itinerary and download its stored PDF after an application restart.</p>
</td>
<td width="32%" valign="top">
<img src="docs/langgraph-v09-mobile.png" alt="v0.9 mobile synthetic weather choice">
<p><strong>Review on the move.</strong> The mobile journey view presents explicit choices when weather and walking constraints reduce the requested visits. This capture uses synthetic data.</p>
</td>
</tr>
</table>

<details>
<summary><strong>Open the full itinerary, task-progress dialog and alternative visits</strong></summary>

![Full itinerary with tourism photos and weather cards](docs/preview-v02.jpg)

| Task progress | Alternative visits |
| --- | --- |
| ![Task progress dialog](docs/progress-v02.jpg) | ![Alternative tourism candidates](docs/alternatives-v02.jpg) |

</details>

<sub>Main preview: v0.9 recovery and choice screens, recorded November 2, 2026; the mobile scenario is synthetic. Expandable gallery: earlier v0.2 screens. Captures are dated observations, not current service status.</sub>

## Highlights

<table>
<tr>
<td width="33%" valign="top"><strong>01 / Bounded tool use</strong><p>Eight allowlisted tools, Pydantic arguments, six model rounds and ten tool executions maximum per request.</p></td>
<td width="33%" valign="top"><strong>02 / Data integrity</strong><p>Complete pagination, stable-total and duplicate checks, atomic snapshots, and explicit freshness gates.</p></td>
<td width="34%" valign="top"><strong>03 / Forecast windows</strong><p>Mudflat experience windows are combined with favorable indices, preparation, changing and fixed visits.</p></td>
</tr>
<tr>
<td valign="top"><strong>04 / Visible evidence</strong><p>NDJSON task status, source timestamps, hourly weather, exact-ID photos and daily OSRM route maps.</p></td>
<td valign="top"><strong>05 / Precise edits</strong><p>Replace one tourism visit without another LLM call. Check adjacent mode-specific route gaps, lock visits and undo the last replacement.</p></td>
<td valign="top"><strong>06 / Degraded operation</strong><p>With usable trip inputs and source data, a model failure can return a Python-generated draft with fallback status.</p></td>
</tr>
</table>

Eight marine feeds are collected, but **only mudflat experiences are automatically scheduled**. Swimming and the other marine activities are not implemented as automatic itinerary slots.

## Architecture

![Collect and check source data, build through bounded tools and Python rules, review and revise the draft](docs/assets/workflow.svg?v=0.6.0)

<details>
<summary><strong>Component diagram and execution contracts</strong></summary>

```mermaid
flowchart TD
    Sources[TourAPI and eight marine index feeds] --> Sync[Paginated collector]
    Sync --> Catalog[Atomic local JSON catalog]
    UI[Korean web interface] --> API[FastAPI]
    API --> Graph[LangGraph form workflow]
    Graph --> Agent[Bounded Ollama tool loop]
    API -->|legacy chat| Agent
    Graph --> Checkpoint[(Two-hour checkpoints)]
    Graph -->|rules and rechecks| Planner
    Agent --> Tools[Allowlisted typed tools]
    Tools --> Planner[Python itinerary engine]
    Tools --> Detail[TourAPI details and KMA weather]
    Catalog --> Planner
    API -->|direct planning| Planner
    Planner --> Plan[Structured provisional itinerary]
    Plan --> Enrich[Photos and OSRM road routes]
    Enrich --> Store[Revisioned SQLite plan registry]
    Store --> UI
    Store --> PDF[Korean PDF export]
    Tools --> Ferry[KOMSA public screen via Playwright]
    Tools --> Transport[KOMSA + TAGO official APIs]
    API --> Transport
    API -->|NDJSON task status| UI
```

**Agent contract.** `find_family_places`, `get_marine_conditions`, `get_place_details`, `get_weather`, `build_itinerary`, `get_ferry_operations`, `get_ferry_timetable` and `get_nearby_transport` are registered in [`agent.py`](marine_agent/agent.py). Tool names and arguments are checked before execution. When a form trip is supplied, its values take precedence over model-generated trip arguments. Tool traces expose execution status; final model prose can still be inaccurate.

**Planning contract.** The itinerary uses source administrative joins and explicit search filters for national regions; legacy Incheon presets retain their rectangles. Visit durations remain assumptions. OSRM routes are added afterward, so an initial draft can carry travel-gap warnings. Replacing a visit requires available adjacent routes that fit the existing free time.

</details>

| Tool | Responsibility |
| --- | --- |
| `find_family_places` | Retrieve regional tourism candidates; family suitability is unverified. |
| `get_marine_conditions` | Retrieve a date/activity-specific regional marine forecast slice. |
| `get_place_details` | Fetch TourAPI details for a known tourism content ID. |
| `get_weather` | Fetch KMA grid forecasts from a known place's coordinates. |
| `build_itinerary` | Apply trip constraints and return a structured provisional schedule. |
| `get_ferry_timetable` | Retrieve dated pilot ferry references with departure reconciliation and explicit arrival/access limits. |
| `get_nearby_transport` | Retrieve nearby source bus stops for public place coordinates. |
| `get_ferry_operations` | Read today’s KOMSA public departure/operation screen; no verified arrivals or bookings. |

## Data foundation

The pipeline preserves **source grain, collection time and unknowns**. Tourism records, marine forecast rows and weather forecast elements are different entities; joining them does not establish that an operator is open or an activity is suitable for a child.

| Layer | Record meaning | Quality controls and boundaries |
| --- | --- | --- |
| Tourism catalog | Ten coastal provincial TourAPI catalogs, identified by `contentid`. | Unique IDs; planning uses source administrative codes, explicit regional filters and road-access screening. |
| Marine catalog | National forecast record for a source site/date and feed-specific dimensions. | Eight feeds; full-page/count checks; same-Korean-day freshness for marine scheduling. Counts are not unique venue counts. |
| Weather | KMA grid forecast elements by date and hour. | Coordinate-to-grid conversion; issue time and reference point retained. Warning bulletins are not queried. |
| Enrichment | Tourism-ID photo metadata and coordinate-pair road routes. | Matching IDs and accepted licenses; unavailable photos/routes stay unavailable. |

**Historical v0.6 collection:** October 16, 2026, 00:16 KST — **10,102 tourism records / 10,102 distinct IDs**, **29 sea-travel forecast regions**. See the [national aggregate profile](docs/national-profile.json). Non-sea-travel feeds retain their earlier collection timestamps.

**Historical v0.3 snapshot:** October 15, 2026, 16:42:01 KST — **513 tourism records**, **513 distinct IDs**, **511 coordinate pairs within a basic Korea bounding box**, and **3,827 national marine forecast rows**. Two tourism records failed that coordinate screen. These are dated file observations, not a new API collection or a positional-accuracy assessment.

See [DATA.md](docs/DATA.md) for feed counts, candidate filtering, freshness semantics and what the quality checks cannot prove.

## Quick start

### 1. Install

Use **Python 3.11+**. Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Install Chromium for transit and live ferry lookups: `python -m playwright install chromium`. PDF export uses ReportLab and embeds an available Korean TTF; on Debian/Ubuntu install `fonts-nanum` or set `PDF_FONT_PATH`.

### 2. Configure services

Set the following values in `.env` using [`.env.example`](.env.example):

| Variable | Purpose / default |
| --- | --- |
| `MARINE_CREDENTIALS_FILE` | Absolute path to an external public-API credential document; required for collection and source calls. |
| `TRANSPORT_CREDENTIALS_FILE` | Optional external credential document for the seven official transport services. [Setup](docs/TRANSPORT_API.md). |
| `OLLAMA_BASE_URL` | Ollama server URL; default `http://localhost:11434`. |
| `OLLAMA_MODEL` | Default `qwen3.8:27b-mtp-q8_0`. Install a compatible tool-calling model on your server. |
| `OLLAMA_NUM_CTX` | Model context setting; default `16384`. |
| `OSRM_BASE_URL` | Routing URL; default `https://router.project-osrm.org`. |
| `TRANSIT_PROVIDER` | Default `playwright`: Naver Map UI reference routes; `disabled` turns off transit lookup. [Setup and limits](docs/BROWSER_TRANSIT.md). |
| `PDF_FONT_PATH` | Optional Korean TTF override. Windows detects Malgun Gothic; Linux needs `fonts-nanum` or a licensed Korean TTF. |
| `OSM_TILE_URL` | Map tile template; default `https://tile.openstreetmap.org/{z}/{x}/{y}.png`. |

The default model name is a configuration value, not a bundled model or a hardware requirement validated by this repository. Ollama may run locally or on a separately configured server. Public data, routing and map services still require network access.

Keep API credentials outside the repository. Each service uses a three-line block separated by a blank line:

```text
한국관광공사_국문 관광정보 서비스_GW
엔드포인트 : https://apis.data.go.kr/B551011/KorService2
키 : YOUR_SERVICE_KEY

기상청_단기예보 조회서비스
엔드포인트 : https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0
키 : YOUR_SERVICE_KEY
```

For nationwide sea-travel collection, add the sea-travel service in the same format; refreshing all marine activities requires all eight. Their endpoint suffixes are listed in [`providers.py` → `MARINE`](marine_agent/providers.py). A separate photo-gallery API is not needed for itinerary photos.

### 3. Collect and launch

```powershell
.\.venv\Scripts\python.exe -m marine_agent.sync
.\run.ps1
```

Open [http://127.0.0.1:8001](http://127.0.0.1:8001); API documentation is at [/docs](http://127.0.0.1:8001/docs). Refresh the catalog before daily use. A fresh clone does not include credentials, collected data or model weights.

Use `python -m marine_agent.sync --component seatrip` or `--component tourism` to refresh those sources independently. Keep credential documents outside the checkout and configure their paths in `.env`. [Collection and credential setup](docs/WORKFLOWS.md)

For Linux/macOS, use `.venv/bin/python` and start the server with:

```bash
.venv/bin/python -m uvicorn marine_agent.app:app --host 127.0.0.1 --port 8001
```

If your Windows Python cannot bootstrap pip inside the environment, use `python -m pip --python .venv/Scripts/python.exe install -r requirements.txt`.

### Optional local operations stack

For Docker Compose, scheduled collection, the operator view and local Langfuse, follow [deployment and independent token setup](docs/WORKFLOWS.md) and [observability setup](docs/OBSERVABILITY.md). Stop the native backend before starting the container app; run only one backend against the data directory. n8n owns collection schedules; LangGraph owns the traveler journey. Native startup above does not start n8n or Langfuse.

## Between-stop travel cards

Each attraction, restaurant and cafe is connected by an inline travel card with the actual mode, reference duration, known distance and a map-segment button. Transit details expand to show lines and stops; missing routes remain explicit. Photo credits are collected in a collapsed section. The [v0.5 ferry adapter](docs/API-v05.md) reads today's official operations; automatic island scheduling still requires verified round-trip arrivals and access.

## Validation

**December 9, 2026 (KST): 216 Python tests, 28 Node.js tests and the Chromium workflow passed.** The 60-case scheduling benchmark is synthetic. Live source and Ollama observations are recorded separately. [Validation record](VALIDATION.md)

| Evidence | Scope |
| --- | --- |
| Python regression tests | Scheduling scenarios, pagination/atomic refresh, model fallback, HTTP contracts, checkpoint pause/resume, capability authentication, persistent revisions/undo, interruption/retry and expiry. |
| Node.js tests | Weather/transfer display, Korean time, NDJSON/SSE parsing, graph event ordering, reconnect/authentication behavior and browser journey recovery references. |
| Existing development record | Earlier source, Ollama, route, photo and browser observations are retained separately in [VALIDATION.md](VALIDATION.md). |
| Historical documentation/data audit | Earlier catalog profiling and 1280px README rendering are retained as dated observations; they do not describe the current provider state. |
| CI configuration | [GitHub Actions](.github/workflows/ci.yml) runs the Python and Node.js suites, the credential scan and a synthetic Chromium recovery check. |

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest -q --basetemp=.tmp/pytest
npm test
.\.venv\Scripts\python.exe -m playwright install chromium
.\.venv\Scripts\python.exe tests/browser/journey_recovery.py
```

Use **Node.js 22** to match CI. The frontend tests need no npm dependencies.

**December 11 local preview check.** All 238 Python and 28 Node.js tests passed, and the React and TypeScript build completed. The Chromium and live integration results above were recorded on December 9.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/journeys/stream` | Start the form workflow with `{trip, use_ai}`; NDJSON ticket, progress and result. |
| GET | `/api/journeys/{id}` | Recover status/result with `X-Journey-Token`. |
| POST | `/api/journeys/{id}/resume/stream` | Resume with token and `{revision, choice}`; choices are `keep`, `fewer`, `transit`, or failure `retry`. |
| GET | `/api/regions` | Forecast comparison and currently available tourism draft scopes. |
| GET | `/api/health` | Catalog availability, collection time and counts. |
| GET | `/api/places` | Regional tourism candidates. |
| POST | `/api/plan` | Python-generated provisional itinerary. |
| POST | `/api/chat` | Ollama tool orchestration and explanation. |
| POST | `/api/chat/stream` | NDJSON task status and final result. |
| POST | `/api/plans/{plan_id}/replace` | Replace one eligible tourism visit. |
| POST | `/api/plans/{plan_id}/undo` | Restore the last replacement. |
| POST | `/api/plans/{plan_id}/lock` | Lock/unlock a visit. |
| GET | `/api/config` | Public configuration, version and ferry operations offices. |
| GET | `/api/plans/{plan_id}/pdf?revision=N` | Download an existing revision as a Korean PDF; conflict/expiry checks apply. |
| GET | `/api/ferries/live?office=인천&date=YYYY-MM-DD` | Today-only public-screen ferry operations; unknown arrivals remain null. |

The form uses the journey endpoints; the plan/chat endpoints remain compatible for direct clients. Recovery tokens stay out of URLs. See [journey authentication and revisions](docs/LANGGRAPH.md), [operations/SSE](docs/OBSERVABILITY.md), [official transport endpoints](docs/TRANSPORT_API.md), [v0.5 export/ferry contracts](docs/API-v05.md) and [v0.2 revision/stream contracts](docs/API-v02.md).

## Notes

- **Travel feasibility:** operating hours, bookings, child age limits, warning bulletins, closures and parking access are unverified. Favorable indices do not establish safe access or family suitability.
- **Forecast interpretation:** missing or stale marine forecasts do not enable marine slots. Missing weather remains unknown; a favorable marine index can still produce a provisional candidate with unchecked weather notices. Weather is queried at a labeled representative tourism point, not every visit.
- **Planning assumptions:** 60-minute mudflat experiences, 30-minute preparation/changing blocks and 90-minute tourism visits are heuristics. Initial scheduling is not a route optimizer. Driving estimates exclude current traffic; reviewed passenger-ferry day trips require separate data and do not include vehicle shipping or mainland-to-port access.
- **Runtime limits:** use one Uvicorn worker on loopback. The form workflow allows one AI request and one rule-only request at a time. Plans and graph sessions each have a two-hour and 128-entry limit. Journey recovery uses per-session tokens and operations use separate tokens.
- **Data and assets:** `.env`, `data/`, virtual environments and live conversation reports are ignored. Photos require matching tourism IDs and accepted license metadata. Source text, images, Leaflet and map data retain their respective terms.

See [operational notes and GitHub metadata](docs/NOTES.md) for caching, troubleshooting and suggested repository About text.

## Repository guide

| Path | Responsibility |
| --- | --- |
| [`marine_agent/journey_graph.py`](marine_agent/journey_graph.py) / [`journeys.py`](marine_agent/journeys.py) | Graph nodes, traveler choices, checkpoints and capability-protected recovery. |
| [`marine_agent/rules.py`](marine_agent/rules.py) | Weather/venue eligibility, pace and walking rules. |
| [`marine_agent/agent.py`](marine_agent/agent.py) | Tool schemas, execution budget and model fallback. |
| [`marine_agent/pdf_export.py`](marine_agent/pdf_export.py) / [`browser_ferries.py`](marine_agent/browser_ferries.py) | Stored-plan PDF and today-only official ferry observations. |
| [`marine_agent/planner.py`](marine_agent/planner.py) | Trip constraints and deterministic schedule construction. |
| [`marine_agent/providers.py`](marine_agent/providers.py) | Pagination, catalog refresh, tourism details and weather. |
| [`marine_agent/plans.py`](marine_agent/plans.py) / [`enrichment.py`](marine_agent/enrichment.py) | Revisions, locks, undo, photos and routes. |
| [`marine_agent/app.py`](marine_agent/app.py) / [`web/`](web/) | HTTP/stream interfaces and Korean frontend. |
| [`scripts/`](scripts/) / [`tests/`](tests/) | Connection/secret checks and offline regression tests. |
| [`docs/`](docs/) / [`reports/data_connections.json`](reports/data_connections.json) | Interface documentation, screenshots and dated connection evidence. |
| [`docs/DATA.md`](docs/DATA.md) / [`data-profile.json`](docs/data-profile.json) | Source grain, filtering, freshness rules and a dated aggregate profile. |

## Roadmap

Next priorities are operator/age verification, warning and access-restriction integration, parking/traffic feasibility, and a larger Korean tool-use evaluation set. Local SQLite persistence, journey capabilities and operator monitoring are implemented; shared multi-worker storage and public account authentication remain future work. See the [full roadmap](docs/ROADMAP.md).

## Data sources and credits

Source references recorded by the project: [TourAPI](https://www.data.go.kr/data/15101578/openapi.do), [KHOA mudflat forecast index](https://www.data.go.kr/data/15142489/openapi.do), and [KMA API Hub](https://apihub.kma.go.kr/). Actual ferry operations come from the [KOMSA public screen](https://www.komsa.or.kr/prog/pssgCurState/kor/sub03_0202/list.do). Runtime integrations also use Playwright, ReportLab, Ollama, OSRM and Leaflet/OpenStreetMap. Leaflet 1.9.4 is vendored with its [BSD license](web/vendor/leaflet/LICENSE).

No project-wide license file is currently included. Dependency licenses and public-data/image terms apply independently.
