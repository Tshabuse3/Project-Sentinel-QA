# ZAP Baseline Scan – Alert Triage (WS6)

| Item | Value |
|---|---|
| Target | OWASP Juice Shop v20.5.0, local Docker instance (`http://host.docker.internal:3000`) |
| Tool | OWASP ZAP `ghcr.io/zaproxy/zaproxy:stable`, `zap-baseline.py` (spider + passive rules only, no attacks) |
| Date | 22 Dec 2026 |
| Result | 0 FAIL · 9 WARN rule groups (14 alerts in JSON) · 62 PASS · 393 URLs |
| Evidence | `evidence/security/zap-baseline-local.html`, `zap-baseline-local.json` |

## Triage

| # | ZAP alert (plugin) | ZAP risk | Verdict | Reason / evidence | Action |
|---|---|---|---|---|---|
| Z-01 | Content Security Policy header not set (10038) | Medium | **True positive** | `/`, `/sitemap.xml` and `/ftp/*` responses carry no `Content-Security-Policy`. Without CSP any injected script runs with full page rights, so XSS findings have higher impact. | Log defect; map to ASVS control (see D8.1). |
| Z-02 | Cross-Domain Misconfiguration (10098) | Medium | **True positive – confirmed on API, rated Low** | `Access-Control-Allow-Origin: *` on all crawled responses. Manual check (22 Dec) with `Origin: https://evil.example` on `GET /api/Products` and `GET /rest/products/search?q=apple`: both return `Access-Control-Allow-Origin: *`, and **no** `Access-Control-Allow-Credentials` header. So any website can read public catalogue data, but a browser will not send the user's cookie cross-origin, and the bearer token is not available to another site. Impact rises if combined with token theft (e.g. XSS + no CSP, Z-01). | Recommend an allow-list of trusted origins; record in D8.1. |
| Z-03 | Cross-Origin-Embedder-Policy missing (90004) | Low | **True positive – hardening** | Header absent. Only matters for cross-origin isolation; no direct exploit. | Record as recommendation, accept risk. |
| Z-04 | Cross-Origin-Opener-Policy missing (90004) | Low | **True positive – hardening** | Header absent; page can be referenced by a cross-origin opener window. | Record as recommendation. |
| Z-05 | Dangerous JS Functions (10110) | Low | **True positive – needs manual review** | `bypassSecurityTrustHtml(` in `main.js` and `chunk-ChpS9ZCw.js`. This switches off Angular's built-in HTML sanitiser for that value, so it is a possible DOM-XSS sink. Passive scan cannot prove exploitability. | Manual review of where the bypassed value comes from (user input or not). |
| Z-06 | Full Path Disclosure (110009) | Low | **True positive** | The 403 error pages for `/ftp/*.bak`, `.pyc`, `.yml`, `.gg` return server-side paths and stack frames (ZAP even crawled URLs like `/juice-shop/build/routes/fileServer.js:52:13` taken from the stack trace). Same root cause as API defect DEF-API-05 (TES-364): verbose error handling (CWE-209). | Link to TES-364 or log as related defect. |
| Z-07 | Base64 Disclosure (10094) | Info | **False positive** | Matches are a Google Fonts URL path (`vt323/v18/...`) and inline PNG icon data (`iVBORw0KGgo...`). No secrets or tokens. | Close. |
| Z-08 | Modern Web Application (10109) | Info | **Not a vulnerability** | Informs that the site is a JavaScript SPA and the AJAX spider should be used. | Use AJAX spider / authenticated scan for coverage. |
| Z-09 | Sec-Fetch-Dest / Mode / Site / User missing (90005) | Info | **False positive** | `Sec-Fetch-*` are *request* headers sent by real browsers. The ZAP spider does not send them, so the alert describes the scanner, not the app. | Close. |
| Z-10 | Storable and Cacheable / Storable but Non-Cacheable (10049) | Info | **False positive / accepted** | `robots.txt` and static JS are public content; other responses use `max-age=0`. No personal data cached. | Close. |

### Observation the scan did not raise (false negative)

`/ftp` returns **200 with a browsable directory listing** that exposes backup and config file names (`*.bak`, `package.json.bak`, `suspicious_errors.yml`, `encrypt.pyc`). ZAP's Directory Browsing rule (10033) passed because it looks for Apache/IIS listing patterns, not the Node `serve-index` page. Recorded manually as finding **SEC-OBS-01** (information exposure, CWE-548).

## Summary

| Verdict | Count |
|---|---|
| True positive | 6 (Z-01 to Z-06) |
| False positive / informational | 4 (Z-07 to Z-10) |
| False negative found manually | 1 (SEC-OBS-01) |

Limitations: baseline is passive and unauthenticated, so pages behind login (basket, checkout, profile, admin) were not covered. An authenticated scan follows.

> **AI use:** Claude (Anthropic) helped read the ZAP JSON report and draft this triage table. Verdicts were checked against the raw report and the running local instance by the tester.
