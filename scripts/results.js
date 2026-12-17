// Reads playwright-results.json into a simple list of tests, shared by both reports.
const { readFileSync, existsSync } = require('fs');

const AREAS = {
  'smoke.spec.js': 'Loading and story',
  'map.spec.js': 'Route map and healing',
  'battle.spec.js': 'Battles and powers',
  'progress.spec.js': 'Shop, bosses and winning',
  'variety.spec.js': 'Crooks, items, weapons and upgrades',
  'stats.spec.js': 'Stats and the character screen',
  'outfits.spec.js': 'Outfits you can see',
  'charms.spec.js': 'Necklace charms and chains',
  'looks.spec.js': 'Graphics looks',
  'visual.spec.js': 'How it looks at every size',
};
const plain = s => (s || '').replace(/\u001b\[[0-9;]*m/g, '');

// "Expected" and "what happened", pulled out of Playwright's technical message.
const explain = error => {
  const find = word => (error.match(new RegExp(`^\\s*${word}[^:\\n]*:\\s*(.+)$`, 'm')) || [])[1];
  // Visual defects arrive as a list: show them as plain sentences.
  if (/nothing should be cut off/.test(error)) {
    const found = [...error.matchAll(/^\s*\+\s+"(.+)",?$/gm)].map(m => m[1].replace(/\\"/g, '"'));
    if (found.length) return { check: 'nothing should be cut off, overlapping or off the screen', expected: 'everything is readable', actual: found.join('; ') };
  }
  const first = error.split('\n')[0].replace(/^Error:\s*/, ''), expected = find('Expected'), actual = find('Received');
  if (!expected || !actual) return { actual: first || 'The test stopped without giving a reason.' };
  return { check: first.startsWith('expect(') ? '' : first, expected, actual };
};

module.exports = () => {
  if (!existsSync('playwright-results.json')) return null;
  const json = JSON.parse(readFileSync('playwright-results.json', 'utf8'));
  const tests = new Map();
  const walk = (suite, file) => {
    for (const spec of suite.specs || []) {
      const key = file + ' > ' + spec.title;
      const row = tests.get(key) || { file, area: AREAS[file] || file, title: spec.title, devices: {} };
      for (const t of spec.tests) {
        const status = { expected: 'passed', unexpected: 'failed', flaky: 'flaky', skipped: 'skipped' }[t.status];
        const last = t.results[t.results.length - 1] || { steps: [], attachments: [], errors: [] };
        const error = t.results.flatMap(r => r.errors || []).map(e => plain(e.message))[0] || '';
        const pictures = Object.fromEntries((last.attachments || []).map(a => [a.name, a]));
        const image = a => !a ? null : a.body ? `data:${a.contentType};base64,${a.body}` : existsSync(a.path || '') ? `data:${a.contentType};base64,${readFileSync(a.path, 'base64')}` : null;
        const steps = (last.steps || []).map((s, i) => ({ words: s.title, failed: !!s.error, image: image(pictures['Step ' + (i + 1)]) || (s.error ? image(pictures.screenshot) : null) }));
        row.devices[t.projectName] = { status, error, ...(error && { why: explain(error) }), steps, finalImage: status === 'failed' && !steps.some(s => s.failed) ? image(pictures.screenshot) : null };
      }
      tests.set(key, row);
    }
    for (const s of suite.suites || []) walk(s, file);
  };
  for (const s of json.suites) walk(s, s.file);
  const rows = [...tests.values()];
  const checks = rows.flatMap(r => Object.entries(r.devices).map(([device, d]) => ({ file: r.file, area: r.area, title: r.title, device, ...d })));
  const order = [...new Set([...Object.keys(AREAS), ...rows.map(r => r.file)])].filter(f => rows.some(r => r.file === f));
  return {
    rows, checks, devices: [...new Set(checks.map(c => c.device))],
    areas: order.map(f => ({ name: AREAS[f] || f, rows: rows.filter(r => r.file === f) })),
    problems: (json.errors || []).map(e => plain(e.message)),
    seconds: Math.round(json.stats.duration / 1000), started: json.stats.startTime,
    count: status => checks.filter(c => c.status === status).length,
  };
};
