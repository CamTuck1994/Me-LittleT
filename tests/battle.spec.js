const { test, step, expect, startRun, goTo, command, fightOn, state } = require('./helpers');

const inAFight = async page => {
  await startRun(page);
  await goTo(page, 'fight');
  await expect(page.locator('#bui'), 'the battle menu should appear').toBeVisible();
};
// They only use plain attacks, so nobody steals from the pack or runs off during a test.
const harmlessCrooks = page => state(page, () => { for (const e of B.en) Object.assign(e, { a: 0, hp: 500, mhp: 500, tr: [], ps: null, next: 'hit' }); renderBattleUI(); });
const nextRound = page => expect(page.locator('#cmd .who'), 'the next round should begin').toHaveText('Cam');

test('winning a street fight gives XP and Tings, then returns to the map', async ({ page }) => {
  await step(page, 'Start a new run and go to a street fight', () => inAFight(page));
  await step(page, 'Lower every crook to 1 health, then attack until the fight ends', async () => {
    await state(page, () => { for (const e of B.en) Object.assign(e, { hp: 1, tr: [], ps: null, next: 'hit' }); });
    await fightOn(page);
  });
  await step(page, 'Check "Fight won" appears, with XP and Tings', async () => {
    await expect(page.locator('#ov h2')).toHaveText('Fight won');
    await expect(page.locator('#ov p')).toContainText(/\+\d+ XP and \+\d+ Tings/);
    expect(await state(page, () => G.gold), 'Cam should have earned Tings').toBeGreaterThan(0);
    expect(await state(page, () => G.kills), 'the crooks stopped should be counted').toBeGreaterThan(0);
  });
  await step(page, 'Press Continue. The route map appears', async () => {
    await page.locator('#go').click();
    await expect(page.locator('#mapui'), 'the route map should appear').toBeVisible();
  });
});

test('Cam chooses first, then Thomas', async ({ page }) => {
  await step(page, 'Start a new run and go to a street fight', () => inAFight(page));
  await step(page, 'Check it is Cam\'s turn, with Attack, Items, Defend and Moves', async () => {
    await expect(page.locator('#cmd .who')).toHaveText('Cam');
    await expect(page.locator('#cmd button')).toHaveText([/Attack/, /Items/, /Defend/, /Moves/]);
  });
  await step(page, 'Choose Defend for Cam', () => command(page, 'Defend').click());
  await step(page, 'Check it is Thomas\'s turn, with Bite, Bark, Guard and Powers', async () => {
    await expect(page.locator('#cmd .who')).toHaveText('Thomas');
    await expect(page.locator('#cmd button')).toHaveText([/Bite/, /Bark/, /Guard/, /Powers/]);
  });
});

test('with two crooks you choose which one to attack, and Esc goes back', async ({ page }) => {
  await step(page, 'Start a new run and go to a fight with 2 crooks', async () => {
    await startRun(page);
    await goTo(page, 'elite');
  });
  await step(page, 'Choose Attack. Check both crooks are offered, plus Back', async () => {
    await command(page, 'Attack').click();
    await expect(page.locator('#cmd .who')).toHaveText('Choose a crook');
    await expect(page.locator('#cmd button')).toHaveCount(3);
  });
  await step(page, 'Press Esc. Cam\'s main choices come back', async () => {
    await page.keyboard.press('Escape');
    await expect(page.locator('#cmd .who')).toHaveText('Cam');
  });
});

test('number keys work in battle', async ({ page }) => {
  await step(page, 'Start a new run and go to a street fight', () => inAFight(page));
  await step(page, 'Press 3 (Defend). It becomes Thomas\'s turn', async () => {
    await page.keyboard.press('3');
    await expect(page.locator('#cmd .who')).toHaveText('Thomas');
  });
});

