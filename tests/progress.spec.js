const { test, expect, startRun, goTo, fightOn, state } = require('./helpers');

const openShop = async page => {
  await goTo(page, 'shop');
  await page.keyboard.press('Escape'); // skips meeting Uncle Dev
  await expect(page.locator('#ov h2')).toContainText('corner shop');
};

test('buying something in the shop costs its price', async ({ page }) => {
  await startRun(page);
  await state(page, () => { G.gold = 500; });
  await openShop(page);
  const price = await state(page, () => G.stock[0].p);
  await page.locator('.shopl button').first().click();
  await expect(page.locator('#ov small')).toContainText(`You have ${500 - price} Tings`);
});

test('you cannot buy what you cannot afford', async ({ page }) => {
  await startRun(page);
  await openShop(page);
  for (const item of await page.locator('.shopl button').all()) await expect(item).toBeDisabled();
  await page.keyboard.press('1');
  expect(await state(page, () => G.gold)).toBe(0);
});

test('Esc leaves the shop', async ({ page }) => {
  await startRun(page);
  await openShop(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('#mapui'), 'the route map should appear').toBeVisible();
});

test('beating a district boss earns an upgrade and opens the next district', async ({ page }) => {
  await startRun(page);
  await goTo(page, 'showdown');
  await expect(page.locator('#dlg'), 'the story scene should appear').toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#cmd .who')).toHaveText('Cam');
  await state(page, () => { for (const e of B.en) e.hp = 1; });
  await fightOn(page);
  await expect(page.locator('#dlg'), 'the story scene should appear').toBeVisible();      // the boss's last words
  await page.keyboard.press('Escape');
  await expect(page.locator('#ov h2')).toHaveText('Fight won');
  await page.locator('#go').click();
  await expect(page.locator('#dlg'), 'the story scene should appear').toBeVisible();      // Lauren arrives
  await page.keyboard.press('Escape');
  await expect(page.locator('.boons button')).toHaveCount(3);
  await page.locator('.boons button').first().click();
  await expect(page.locator('#mapui h2')).toContainText('District 2 of 8');
  expect(await state(page, () => G.keys.length), 'district bosses drop a key item').toBe(1);
});

test('beating the Kingpin wins the game and the best run is remembered', async ({ page }) => {
  await startRun(page);
  await state(page, () => { G.depth = G.maxD = 8; newDistrict(); });
  await goTo(page, 'boss');
  await expect(page.locator('#dlg'), 'the story scene should appear').toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#cmd .who')).toHaveText('Cam');
  await state(page, () => { G.cam.hp = G.cam.mhp = 900; for (const e of B.en) e.hp = 1; });
  await fightOn(page);
  await expect(page.locator('#ov h2')).toHaveText('Case closed');
  await page.locator('#go').click();
  await expect(page.locator('#dlg'), 'the story scene should appear').toBeVisible();      // the ending
  await page.keyboard.press('Escape');
  await expect(page.locator('#ov p')).toContainText('The Kingpin is in handcuffs');
  await page.reload();
  await expect(page.locator('#ov h2')).toHaveText('Me and Little T');
  expect(await state(page, () => best())).toEqual({ depth: 8, won: true });
});

test('every kind of fight can be drawn in every district', async ({ page }) => {
  await startRun(page);
  for (let d = 1; d <= 8; d++) {
    for (const kind of ['fight', 'elite', 'rival', d === 8 ? 'boss' : 'showdown']) {
      const shown = await page.evaluate(([d, kind]) => {
        if (kind === 'rival' && !RIV[d]) return null;
        DLG && DLG.skip();
        G.depth = d; startBattle(kind);
        return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(B.en.length))));
      }, [d, kind]);
      if (shown !== null) expect(shown, `${kind} in district ${d}`).toBeGreaterThan(0);
    }
  }
});
