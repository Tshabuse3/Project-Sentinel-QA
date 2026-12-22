// Collects Playwright results from the last N completed "Web UI tests" GitHub Actions runs
// and writes per-run and per-test CSVs used for D4.3 Flakiness Report.
// Usage (PowerShell, inside web/):
//   $env:GITHUB_TOKEN = "<fine-grained token, Actions: Read-only>"   # never commit this
//   node scripts/ci-flakiness.js 20
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const REPO = process.env.GITHUB_REPOSITORY || 'Tshabuse3/Project-Sentinel-QA';
const N = Number(process.argv[2] || 20);
const token = process.env.GITHUB_TOKEN;
if (!token) { console.error('Set GITHUB_TOKEN first (read-only token, never commit it).'); process.exit(1); }
const H = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
const api = async (p) => {
  const r = await fetch(`https://api.github.com/repos/${REPO}${p}`, { headers: H });
  if (!r.ok) throw new Error(`${r.status} ${r.statusText} on ${p}`);
  return r.json();
};
const OUT = 'ci-history';
fs.mkdirSync(OUT, { recursive: true });
const csv = (rows) => rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n') + '\n';
const clean = (s) => String(s || '').replace(/\x1b\[[0-9;]*m/g, '').split('\n')[0].slice(0, 160);

function walk(suite, file, acc) {
  for (const spec of suite.specs || []) {
    for (const t of spec.tests || []) {
      if (t.status === 'skipped') continue;
      const res = t.results || [];
      const bad = res.find((r) => r.status !== 'passed');
      acc.push({ project: t.projectName, file: spec.file || file, title: spec.title, status: t.status,
        attempts: res.length, error: clean(bad && bad.error && bad.error.message) });
    }
  }
  for (const s of suite.suites || []) walk(s, s.file || file, acc);
}

function findResults(dir) {
  for (const p of ['reports/results.json', 'web/reports/results.json']) {
    const f = path.join(dir, p);
    if (fs.existsSync(f)) return f;
  }
  return null;
}

(async () => {
  const list = await api(`/actions/workflows/web-ui-tests.yml/runs?status=completed&per_page=100`);
  const runs = list.workflow_runs.slice(0, N);
  console.log(`Using ${runs.length} completed runs of "Web UI tests" (asked for ${N}).`);
  const runRows = [['run_number', 'run_id', 'attempt', 'event', 'branch', 'commit', 'created', 'browser', 'job_result', 'duration_s', 'tests', 'passed', 'failed', 'flaky']];
  const execs = [];

  for (const run of runs) {
    const jobs = (await api(`/actions/runs/${run.id}/jobs?filter=all&per_page=100`)).jobs;
    const arts = (await api(`/actions/runs/${run.id}/artifacts?per_page=100`)).artifacts;
    for (const job of jobs) {
      const browser = (job.name.match(/\(([^)]+)\)/) || [])[1] || job.name;
      const dur = job.completed_at && job.started_at ? Math.round((new Date(job.completed_at) - new Date(job.started_at)) / 1000) : '';
      let tests = [];
      const latest = job.run_attempt === run.run_attempt;
      const art = latest && arts.find((a) => a.name === `playwright-${browser}-${run.run_number}` && !a.expired);
      if (art) {
        const dir = path.join(OUT, `${run.run_number}`, browser);
        const resultsFile = findResults(dir);
        if (!resultsFile) {
          fs.mkdirSync(dir, { recursive: true });
          const zip = path.join(dir, 'artifact.zip');
          const r = await fetch(art.archive_download_url, { headers: H });
          if (r.ok) {
            fs.writeFileSync(zip, Buffer.from(await r.arrayBuffer()));
            execFileSync('tar', ['-xf', zip, '-C', dir]);
          } else console.warn(`Could not download ${art.name}: ${r.status}`);
        }
        const f = findResults(dir);
        if (f) walk({ suites: JSON.parse(fs.readFileSync(f, 'utf8')).suites }, '', tests);
      }
      const c = (s) => tests.filter((t) => t.status === s).length;
      runRows.push([run.run_number, run.id, job.run_attempt, run.event, run.head_branch, run.head_sha.slice(0, 7),
        run.created_at, browser, job.conclusion, dur, tests.length, c('expected'), c('unexpected'), c('flaky')]);
      for (const t of tests) execs.push({ ...t, run: run.run_number, sha: run.head_sha.slice(0, 7), browser });
    }
  }

  // Per-test aggregation
  const map = new Map();
  for (const e of execs) {
    const key = `${e.project} | ${e.file} | ${e.title}`;
    const m = map.get(key) || { project: e.project, file: e.file, title: e.title, runs: 0, passed: 0, failed: 0, flaky: 0, errors: new Set() };
    m.runs++;
    if (e.status === 'expected') m.passed++;
    else if (e.status === 'unexpected') m.failed++;
    else if (e.status === 'flaky') m.flaky++;
    if (e.error) m.errors.add(e.error);
    map.set(key, m);
  }
  const testRows = [['project', 'file', 'test', 'runs', 'passed_first_try', 'failed', 'flaky_passed_on_retry', 'flaky_rate_pct', 'classification', 'first_error']];
  const all = [...map.values()].sort((a, b) => (b.flaky + b.failed) - (a.flaky + a.failed));
  for (const m of all) {
    const cls = m.flaky > 0 || (m.failed > 0 && m.passed > 0) ? 'FLAKY' : m.failed > 0 ? 'CONSISTENT FAIL' : 'STABLE';
    testRows.push([m.project, m.file, m.title, m.runs, m.passed, m.failed, m.flaky,
      ((100 * (m.flaky + (cls === 'FLAKY' ? m.failed : 0))) / m.runs).toFixed(1), cls, [...m.errors][0] || '']);
  }
  fs.writeFileSync('docs/ci-runs.csv', csv(runRows));
  fs.writeFileSync('docs/ci-test-flakiness.csv', csv(testRows));

  const jobsTotal = runRows.length - 1;
  const jobsBad = runRows.slice(1).filter((r) => r[8] !== 'success');
  const flakyExec = execs.filter((e) => e.status === 'flaky').length;
  const failExec = execs.filter((e) => e.status === 'unexpected').length;
  console.log(`\nRuns: ${runs.length} | Jobs (browser x attempt): ${jobsTotal} | Jobs not successful: ${jobsBad.length}`);
  jobsBad.forEach((r) => console.log(`  run #${r[0]} attempt ${r[2]} ${r[7]}: ${r[8]} (${r[9]}s, ${r[3]})`));
  console.log(`Test executions: ${execs.length} | passed first try: ${execs.length - flakyExec - failExec} | flaky: ${flakyExec} | failed: ${failExec}`);
  console.log(`Overall flaky rate: ${execs.length ? ((100 * flakyExec) / execs.length).toFixed(2) : 0}%  | Unique tests: ${map.size}`);
  console.log('\nNon-stable tests:');
  all.filter((m) => m.flaky || m.failed).forEach((m) => console.log(`  ${m.project} | ${m.title} | runs ${m.runs}, flaky ${m.flaky}, failed ${m.failed} | ${[...m.errors][0] || ''}`));
  console.log('\nWritten: docs/ci-runs.csv, docs/ci-test-flakiness.csv');
})().catch((e) => { console.error(e.message); process.exit(1); });
