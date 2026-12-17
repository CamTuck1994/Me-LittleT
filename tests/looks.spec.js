// The looks: each one should really change the picture, show the right way up, and be remembered.
const { test, step, expect, startRun, state, fightWith } = require('./helpers');

const button = page => page.locator('#neck [data-a=look]');
// The average colour of a part of the street, from 0 to 255.
const colour = (page, x, y, w, h) => page.evaluate(([x, y, w, h]) => { const c = document.getElementById('cv'), k = c.width / 960, d = c.getContext('2d').getImageData(x * k, y * k, w * k, h * k).data; const t = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) t[j] += d[i + j]; return t.map(v => v / (d.length / 4)); }, [x, y, w, h]);
// 600 points spread over the buildings, and how far apart two sets of points are on average.
const points = page => page.evaluate(() => { const c = document.getElementById('cv'), k = c.width / 960, g = c.getContext('2d'), out = []; for (let i = 0; i < 600; i++) out.push(...g.getImageData((390 + (i * 37) % 170) * k, (20 + (i * 53) % 260) * k, 1, 1).data.slice(0, 3)); return out; });
const apart = (a, b) => a.reduce((t, v, i) => t + Math.abs(v - b[i]), 0) / a.length;

test('the Look button changes the whole picture, and the choice is remembered', async ({ page }) => {
  const seen = [];
  await step(page, 'Start a fight in the original look', async () => {
    await startRun(page);
    await fightWith(page, ['orc', 'gob']);
    await expect(button(page)).toHaveText('Look: Original');
    await page.waitForTimeout(400);
    seen.push(await points(page));
  });
  for (const name of ['Pixel', 'Comic', 'Cinema']) await step(page, `Press the Look button. Check ${name} looks different from the others`, async () => {
    await button(page).click();
    await expect(button(page)).toHaveText('Look: ' + name);
    await page.waitForTimeout(600);
    const now = await points(page);
    for (const s of seen) expect(apart(now, s), 'how different the pictures are').toBeGreaterThan(15);
    seen.push(now);
  });
  await step(page, 'Check the picture is the right way up: Cam\'s blue jeans are below his cap', async () => {
    const cap = await colour(page, 150, 130, 40, 20), jeans = await colour(page, 160, 350, 24, 50);
    expect(jeans[2] - jeans[0], 'how blue his jeans are').toBeGreaterThan(cap[2] - cap[0] + 15);
  });
  await step(page, 'Open the game again. Check it is still Cinema', async () => {
    await startRun(page);
    await expect(button(page)).toHaveText('Look: Cinema');
  });
});

test('crooks of every size fit on the street', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  for (const gang of [['bouncer', 'riot', 'gym'], ['chef', 'magic', 'troll']]) await step(page, `Check nobody's head is cut off: ${gang.join(', ')}`, async () => {
    await fightWith(page, gang);
    await page.waitForTimeout(150);
    const tops = await state(page, () => B.en.map(e => [e.n, Math.round(rigTop(e))]));
    for (const [name, top] of tops) expect(top, `the top of the ${name}'s head`).toBeGreaterThan(0);
  });
});
