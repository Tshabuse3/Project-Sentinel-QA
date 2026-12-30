# Test Summary Report and Go/No-Go Recommendation

| Item | Value |
|---|---|
| Project | Ubuntu Retail Group (URG) – Project Sentinel, independent QA |
| Systems under test | URG Web Store = **OWASP Juice Shop v20.5.0** (local Docker) · URG Mobile App = **Sauce Labs My Demo App 2.3.0** (Android emulator) |
| Test period | 10 – 22 Dec 2026 |
| Prepared by | Livhuwani Tshabuse, Graduate QA Tester |
| Jira | ilabquality.atlassian.net – project TestAuto2 (TES), story **TES-14** |
| Deep-dive area | **D – Basket** (6 linked defects, incl. the Critical IDOR TES-353 and boundary-value bugs) |
| Repository | GitHub `Project-Sentinel-QA` (web / api / mobile packages) |
| Version | 1.0 – 22 Dec 2026 |

---

## 1. Recommendation

# 🔴 NO-GO

**The URG Web Store should not go live in its current state.**

Functional quality of the main shopping journey is good and the automated suites are stable, but testing found **open Critical and High security and access-control defects** that expose customer data and could let an attacker reach the administrator account. Five of the release exit criteria are not met (section 7).

The **mobile app** passes its 21 automated tests, but manual testing found **3 open High/Highest defects** (TES-103 login accepts invalid credentials, TES-131 and TES-133 app crashes / wrong product navigation), so it is **also NO-GO** until these are fixed and re-tested.

**The decision can change to GO** when the conditions in section 8 are met – mainly fixing the SQL injections, the password-hash token and the authorisation gaps, then re-running the security and API suites.

---

## 1a. Answers to the client's three questions

The client asked: *"Will it work? Will it hold up on launch day? Will it embarrass us, leak customer data or get us fined under POPIA? Give us an honest answer, with evidence, and tell us what you would fix first."*

| Question | Answer | Evidence |
|---|---|---|
| **Will it work?** | Mostly — the core journey (browse, search, basket, checkout) works and all 44 manual tests and the automated suites pass. But 27 defects exist: broken features (profile upload, blank pages), invalid basket quantities, and a mobile login that accepts a wrong password. | WS1–WS4, Jira TES-14 |
| **Will it hold up on launch day?** | Unproven at real load. Fast at 50 users (browse/search p95 < 250 ms), but checkout slows run to run, and the client's forecast needs **200 users**; stress, spike and soak tests have now been run — the store saturates at ~100–150 users, survives spikes, but a 1-hour soak shows errors climbing to 6.65%. | WS5 / D7.2 |
| **Will it leak data / risk POPIA?** | Yes — the most serious finding. One customer can read another's basket, and any customer can list all users with their emails. Plus SQL injection in search and login, and a password hash inside the login token. | WS6 / D8.1, TES-353, 354, 382–384 |

**What I would fix first:** (1) the data-access leaks TES-353 and TES-354; (2) the SQL injection TES-382 and TES-383; (3) the password in the token TES-384; then the mobile login, the invalid-order and basket bugs, and the soak degradation (TES-1057). Fix these, re-run the test suites to prove the fixes, and the recommendation can move to GO.

## 2. Scope and approach

| Workstream | What was tested | Approach / tools | Main deliverables |
|---|---|---|---|
| **WS1** Manual & exploratory (web) | Search, catalogue, registration/login, basket, checkout, profile, secondary pages | ISTQB techniques (EP, BVA, decision tables, state transition, use case, pairwise with PICT); 3 exploratory tours | D3.1 Test Design Workbook, D3.2 Exploratory Sessions, D3.3 Defect Log |
| **WS2** Web UI automation | Top-10 risks: access control, basket, checkout, login, search, browsers | Playwright + TypeScript, Page Object Model, API-first setup, BDD (playwright-bdd), 4 browsers, GitHub Actions | ADR-001, D4.4 Coverage Map, D4.3 Flakiness Report |
| **WS3** API | Auth, products, search, basket, users, authorisation | Playwright API tests + JSON-Schema (Ajv), Postman/Newman, BVA, HAR analysis | D5.1 API Endpoint Inventory |
| **WS4** Mobile | Catalogue, product details, cart, checkout, negative paths; startup, CPU, memory | WebdriverIO + Appium (UiAutomator2), ADB, Simpleperf | Mobile suite, D6.4 Mobile Performance |
| **WS5** Performance | 6 customer journeys at **50 concurrent users** for 10 min | JMeter 5.6.3 (non-GUI), docker stats, Little's Law workload model | D7.2 Performance Test Report |
| **WS6** Security | Headers, errors, CORS, injection, tokens, authorisation | OWASP ZAP (baseline + 2 authenticated active scans), STRIDE, ASVS 4.0.3 L1 | D8.1 Security Test Report |
| WS7 AI | – | Not taken (optional) | – |

