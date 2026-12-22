import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'fs';
import { defineBddConfig } from 'playwright-bdd';

// ADDED: load local settings from a .env file if it exists (.env is never committed)
if (existsSync('.env')) process.loadEnvFile('.env');

// BDD layer: Gherkin feature files in features/, step definitions in features/steps/.
// "bddgen" turns them into Playwright tests in .features-gen/ before each run.
const bddTestDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: ['features/steps/**/*.ts', 'fixtures/test.ts'],
  outputDir: '.features-gen',
});

const browsers = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  // NFR-10 lists Edge. Uses the installed, Microsoft-signed Edge rather than a downloaded build.
  { name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' as const } },
];

export default defineConfig({
  fullyParallel: true,
  // Firefox/WebKit run inside Docker on a laptop, where a cold browser start alone can take 20s+.
  // 60s per test and 10s per assertion leave room for that without hiding real failures.
  timeout: 60_000,
  // Stop the whole run before the 15-minute GitHub job limit so a hang still produces a report
  // (see D4.3: run #10 Firefox was cancelled at 15 min with no results).
  globalTimeout: process.env.CI ? 12 * 60_000 : undefined,
  expect: { timeout: 10_000 },
  workers: 3,

  // ADDED: fail the build if someone leaves test.only in CI
  forbidOnly: !!process.env.CI,
  // ADDED: retries only in CI. A test that passes only on retry is reported as FLAKY.
  retries: process.env.CI ? 1 : 0,

  // ADDED: HTML report, JUnit (for Xray / Azure results), JSON (for the flakiness report)
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'reports/junit.xml' }],
    ['json', { outputFile: 'reports/results.json' }],
  ],

  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },

  // Each browser has two projects: "<browser>" runs tests/*.spec.ts and "<browser>-bdd" runs the
  // Gherkin scenarios. playwright-bdd needs its own testDir, so they cannot share one project.
  // Run both for a browser with a wildcard, e.g. --project="chromium*".
  projects: browsers.flatMap((b) => [
    { name: b.name, testDir: 'tests', use: b.use },
    { name: `${b.name}-bdd`, testDir: bddTestDir, use: b.use },
  ]),
});
