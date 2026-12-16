// Turns playwright-results.json into a plain-English report.
// On GitHub it appears on the run's page. Locally it prints: node scripts/report.js
const { readFileSync, appendFileSync, existsSync } = require('fs');

const AREAS = {
  'smoke.spec.js': 'Loading and story',
  'map.spec.js': 'Route map and healing',
  'battle.spec.js': 'Battles and powers',
  'progress.spec.js': 'Shop, bosses and winning',
};
const LABEL = { passed: '✅ Passed', failed: '❌ Failed', flaky: '⚠️ Passed on retry', skipped: '➖ Not run' };
const out = text => process.env.GITHUB_STEP_SUMMARY ? appendFileSync(process.env.GITHUB_STEP_SUMMARY, text) : process.stdout.write(text);

if (!existsSync('playwright-results.json')) {
  out('# ❌ The tests did not run\n\nThere are no results, so something went wrong before testing started. Open the **playwright** job to see which step failed.\n');
  process.exit(0);
}
const results = JSON.parse(readFileSync('playwright-results.json', 'utf8'));

const plain = s => s.replace(/\u001b\[[0-9;]*m/g, '');
const cell = s => s.replace(/[\\`*_<>|]/g, '\\$&');
const tests = new Map();   // "file > title" -> { file, title, devices: { desktop: {...}, phone: {...} } }
const walk = (suite, file) => {
  for (const spec of suite.specs || []) {
    const key = file + ' > ' + spec.title;
    const row = tests.get(key) || { file, title: spec.title, devices: {} };
    for (const t of spec.tests) {
      const status = { expected: 'passed', unexpected: 'failed', flaky: 'flaky', skipped: 'skipped' }[t.status];
      const error = t.results.flatMap(r => r.errors || []).map(e => plain(e.message || ''))[0] || '';
      row.devices[t.projectName] = { status, error, ms: t.results.reduce((n, r) => n + r.duration, 0) };
    }
    tests.set(key, row);
  }
  for (const s of suite.suites || []) walk(s, file);
};
for (const s of results.suites) walk(s, s.file);

const rows = [...tests.values()];
const checks = rows.flatMap(r => Object.entries(r.devices).map(([device, d]) => ({ ...r, device, ...d })));
const count = status => checks.filter(c => c.status === status).length;
const devices = [...new Set(checks.map(c => c.device))];
const name = s => s[0].toUpperCase() + s.slice(1);
const broken = (results.errors || []).map(e => plain(e.message || ''));
const failed = checks.filter(c => c.status === 'failed'), flaky = checks.filter(c => c.status === 'flaky');

let md = '';
if (broken.length || !checks.length) md += '# ❌ The test run had a problem\n\nSome or all tests may not have run.\n\n';
else if (failed.length) md += `# ❌ ${failed.length} of ${checks.length} checks failed\n\n`;
else if (flaky.length || count('skipped')) md += '# ⚠️ No failures, but check the notes below\n\n';
else md += `# ✅ All ${checks.length} checks passed\n\n`;

md += `**${count('passed')}** passed · **${failed.length}** failed · **${flaky.length}** passed on retry · **${count('skipped')}** not run · took ${Math.round(results.stats.duration / 1000)} seconds\n\n`;
md += `${rows.length} tests, each run on: ${devices.join(' and ')}.\n\n`;
for (const e of broken) md += '```text\n' + e.slice(0, 1500).replace(/```/g, "'''") + '\n```\n\n';

if (failed.length) {
  md += '## What failed\n\n';
  const groups = new Map();   // the same failure on desktop and phone is shown once
  for (const c of failed) {
    const expected = (c.error.match(/^\s*Expected[^:\n]*:\s*(.+)$/m) || [])[1], actual = (c.error.match(/^\s*Received[^:\n]*:\s*(.+)$/m) || [])[1];
    const key = [c.file, c.title, expected, actual, expected ? '' : c.error.split('\n')[0]].join('|');
    if (groups.has(key)) groups.get(key).on.push(c.device); else groups.set(key, { ...c, expected, actual, on: [c.device] });
  }
  for (const g of groups.values()) {
    md += `### ❌ ${cell(g.title)}\n\n- **Where:** ${AREAS[g.file] || g.file}, on ${g.on.join(' and ')}\n`;
    const check = g.error.split('\n')[0].replace(/^Error:\s*/, '');
    if (g.expected && g.actual && check && !check.startsWith('expect(')) md += `- **Check:** ${cell(check)}\n`;
    if (g.expected && g.actual) md += `- **Expected:** ${cell(g.expected)}\n- **What happened:** ${cell(g.actual)}\n`;
    else md += `- **What happened:** ${cell(g.error.split('\n')[0].replace(/^Error:\s*/, '')) || 'The test stopped without giving a reason.'}\n`;
    md += '\n<details><summary>Technical details</summary>\n\n```text\n' + g.error.slice(0, 1500).replace(/```/g, "'''") + '\n```\n\n</details>\n\n';
  }
  md += 'For a screenshot of each failure, download **playwright-report** under **Artifacts** on this page, unzip it and open `index.html`.\n\n';
}
if (flaky.length) md += '## Passed on the second try\n\nThese failed once, then passed. If a test keeps appearing here, it needs a look.\n\n' + flaky.map(c => `- ${cell(c.title)} (${c.device})`).join('\n') + '\n\n';

md += `## Results by area\n\n| Area | Tests | ${devices.map(name).join(' | ')} |\n| --- | --- | ${devices.map(() => '---').join(' | ')} |\n`;
const files = [...new Set([...Object.keys(AREAS), ...rows.map(r => r.file)])].filter(f => rows.some(r => r.file === f));
for (const f of files) {
  const inArea = rows.filter(r => r.file === f);
  md += `| ${AREAS[f] || f} | ${inArea.length} | ` + devices.map(d => {
    const ran = inArea.filter(r => r.devices[d]), ok = ran.filter(r => ['passed', 'flaky'].includes(r.devices[d].status)).length;
    return `${ok === ran.length ? '✅' : '❌'} ${ok} of ${ran.length}`;
  }).join(' | ') + ' |\n';
}
md += '\n## Every test\n\n';
for (const f of files) {
  md += `### ${AREAS[f] || f}\n\n| What was checked | ${devices.map(name).join(' | ')} |\n| --- | ${devices.map(() => '---').join(' | ')} |\n`;
  for (const r of rows.filter(r => r.file === f)) md += `| ${cell(r.title)} | ` + devices.map(d => r.devices[d] ? LABEL[r.devices[d].status] : '').join(' | ') + ' |\n';
  md += '\n';
}
out(md);