**Not in scope / not done:** JuiceBot / AI chat security, a full 2-hour soak and the exact 20 → 400 spike profile, physical mobile devices, source-code review.

All security, performance and attack testing ran **only against local instances**, as the brief requires.

---

## 3. Test execution summary

| Workstream | Planned / designed | Executed | Passed | Failed | Notes |
|---|---|---|---|---|---|
| WS1 Manual functional | 44 test cases (D3.1) | **44** (Jira TES-261) | **44** | 0 | Scripted cases all pass; the 11 web defects were found in exploratory testing (D3.2) |
| WS1 Exploratory | 3 tours (Money, Saboteur, Back Alley) | 3 | – | – | ~4–5 days, documented retrospectively (D3.2) |
| WS2 Web automation (per run) | 36 tests × 4 browsers = **144** | 144 | 144 | 0 | Chromium, Firefox, WebKit, Edge |
| WS2 CI stability | 20 CI runs | **2,812** test executions | 2,811 first time | 0 | **Flaky rate 0.04 %** (1 test, fixed) |
| WS3 API (Playwright) | 28 tests | 28 | 23 | **5** | All 5 failures = real defects (TES-353/354/355/363/364) |
| WS3 API (Postman) | 16 requests | 16 | via Newman in CI | | |
| WS4 Mobile functional | 21 tests | 21 | **21** | 0 | After app-state reset fix |
| WS4 Mobile performance | Startup, CPU, memory | Done | – | – | Cold start avg **1.16 s** (5 runs) |
| WS5 Performance | 4 runs × 50 users × 10 min | 4 | NFR-01/02 response times met | Error rate 1.29 % (run 4) | 0 % errors for the 48 users that connected |
| WS6 Security | 3 ZAP scans + manual checks + 5 ASVS controls | All | ASVS: **1 / 5** | ASVS: 4 / 5 | 16 alert types triaged |

---

## 4. Defect summary

### 4.1 By workstream and severity (product defects)

| Source | Critical | High | Medium | Low | Total | Jira |
|---|---|---|---|---|---|---|
| WS1 Web manual/exploratory | 0 | 1 | 4 | 6 | 11 | TES-253 → TES-254…260, 281, 282, 285, 286 |
| WS3 API | 2 | 1 | 2 | 0 | 5 | TES-352 → TES-353, 354, 355, 363, 364 |
| WS4 Mobile | 1 | 2 | 0 | 0 | 3 | TES-141 → TES-103, 131, 133 |
| WS5 Performance | 0 | 1 | 2 | 0 | 3 (+4 observations) | TES-368 → TES-369, 370, 1057 (obs. 372, 373, 1058, 1059) |
| WS6 Security (new) | 0 | 3 | 2 | 0 | 5 | TES-382 … 386 |
| **Total** | **3** | **8** | **10** | **6** | **27** | all linked to TES-14 |

Severities follow the source deliverables (D3.3, D5.1, D7.2, D8.1); Jira "Highest" (TES-103) is reported as Critical.
Test-code issue (not a product defect): FLAKY-01 basket remove synchronisation – **fixed** (D4.3).

### 4.2 Open Critical and High defects (release blockers)

Note: some web and mobile bugs show **Done** in Jira, but there is no fix or re-test evidence for any of them, so all are treated as **open** for this decision.

| Jira | ID | Severity | Defect | Impact |
|---|---|---|---|---|
| TES-353 | DEF-API-01 / SEC-04 | **Critical** | Customer A can read customer B's basket (IDOR) | Customer data exposure (POPIA risk) |
| TES-354 | DEF-API-02 / SEC-07 | **Critical** | Any customer can list all 73 users (email, role, last login IP) | Account enumeration; first step of the admin attack chain |
| TES-103 | MOB-BUG-001 | **Critical** | Mobile app allows login with invalid credentials | Anyone can enter an account area |
| TES-382 | SEC-01 | High | SQL injection in product search | Database read/change |
| TES-383 | SEC-02 | High | SQL injection in login email | Login bypass risk incl. admin |
| TES-384 | SEC-03 | High | JWT contains unsalted MD5 password hash | Any token leak = password leak |
| TES-355 | DEF-API-03 | High | Basket accepts quantity −1 | Negative totals / orders |
| TES-254 | WEB-BUG-001 | High | Profile picture upload fails, picture lost | Broken customer feature |
| TES-131 | MOB-BUG-002 | High | Selecting Green Backpack closes the app | Crash on a purchase path |
| TES-133 | MOB-BUG-003 | High | Wrong product shown / app closes on navigation | Wrong item seen or bought |
| TES-1057 | DEF-PERF-03 | High | Error rate climbs to 6.65% under a 1-hour soak (gradual degradation) | Store becomes unreliable over time |

