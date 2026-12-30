# Consolidated Defect Register – Project Sentinel

All defects found across every workstream, in one place. Each is logged in Jira (project TestAuto2, TES) and linked to story **TES-14**.

| System under test | OWASP Juice Shop v20.5.0 (web, API) · Sauce Labs My Demo App 2.3.0 (Android) |
|---|---|
| Environment | Local Docker (web/API) · Pixel 6 Android emulator (mobile) |
| Total defects | **27** — 3 Critical, 8 High, 10 Medium, 6 Low |
| Prepared by | Livhuwani Tshabuse · 25 Dec 2026 (updated 31 Dec 2026) |

## Summary by workstream and severity

| Workstream | Critical | High | Medium | Low | Total |
|---|---|---|---|---|---|
| WS1 – Web (manual & exploratory) | 0 | 1 | 4 | 6 | 11 |
| WS3 – API | 2 | 1 | 2 | 0 | 5 |
| WS4 – Mobile | 1 | 2 | 0 | 0 | 3 |
| WS5 – Performance | 0 | 1 | 2 | 0 | 3 |
| WS6 – Security | 0 | 3 | 2 | 0 | 5 |
| **Total** | **3** | **8** | **10** | **6** | **27** |

> Some defects show **Done** in Jira, but none has fix or re-test evidence, so all are treated as **open** for the Go/No-Go decision.

---

## WS1 – Web store, manual & exploratory (11)

| # | Jira | Defect | Severity | Area |
|---|---|---|---|---|
| WEB-BUG-001 | TES-254 | Profile picture upload fails and the picture is lost permanently | High | Profile |
| WEB-BUG-002 | TES-255 | AI Chat cannot process messages (endpoint not reachable) | Medium | AI Chat |
| WEB-BUG-003 | TES-256 | About Us page contains placeholder content | Low | Content |
| WEB-BUG-004 | TES-257 | Legal Information page contains placeholder content | Low | Content |
| WEB-BUG-005 | TES-258 | "Help Getting Started" produces no visible response | Low | Help |
| WEB-BUG-006 | TES-259 | Privacy & Security page displays blank | Medium | Content |
| WEB-BUG-007 | TES-260 | Basket does not consistently synchronise across browser tabs | Medium | Basket |
| WEB-BUG-008 | TES-281 | PDF and Excel data export options are disabled | Medium | Data export |
| WEB-BUG-009 | TES-282 | Last Login IP displays a question mark | Low | Profile |
| WEB-BUG-012 | TES-285 | Photo Wall images cannot be opened | Low | Photo Wall |
| WEB-BUG-013 | TES-286 | Footer technology labels are not clickable | Low | Footer |

## WS3 – API (5)

| # | Jira | Endpoint | Defect | Severity |
|---|---|---|---|---|
| DEF-API-01 | TES-353 | `GET /rest/basket/{id}` | Customer A can read customer B's basket (IDOR / broken access control) | **Critical** |
| DEF-API-02 | TES-354 | `GET /api/Users` | Any customer can list all 73 user accounts (email, role, last login IP) | **Critical** |
| DEF-API-03 | TES-355 | `POST /api/BasketItems` | Basket accepts quantity −1 | High |
| DEF-API-04 | TES-363 | `POST /api/BasketItems` | Basket accepts quantity 0 | Medium |
| DEF-API-05 | TES-364 | `POST /api/BasketItems` | Adding the same item twice returns 500 with a stack trace, SQL and framework version | Medium |

## WS4 – Mobile (3)

| # | Jira | Defect | Severity |
|---|---|---|---|
| MOB-BUG-001 | TES-103 | App allows login with invalid credentials | **Critical** |
| MOB-BUG-002 | TES-131 | Selecting the Green Backpack closes the app | High |
| MOB-BUG-003 | TES-133 | Incorrect product navigation: previous product shown, or app closes | High |

## WS5 – Performance (3)

| # | Jira | Defect | Severity |
|---|---|---|---|
| DEF-PERF-01 | TES-369 | Withdrawn products can still be ordered | Medium |
| DEF-PERF-02 | TES-370 | An order is placed with an empty basket | Medium |
| DEF-PERF-03 | TES-1057 | Error rate climbs steadily under sustained load (soak): 0 → 6.65% over 1 hour — store degrades over time | High |

*Also recorded as observations (not defects): OBS-PERF-01 (TES-372), OBS-PERF-02 (TES-373), OBS-PERF-03 (TES-1058 — capacity ceiling ~100–150 users) and OBS-PERF-04 (TES-1059 — spike resilience) — see D7.2.*

## WS6 – Security (5)

| # | Jira | Defect | Severity | OWASP |
|---|---|---|---|---|
| SEC-01 | TES-382 | SQL injection in product search (`q` parameter) | High | A03 Injection |
| SEC-02 | TES-383 | SQL injection in login (`email` field) | High | A03 Injection |
| SEC-03 | TES-384 | Login token (JWT) contains the user's unsalted MD5 password hash | High | A02 Cryptographic Failures |
| SEC-05 | TES-385 | No Content-Security-Policy header on any response | Medium | A05 Misconfiguration |
| SEC-08 | TES-386 | `/ftp` directory listing exposes backup and config files | Medium | A05 Misconfiguration |

*Also found: SEC-04 is the same defect as DEF-API-01/TES-353, and SEC-07 the same as DEF-API-02/TES-354 (reported once above).*

---

## The Critical defects (release blockers)

| Jira | Defect | Why it blocks release |
|---|---|---|
| TES-353 | Customer A reads customer B's basket | Direct exposure of another customer's data (POPIA risk) |
| TES-354 | Any customer lists all users | Account enumeration; the first step of the customer-to-admin attack chain |
| TES-103 | Mobile login accepts invalid credentials | Authentication is not enforced on the mobile app |

> **AI use:** AI assistance was used on some parts of the code and drafting; all tests were run, checked and logged by me, and the conclusions are my own.
