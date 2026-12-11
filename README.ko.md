<div align="center">

<img src="docs/assets/banner.svg?v=2026-12-11" alt="바다결 — 바다를 읽고, 여행을 그리다. Marine Travel AI Agent." width="100%">

# Marine Travel AI Agent · 바다결

### 공공데이터 → 제한된 도구 호출 → 근거를 확인하는 여행 초안

**바다결**은 관광정보·해양예보·날씨를 동행 유형에 맞는 여행 일정으로 연결합니다.

[English](README.md) | [한국어](README.ko.md)

[최근 변경](docs/releases/v0.10.0.md) · [화면 살펴보기](#preview--화면) · [바로 실행](#quick-start--실행) · [데이터 기반](#data-foundation--데이터-기반) · [검증](#validation--검증)

![Local preview: 0.10.0](docs/assets/version.svg)
![Python: 3.11+](docs/assets/python.svg)
![Backend: FastAPI](docs/assets/fastapi.svg)
![LLM runtime: Ollama](docs/assets/ollama.svg)

</div>

![29개 예보 권역, 8개 도구, 8종 보관 피드, 266개 오프라인 테스트](docs/assets/at-a-glance.svg)

## About · 소개

**바다결**은 TourAPI 관광정보, 국립해양조사원 생활해양예보지수, 기상청 단기예보를 결합해 **전국 해안의 개인·커플·가족·단체 여행 검토용 일정**을 만드는 AI 에이전트입니다. **전국 29개 바다여행 예보 권역**을 비교하고 **육상·교량 25개 권역과 섬 내 조건부 4개 권역의 1~3일 관광 초안**을 지원합니다. 기존 인천 세부 권역도 유지합니다.

설계의 중심은 **원천 레코드에서 구조화된 일정까지 추적 가능한 흐름**입니다. Ollama는 형식이 정해진 도구를 선택합니다. Python은 시간·고정 방문 조건을 적용하고, 구조화된 일정을 바탕으로 설명을 만듭니다. 화면에는 경로·출처·예보 시각·미확인 항목이 표시됩니다.

> **GitHub 코드 기준 · 12월 9일 업데이트.** 아래 v0.10.0은 12월 11일에 확인한 로컬 미리보기입니다. 공개 코드의 실행 방법은 [빠른 실행](#quick-start--실행)을 참고하세요.

## v0.10.0 로컬 미리보기

- 지도 출발지 지정과 첫 구간 검증, 선택 범위의 부분 편집, 공유 링크, 캘린더 저장을 제공합니다.
- 60개 합성 여행 입력으로 현재 엔진과 이동시간 행렬·최적화 경로를 비교합니다. 새 최적화는 육상 자차에서 선택 설정으로 제공합니다.
- 특보·조석·TourAPI 안내, 예보 변경 알림, 모델 분리, PostgreSQL/PostGIS 대기열과 OIDC 연동의 설정 및 검증 범위를 정리했습니다. [v0.10 고도화 안내](docs/ADVANCEMENT.md)

React·TypeScript 여행 화면에서 날짜별 예보를 비교하고, 출발지부터 이어지는 이동 구간을 확인할 수 있습니다. 방문 변경은 선택한 날짜와 시간 범위에서 미리 본 뒤 확정합니다. 일정은 PDF·캘린더로 저장하거나 최대 7일간 열리는 축약 링크로 공유할 수 있습니다.

v0.10 소스가 있는 작업본에서는 Node.js 22로 `npm --prefix frontend ci`와 `npm --prefix frontend run build`를 실행한 뒤 앱을 시작합니다. FastAPI가 빌드된 화면을 제공하며 `MARINE_UI=legacy`로 기존 화면을 사용할 수 있습니다. [릴리스 설명](docs/releases/v0.10.0.md)

## 12월 9일 업데이트

- 채팅 수정에 실패해도 마지막으로 저장된 일정을 같은 탭에서 복구할 수 있습니다. 수정 일정이 저장되면 새 복구 정보로 전환합니다.
- 선택한 여행일의 예보 가용성과 관광정보의 갱신 상태를 각각 표시합니다. TourAPI는 법정동 코드로 수집하고 관광정보를 교체하기 전에 기존 카탈로그를 백업합니다.
- 시범 장소 4곳의 검토 출처와 확인일을 일정 카드에서 확인할 수 있습니다. AI가 처리 중일 때도 규칙 기반 초안을 요청할 수 있습니다. [주요 변경·수정·검증·참고](docs/releases/2026-12-09.md)

## v0.9 LangGraph 서비스 연결

입력 폼의 AI·규칙 기반 요청이 LangGraph의 일정 구성 → 검증 → 날씨·도보 제약 시 선택 대기 → 재검토 → 완료 흐름을 사용합니다. 최대 2회 재검토하며 고정 예약을 보존하고, 이동수단 변경은 명시적인 선택 후 적용합니다. 체크포인트와 버전별 일정을 SQLite에 보관해 최대 2시간 동안 새로고침·서버 재시작 후 복원합니다. Cytoscape·Langfuse에는 허용된 단계 이벤트만 전달하며 n8n은 자료 수집을 계속 담당합니다. [동작·API·복구·제한](docs/LANGGRAPH.md).

![검증용 합성 우천 예보: 서버 재시작 후 선택 대기 복원](docs/langgraph-v09-pending.png)

위 화면은 합성 예보·관광지·경로임을 표시한 검증 화면입니다. 실제 Qwen·운영 서비스 결과는 [VALIDATION.md](VALIDATION.md)에 구분해 기록합니다.

## 현재 제공 기능

| 영역 | 구현 내용 | 근거·제한 |
| --- | --- | --- |
| 일정 워크플로우 | 구성·검증·선택 대기·재검토·완료. 최초 구성 후 최대 2회 재검토. | [LangGraph 서비스](docs/LANGGRAPH.md); 자유 대화는 별도의 기존 도구 호출 흐름 사용. |
| 진행 복구 | 같은 탭의 새로고침 복구. 체크포인트·일정 리비전·되돌리기를 SQLite에 보관. | 재시작 전 실행 중이던 작업은 중단 상태로 표시하고 명시적인 재시도 필요. 선택 대기는 유지. |
| 날씨·여행 속도 | 우천·강풍, 출처로 확인한 장소 조건, 도보 부담, 휴식과 고정 예약에 공통 규칙 적용. | [계획 시나리오](docs/PLANNING_RULES.md); 실내 근거가 부족하면 방문 수 감소 가능. |
| 실행 관찰 | Cytoscape 단계·모델·도구 그래프, 인증된 운영자 SSE, 로컬 Langfuse 추적. | [관측 안내](docs/OBSERVABILITY.md); 실행 요약에는 대화 원문·사고 토큰·출력 미보관. |
| 자료 운영 | n8n 정책 확인, 바다여행 매일·관광정보 매주 독립 갱신, 7일 실행 요약. | [워크플로우](docs/WORKFLOWS.md); PC·Docker 엔진 실행 중에만 자동화 동작. |
| 여행 검토 | 지도·사진·이동 카드·PDF, 방문 교체·고정·되돌리기, 교통·배편 참고 조회. | [교통 API](docs/TRANSPORT_API.md); 날짜별 완전한 왕복 접근은 미검증. |

**2026년 12월 9일 수집 기록**에서 관광정보 27,886건과 바다여행예보 290건을 확인했습니다. 당시 예보 기간은 12월 9~15일이며, 29개 권역 모두 일정 생성 조건을 충족했습니다. 현재 제공 범위는 앱에서 여행 날짜를 선택해 확인할 수 있습니다. [검증 기록](VALIDATION.md)

### 일정 생성과 재개

1. 권역·날짜·하루 시간·동행·이동수단·여행 속도를 고르고 고정 예약과 제외 장소를 입력합니다.
2. **AI로 여행 그리기** 또는 **AI 없이 데이터로 초안 만들기**를 실행합니다. 두 폼 버튼은 같은 그래프와 규칙 검증을 사용합니다.
3. 같은 날짜의 날씨·도보 제약으로 방문 수가 부족하면 현재 조건 유지·방문 수 줄이기·명시적 대중교통 허용 중 가능한 선택을 확인합니다.
4. 출처와 미확인 조건을 검토하고 방문을 수정하거나 저장된 일정의 PDF를 받습니다. 같은 탭에서 새로고침하면 2시간·용량 제한 안에서 복구합니다. 브라우저 복구 정보를 잃으면 계정 로그인으로 되찾는 기능은 없습니다.

<details>
<summary><strong>이전 릴리스 · v0.8.2~v0.3</strong></summary>

## v0.8.2 날씨·이동·동행 시나리오 규칙

20개 후보 판정 시나리오와 13개 통합 사례로 우천·강풍·운영시간·확인된 연령/인원 제한·도보 부담·고정 예약·식사·배편 미확정을 검증합니다. AI와 규칙 기반 일정에 같은 규칙을 적용하고 여행 속도를 선택할 수 있습니다. 우천 시간에는 출처로 실내임을 확인한 후보가 필요하며, 자료가 부족하면 방문 수를 줄입니다. 전국 장소의 이용 조건 검증이 완료된 것은 아닙니다. [구체적인 입력·기대 결과와 검토 자료 설정](docs/PLANNING_RULES.md).

## v0.8.1 실시간 연결 안정화

재연결 시 진행 중인 실행을 우선 복원하며, 늦게 도착한 시작 이벤트가 완료 노드를 되돌리지 않게 했습니다. 인증 실패 시 재연결을 멈추고 운영 화면의 비공개 상태를 지웁니다. 연결 종료·첫 이벤트 이전 취소에서도 연결 슬롯을 반환하며 Langfuse 단계 종료는 한 번만 처리합니다. [동작과 제한](docs/OBSERVABILITY.md#v081-reliability).

## v0.8 AI 실시간 그래프 + 로컬 Langfuse

Cytoscape.js로 실제 단계·모델·도구 호출을 여행 팝업과 결과에 표시합니다. 운영 화면은 인증된 SSE로 다른 여행 요청의 실행도 실시간 수신합니다. 동일 실행 ID로 로컬 Langfuse 추적을 열고 시간·토큰 수를 확인하며, 대화 원문·사고 토큰·출력은 저장하지 않습니다.

[설정·개인정보·장애 처리](docs/OBSERVABILITY.md) · [실제 검증 기록](reports/v08-observability-check.json) · [Langfuse](http://127.0.0.1:3000)

![실제 AI 실행 그래프](docs/graph-v08-ops.png)

<details><summary>Langfuse 추적과 여행객 진행 그래프 보기</summary>

![원문 미저장 Langfuse 추적](docs/langfuse-v08.png)

![여행객 실시간 진행 그래프](docs/graph-v08-progress.png)

</details>

## v0.7 워크플로우·자동 갱신·실행 기록

**Docker Compose + n8n**, 매일 바다여행지수·주 1회 관광정보 갱신, AI의 실제 진행 흐름과 최근 7일 SQLite 실행 요약을 추가했습니다. 여행객은 현재 요청의 단계를 보고, 운영자는 별도 `/ops`에서 구조도·자료 신선도·실행 시간·오류·수집 재시도를 확인합니다. 대화 원문·사고 토큰·제공기관 인증키는 실행 기록에 보관하지 않습니다.

[배포·인증·복구 안내](docs/WORKFLOWS.md) · [운영 화면](http://127.0.0.1:8001/ops) · [n8n](http://127.0.0.1:5678)

![게시한 n8n 자료 갱신 파이프라인](docs/n8n-v07.png)

<details><summary>운영 실행 기록과 모바일 갱신 상태 보기</summary>

![운영 실행 기록](docs/ops-v07-runs.png)

![모바일 자료 갱신 상태](docs/ops-v07-mobile.png)

</details>

```mermaid
flowchart LR
    User[여행객] --> API[FastAPI]
    API --> Graph[LangGraph 일정 흐름]
    Graph --> Model[Qwen / Ollama]
    Graph --> Checkpoints[(체크포인트: 2시간)]
    Model --> Tools[허용된 도구]
    Tools --> Plan[일정 검증]
    Plan --> Result[지도 · 사진 · PDF]
    Scheduler[n8n: 5분마다 정책 확인] --> Jobs[수집 작업]
    Jobs --> Check[검증 · 원자적 저장]
    Check --> Catalog[관광 · 해양 자료]
    Catalog --> Tools
    API --> Ledger[(실행 요약: 7일)]
    Jobs --> Ledger
    Ledger --> Ops[운영 화면]
```

**2026년 11월 2일 실제 연동 기록:** 관광정보 7,644건, 바다여행예보 290건·29개 권역을 확인했습니다. 원천 관광정보에서 기존 탐색 기준점 ID가 사라진 권역은 초안 생성을 제한합니다. 예보 제공 범위와 관광 초안 지원 범위는 다릅니다.

## v0.6 공식 교통 API 연동

제공받은 7종 API를 연결했습니다. **교통 API · 정류소·지하철 조회**, 일정 카드의 **주변 교통(API)**, **여행일 배편 시간표**에서 주변 정류소·현재 버스 도착·노선과 차량 위치·지하철 참고 시간표·날짜별 배편을 확인할 수 있습니다. Qwen에도 배편 시간표와 주변 정류소 도구를 추가했습니다.

배편은 날짜·선박·출도착항·출항 분으로 대조하며 원천 도착시각의 불일치는 경고합니다. 참고 왕복 조합은 **일정에 자동 적용하지 않습니다**. 도착시각 정확성·예약·잔여석·항구 접근은 미확인입니다. 일반 대중교통 길찾기는 기존 브라우저 방식으로 유지합니다.

[설정·품질 검사·API 계약](docs/TRANSPORT_API.md) · [실제 연결 검증 기록](reports/transport-connections.json)

![날짜별 배편 참고 시간표와 검증 범위](docs/transport-api-ferry.jpg)

## v0.5.1 도서 관광 초안

예보만 제공하던 권역에서도 일정을 요청할 수 있습니다. 우선 명시적으로 정한
시범 범위를 지원합니다.

| 선택 권역 | 관광 범위 | 접근 표시 |
| --- | --- | --- |
| 인천북서 | 백령도 | 왕복 배편 미확정 · 섬 내 초안 |
| 인천남서 | 덕적도 | 왕복 배편 미확정 · 섬 내 초안 |
| 신안북동 | 증도 | 교량 연결 관광 초안 |
| 신안남서 | 흑산도 | 왕복 배편 미확정 · 섬 내 초안 |
| 여수도서 | 거문도 | 왕복 배편 미확정 · 섬 내 초안 |

섬별 관광지 ID를 제한하고 권역 지수·섬 내 경로·관련 당일 배편을 함께 보여줍니다.
**일별 시간은 섬 체류 가정이며 입출도·출발항 접근·숙박·차량 선적은 미확정**입니다.
미래 날짜에는 오늘 배편을 재사용하지 않습니다. PDF·교체·되돌리기에도 미확정 상태를
유지합니다. [시범 범위·계약·후속 과제](docs/ISLAND_DRAFTS.md)를 참고하세요.

![덕적도 관광 초안과 배편 미확정 안내](docs/island-draft-desktop.jpg)

## v0.5에서 추가한 기능

| 기능 | 동작과 범위 |
| --- | --- |
| **일정 PDF 저장** | 현재 저장된 일정 버전의 방문·날씨·식당·이동정보를 한글 PDF로 내려받습니다. 사진과 인터랙티브 지도는 웹에서 확인합니다. |
| **관광 후보 정리** | 문화회관·도서관·일반 공공시설·체육시설 등을 자동 추천에서 제외하고 박물관·미술관·기념관·전시관은 유지합니다. 현재 관광 유형 5,176건 중 81건을 제외하며 이후 권역·접근 검사를 적용합니다. 시설 품질·운영 여부 검증을 뜻하지 않습니다. |
| **실제 배편 운항정보** | Playwright로 KOMSA 공식 화면의 오늘 출항시각·선박·항로·운항상태를 읽습니다. 운항관리 지역과 면허항로로 좁힐 수 있으며 Qwen도 여섯 번째 도구 `get_ferry_operations`로 조회합니다. |

**배편 연동 범위:** 당일 출항 관측만으로 도착시각·미래 시간표·잔여석·예약을 확인할 수 없습니다. 해당 값은 미확인으로 둡니다. v0.5.1부터 섬 내 관광 초안은 제공하며 날짜별 왕복편과 항구 접근은 별도 검증이 필요합니다. [설치·API·제한](docs/API-v05.md).

![v0.5 면허항로로 좁힌 실제 배편 운항정보](docs/v05-ferries.jpg)

## v0.4에서 이어지는 전국 지원

전국 29개 바다여행 예보를 오전·오후 또는 일 단위로 비교하고 시도·권역을 선택해 관광 초안을 만듭니다. 10개 시도 관광정보 10,102건을 수집했으며 실제 편성 후보는 행정구역과 자체 탐색 범위로 좁힙니다. 지수가 나쁘면 일반 시설 제외 후 남은 문화 관광 후보를 우선합니다.

**현재 육상·교량 25개, 섬 내 조건부 4개 권역에서 초안을 지원**합니다. 도서 시범 범위와 왕복 미확정 조건은 위 v0.5.1 절에 정리했습니다. [지원 범위·인터페이스·수집 방법](docs/API-v04.md)을 참고하세요.

## v0.3 추가 기능

일별 시작·마침, 하루 방문 개수, 동행 유형·자녀 수, 도보 경로, 음식 종류별 식당·중간 카페, 좌우 날씨 탐색, 일별·전체 바다여행지수 전망을 추가했습니다.

**대중교통은 Playwright로 네이버 지도 화면을 조회하며 별도 대중교통 API 키가 필요하지 않습니다.** 조회 시점의 참고 경로이며 여행일 시간표 검증은 미지원입니다. `python -m playwright install chromium`으로 브라우저를 설치하세요. [설치·동작·제한](docs/BROWSER_TRANSIT.md)을 참고하세요. 별도 검증 왕복편 명세는 아직 활성화하지 않았으며 섬 내 관광 초안은 위 범위에서 제공합니다.

</details>

## Preview · 화면

<table>
<tr>
<td width="68%" valign="top">
<img src="docs/langgraph-v09-live.png" alt="v0.9 실제 Qwen 일정의 서버 재시작 후 복원 화면">
<p><strong>저장한 여행을 다시 검토.</strong> 앱 재시작 후 진행과 일정을 복원하고 저장된 PDF를 다운로드합니다.</p>
</td>
<td width="32%" valign="top">
<img src="docs/langgraph-v09-mobile.png" alt="v0.9 합성 우천 시나리오의 모바일 선택 화면">
<p><strong>이동 중에도 선택.</strong> 날씨·도보 제약으로 방문 수가 줄면 가능한 선택을 보여줍니다. 이 캡처는 합성 자료를 사용합니다.</p>
</td>
</tr>
</table>

<details>
<summary><strong>전체 일정·작업 진행 팝업·대체 관광지 보기</strong></summary>

![관광지 사진과 날씨를 포함한 전체 일정 화면](docs/preview-v02.jpg)

| 작업 진행 상태 | 대체 관광지 |
| --- | --- |
| ![작업 진행 팝업](docs/progress-v02.jpg) | ![대체 관광지 선택 화면](docs/alternatives-v02.jpg) |

</details>

<sub>대표 화면은 2026년 11월 2일 기록한 v0.9 복구·선택 화면이며 모바일 시나리오는 합성 자료입니다. 펼침 영역에는 v0.2 개발 화면을 보관했습니다. 캡처는 당시 기록이며 현재 서비스 상태를 뜻하지 않습니다.</sub>

## Highlights · 주요 기능

<table>
<tr>
<td width="33%" valign="top"><strong>01 / 제한된 도구 호출</strong><p>도구 8종 허용 목록과 Pydantic 인자 검증. 요청당 모델 라운드 최대 6회·도구 실행 최대 10회.</p></td>
<td width="33%" valign="top"><strong>02 / 데이터 무결성</strong><p>전체 페이지 수집, 총건수 변동·중복 검사, 원자적 스냅샷 갱신, 명시적인 최신성 조건.</p></td>
<td width="34%" valign="top"><strong>03 / 예보 시간 반영</strong><p>갯벌체험 가능 시간·좋은 지수에 준비·환복·고정 방문 조건을 함께 적용.</p></td>
</tr>
<tr>
<td valign="top"><strong>04 / 근거가 보이는 화면</strong><p>NDJSON 작업 상태, 출처 시각, 시간대별 날씨, 동일 ID 사진, 날짜별 OSRM 도로 지도.</p></td>
<td valign="top"><strong>05 / 방문 하나만 수정</strong><p>LLM 재호출 없이 관광지 하나를 교체. 인접 이동시간 검사, 방문 고정, 직전 교체 되돌리기.</p></td>
<td valign="top"><strong>06 / 모델 실패 대응</strong><p>여행 입력과 원천 데이터가 사용 가능하면 Python 규칙 기반 초안과 대체 처리 상태를 제공.</p></td>
</tr>
</table>

해양지수 **8종 수집**과 **자동 일정 편성 범위**는 다릅니다. 현재 자동 편성하는 해양 활동은 **갯벌체험**이며, 해수욕과 나머지 해양 활동은 자동 일정으로 구현하지 않았습니다.

## Architecture · 구조

![원천 수집과 검증, 제한된 도구와 Python 규칙, 일정 검토와 수정으로 이어지는 흐름](docs/assets/workflow.svg?v=0.6.0)

<details>
<summary><strong>컴포넌트 구조도와 실행 원칙</strong></summary>

```mermaid
flowchart TD
    Sources[TourAPI 및 해양지수 8종] --> Sync[전체 페이지 수집과 검증]
    Sync --> Catalog[로컬 JSON 카탈로그 원자적 갱신]
    UI[한국어 웹 UI] --> API[FastAPI]
    API --> Graph[LangGraph 폼 일정 흐름]
    Graph --> Agent[Ollama 도구 호출 루프]
    API -->|기존 채팅| Agent
    Graph --> Checkpoint[(2시간 체크포인트)]
    Graph -->|규칙 생성 및 재검토| Planner
    Agent --> Tools[허용 목록 및 인자 검증]
    Tools --> Planner[Python 일정 엔진]
    Tools --> Detail[관광 상세정보 및 기상청 예보]
    Catalog --> Planner
    API -->|규칙 기반 직접 생성| Planner
    Planner --> Plan[구조화된 검토용 일정]
    Plan --> Enrich[사진 및 OSRM 도로 경로]
    Enrich --> Store[리비전 기반 SQLite 일정 저장]
    Store --> UI
    Store --> PDF[한글 PDF 저장]
    Tools --> Ferry[Playwright KOMSA 공식 화면 조회]
    API -->|NDJSON 작업 상태| UI
```

**에이전트의 역할:** [`agent.py`](marine_agent/agent.py)에 `find_family_places`, `get_marine_conditions`, `get_place_details`, `get_weather`, `build_itinerary`, `get_ferry_operations`, `get_ferry_timetable`, `get_nearby_transport`가 등록되어 있습니다. 도구 이름·인자를 검사한 뒤 실행하며, 폼 여행 입력이 있으면 모델이 만든 여행 인자보다 우선합니다. 도구 실행 상태를 확인할 수 있지만, 최종 AI 설명의 사실 정확성을 보장하지는 않습니다.

**일정 엔진의 역할:** 초기 배치는 권역 좌표 범위, 직선거리 후보 필터, 체류시간 가정을 사용합니다. OSRM 경로는 이후 추가하므로 최초 초안에 이동시간 부족 경고가 남을 수 있습니다. 관광지를 교체할 때는 기존 시간표를 유지한 채 인접 도로 경로와 여유 시간을 검사합니다.

</details>

| 도구 | 역할 |
| --- | --- |
| `find_family_places` | 권역별 관광 후보 조회. 가족 적합성은 미검증. |
| `get_marine_conditions` | 활동·날짜별 권역 해양예보 조회. |
| `get_place_details` | 알려진 관광지 ID의 TourAPI 상세정보 조회. |
| `get_weather` | 알려진 관광지 좌표를 기상청 격자로 변환해 예보 조회. |
| `build_itinerary` | 여행 제약을 적용해 구조화된 검토용 일정 생성. |

## Data foundation · 데이터 기반

파이프라인은 **원천의 레코드 단위·수집 시각·미확인 상태**를 보존합니다. 관광지·해양예보·날씨는 서로 다른 데이터이며, 연결했다는 사실만으로 운영 여부나 어린이 적합성이 검증되지는 않습니다.

| 계층 | 레코드 의미 | 품질 처리와 한계 |
| --- | --- | --- |
| 관광 카탈로그 | `contentid`로 구분하는 10개 해안 시도 TourAPI 항목. | ID 중복 검사, 행정코드 조인, 자체 탐색 범위·도로 접근 검사. |
| 해양 카탈로그 | 지점·날짜 및 서비스별 차원을 갖는 전국 예보 레코드. | 8종 전체 페이지·건수 검사. 해양 편성은 한국시간 당일 수집 조건. 행 수는 고유 체험장 수가 아님. |
| 날씨 | 기상청 격자별·날짜별·시간별 예보 요소. | 좌표를 격자로 변환하고 발표 시각·기준 장소 보존. 특보 조회는 미구현. |
| 부가정보 | 관광지 ID별 사진 메타데이터와 좌표쌍별 도로 경로. | ID·허용 이용 유형 확인. 미제공 사진·경로를 생성해 채우지 않음. |

**현재 수집본:** 2026년 10월 16일 00:16 KST 기준 관광 **10,102건·고유 ID 10,102개**, 바다여행 **29개 예보 권역**입니다. [전국 집계 프로파일](docs/national-profile.json)을 참고하세요. 다른 해양 피드는 원래 수집 시각을 유지합니다.

**이전 v0.3 로컬 스냅샷:** 2026년 10월 15일 16:42:01 KST 수집본에 **관광 513건·고유 ID 513개·기본 국내 좌표 범위 통과 511건·전국 해양예보 3,827행**이 있습니다. 관광 2건은 해당 좌표 검사를 통과하지 못했습니다. 기존 파일을 검사한 수치이며 새 API 수집이나 위치 정확도 검증 결과는 아닙니다.

피드별 건수·후보 필터·최신성 조건·품질 검사의 범위는 [DATA.md](docs/DATA.md)에 정리했습니다.

## Quick start · 실행

### 1. 설치

**Python 3.11 이상**, Windows PowerShell 기준입니다.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

대중교통·실제 배편 조회에는 `python -m playwright install chromium`이 필요합니다. PDF는 ReportLab으로 한글 TTF를 포함합니다. Windows는 맑은 고딕을 자동 감지하고 Linux는 `fonts-nanum` 설치 또는 `PDF_FONT_PATH` 설정이 필요합니다.

### 2. 서비스 설정

[`.env.example`](.env.example)을 참고해 `.env`를 설정합니다.

| 환경변수 | 용도 / 기본값 |
| --- | --- |
| `MARINE_CREDENTIALS_FILE` | 외부 API 키 문서의 절대 경로. 수집·원천 API 호출에 필요. |
| `TRANSPORT_CREDENTIALS_FILE` | 7종 공식 교통 API의 외부 인증 문서 경로. [설정](docs/TRANSPORT_API.md). |
| `OLLAMA_BASE_URL` | Ollama 서버 주소. 기본 `http://localhost:11434`. |
| `OLLAMA_MODEL` | 기본 `qwen3.8:27b-mtp-q8_0`. 도구 호출이 가능한 모델을 서버에 별도 설치. |
| `OLLAMA_NUM_CTX` | 모델 문맥 설정. 기본 `16384`. |
| `OSRM_BASE_URL` | 도로 경로 제공 주소. 기본 `https://router.project-osrm.org`. |
| `TRANSIT_PROVIDER` | 기본 `playwright`: 네이버 지도 화면의 참고 경로. `disabled`로 조회 중지. [설치·제한](docs/BROWSER_TRANSIT.md). |
| `PDF_FONT_PATH` | 한글 TTF 경로 재정의. Windows 맑은 고딕 자동 감지; Linux는 `fonts-nanum` 또는 이용 가능한 한글 TTF 필요. |
| `OSM_TILE_URL` | 지도 타일 템플릿. 기본 `https://tile.openstreetmap.org/{z}/{x}/{y}.png`. |

기본 모델 이름은 코드의 설정값이며, 모델 파일은 포함하지 않습니다. 하드웨어별 실행 가능 사양을 검증한 프로젝트도 아닙니다. Ollama는 같은 PC 또는 별도 서버를 사용할 수 있으며, 공공 API·도로 경로·지도 타일에는 네트워크 연결이 필요합니다.

API 키 문서는 저장소 밖에 두고, 서비스마다 다음 세 줄을 작성한 뒤 빈 줄로 구분합니다.

```text
한국관광공사_국문 관광정보 서비스_GW
엔드포인트 : https://apis.data.go.kr/B551011/KorService2
키 : YOUR_SERVICE_KEY

기상청_단기예보 조회서비스
엔드포인트 : https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0
키 : YOUR_SERVICE_KEY
```

해양 서비스 8종도 같은 형식으로 추가합니다. 필요한 엔드포인트 접미사는 [`providers.py`의 `MARINE`](marine_agent/providers.py)에 있습니다. 일정 사진은 관광지 ID에 연결된 TourAPI 이미지를 사용하므로 별도 관광사진 검색 API는 필요하지 않습니다.

### 3. 수집과 실행

```powershell
.\.venv\Scripts\python.exe -m marine_agent.sync
.\run.ps1
```

[http://127.0.0.1:8001](http://127.0.0.1:8001)을 엽니다. API 문서는 [/docs](http://127.0.0.1:8001/docs)에서 확인할 수 있습니다. Windows에서 `run.ps1`을 실행하면 내장 스케줄러가 5분마다 갱신 필요 여부를 확인합니다. 수동 수집 모드는 `run.ps1 --no-auto-sync`로 실행합니다. 새로 복제한 저장소에는 인증정보·수집 데이터·모델 가중치가 포함되어 있지 않습니다.

`python -m marine_agent.sync --component seatrip` 또는 `--component tourism`으로 필요한 자료만 갱신할 수 있습니다. 인증 문서는 저장소 밖에 두고 `.env`에 경로를 설정합니다. [수집 및 인증키 설정](docs/WORKFLOWS.md)

Linux/macOS에서는 `.venv/bin/python`을 사용하고 다음 명령으로 실행합니다.

```bash
.venv/bin/python -m uvicorn marine_agent.app:app --host 127.0.0.1 --port 8001
```

Windows 가상환경에서 pip 초기화가 실패하면 `python -m pip --python .venv/Scripts/python.exe install -r requirements.txt`를 사용할 수 있습니다.

### 선택 사항: 로컬 운영 스택

Docker Compose, 자동 수집, 운영 화면과 로컬 Langfuse는 [배포·독립 토큰 설정](docs/WORKFLOWS.md)과 [관측 설정](docs/OBSERVABILITY.md)을 따릅니다. 컨테이너 앱 실행 전에 네이티브 서버를 중지하고 같은 자료 디렉터리에는 백엔드 하나만 실행합니다. n8n은 수집 일정을, LangGraph는 여행 진행을 담당합니다. 위 네이티브 실행 명령만으로 n8n·Langfuse가 시작되지는 않습니다.

## Validation · 검증

**2026년 12월 9일 한국시간 기준 Python 216개, Node.js 28개 및 Chromium 테스트를 통과했습니다.** 일정 엔진 비교에는 합성 평가 60건을 사용했습니다. 원천 API와 Ollama 실연동 결과는 별도로 기록했습니다. [검증 기록](VALIDATION.md)

| 근거 | 확인 범위 |
| --- | --- |
| Python 회귀 테스트 | 계획 시나리오, 페이지 수집·원자적 갱신, 모델 실패 전환, HTTP 계약, 체크포인트 대기·재개, 접근 토큰 인증, 리비전·되돌리기 보관, 중단·재시도·만료. |
| Node.js 테스트 | 날씨·이동 표시, 한국시간, NDJSON/SSE 파싱, 그래프 이벤트 순서, 재연결·인증 처리, 브라우저 진행 복구 참조. |
| 기존 개발 기록 | 원천 API·Ollama·사진·도로 경로·브라우저 관찰은 [VALIDATION.md](VALIDATION.md)에 과거 근거로 구분해 보존. |
| 과거 문서·데이터 검사 | 기존 카탈로그 집계와 1280px README 렌더링 기록을 당시 관찰로 보존. 현재 제공기관 상태를 뜻하지 않음. |
| CI 설정 | [GitHub Actions](.github/workflows/ci.yml)에서 Python·Node.js 테스트, 인증키 검사, 합성 자료 기반 Chromium 복구 테스트를 실행합니다. |

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest -q --basetemp=.tmp/pytest
npm test
.\.venv\Scripts\python.exe -m playwright install chromium
.\.venv\Scripts\python.exe tests/browser/journey_recovery.py
```

CI와 같은 **Node.js 22**를 사용합니다. 프런트엔드 테스트는 npm 패키지 설치 없이 실행할 수 있습니다.

**12월 11일 로컬 미리보기 재검증.** Python 238개와 Node.js 28개 테스트가 통과했고 React·TypeScript 빌드가 완료됐습니다. 위 Chromium과 실연동 결과는 12월 9일 기록입니다.

## API · 인터페이스

| 메서드 | 경로 | 용도 |
| --- | --- | --- |
| POST | `/api/journeys/stream` | `{trip, use_ai}`로 폼 워크플로우 시작. NDJSON 복구 참조·진행·결과. |
| GET | `/api/journeys/{id}` | `X-Journey-Token`으로 상태·결과 복구. |
| POST | `/api/journeys/{id}/resume/stream` | 토큰과 `{revision, choice}`로 재개. `keep`, `fewer`, `transit`, 실패 시 `retry`. |
| GET | `/api/regions` | 예보 비교와 현재 관광 초안 지원 권역. |
| GET | `/api/health` | 카탈로그 유무·수집 시각·건수. |
| GET | `/api/places` | 권역별 관광 후보. |
| POST | `/api/plan` | Python 규칙 기반 초안. |
| POST | `/api/chat` | Ollama 도구 호출과 설명. |
| POST | `/api/chat/stream` | NDJSON 진행 상태와 최종 결과. |
| POST | `/api/plans/{plan_id}/replace` | 교체 가능한 관광 방문 하나 변경. |
| POST | `/api/plans/{plan_id}/undo` | 직전 교체 되돌리기. |
| POST | `/api/plans/{plan_id}/lock` | 방문 고정·해제. |
| GET | `/api/config` | 공개 설정·버전·배편 운항관리 지역. |
| GET | `/api/plans/{plan_id}/pdf?revision=N` | 저장된 버전의 한글 PDF; 충돌·만료 검사. |
| GET | `/api/ferries/live?office=인천&date=YYYY-MM-DD` | 공식 화면의 오늘 출항·운항정보; 도착 미확인은 null. |

입력 폼은 journey API를 사용하며 기존 plan/chat API도 직접 호출할 수 있습니다. 복구 토큰은 URL에 넣지 않습니다. [진행 인증·리비전](docs/LANGGRAPH.md), [운영·SSE](docs/OBSERVABILITY.md), [공식 교통 API](docs/TRANSPORT_API.md), [v0.5 PDF·배편 계약](docs/API-v05.md)과 [v0.2 리비전·스트림 계약](docs/API-v02.md)을 참고하세요.

## Notes · 참고

- **현장 이용 가능성:** 운영시간·예약·자녀 이용 연령·특보·현장 통제·주차장 접근은 미검증입니다. 좋은 지수가 안전한 출입이나 가족 적합성을 의미하지 않습니다.
- **예보 해석:** 해양예보 누락·오래된 자료는 체험 편성 근거로 사용하지 않습니다. 날씨 누락도 좋은 날씨로 해석하지 않지만, 해양지수 조건을 충족하면 기상 미확인 안내와 함께 후보를 편성할 수 있습니다. 날씨는 표시된 대표 관광 후보 좌표 기준이며 전체 방문지의 예보를 검증하지 않습니다.
- **배치 가정:** 갯벌체험 60분, 준비·환복 각 30분, 관광 90분은 설계 가정입니다. 초기 배치는 최적 경로를 보장하지 않습니다. 도로 시간은 실시간 교통을 반영하지 않으며 배편은 검증된 당일 왕복 자료가 필요하며 차량 선적·섬 숙박·출발항까지의 접근은 지원하지 않습니다.
- **실행 범위:** 루프백에서 Uvicorn 단일 워커를 사용합니다. 입력 폼에서 AI 요청과 규칙 기반 요청을 각각 한 건씩 동시에 처리할 수 있습니다. 일정과 그래프 진행은 각각 2시간·최대 128건을 보관합니다. 진행별 접근 토큰과 운영자 토큰을 사용합니다.
- **데이터·이미지:** `.env`, `data/`, 가상환경, 실제 대화 보고서는 Git에서 제외합니다. 사진은 관광지 ID와 허용 이용 유형을 확인한 경우 표시합니다. 원천 문구·사진·Leaflet·지도 데이터의 이용조건은 각각 적용됩니다.

캐시·문제 해결·GitHub About 설정 문구는 [운영 참고 문서](docs/NOTES.md)에 있습니다.

## Repository guide · 폴더 안내

| 경로 | 역할 |
| --- | --- |
| [`marine_agent/journey_graph.py`](marine_agent/journey_graph.py) / [`journeys.py`](marine_agent/journeys.py) | 그래프·선택·체크포인트·접근 토큰 기반 복구. |
| [`marine_agent/rules.py`](marine_agent/rules.py) | 날씨·장소 조건, 여행 속도·도보 규칙. |
| [`marine_agent/agent.py`](marine_agent/agent.py) | 도구 스키마·호출 제한·모델 실패 전환. |
| [`marine_agent/pdf_export.py`](marine_agent/pdf_export.py) / [`browser_ferries.py`](marine_agent/browser_ferries.py) | 저장 일정 PDF와 공식 당일 배편 관측. |
| [`marine_agent/planner.py`](marine_agent/planner.py) | 여행 제약과 규칙 기반 일정 생성. |
| [`marine_agent/providers.py`](marine_agent/providers.py) | 페이지 수집·카탈로그 갱신·관광 상세·날씨. |
| [`marine_agent/plans.py`](marine_agent/plans.py) / [`enrichment.py`](marine_agent/enrichment.py) | 일정 리비전·고정·되돌리기·사진·경로. |
| [`marine_agent/app.py`](marine_agent/app.py) / [`web/`](web/) | HTTP·스트림 API와 한국어 화면. |
| [`scripts/`](scripts/) / [`tests/`](tests/) | 연결·비밀정보 검사와 오프라인 회귀 테스트. |
| [`docs/`](docs/) / [`reports/data_connections.json`](reports/data_connections.json) | 인터페이스 문서·화면·날짜가 명시된 연결 근거. |
| [`docs/DATA.md`](docs/DATA.md) / [`data-profile.json`](docs/data-profile.json) | 데이터 단위·후보 필터·최신성 조건·날짜별 집계 근거. |

## Roadmap · 개발 계획

다음 우선순위는 운영·자녀 연령 확인, 특보·출입 통제 연계, 주차·교통을 포함한 이동 가능성 검증, 한국어 도구 호출 평가 확대입니다. 로컬 SQLite 보관·진행별 접근 토큰·운영 모니터링은 구현했으며, 다중 워커용 공유 저장소와 외부 공개용 계정 인증은 후속 과제입니다. [전체 로드맵](docs/ROADMAP.md)을 참고하세요.

## Sources · 출처와 이용조건

프로젝트에 기록된 원천 출처는 [TourAPI](https://www.data.go.kr/data/15101578/openapi.do), [국립해양조사원 갯벌체험지수](https://www.data.go.kr/data/15142489/openapi.do), [기상청 API Hub](https://apihub.kma.go.kr/)입니다. 배편은 [KOMSA 공식 운항정보 화면](https://www.komsa.or.kr/prog/pssgCurState/kor/sub03_0202/list.do)을 사용합니다. Playwright·ReportLab·Ollama·OSRM·Leaflet/OpenStreetMap을 함께 사용합니다. Leaflet 1.9.4와 [BSD 라이선스](web/vendor/leaflet/LICENSE)는 저장소에 포함되어 있습니다.

현재 프로젝트 전체에 적용되는 라이선스 파일은 없습니다. 의존성 라이선스와 공공데이터·이미지 이용조건은 별도로 적용됩니다.

### 방문 사이 이동 카드

관광지·식당·카페 사이에 이동수단·예상 시간·확보된 거리를 표시합니다. 지도 버튼으로 해당 구간을 강조하며, 대중교통은 상세 노선·승하차 지점을 펼쳐볼 수 있습니다. 사진 출처는 사진 아래에서 일정 하단의 접힌 사진 이용정보로 옮겼습니다. 배편은 [v0.5 당일 공식 화면 조회](docs/API-v05.md)까지 연결했으며, 섬 내 관광 초안과 별개로 도착시각·왕복편을 검증한 전체 여행 자동 확정은 아직 지원하지 않습니다.
