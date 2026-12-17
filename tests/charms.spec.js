// The necklace: charms that set each other off, and the chain they build.
const { test, step, expect, startRun, title, command, state, fightWith, goTo, wear } = require('./helpers');

const names = page => state(page, () => G.charms);
const setUp = async (page, crooks, ...charms) => {
  await wear(page, ...charms);
  await fightWith(page, crooks);
  await state(page, () => { if (!G.keys.includes('binos')) G.keys.push('binos'); G.cam.lck = G.tom.lck = -500; G.cam.hp = G.cam.mhp = 900; G.tom.hp = G.tom.mhp = 900; G.bestChain = 0; });
};
const round = async (page, cam = 'Attack', tom = 'Guard') => {
  await command(page, cam).click();
  if (cam === 'Attack' && await state(page, () => B.menu === 'target')) await page.locator('#cmd button').first().click();
  await command(page, tom).click();
  if (tom === 'Bite' && await state(page, () => !!B && B.menu === 'target')) await page.locator('#cmd button').first().click();
  await expect(page.locator('#cmd .who')).toHaveText('Cam', { timeout: 15_000 });
};
const best = page => state(page, () => G.bestChain);

test('every run starts with a choice of three charms', async ({ page }) => {
  await step(page, 'Start the game and skip the story. Three charms are offered', async () => {
    await title(page);
    await page.locator('#go').click();
    await page.locator('#dlg .skip').click();
    await expect(page.locator('#ov h2')).toHaveText('The necklace hums');
    await expect(page.locator('.cpick .cc')).toHaveCount(3);
  });
  await step(page, 'Press 2. The second charm goes on the necklace, and the map appears', async () => {
    const id = await page.locator('.cc').nth(1).getAttribute('data-id');
    await page.keyboard.press('2');
    await expect(page.locator('#mapui')).toBeVisible();
    expect(await names(page)).toEqual([id]);
  });
});

test('one thing sets off another: a critical hit makes Thomas bite, and the bite poisons the gang', async ({ page }) => {
  await step(page, 'Wear the Lucky tooth and Stink bead, and make Cam\'s next hit critical', async () => {
    await startRun(page);
    await setUp(page, ['orc', 'gob'], 'tooth', 'stinkb');
    await state(page, () => { G.cam.lck = 500; window.rnd = Math.random; Math.random = () => 0.3; });
  });
  await step(page, 'Attack. Check the bite and the poison both happen, as a chain of 2', async () => {
    await round(page);
    expect(await best(page), 'links in the chain').toBeGreaterThanOrEqual(2);
    expect(await state(page, () => B.poison), 'rounds of poison left').toBe(2);
    expect(await state(page, () => B.chain), 'the chain should start again each round').toBe(0);
  });
});

test('poisoned crooks explode, and each charm does its job', async ({ page }) => {
  // Set up, what Cam and Thomas do, and what should be true afterwards.
  const jobs = [
    ['fuse', 'A poisoned crook is knocked out. The other one is caught in the blast', () => { B.poison = 3; B.en[0].hp = 1; }, ['Attack', 'Guard'], () => B.en[1].hp < 200],
    ['drip', 'Poison hurts the gang twice in one round', () => { B.poison = 3; }, ['Defend', 'Guard'], () => B.en[1].hp <= 291],
    ['magpie', 'Cam\'s hit shakes loose some Tings', () => { G.gold = 0; }, ['Attack', 'Guard'], () => G.gold > 0],
    ['bramble', 'A crook who hits the team is hurt back', () => { for (const e of B.en) e.a = 30; }, ['Defend', 'Bark'], () => B.en.some(e => e.hp < 300)],
    ['woof', 'Bark hurts every crook', () => {}, ['Defend', 'Bark'], () => B.en.every(e => e.hp < 300)],
    ['paw', 'Thomas gets stronger with a bite', () => {}, ['Defend', 'Bite'], () => B.grr === 1],
    ['batt', 'A knockout gives Cam energy', () => { G.charge = 0; B.en[0].hp = 1; }, ['Attack', 'Guard'], () => G.charge >= 35],
    ['drop', 'A knockout heals Cam', () => { G.cam.hp = 500; B.en[0].hp = 1; for (const e of B.en) e.a = 0; }, ['Attack', 'Guard'], () => G.cam.hp > 550],
    ['domino', 'Damage left over hits the other crook', () => { G.cam.a = 101; B.en[0].hp = 1; }, ['Attack', 'Guard'], () => B.en[1].hp < 250],
    ['iron', 'Defending readies a double hit', () => {}, ['Defend', 'Guard'], () => B.wind === 1],
    ['hungry', 'The Hungry bead grows with a knockout', () => { B.en[0].hp = 1; }, ['Attack', 'Guard'], () => G.fed === 1],
  ];
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  for (const [id, words, prepare, [cam, tom], check] of jobs) await step(page, `${await page.evaluate(id => CH[id].n, id)}: ${words.charAt(0).toLowerCase() + words.slice(1)}`, async () => {
    await setUp(page, ['orc', 'gob'], id);
    await state(page, prepare);
    await round(page, cam, tom);
    expect(await state(page, check), words).toBe(true);
  });
});

