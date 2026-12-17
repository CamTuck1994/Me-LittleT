// Luck, Special and the character screen.
const { test, step, expect, startRun, command, state, fightWith } = require('./helpers');

const sheet = page => page.locator('#cs');

test('clicking Cam or Thomas opens their character screen', async ({ page }) => {
  await step(page, 'Start a new run and click Cam\'s card. His stats appear', async () => {
    await startRun(page);
    await page.locator('#camCard').click();
    await expect(page.locator('#csH')).toHaveText('Cam');
    for (const t of ['40 / 40', 'Luck', '8% critical hit chance', 'Special', 'Bare fists', 'Grey hoodie', 'Haymaker']) await expect(sheet(page)).toContainText(t);
  });
  await step(page, 'Press the right arrow. Thomas\'s stats and powers appear', async () => {
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#csH')).toHaveText('Thomas');
    for (const t of ['28 / 28', '10% critical hit chance', 'Howl', 'Fetch']) await expect(sheet(page)).toContainText(t);
  });
  await step(page, 'Press Esc. The screen closes and the map is still there', async () => {
    await page.keyboard.press('Escape');
    await expect(sheet(page)).toBeHidden();
    await expect(page.locator('#mapui')).toBeVisible();
  });
});

test('looking at the character screen in a fight does not use up a turn', async ({ page }) => {
  await step(page, 'Start a fight and click Thomas in the team list', async () => {
    await startRun(page);
    await fightWith(page, ['orc', 'gob']);
    await page.locator('#plist .pr2').nth(1).click();
    await expect(page.locator('#csH')).toHaveText('Thomas');
  });
  await step(page, 'Press 3, which would normally be Defend. Check nothing happens', async () => {
    await page.keyboard.press('3');
    expect(await state(page, () => Object.keys(B.cmds).length), 'commands given').toBe(0);
  });
  await step(page, 'Close it with the cross. It is still Cam\'s turn', async () => {
    await page.locator('.csx').click();
    await expect(page.locator('#cmd .who')).toHaveText('Cam');
  });
  await step(page, 'Click Cam on the street. His screen opens', async () => {
    const box = await page.locator('#cv').boundingBox();
    const [x, y] = await state(page, () => [(G.cam.hit.x0 + G.cam.hit.x1) / 2 / 960, (G.cam.hit.y0 + G.cam.hit.y1) / 2 / 540]);
    await page.mouse.click(box.x + x * box.width, box.y + y * box.height);
    await expect(page.locator('#csH')).toHaveText('Cam');
  });
});

test('the character screen shows what is being worn', async ({ page }) => {
  await step(page, 'Put on a raincoat, a frying pan and a knitted jumper', async () => {
    await startRun(page);
    await state(page, () => { for (const f of [{ k: 'arm', o: ARM.find(a => a.p === 'rain') }, { k: 'wpn', o: WPN.find(w => w.k === 'pan') }, { k: 'tg', o: TGEAR[0] }]) giveFind(f, 1); ui(); });
    await page.locator('#camCard').click();
  });
  await step(page, 'Check Cam\'s screen shows the raincoat and the frying pan', async () => {
    await expect(sheet(page)).toContainText('Yellow raincoat');
    await expect(sheet(page)).toContainText('Frying Pan');
    await expect(sheet(page)).toContainText('6 base + 3 from the frying pan');
  });
  await step(page, 'Add a sticker album and another key item. Check his attack is explained in full: 6 + 3 + 1 = 10', async () => {
    await state(page, () => { closeChar(); giveKey('stickers'); giveKey('map'); openChar('cam'); });
    await expect(sheet(page)).toContainText('6 base + 3 from the frying pan + 1 from the sticker album');
    expect(await state(page, () => G.cam.a)).toBe(10);
  });
  await step(page, 'Check Thomas\'s screen shows the jumper', async () => {
    await page.keyboard.press('ArrowRight');
    await expect(sheet(page)).toContainText('Knitted jumper');
  });
});

test('Luck gives more critical hits, and Special makes abilities stronger', async ({ page }) => {
  await step(page, 'Start a fight', async () => { await startRun(page); await fightWith(page, ['orc']); });
  await step(page, 'Raise Cam\'s luck from 3 to 23. Check his critical hit chance goes from 8% to 28%', async () => {
    const [before, after] = await state(page, () => { const a = critCh(G.cam); G.cam.lck = 23; return [a, critCh(G.cam)]; });
    expect(before).toBeCloseTo(0.08); expect(after).toBeCloseTo(0.28);
  });
  await step(page, 'Raise Cam\'s special to 25. Over 4,000 hits, check abilities do double damage and plain hits do not change', async () => {
    const r = await state(page, () => {
      Object.assign(G.cam, { a: 100, lck: 3 });
      const avg = o => { let t = 0, n = 0; for (let i = 0; i < 4000; i++) { const d = dmgCalc(G.cam, B.en[0], 1, o); if (d && !d.cr) { t += d.d; n++; } } return t / n; };
      G.cam.spc = 0; const a0 = avg({ ab: 1 }), p0 = avg({}); G.cam.spc = 25; return { ability: avg({ ab: 1 }) / a0, plain: avg({}) / p0 };
    });
    expect(r.ability, 'ability damage compared with before').toBeCloseTo(2, 1);
    expect(r.plain, 'plain damage compared with before').toBeCloseTo(1, 1);
  });
  await step(page, 'Level up twice. Check luck and special both grow for Cam and Thomas', async () => {
    const grew = await state(page, () => { const s = () => [G.cam.lck, G.cam.spc, G.tom.lck, G.tom.spc], a = s(); gainXp(need(G.cam.lvl)); gainXp(need(G.cam.lvl)); return s().map((x, i) => x - a[i]); });
    for (const g of grew) expect(g).toBeGreaterThan(0);
  });
  await step(page, 'Check every weapon says what Special does for it', async () => {
    expect(await state(page, () => WPN.filter(w => w.sp && !SPECIAL_NOTE[w.sp]).map(w => w.n))).toEqual([]);
  });
});
