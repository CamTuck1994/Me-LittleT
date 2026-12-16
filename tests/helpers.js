// Shared steps for every test.
//
// The game keeps its state private. As the page loads, the tests add a small window onto it (HOOK below),
// so they can read and set it. The real game file is not changed.
//   G = the run (Cam, Thomas, Tings, district), B = the current battle, mode = the current screen.
const base = require('@playwright/test');
const { expect } = base;

const { readFileSync } = require('fs');
const path = require('path');

const HOOK = "for (const [k, get] of Object.entries({ G: () => G, B: () => B, mode: () => mode, DLG: () => DLG, STORY: () => STORY, RIV: () => RIV, need: () => need })) Object.defineProperty(window, k, { get, configurable: true });";
const gameWithHook = () => {
  const html = readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const end = html.lastIndexOf('}\n</script>');
  if (end < 0) throw new Error('The end of the game script has moved: update gameWithHook in tests/helpers.js');
  return html.slice(0, end) + HOOK + '\n' + html.slice(end);
};

const SPEED = 10; // animations run this many times faster, so a fight takes a second or two

// Every test fails if the page reports an error, whatever else it checks.
const test = base.test.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    // Web fonts are only decoration. Leaving them out keeps tests off the network.
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ contentType: 'text/css', body: '' }));
    await page.route(url => url.pathname === '/', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: gameWithHook() }));
    await page.addInitScript(speed => {
      // The same "random" numbers every time, so a test gives the same result on every run.
      let s = 12345;
      Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      const now = performance.now.bind(performance), later = window.setTimeout.bind(window), frame = window.requestAnimationFrame.bind(window);
      performance.now = () => now() * speed;
      window.setTimeout = (f, ms = 0, ...a) => later(f, ms / speed, ...a);
      window.requestAnimationFrame = f => frame(() => f(performance.now()));
    }, SPEED);
    await use(page);
    expect(errors, 'the game should not report any errors').toEqual([]);
  },
});

// One step of a test case, in plain English. It appears in the report with a picture of the
// screen at the end of the step, whether the step passed or failed.
const step = (page, words, action) => test.step(words, async () => {
  const info = test.info(), n = info.stepCount = (info.stepCount || 0) + 1;
  try { await action(); } finally {
    const picture = await page.screenshot({ type: 'jpeg', quality: 60, scale: 'css', fullPage: true, animations: 'disabled', timeout: 5000 }).catch(() => null);
    if (picture) await info.attach('Step ' + n, { body: picture, contentType: 'image/jpeg' });
  }
});

const title = async page => {
  await page.goto('/');
  await expect(page.locator('#ov h2')).toHaveText('Me and Little T');
};

// Starts a run and skips the opening story.
const startRun = async page => {
  await title(page);
  await page.locator('#go').click();
  await page.locator('#dlg .skip').click();
  await expect(page.locator('#mapui'), 'the route map should appear').toBeVisible();
};

// Makes the next stop on the map the kind we want to test, then goes there.
const goTo = async (page, type) => {
  await page.evaluate(t => { G.route.cols[G.route.step] = [{ t }]; showMap(); }, type);
  await page.locator('.node.next').first().click();
};

const command = (page, name) => page.locator('#cmd button', { hasText: name });

// Attacks with Cam and Thomas until the fight is over.
const fightOn = async page => {
  await expect(async () => {
    await page.evaluate(() => {
      if (mode !== 'battle' || !B || B.busy || !B.act) return;
      document.querySelector('#cmd button:not(:disabled)').click();
    });
    expect(await page.evaluate(() => !B || B.over)).toBe(true);
  }).toPass({ timeout: 25_000, intervals: [50] });
};

const state = (page, f) => page.evaluate(f);

module.exports = { test, step, expect, title, startRun, goTo, command, fightOn, state };