test('a first aid kit heals Cam in battle and is used up', async ({ page }) => {
  await step(page, 'Go to a street fight with harmless crooks, and lower Cam to 5 health', async () => {
    await inAFight(page);
    await state(page, () => { G.cam.hp = 5; });
    await harmlessCrooks(page);
  });
  await step(page, 'Choose Items, then First aid kit', async () => {
    await command(page, 'Items').click();
    await command(page, 'First aid kit').click();
  });
  await step(page, 'Choose Bark for Thomas and let the round play out', async () => {
    await command(page, 'Bark').click();
    await nextRound(page);
  });
  await step(page, 'Check Cam has more than 5 health and 1 first aid kit is left', async () => {
    expect(await state(page, () => G.cam.hp), 'Cam\'s health should go up').toBeGreaterThan(5);
    expect(await state(page, () => G.cam.inv.filter(i => i === 'potion').length), 'one first aid kit should be left').toBe(1);
  });
});

test('Thomas has no powers at level 1 and learns Howl at level 2', async ({ page }) => {
  await step(page, 'Go to a street fight and choose Defend for Cam', async () => {
    await inAFight(page);
    await command(page, 'Defend').click();
  });
  await step(page, 'Check Thomas\'s Powers button is switched off at level 1', () => expect(command(page, 'Powers'), 'the Powers button').toBeDisabled());
  await step(page, 'Raise Cam to level 2 and open Powers', async () => {
    await state(page, () => { gainXp(need(1)); renderBattleUI(); });
    await command(page, 'Powers').click();
  });
  await step(page, 'Check Howl can be used, but Toxic Fart is still locked', async () => {
    await expect(command(page, 'Howl'), 'the Howl button').toBeEnabled();
    await expect(command(page, 'Toxic Fart'), 'the Toxic Fart button').toBeDisabled();
  });
});

test('a power needs time to recharge after use', async ({ page }) => {
  await step(page, 'Raise Cam to level 2 and go to a street fight with harmless crooks', async () => {
    await startRun(page);
    await state(page, () => gainXp(need(1)));
    await goTo(page, 'fight');
    await harmlessCrooks(page);
  });
  await step(page, 'Use Howl and let the round play out', async () => {
    await command(page, 'Defend').click();
    await command(page, 'Powers').click();
    await command(page, 'Howl').click();
    await nextRound(page);
  });
  await step(page, 'Open Powers again. Check Howl is switched off and says "Ready in"', async () => {
    await command(page, 'Defend').click();
    await command(page, 'Powers').click();
    await expect(command(page, 'Howl'), 'the Howl button').toBeDisabled();
    await expect(command(page, 'Howl')).toContainText('Ready in');
  });
});

test('Toxic Fart poisons the crooks', async ({ page }) => {
  await step(page, 'Raise Cam to level 3 and go to a street fight. Every crook has 500 health', async () => {
    await startRun(page);
    await state(page, () => { gainXp(need(1)); gainXp(need(2)); });
    await goTo(page, 'fight');
    await harmlessCrooks(page);
  });
  await step(page, 'Choose Defend for Cam, use Toxic Fart and let the round play out', async () => {
    await command(page, 'Defend').click();
    await command(page, 'Powers').click();
    await command(page, 'Toxic Fart').click();
    await nextRound(page);
  });
  await step(page, 'Check every crook has lost health', async () => {
    for (const hp of await state(page, () => B.en.map(e => e.hp))) expect(hp, 'the crook\'s health').toBeLessThan(500);
  });
});

test('when Cam goes down the run ends, and a new run starts fresh', async ({ page }) => {
  await step(page, 'Go to a street fight with 99 Tings, 1 health and very strong crooks', async () => {
    await inAFight(page);
    await state(page, () => { G.gold = 99; G.cam.hp = 1; for (const e of B.en) Object.assign(e, { a: 500, hp: 500, mhp: 500, tr: [], ps: null, next: 'hit' }); G.tom.hp = 1; ui(); renderBattleUI(); });
  });
  await step(page, 'Fight until Cam goes down. "Cam is down" appears', async () => {
    await fightOn(page);
    await expect(page.locator('#ov h2')).toHaveText('Cam is down');
  });
  await step(page, 'Start a new run and skip the story. Check it begins in district 1', async () => {
    await page.locator('#go').click();
    if (await page.locator('#dlg').isVisible()) await page.keyboard.press('Escape');
    await expect(page.locator('#mapui h2')).toContainText('District 1 of 8');
  });
  await step(page, 'Check Cam has full health and no Tings', async () => {
    await expect(page.locator('#chpt')).toHaveText('40 / 40');
    await expect(page.locator('#meta')).toContainText('Tings 0');
  });
});