### 4.3 Other notable defects

| Jira | Defect | Why it matters |
|---|---|---|
| TES-363 | Basket accepts quantity **0** | Empty order lines, wrong totals |
| TES-364 | Duplicate add → **500** with stack trace, SQL, Express version | Information disclosure, crash path |
| TES-369 | **Withdrawn products can still be ordered** | Selling items no longer offered |
| TES-370 | **Order placed with an empty basket** | Ghost orders, fulfilment noise |
| TES-385 / 386 | No CSP header; `/ftp` lists backup files | Raises impact of any XSS; information exposure |
| TES-260 | Basket not synchronised across tabs (intermittent) | Customer confusion at checkout |

---

## 5. Results against the client NFRs

| NFR | Target | Result | Status |
|---|---|---|---|
| NFR-01 Browse response time | p95 < 800 ms | p95 139–237 ms at 50 users | ✅ Met at 50 users |
| NFR-02 Transaction response time | p95 < 1.5 s | Worst: place order p95 **880 ms**, rising run to run | ✅ Met, closest to limit |
| NFR-02 Error rate | < 1 % | 1.29 % (start-up connection failures); 0 % for connected users | ⚠️ Not met as measured |
| NFR-01/02 at **200 users** | as above | Stress-tested to 200: p95 ~5–6.7 s, 30 s timeouts | ❌ Not met (far above targets) |
| NFR-03 Soak 2 h | stable | 1-hour soak run: error rate climbed 0 → 6.65 % (not stable); full 2 h still to run | ❌ Not met |
| NFR-04 Spike 20 → 400 | recovers | Spike to 150 run: recovers in ~1 min, 0 errors; full 20 → 400 not run | ⚠️ Partially met |
| Security baseline | no High vulnerabilities | 2 Critical (authorisation) + 3 High | ❌ Not met |
| Cross-browser | Chrome, Firefox, Safari (WebKit), Edge | All 4 pass in CI | ✅ Met |
| Mobile startup | – (baseline) | Cold start 1.03–1.33 s (emulator) | ℹ️ Baseline recorded |

---

## 6. Risk assessment (top risks after testing)

| Risk ID | Risk | Likelihood | Impact | Evidence | Status after test |
|---|---|---|---|---|---|
| R-WEB-AUTHZ-01 | Customers access other customers' data | **High** | **High** | TES-353, TES-354 | 🔴 Open – confirmed |
| R-SEC-INJ | Injection compromises DB or login | High | **Critical** | TES-382, 383 | 🔴 Open – confirmed |
| R-SEC-TOKEN | Session token leaks credentials | Medium | High | TES-384 | 🔴 Open – confirmed |
| R-WEB-CHECKOUT-01 | Invalid orders (empty basket, withdrawn items) | Medium | Medium | TES-369, 370 | 🟠 Open |
| R-WEB-BASKET-01 | Wrong basket quantities / totals | Medium | Medium | TES-355, 363, 364 | 🟠 Open |
| R-WEB-PERF-01 | Checkout too slow on launch day | Medium | High | D7.2 (p95 trend; stress to 200 + 1-hr soak now run — soak: errors climb to 6.65%) | 🟠 Partly mitigated |
| R-WEB-BROWSER-01 | Breaks in one browser | Low | Medium | 20 CI runs, 4 browsers green | 🟢 Mitigated |
| R-WEB-SEARCH-01 | Search returns wrong results | Low | Medium | Automated + pairwise tests pass | 🟢 Mitigated (but see SQLi) |
| R-MOB-01 | Mobile purchase journey fails | Medium | High | 21/21 automated pass, but TES-103/131/133 open | 🔴 Open |

---

## 7. Exit criteria