test('items, moves and healing set off charms too', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  await step(page, 'Busy bead: using an item also throws a punch', async () => {
    await setUp(page, ['orc'], 'cata');
    await state(page, () => { G.cam.inv = ['itch']; renderBattleUI(); });
    await command(page, 'Items').click();
    await command(page, 'Itching powder').click();
    await command(page, 'Guard').click();
    await expect(page.locator('#cmd .who')).toHaveText('Cam', { timeout: 15_000 });
    expect(await state(page, () => B.en[0].hp)).toBeLessThan(300);
  });
  await step(page, 'Warm glow: Deep Breath heals Cam and hurts a crook', async () => {
    await setUp(page, ['orc'], 'over');
    await state(page, () => { G.cam.lvl = 2; G.charge = 100; G.cam.hp = 300; renderBattleUI(); });
    await command(page, 'Moves').click();
    await command(page, 'Deep Breath').click();
    await command(page, 'Guard').click();
    // A third of 900 health, doubled, is far more than the biker has.
    await expect(page.locator('#ov h2')).toHaveText('Fight won', { timeout: 15_000 });
  });
});

test('charms that make every hit stronger add up as they say', async ({ page }) => {
  await step(page, 'Start a fight and skip the story', async () => { await startRun(page); await setUp(page, ['orc']); });
  const power = (ids, ready) => page.evaluate(([ids, ready]) => { G.charms = ids; G.gold = 0; B.poison = 0; B.round = 5; B.hits = 0; G.fed = 0; G.cam.hp = G.cam.mhp; G.cam.wpn = WPN[0]; Function('G', 'B', 'WPN', ready || '')(G, B, WPN); return [+charmMul(G.cam, B.en[0]).toFixed(3), charmAdd(G.cam)]; }, [ids, ready]);
  for (const [words, ids, ready, want] of [
    ['Ember bead: 40% more while the gang is poisoned', ['ember'], 'B.poison=2', [1.4, 0]],
    ['Gold tooth: 1 more damage for every 10 Tings', ['gold'], 'G.gold=125', [1, 12]],
    ['Gold tooth: never more than 40', ['gold'], 'G.gold=9999', [1, 40]],
    ['Snowball bead: 3% more for each hit landed', ['snow'], 'B.hits=10', [1.3, 0]],
    ['Cracked bead: one and a half times at half health', ['last'], 'G.cam.hp=G.cam.mhp/2', [1.5, 0]],
    ['Knuckle bead: bare fists hit two and a half times as hard', ['fists'], '', [2.5, 0]],
    ['Lonely bead: 25% more for each of 4 empty slots', ['lonely'], '', [2, 0]],
    ['Twin bead: the Ember bead on its left works twice', ['ember', 'twin'], 'B.poison=2', [1.96, 0]],
    ['Twin bead: does nothing for a charm on its right', ['twin', 'ember'], 'B.poison=2', [1.4, 0]],
    ['Mirror bead: copies the Knuckle bead on its right', ['mirror2', 'fists'], '', [6.25, 0]],
  ]) await step(page, words, async () => expect(await power(ids, ready)).toEqual(want));
});

test('real hits use the charms and the chain', async ({ page }) => {
  const average = (ids, chain) => page.evaluate(([ids, chain]) => { G.charms = ids; B.chain = chain; B.round = 5; B.hits = 0; G.cam.a = 100; let t = 0, n = 0; for (let i = 0; i < 2000; i++) { const r = dmgCalc(G.cam, B.en[0], 1, {}); if (r && !r.cr) { t += r.d; n++; } } return t / n; }, [ids, chain]);
  let plain;
  await step(page, 'Measure 2,000 plain hits', async () => { await startRun(page); await setUp(page, ['orc']); plain = await average([], 0); });
  await step(page, 'Wear the Knuckle bead. Check hits are two and a half times as hard', async () => expect(await average(['fists'], 0) / plain).toBeCloseTo(2.5, 1));
  await step(page, 'Take it off and build a chain of 10. Check hits are twice as hard', async () => expect(await average([], 10) / plain).toBeCloseTo(2, 1));
});

test('loops always end, even with the wildest necklace', async ({ page }) => {
  await step(page, 'Wear charms that keep setting each other off, against a crook with endless health', async () => {
    await startRun(page);
    await setUp(page, ['orc'], 'wish', 'twin', 'magpie', 'bell', 'over');
    await state(page, () => { B.en[0].hp = B.en[0].mhp = 1e7; Math.random = () => 0.2; });
  });
  await step(page, 'Play a round. Check it finishes and gives a long chain', async () => {
    await round(page, 'Attack', 'Bite');
    expect(await best(page), 'links in the chain').toBeGreaterThanOrEqual(8);
    expect(await best(page), 'links in the chain').toBeLessThan(100);
  });
});

