# Project Sentinel – URG Independent QA

Independent testing of the **Ubuntu Retail Group (URG)** launch platform: the **URG Web Store** (OWASP Juice Shop v20.5.0) and the **URG Mobile App** (Sauce Labs My Demo App, Android).
One repository, three test packages (`web`, `api`, `mobile`), run against **local** copies of the systems under test.

| | |
|---|---|
| Tester | Livhuwani Tshabuse – Graduate QA Tester, iLAB |
| Jira | TestAuto2 (TES) – story **TES-14** links every test set and defect |
| Final recommendation | 🔴 **NO-GO** – see the [Test Summary Report](Final_Deliverables/Test_Summary_Report_Go_No_Go.md) |

## Start here

1. **[Test Summary Report & Go/No-Go](Final_Deliverables/Test_Summary_Report_Go_No_Go.md)** – results, defects, risks, exit criteria and decision
2. **[Security Test Report (D8.1)](security/D8.1_Security_Test_Report.md)** – the findings behind the NO-GO
3. **[Automation Coverage Map (D4.4)](web/docs/D4.4_Automation_Coverage_Map.md)** – top-10 risks → tests → defects

## Deliverables index

| WS | ID | Deliverable | Location |
|---|---|---|---|
| WS1 | D3.1 | Test Design Workbook – 44 test cases (EP, BVA, decision tables, state transition, use case, pairwise/PICT) | [`D3.1_Test_Design/`](D3.1_Test_Design/) |
| WS1 | D3.2 | Exploratory Session Sheets & Debriefs (3 tours) | [`D3.2_Exploratory_Testing/`](D3.2_Exploratory_Testing/) |
| WS1 | D3.3 | Defect Log – 11 web defects | [`D3.3_Defect_Management/`](D3.3_Defect_Management/) |
| WS2 | ADR-001 | Web test framework decision (Playwright + TypeScript) | [`web/docs/ADR-001-web-test-framework.md`](web/docs/ADR-001-web-test-framework.md) |
| WS2 | D4.3 | Flakiness Report – 20 CI runs, 2,812 executions, 0.04 % flaky | [`web/docs/D4.3_Flakiness_Report.md`](web/docs/D4.3_Flakiness_Report.md) |
| WS2 | D4.4 | Automation Coverage Map – top-10 risks | [`web/docs/D4.4_Automation_Coverage_Map.md`](web/docs/D4.4_Automation_Coverage_Map.md) |
| WS2 | – | BDD scenarios (Gherkin) | [`web/features/`](web/features/) |
| WS3 | D5.1 | API Endpoint Inventory + HAR analysis | [`api/docs/D5.1_API_Endpoint_Inventory.md`](api/docs/D5.1_API_Endpoint_Inventory.md), [`evidence/api/har/`](evidence/api/har/) |
| WS3 | – | Postman collection (16 requests) | [`api/postman/`](api/postman/) |
| WS4 | – | Mobile automation suite (21 tests) + screenshots | [`mobile/`](mobile/) |
| WS4 | D6.4 | Mobile Performance Measurements (startup, CPU, memory) | [`D6.4_Mobile_Performance/`](D6.4_Mobile_Performance/) |
| WS5 | D7.2 | Performance Test Report – 50 concurrent users | [`performance/D7.2_Performance_Test_Report.md`](performance/D7.2_Performance_Test_Report.md) |
| WS5 | – | JMeter test plan and data | [`performance/`](performance/) |
| WS6 | D8.1 | Security Test Report – ZAP, STRIDE, ASVS L1 | [`security/D8.1_Security_Test_Report.md`](security/D8.1_Security_Test_Report.md) |
| WS6 | – | ZAP baseline triage, scan plans | [`security/`](security/) |
| Final | – | Test Summary Report & Go/No-Go | [`Final_Deliverables/`](Final_Deliverables/) |
| WS7 | – | AI testing – optional, not taken | – |

**Evidence:** [`evidence/`](evidence/) – `api/` (defect reproductions, HAR), `performance/` (JMeter dashboards, docker stats), `security/` (ZAP reports, SEC-xx evidence), `web/` (flakiness trace and screenshots, test design).

## Repository layout

| Folder | What it contains | Tools |
|---|---|---|
| `web/` | Web UI tests – Page Objects, API-first fixtures, specs and BDD features, tagged by risk ID | Playwright + TypeScript, playwright-bdd |
| `api/` | API tests with JSON-Schema validation; Postman collection | Playwright + TypeScript, Ajv, Postman/Newman |
| `mobile/` | Android app tests | WebdriverIO + TypeScript, Appium (UiAutomator2) |
| `performance/` | Load test plan and test data | Apache JMeter 5.6.3 |
| `security/` | ZAP automation plans, run script, security report | OWASP ZAP (Docker) |
| `.github/workflows/` | CI: web (4-browser matrix, nightly), API, ZAP baseline on every PR | GitHub Actions |

## Prerequisites
- Node.js 22
- Juice Shop running locally on port 3000: `docker run -d -p 3000:3000 bkimminich/juice-shop:v20.5.0`
- Docker Desktop (Firefox/WebKit web runs, ZAP)
- Android Studio emulator with the Sauce Labs APK (mobile runs)
- Apache JMeter 5.6.3 (performance)

## Install (once, from this folder)
```
npm install
```
On Windows PowerShell, use `npm.cmd` / `npx.cmd` if script execution is disabled.

## Run
| Command | Runs |
|---|---|
| `npm run test:api` | Playwright API suite |
| `npm run test:postman` | Postman collection via Newman |
| `npm run test:web` | Web UI suite on Chromium and Edge |
| `npm run test:web:docker` | Web UI suite on Firefox and WebKit (in Docker) |
| `npm run test:mobile` | Mobile suite on the Android emulator |
| `npm test` | API then web |
| `jmeter -n -t performance/juice-shop-load.jmx -Jusers=50 -l results.jtl -e -o report` | Load test (see `performance/README.md`) |
| `powershell -ExecutionPolicy Bypass -File security\run-zap-api-scan.ps1` | Authenticated ZAP API scan (local only) |

CI runs the web and API suites on every pull request, on push to `main` and nightly; the ZAP baseline runs on every pull request.

## Rules followed
- All security, performance and attack testing ran **only against local instances**.
- **No secrets in Git** – tokens and test credentials come from environment variables or a temporary git-ignored file deleted after use.
- Screenshots (no video) as evidence. No challenge walkthroughs used.

## AI use
An AI assistant (Claude, Anthropic) was used during this project to help write and debug test code, CI workflows and scan plans, analyse results, and draft documentation. Each deliverable carries its own AI-use note. All code was run and all findings were checked against the local systems, Jira and CI results by the tester, who owns the decisions and the Go/No-Go recommendation.
