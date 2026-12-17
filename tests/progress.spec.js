const { test, step, expect, startRun, goTo, fightOn, state } = require('./helpers');

const openShop = async page => {
  await goTo(page, 'shop');
  await page.keyboard.press('Escape'); // skips meeting Uncle Dev
  await expect(page.locator('#ov h2')).toContainText('corner shop');
};
const scene = page => expect(page.locator('#dlg'), 'the story scene should appear').toBeVisible();
const map = page => expect(page.locator('#mapui'), 'the route map should appear').toBeVisible();

test('buying something in the shop costs its price', async ({ page }) => {
  await step(page, 'Start a new run with 500 Tings and open Uncle Dev\'s shop', async () => {
    await startRun(page);
    await state(page, () => { G.gold = 500; });
    await openShop(page);
  });
  const price = await state(page, () => G.stock[0].p);
  await step(page, `Buy the first item, which costs ${price} Tings`, () => page.locator('.shopl button').first().click());
  await step(page, `Check you have ${500 - price} Tings left`, () => expect(page.locator('#ov small')).toContainText(`You have ${500 - price} Tings`));
});

test('you cannot buy what you cannot afford', async ({ page }) => {
  await step(page, 'Start a new run with no Tings and open the shop', async () => {
    await startRun(page);
    await openShop(page);
  });
  await step(page, 'Check every item is switched off', async () => {
    for (const item of await page.locator('.shopl button').all()) await expect(item, 'the item\'s button').toBeDisabled();
  });
  await step(page, 'Press 1 to try to buy anyway. Check you still have 0 Tings', async () => {
    await page.keyboard.press('1');
    expect(await state(page, () => G.gold), 'Tings left').toBe(0);
  });
});

test('Esc leaves the shop', async ({ page }) => {
  await step(page, 'Start a new run and open the shop', async () => {
    await startRun(page);
    await openShop(page);
  });
  await step(page, 'Press Esc. The route map appears', async () => {
    await page.keyboard.press('Escape');
    await map(page);
  });
});

test('beating a district boss earns an upgrade and opens the next district', async ({ page }) => {
  await step(page, 'Start a new run and go to the first boss. He speaks before the fight', async () => {
    await startRun(page);
    await goTo(page, 'showdown');
    await scene(page);
  });
  await step(page, 'Skip his speech. Lower every crook to 1 health, then attack until the fight ends', async () => {
    await page.keyboard.press('Escape');
    await expect(page.locator('#cmd .who')).toHaveText('Cam');
    await state(page, () => { for (const e of B.en) Object.assign(e, { hp: 1, tr: [], ps: null, next: 'hit' }); });
    await fightOn(page);
    await scene(page);
  });
  await step(page, 'Skip his last words. Check "Fight won" appears', async () => {
    await page.keyboard.press('Escape');
    await expect(page.locator('#ov h2')).toHaveText('Fight won');
  });
  await step(page, 'Press Continue. Officer Lauren arrives', async () => {
    await page.locator('#go').click();
    await page.locator('#cskip').click(); // leave the charm he dropped
    await scene(page);
  });
  await step(page, 'Skip her speech. Check she offers 3 upgrades', async () => {
    await page.keyboard.press('Escape');
    await expect(page.locator('.boons button')).toHaveCount(3);
  });
  await step(page, 'Choose the first upgrade. Check district 2 opens and the boss dropped 1 key item', async () => {
    await page.locator('.boons button').first().click();
    await expect(page.locator('#mapui h2')).toContainText('District 2 of 8');
    expect(await state(page, () => G.keys.length), 'the number of key items').toBe(1);
  });
});

test('beating the Kingpin wins the game and the best run is remembered', async ({ page }) => {
  await step(page, 'Jump to district 8 and go to the Kingpin. He speaks before the fight', async () => {
    await startRun(page);
    await state(page, () => { G.depth = G.maxD = 8; newDistrict(); });
    await goTo(page, 'boss');
    await scene(page);
  });
  await step(page, 'Skip his speech. Lower every crook to 1 health, then attack until the fight ends', async () => {
    await page.keyboard.press('Escape');
    await expect(page.locator('#cmd .who')).toHaveText('Cam');
    await state(page, () => { G.cam.hp = G.cam.mhp = 900; for (const e of B.en) Object.assign(e, { hp: 1, tr: [], ps: null, next: 'hit' }); });
    await fightOn(page);
    await expect(page.locator('#ov h2')).toHaveText('Case closed');
  });
  await step(page, 'Press Continue. The ending begins', async () => {
    await page.locator('#go').click();
    await scene(page);
  });
  await step(page, 'Skip the ending. Check it says the Kingpin is in handcuffs', async () => {
    await page.keyboard.press('Escape');
    await expect(page.locator('#ov p')).toContainText('The Kingpin is in handcuffs');
  });
  await step(page, 'Reload the page. Check the win is remembered as the best run', async () => {
    await page.reload();
    await expect(page.locator('#ov h2')).toHaveText('Me and Little T');
    expect(await state(page, () => best()), 'the saved best run').toEqual({ depth: 8, won: true });
  });
});

test('every kind of fight can be drawn in every district', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  for (let d = 1; d <= 8; d++) {
    await step(page, `District ${d}: open each kind of fight. Check the crooks appear with no errors`, async () => {
      for (const kind of ['fight', 'elite', 'rival', d === 8 ? 'boss' : 'showdown']) {
        const shown = await page.evaluate(([d, kind]) => {
          if (kind === 'rival' && !RIV[d]) return null;
          DLG && DLG.skip();
          G.depth = d; startBattle(kind);
          return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(B.en.length))));
        }, [d, kind]);
        if (shown !== null) expect(shown, `crooks in the ${kind} in district ${d}`).toBeGreaterThan(0);
      }
    });
  }
});
