// Opens the screens most likely to look wrong, at more sizes than the other tests.
// Every step checks that nothing is cut off, overlapping or off the screen (see visual.js).
const { test, step, expect, startRun, goTo, command, state } = require('./helpers');

const SIZES = { desktop: [['laptop', 1024, 768], ['tablet', 768, 1024]], phone: [['small phone', 360, 740]] };
const each = async (page, words, action) => {
  for (const [name, width, height] of SIZES[test.info().project.name]) {
    await step(page, `${words}, on a ${name} (${width}px wide)`, async () => {
      await page.setViewportSize({ width, height });
      await action();
    });
  }
};
const richRun = page => state(page, () => {
  for (let i = 1; i < 8; i++) gainXp(need(G.cam.lvl));
  for (const k of ['bomb', 'scroll', 'pepper', 'cola', 'bone', 'marbles', 'medkit']) G.cam.inv.push(k);
  ui(); showMap();
});

test('the route map is readable in every district', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  for (const d of [1, 5, 8]) await each(page, `Look at the map for district ${d}`, async () => {
    await page.evaluate(d => { G.depth = d; newDistrict(); showMap(); }, d);
    await expect(page.locator('#mapui'), 'the route map should appear').toBeVisible();
  });
});

test('the longest speech fits, and the skip button stays on screen', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  await each(page, 'Show the longest line in the game', async () => {
    await state(page, () => {
      const lines = []; const dig = x => { if (Array.isArray(x) && x.length === 2 && x.every(y => typeof y === 'string')) { if (x[0]) lines.push(x); } else if (x && typeof x === 'object') Object.values(x).forEach(dig); };
      dig(STORY); RIV.forEach(dig);
      if (DLG) DLG.skip();
      document.getElementById('mapui').hidden = true;
      talk([lines.sort((a, b) => b[1].length - a[1].length)[0]]);
    });
    await page.keyboard.press('Enter'); // shows the whole line at once
    await expect(page.locator('#dlg .skip'), 'the skip button should be on screen').toBeInViewport({ ratio: 1 });
  });
});

test('a full pack is readable on the map and in battle', async ({ page }) => {
  await step(page, 'Start a new run with one of every item and every power', async () => {
    await startRun(page);
    await richRun(page);
  });
  await each(page, 'Look at the pack on the map', () => expect(page.locator('#inv')).toContainText('Bag of marbles'));
  await step(page, 'Go to a fight and choose Items', async () => {
    await goTo(page, 'elite');
    await command(page, 'Items').click();
  });
  await each(page, 'Look at the list of items', () => expect(command(page, 'Bag of marbles')).toBeVisible());
  await step(page, 'Go back, choose Defend for Cam, then open Thomas\'s powers', async () => {
    await page.keyboard.press('Escape');
    await command(page, 'Defend').click();
    await command(page, 'Powers').click();
  });
  await each(page, 'Look at the list of powers', () => expect(command(page, 'Beast Mode')).toBeVisible());
});
