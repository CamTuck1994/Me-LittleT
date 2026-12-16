// What Cam and Thomas wear should show on them, everywhere they are drawn.
const { test, step, expect, startRun, state, fightWith } = require('./helpers');

// A short code for exactly what a character's picture looks like right now.
const look = (page, who) => page.evaluate(who => { const c = SP[who + '0'], d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i++) h = (h * 31 + d[i]) | 0; return h; }, who);

test('every kind of armour looks different on Cam', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  const seen = new Map();
  for (const [i, name] of (await state(page, () => ARM.map(a => a.n))).entries()) {
    await step(page, `Put on: ${name}. Check it shows on Cam in a fight`, async () => {
      await page.evaluate(i => { G.cam.arm = ARM[i]; equip(); ui(); }, i);
      await fightWith(page, ['gob']);
      await page.waitForTimeout(60);
      const l = await look(page, 'cam');
      expect(seen.get(l), 'armour that looks exactly the same').toBeUndefined();
      seen.set(l, name);
    });
  }
});

test('every outfit looks different on Thomas, and taking it off puts him back to normal', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  const plain = await look(page, 'tom'), seen = new Map([[plain, 'no outfit']]);
  for (const [i, name] of (await state(page, () => TGEAR.map(g => g.n))).entries()) {
    await step(page, `Put on: ${name}. Check it shows on Thomas in a fight`, async () => {
      await page.evaluate(i => { wearTom(TGEAR[i]); equip(); ui(); }, i);
      await fightWith(page, ['gob']);
      await page.waitForTimeout(60);
      const l = await look(page, 'tom');
      expect(seen.get(l), 'outfit that looks exactly the same').toBeUndefined();
      seen.set(l, name);
    });
  }
  await step(page, 'Take it off. Check he looks like he did at the start', async () => {
    await state(page, () => { wearTom(null); equip(); ui(); });
    expect(await look(page, 'tom')).toBe(plain);
  });
});

test('key items you can wear show too, and a new run starts with plain clothes', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  const start = [await look(page, 'cam'), await look(page, 'tom')];
  for (const [key, who, name] of [['hivis', 'cam', 'hi-vis jacket'], ['watch', 'cam', 'watch'], ['radio', 'cam', 'radio'], ['collar', 'tom', 'spiked collar'], ['bandana', 'tom', 'bandana'], ['ball', 'tom', 'tennis ball']]) {
    await step(page, `Find the ${name}. Check it shows on ${who === 'cam' ? 'Cam' : 'Thomas'}`, async () => {
      const before = await look(page, who);
      await page.evaluate(k => { giveKey(k); ui(); }, key);
      expect(await look(page, who)).not.toBe(before);
    });
  }
  await step(page, 'Start again. Check both are back in plain clothes', async () => {
    await state(page, () => { newRun(); showMap(); });
    expect([await look(page, 'cam'), await look(page, 'tom')]).toEqual(start);
  });
});
