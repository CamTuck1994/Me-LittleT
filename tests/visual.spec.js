// Opens the screens most likely to look wrong, at more sizes than the other tests.
// Every step checks that nothing is cut off, overlapping or off the screen (see visual.js).
const { test, step, expect, startRun, goTo, command, state, fightWith, wear } = require('./helpers');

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

// The most that can be on screen at once, with the longest words.
const packed = page => state(page, () => {
  while (G.cam.lvl < 10) gainXp(need(G.cam.lvl));
  G.cam.inv = [...ORDER]; G.own.wpn = [...WPN]; G.own.arm = [...ARM]; G.own.tg = [...TGEAR]; for (const k of Object.keys(KEY)) giveKey(k);
  ui(); showMap();
});

test('a packed wardrobe and every key item are readable', async ({ page }) => {
  await step(page, 'Start a new run with every weapon, outfit, item and key item', async () => { await startRun(page); await packed(page); });
  await each(page, 'Look at the wardrobe, the pack and the key items', async () => {
    await expect(page.locator('#fit')).toContainText('Party hat');
    expect(await state(page, () => [...document.querySelectorAll('#fit > *, #inv > *, #kit > *')].filter(e => e.scrollHeight > e.clientHeight + 2).map(e => e.innerText)), 'rows too short for their words').toEqual([]);
  });
});

test('every new crook looks right and their plan is readable', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  const crooks = await state(page, () => MON.map(e => e.s)), gangs = [];
  for (let i = 0; i < crooks.length; i += 3) gangs.push(crooks.slice(i, i + 3));
  const plans = await state(page, () => Object.keys(TRK));
  for (const [i, gang] of gangs.entries()) await step(page, `Look at: ${(await page.evaluate(g => g.map(s => MON.find(e => e.s === s).n), gang)).join(', ')}`, async () => {
    await fightWith(page, gang);
    await page.evaluate(([plans, i]) => { B.en.forEach((e, j) => { e.next = plans[(i * 3 + j) % plans.length]; }); renderBattleUI(); }, [plans, i]);
    await page.waitForTimeout(60);
  });
});

test('a busy fight, the moves, the stash, the gym and the shop are readable', async ({ page }) => {
  await step(page, 'Start a new run with everything, against three crooks with long plans', async () => {
    await startRun(page); await packed(page); await fightWith(page, ['riot', 'gym', 'hog'], 'boom');
    await state(page, () => { Object.assign(G.cam, { pois: 3, blind: 2, tangle: 2 }); Object.assign(B, { chilli: 3, mirror: 1, duck: 3, smoke: 2, tea: 4 }); G.charge = 100; setTwist(TWIST.find(t => t.id === 'crowd')); renderBattleUI(); });
  });
  await each(page, 'Look at the fight', () => expect(page.locator('#elist')).toContainText('hits you both'));
  await step(page, 'Choose Moves', () => command(page, 'Moves').click());
  await each(page, 'Look at the list of moves', () => expect(command(page, 'Showstopper')).toBeVisible());
  await step(page, 'Open the stash', () => state(page, () => { G.own = { wpn: [WPN[0]], arm: [ARM[0]], tg: [] }; document.getElementById('bui').hidden = true; stash(showMap); }));
  await each(page, 'Look at the prizes', () => expect(page.locator('.boons button')).toHaveCount(3));
  await step(page, 'Open the gym', () => state(page, () => gym()));
  await each(page, 'Look at the training choices', () => expect(page.locator('.boons button')).toHaveCount(3));
  await step(page, 'Open the shop', () => state(page, () => { G.metDev = 1; G.keys = []; G.stock = makeStock(); openShop(); }));
  await each(page, 'Look at the shop', async () => {
    await expect(page.locator('#leave')).toBeVisible();
    expect(await state(page, () => document.getElementById('ov').scrollTop = 0), 'start at the top').toBe(0);
    await expect(page.locator('#ov h2'), 'the shop\'s name should be fully on screen').toBeInViewport({ ratio: 1 });
  });
});

test('the character screen is readable for Cam and Thomas', async ({ page }) => {
  await step(page, 'Start a new run with every item, outfit, power and key item', async () => {
    await startRun(page); await packed(page);
    await state(page, () => { G.cam.arm = ARM.find(a => a.p === 'knight'); wearTom(TGEAR.find(g => g.p === 'jumper')); equip(); ui(); });
  });
  for (const [id, name] of [['cam', 'Cam'], ['tom', 'Thomas']]) await each(page, `Look at ${name}'s character screen`, async () => {
    await page.evaluate(id => openChar(id), id);
    await expect(page.locator('#csH')).toHaveText(name);
    await expect(page.locator('.csx'), 'the close button should be on screen').toBeInViewport({ ratio: 1 });
  });
});

test('charms, the necklace and a long chain are readable', async ({ page }) => {
  await step(page, 'Start a new run with a full necklace', async () => { await startRun(page); await wear(page, 'tooth', 'twin', 'fuse', 'hungry', 'mirror2'); });
  await step(page, 'Press the fourth bead', () => page.locator('#neck .slot').nth(3).click());
  await each(page, 'Look at the necklace', () => expect(page.locator('.ninfo')).toContainText('Hungry bead'));
  await step(page, 'Open a choice of charms', () => state(page, () => charmPick(showMap, undefined, undefined, ['over', 'glass', 'wish'])));
  await each(page, 'Look at the choices', () => expect(page.locator('.cpick .cc')).toHaveCount(3));
  await step(page, 'Pick one. The necklace is full, so choose what to swap', () => page.locator('.cc').first().click());
  await each(page, 'Look at the swap screen', () => expect(page.locator('.cfull .cc')).toHaveCount(5));
  await step(page, 'Keep them all, and start a fight with a chain of 16', async () => {
    await page.locator('#cskip').click();
    await fightWith(page, ['orc', 'riot', 'gob']);
    await state(page, () => { B.chain = 16; B.chainT = performance.now(); });
  });
  await each(page, 'Look at the chain', () => expect(page.locator('#bui')).toBeVisible());
});