| # | Exit criterion | Result | Met? |
|---|---|---|---|
| 1 | No open Critical/High defects | 3 Critical + 8 High open (section 4.2) | ❌ |
| 2 | ≥ 95 % of planned automated tests pass | Web 100 %, mobile 100 %, API 82 % (5 real defects) | ⚠️ Web/mobile yes, API no |
| 3 | Automated suite flaky rate < 1 % | 0.04 % over 20 CI runs | ✅ |
| 4 | Performance NFRs met at required load | Met at the required 50 users; stress (200), spike and 1-hr soak now run — store saturates ~150 and soak errors climb to 6.65 % | ⚠️ Partly |
| 5 | No High security findings; ASVS L1 sample passes | 3 High; ASVS 1 / 5 | ❌ |
| 6 | All defects logged and traceable in Jira | 26 defects linked to TES-14 with evidence | ✅ |
| 7 | Top-10 risks covered by tests | All mapped in D4.4 | ✅ |

**4 of 7 criteria not fully met → NO-GO.**

---

## 8. Conditions for a GO

1. **Fix and re-test** TES-382, 383 (parameterised queries), TES-384 (minimal JWT, bcrypt/Argon2, force password reset), TES-353, 354 (ownership and role checks).
2. Re-run `npm run test:api` – all 28 tests pass; re-run the ZAP API scan (`security/run-zap-api-scan.ps1`) – **no High alerts**.
3. Fix TES-369/370 (server-side order validation) and TES-355/363/364 (basket validation, generic errors).
4. Fix the soak degradation (TES-1057); re-run a full 2-hour soak and the 20 → 400 spike, and scale to meet the 200-user target (currently saturates ~150), with p95 < 1.5 s and errors < 1 %.
5. Fix and re-test mobile TES-103, 131, 133; re-run the mobile suite with tests added for these paths.
6. Add CSP and disable `/ftp` listing (TES-385/386) – can follow shortly after go-live if 1–5 are done.

---

## 9. Quality of the test assets

| Asset | State |
|---|---|
| Web suite | 36 tests per browser, POM, API-first fixtures, BDD scenarios, tagged by risk ID, runs on every PR + nightly |
| API suite | Playwright + schema validation, Postman/Newman in CI, BVA on quantity |
| Mobile suite | 21 WebdriverIO tests with screenshot evidence |
| Performance | Parameterised JMeter plan (`-Jusers`, journey mix), CSV data, HTML dashboards |
| Security | Re-runnable ZAP automation plans; credentials never stored (temporary file deleted after each run) |
| CI | GitHub Actions: web (4-browser matrix), API, ZAP baseline |
| Secrets | None committed; `.env` / test data via environment variables |

---

## 10. Lessons learned

- **API-first test setup** (create user, basket, address by API) made UI tests fast and stable – 0.04 % flaky rate.
- The traditional ZAP spider cannot see SPA API calls; **re-using the Postman collection** as the scan target found the SQL injections that the web scan missed.
- **Test data affects performance results**: products running out of stock and hidden products caused errors in early JMeter runs; this also revealed two real ordering defects.
- **Tool security on Windows** (Smart App Control) blocked Firefox/WebKit locally – Docker images solved it and mirror CI.
- Exploratory sessions should be **time-boxed and recorded at the time**; D3.2 had to be written retrospectively.

---

## 11. Deliverables index

| ID | Deliverable | Location |
|---|---|---|
| D3.1 | Test Design Workbook (+ PICT evidence) | `D3.1_Test_Design/` |
| D3.2 | Exploratory Session Sheets & Debriefs | `D3.2_Exploratory_Testing/` |
| D3.3 | Defect Log (web) | `D3.3_Defect_Management/` |
| ADR-001 | Web framework decision | `web/docs/ADR-001-web-test-framework.md` |
| D4.3 | Flakiness Report | `web/docs/D4.3_Flakiness_Report.md` |
| D4.4 | Automation Coverage Map | `web/docs/D4.4_Automation_Coverage_Map.md` |
| D5.1 | API Endpoint Inventory (+ HAR) | `api/docs/D5.1_API_Endpoint_Inventory.md`, `evidence/api/har/` |
| D6.4 | Mobile Performance Measurements | `D6.4_Mobile_Performance/` |
| D7.2 | Performance Test Report | `performance/D7.2_Performance_Test_Report.md` |
| D8.1 | Security Test Report | `security/D8.1_Security_Test_Report.md` |
| – | Test code | `web/`, `api/`, `mobile/`, `performance/`, `.github/workflows/` |
| – | Evidence | `evidence/` (api, performance, security, web) |

---

## 12. Sign-off

| Role | Name | Decision | Date |
|---|---|---|---|
| QA Tester | Livhuwani Tshabuse | **NO-GO** (conditions in section 8) | 22 Dec 2026 |
| Review buddy | | | |
| Mentor / Lead | | | |

> **AI use:** AI assistance was used on some parts of the code and drafting; all tests were run, checked and logged by me, and the conclusions are my own.
