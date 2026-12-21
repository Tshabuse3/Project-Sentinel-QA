# ADR-001: Web UI test automation framework

| | |
|---|---|
| **Status** | Accepted |
| **Date** | 21 December 2026 |
| **Author** | Livhuwani Tshabuse |
| **Scope** | `web` package – URG Web Store (OWASP Juice Shop v20.5.0) |

## Context

URG needs evidence that the web store works on launch day across the supported browsers (NFR-10: Chrome, Firefox, Edge, Safari/WebKit). The suite must be maintainable by someone who did not write it, run from a clean clone in CI in under 15 minutes, and stay trustworthy (flakiness under 2% over 20 consecutive CI runs). The project rules require TypeScript, no Selenium, and everything run against a local copy of the system.

## Decisions

### 1. Language and runner: TypeScript + Playwright Test
- **Chosen:** Playwright Test 1.66 with TypeScript.
- **Why:** one tool covers UI and API calls (`request` fixture), drives Chromium, Firefox and WebKit from one codebase, waits automatically for elements (no `sleep`), and records traces and screenshots on failure out of the box. TypeScript catches broken page objects at edit time.
- **Rejected:** Selenium WebDriver (excluded by the project rules; needs separate drivers and explicit waits); Cypress (no WebKit/Safari engine, weaker multi-tab and API support).

### 2. Pattern: Page Object Model
- **Chosen:** Page Object Model in `pages/` (`HomePage`, `SearchPage`, `LoginPage`, `RegistrationPage`, `BasketPage`, `CheckoutPage`).
- **Why:** locators live in one place, so a UI change is fixed once. Tests read as user intent ("open basket, increase quantity") rather than selectors.
- **Rejected:** Screenplay – more structure than a single-tester, one-month project needs.
- **Locator rule:** prefer role- and text-based locators (`getByRole`, `getByText`) that match what users and assistive technology see; fall back to stable ids (`#checkoutButton`) only when no accessible name exists.

### 3. Assertion style: web-first assertions
- **Chosen:** Playwright `expect` with auto-retrying assertions (`toBeVisible`, `toHaveCount`, `toContainText`) and `expect.poll` for server-side checks.
- **Why:** they wait for the condition instead of the test sleeping, which is the main defence against flakiness.
- **Timeouts:** set once in `playwright.config.ts` (60 s per test, 10 s per assertion) – never inside tests.

### 4. Data strategy: set up through the API, test through the UI
- **Chosen:** every test that needs a logged-in user creates a **fresh, unique user through the REST API** (`fixtures/api-client.ts`), then seeds baskets, addresses and test cards through the API. The browser is signed in by injecting the session token (`fixtures/test.ts`), never by clicking through the login form.
- **Why:** tests are independent (they can run in parallel and in any order), fast, and a failure points at the feature under test, not at the setup.
- **Server-side checks:** after a UI action, tests confirm the result through the API as well (e.g. the basket is empty after an order).
- **No shared accounts, no hard-coded credentials:** users get generated e-mail addresses and passwords per run. The only card number used is the public test number `4111 1111 1111 1111`, entered only into the local test shop.

### 5. BDD layer: Gherkin with playwright-bdd
- **Chosen:** `playwright-bdd` – feature files in `features/`, steps in `features/steps/`, generated into Playwright tests by `bddgen`.
- **Why:** business-readable scenarios for the client's highest-risk journeys (basket, checkout, access control), while reusing the same page objects, fixtures, reports and CI as the rest of the suite.
- **Rejected:** Cucumber-JS – a second runner and reporter alongside Playwright.

### 6. Configuration per environment
- `BASE_URL` comes from an environment variable or a local `.env` file (`.env.example` is committed, `.env` is git-ignored). Default: `http://localhost:3000`.
- CI pins the system under test with the repository variable `JUICE_SHOP_IMAGE` (`bkimminich/juice-shop:v20.5.0`).
- No secrets are needed by the suite; any future secret (e.g. Xray API keys) goes into GitHub Actions secrets, never into the code.

### 7. Cross-browser execution
- Projects: `chromium`, `firefox`, `webkit`, `edge` (installed Microsoft Edge via `channel: 'msedge'`).
- **CI (GitHub Actions, Linux):** all four in parallel as a matrix.
- **Local (Windows):** Chromium and Edge run natively (`npm run test:web`). Windows Smart App Control blocks Playwright's unsigned Firefox and WebKit builds, so those run in the official Playwright Docker image (`npm run test:web:docker`). Turning Smart App Control off was rejected because on Windows 11 it cannot be turned back on without resetting the PC.

### 8. Reporting and evidence
- Reporters: `list` (console), `html` (published as a CI artefact), `junit` (for Xray import), `json` (input to `scripts/flakiness.js`).
- Screenshot and trace kept for every failure.

### 9. Retries and flakiness
- Retries: 0 locally, 1 in CI. A test that passes only on retry is reported by Playwright as **flaky**, and `scripts/flakiness.js` counts it – a retry never hides a failure.
- Known slow start of Firefox inside Docker on a laptop is handled by the global timeout, not by retries.

## Consequences
- **Positive:** independent, parallel tests; one toolchain for UI, API and BDD; readable scenarios for the client; evidence (HTML report, traces, JUnit) produced on every run.
- **Negative / accepted:** API setup depends on Juice Shop's REST endpoints – if they change, `fixtures/api-client.ts` must be updated (one file). Local Firefox/WebKit runs need Docker Desktop.

## AI use
An AI assistant (Claude) helped draft parts of the framework (API fixtures, basket and checkout tests, BDD layer, CI workflow) and this ADR. Every test was run locally against Juice Shop and in CI; failures were investigated and locators corrected against the real page.
