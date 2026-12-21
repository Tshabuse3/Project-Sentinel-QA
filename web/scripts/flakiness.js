// Reads reports/results.json and prints a one-line flakiness summary.
// Run "node scripts/flakiness.js --append" to add the line to docs/flakiness-history.csv.
const fs = require('fs');
const file = 'reports/results.json';
if (!fs.existsSync(file)) { console.log('No reports/results.json found. Run the tests first.'); process.exit(0); }
const json = JSON.parse(fs.readFileSync(file, 'utf8'));
let total = 0, passed = 0, failed = 0, flaky = 0;
const flakyList = [];
function walk(suite) {
  for (const spec of suite.specs || []) {
    for (const t of spec.tests) {
      if (t.status === 'skipped') continue;
      total++;
      if (t.status === 'expected') passed++;
      else if (t.status === 'unexpected') failed++;
      else if (t.status === 'flaky') { flaky++; flakyList.push(`${t.projectName}: ${spec.title}`); }
    }
  }
  (suite.suites || []).forEach(walk);
}
(json.suites || []).forEach(walk);
const pct = total ? ((flaky / total) * 100).toFixed(2) : '0.00';
const run = process.env.GITHUB_RUN_ID || 'local';
const line = [new Date().toISOString(), run, total, passed, failed, flaky, pct].join(',');
console.log('date,run,total,passed,failed,flaky,flaky_pct');
console.log(line);
flakyList.forEach((n) => console.log('FLAKY (passed only on retry): ' + n));
if (process.argv.includes('--append')) {
  const csv = 'docs/flakiness-history.csv';
  if (!fs.existsSync(csv)) fs.writeFileSync(csv, 'date,run,total,passed,failed,flaky,flaky_pct\n');
  fs.appendFileSync(csv, line + '\n');
  console.log('Appended to ' + csv);
}