test('move, sell and swap charms', async ({ page }) => {
  await step(page, 'Wear three charms and press the first bead. Its description appears', async () => {
    await startRun(page);
    await wear(page, 'die', 'paw', 'snow');
    await page.locator('#neck .slot').first().click();
    await expect(page.locator('.ninfo')).toContainText('Loaded die');
  });
  await step(page, 'Press Move right. Check the order changes', async () => {
    await page.getByRole('button', { name: 'Move right' }).click();
    expect(await names(page)).toEqual(['paw', 'die', 'snow']);
  });
  await step(page, 'Press Sell. Check Cam gets 10 Tings', async () => {
    await page.getByRole('button', { name: /Sell for 10 Tings/ }).click();
    expect(await names(page)).toEqual(['paw', 'snow']);
    expect(await state(page, () => G.gold)).toBe(10);
  });
  await step(page, 'Fill the necklace, win another charm and swap it for the second one', async () => {
    await wear(page, 'die', 'paw', 'snow', 'woof', 'bell');
    await state(page, () => charmPick(showMap, undefined, undefined, ['glass', 'over', 'wish']));
    await page.locator('.cc').first().click();
    await expect(page.locator('#ov h2')).toHaveText('The necklace is full');
    await page.locator('.cc').nth(1).click();
    expect(await names(page)).toEqual(['die', 'glass', 'snow', 'woof', 'bell']);
  });
});

test('where charms come from: tough crews, new choices and the shop', async ({ page }) => {
  await step(page, 'Beat a tough crew', async () => {
    await startRun(page);
    await goTo(page, 'elite');
    await state(page, () => { if (DLG) DLG.skip(); G.keys.push('binos'); B.twist = null; B.en = [Object.assign(mkEnemy(MON.find(e => e.s === 'orc'), 0, 0), { hp: 1, tr: [] })]; startInput(); });
    await command(page, 'Attack').click();
    await command(page, 'Bite').click();
    await expect(page.locator('#ov h2')).toHaveText('Fight won');
    await page.locator('#go').click();
    await expect(page.locator('.cpick .cc')).toHaveCount(3);
  });
  await step(page, 'Pay for new choices. Check it costs 10 Tings, then 20 next time', async () => {
    await state(page, () => { G.gold = 100; charmPick(showMap); });
    await page.locator('#croll').click();
    expect(await state(page, () => G.gold)).toBe(90);
    await expect(page.locator('#croll')).toContainText('20 Tings');
  });
  await step(page, 'Take one, then buy another from the shop', async () => {
    await page.locator('.cc').first().click();
    await state(page, () => { G.gold = 900; G.metDev = 1; openShop(); });
    await page.locator('.shopl button', { hasText: 'Charm.' }).click();
    await expect(page.locator('#ov h2')).toContainText('corner shop');
    expect((await names(page)).length).toBe(2);
  });
});

test('every charm has a picture, a fair description and can be played', async ({ page }) => {
  await step(page, 'Check all 34 charms have a name, words and a picture', async () => {
    await startRun(page);
    expect(await state(page, () => Object.keys(CH).length)).toBe(34);
    expect(await state(page, () => Object.entries(CH).filter(([id, c]) => !c.n || !c.d || !CHI[id]).map(([id]) => id))).toEqual([]);
  });
  const ids = await state(page, () => Object.keys(CH));
  for (let i = 0; i < ids.length; i += 5) await step(page, `Play a round wearing: ${(await page.evaluate(l => l.map(id => CH[id].n), ids.slice(i, i + 5))).join(', ')}`, async () => {
    await setUp(page, ['orc', 'gob'], ...ids.slice(i, i + 5));
    await state(page, () => { G.cam.lck = 60; B.poison = 3; for (const e of B.en) e.hp = e.mhp = 5000; });
    await round(page, 'Attack', 'Bite');
    expect(await state(page, () => [G.cam.hp, G.tom.hp, G.gold, ...B.en.map(e => e.hp)].every(Number.isFinite)), 'all the numbers should make sense').toBe(true);
  });
});

test('the end of a run shows the best chain, the biggest hit and charms discovered', async ({ page }) => {
  await step(page, 'Wear a charm, then lose with a best chain of 9 and a biggest hit of 321', async () => {
    await startRun(page);
    await state(page, () => { giveCharm('die', showMap); G.bestChain = 9; G.bigHit = 321; end(false, 'the biker'); });
    for (const t of ['best chain 9', 'biggest hit 321', '1 of 34 charms discovered']) await expect(page.locator('#ov small')).toContainText(t);
  });
});

test('sound can be turned off, and stays off', async ({ page }) => {
  await step(page, 'Press "Sound on". It changes to "Sound off"', async () => {
    await startRun(page);
    await page.locator('#neck [data-a=snd]').click();
    await expect(page.locator('#neck [data-a=snd]')).toHaveText('Sound off');
    expect(await state(page, () => localStorage.getItem('littlet-sound'))).toBe('off');
  });
});
