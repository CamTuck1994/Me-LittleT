// Shared steps for every test.
//
// The game keeps its state private. As the page loads, the tests add a small window onto it (HOOK below),
// so they can read and set it. The real game file is not changed.
//   G = the run (Cam, Thomas, Tings, district), B = the current battle, mode = the current screen.
const base = require('@playwright/test');
const { expect } = base;

const { readFileSync } = require('fs');
const path = require('path');
const visual = require('./visual');

const HOOK = "for (const [k, get] of Object.entries({ G: () => G, B: () => B, mode: () => mode, DLG: () => DLG, STORY: () => STORY, RIV: () => RIV, need: () => need, MON: () => MON, WPN: () => WPN, ARM: () => ARM, TGEAR: () => TGEAR, ITEM: () => ITEM, ORDER: () => ORDER, KEY: () => KEY, KICO: () => KICO, ENC: () => ENC, BOOST: () => BOOST, TPOW: () => TPOW, MOVES: () => MOVES, TRK: () => TRK, HABIT: () => HABIT, TWIST: () => TWIST, SP: () => SP, VW: () => VW, HWP: () => HWP, alive: () => alive, SPECIAL_NOTE: () => SPECIAL_NOTE, critCh: () => critCh, VEC: () => VEC, CH: () => CH, CHI: () => CHI })) Object.defineProperty(window, k, { get, configurable: true });";
const gameWithHook = () => {
  const html = readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const end = html.lastIndexOf('}\n</script>');
  if (end < 0) throw new Error('The end of the game script has moved: update gameWithHook in tests/helpers.js');
  return html.slice(0, end) + HOOK + '\n' + html.slice(end);
};

const FONTS = [['nunito-sans', 'Nunito Sans', 400], ['nunito-sans', 'Nunito Sans', 700], ['oswald', 'Oswald', 500], ['oswald', 'Oswald', 600], ['oswald', 'Oswald', 700]].map(([dir, family, weight]) => {
  const file = path.join(__dirname, '..', 'node_modules', '@fontsource', dir, 'files', `${dir}-latin-${weight}-normal.woff2`);
  return `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(file, 'base64')})}`;
}).join('');

const SPEED = 10; // animations run this many times faster, so a fight takes a second or two

// Every test fails if the page reports an error, whatever else it checks.
const test = base.test.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    // The game's real fonts, from node_modules, so tests see what players see without using the network.
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ contentType: 'text/css', body: FONTS }));
    await page.route(url => url.pathname === '/', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: gameWithHook() }));
    // The test computers have no graphics card, so the rule tests use the original look. looks.spec.js checks the others.
    await page.addInitScript(() => { try { if (!localStorage.getItem('littlet-look')) localStorage.setItem('littlet-look', '0'); } catch (e) {} });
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
// screen at the end of the step, whether the step passed or failed. Every step also checks that the
// screen looks right (see visual.js).
const step = (page, words, action) => test.step(words, async () => {
  const info = test.info(), n = info.stepCount = (info.stepCount || 0) + 1;
  try {
    await action();
    await page.evaluate(() => document.fonts.ready);
    expect(await visual(page), 'nothing should be cut off, overlapping or off the screen').toEqual([]);
  } finally {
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
  await page.locator('#cskip').click(); // leave the first charm, so every test starts with an empty necklace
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

const state = (page, f, arg) => page.evaluate(f, arg);

// Puts these charms on the necklace, from left to right.
const wear = (page, ...ids) => page.evaluate(ids => { G.charms = ids; ui(); }, ids);

// Starts a street fight against the crooks we name, with nothing left to chance. They are sturdy and hit softly.
const fightWith = (page, crooks, plan = 'hit') => page.evaluate(([crooks, plan]) => {
  if (DLG) DLG.skip();
  document.getElementById('ov').hidden = true;
  G.tom.big = 0; // back to normal size if the last fight used Beast Mode
  startBattle('fight');
  B.twist = null;
  B.en = crooks.map((s, i) => Object.assign(mkEnemy(MON.find(e => e.s === s), i, 0), { hp: 300, mhp: 300, a: 2, d: 0 }));
  startInput();
  for (const e of B.en) e.next = plan;
  renderBattleUI();
}, [crooks, plan]);

module.exports = { test, step, expect, title, startRun, goTo, command, fightOn, state, fightWith, wear };
