// The looks: each one should really change the picture, show the right way up, and be remembered.
const { test, step, expect, startRun, state, fightWith } = require('./helpers');

const button = page => page.locator('#neck [data-a=look]');
// The average colour of a part of the street, from 0 to 255.
const colour = (page, x, y, w, h) => page.evaluate(([x, y, w, h]) => { const c = document.getElementById('cv'), k = c.width / 960, d = c.getContext('2d').getImageData(x * k, y * k, w * k, h * k).data; const t = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) t[j] += d[i + j]; return t.map(v => v / (d.length / 4)); }, [x, y, w, h]);
// 600 points spread over the buildings, and how far apart two sets of points are on average.
const points = page => page.evaluate(() => { const c = document.getElementById('cv'), k = c.width / 960, g = c.getContext('2d'), out = []; for (let i = 0; i < 600; i++) out.push(...g.getImageData((390 + (i * 37) % 170) * k, (20 + (i * 53) % 260) * k, 1, 1).data.slice(0, 3)); return out; });
const apart = (a, b) => a.reduce((t, v, i) => t + Math.abs(v - b[i]), 0) / a.length;

test('the Cinema button changes the whole picture, and the choice is remembered', async ({ page }) => {
  let plain;
  await step(page, 'Start a fight with the Cinema look off', async () => {
    await startRun(page);
    await fightWith(page, ['orc', 'gob']);
    await expect(button(page)).toHaveText('Cinema look off');
    await page.waitForTimeout(400);
    plain = await points(page);
  });
  await step(page, 'Press the Cinema button. Check the street really changes', async () => {
    await button(page).click();
    await expect(button(page)).toHaveText('Cinema look on');
    await page.waitForTimeout(600);
    expect(apart(await points(page), plain), 'how different the pictures are').toBeGreaterThan(15);
  });
  await step(page, 'Check the picture is the right way up: Cam\'s blue jeans are below his cap', async () => {
    const cap = await colour(page, 150, 160, 40, 20), jeans = await colour(page, 160, 350, 24, 50);
    expect(jeans[2] - jeans[0], 'how blue his jeans are').toBeGreaterThan(cap[2] - cap[0] + 15);
  });
  await step(page, 'Open the game again. Check Cinema is still on', async () => {
    await startRun(page);
    await expect(button(page)).toHaveText('Cinema look on');
  });
  await step(page, 'Press the button again. Check Cinema goes off', async () => {
    await button(page).click();
    await expect(button(page)).toHaveText('Cinema look off');
  });
});

test('everyone stands on the ground, inside the picture, in every kind of pose', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  for (const gang of [['gob', 'tagger', 'banger'], ['bouncer', 'ivan', 'gym'], ['suit', 'medic', 'gran'], ['dj', 'penny', 'magic']]) await step(page, `Check their feet: ${gang.join(', ')}`, async () => {
    await page.evaluate(g => { for (const s of g) if (!MON.find(m => m.s === s)) MON.push({ ...MON.find(m => m.s === 'orc'), s, n: s }); }, gang);
    await fightWith(page, gang);
    await page.waitForTimeout(150);
    const feet = await state(page, () => [G.cam, ...B.en].map(e => { const at = ['bankle', 'fankle'].map(j => e._M[j].transformPoint({ x: 10, y: 10 })); return { who: e.n || 'Cam', low: Math.max(at[0].y, at[1].y) - e.by, left: Math.min(at[0].x, at[1].x), right: Math.max(at[0].x, at[1].x) }; }));
    for (const f of feet) {
      expect(Math.abs(f.low), `how far ${f.who}'s lowest foot is from the ground`).toBeLessThan(22);
      expect(f.left, `${f.who}'s feet, left side`).toBeGreaterThan(0);
      expect(f.right, `${f.who}'s feet, right side`).toBeLessThan(960);
    }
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
