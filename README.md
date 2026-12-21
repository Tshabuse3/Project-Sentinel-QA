# URG QA Project

One project with three test packages, run against local copies of the systems under test.

| Package | What it tests | Tools |
|---|---|---|
| `web` | URG Web Store (OWASP Juice Shop) UI | Playwright + TypeScript |
| `api` | Juice Shop REST API | Postman/Newman, Playwright + TypeScript |
| `mobile` | URG Mobile App (Sauce Labs My Demo App, Android) | WebdriverIO + TypeScript, Appium |

## Prerequisites
- Node.js 22
- Juice Shop running locally on port 3000
- Docker Desktop (Firefox/WebKit web runs)
- Android Studio emulator with the Sauce Labs APK (mobile runs)

## Install (once, from this folder)
```
npm install
```

## Run
| Command | Runs |
|---|---|
| `npm run test:api` | Playwright API suite |
| `npm run test:postman` | Postman collection via Newman |
| `npm run test:web` | Web UI suite on Chromium and Edge |
| `npm run test:web:docker` | Web UI suite on Firefox and WebKit (in Docker) |
| `npm run test:mobile` | Mobile suite on the Android emulator |
| `npm test` | API then web |

CI workflows run the web and API suites on every pull request and nightly.
