const { test, expect, startRun, goTo, command, fightOn, state } = require('./helpers');

test('winning a street fight gives XP and Tings, then returns to the map', async ({ page }) => {
  await startRun(page);
  await goTo(page, 'fight');
  await expect(page.locator('#bui'), 'the battle menu should appear').toBeVisible();
  await state(page, () => { for (const e of B.en) e.hp = 1; });
  await fightOn(page);
  await expect(page.locator('#ov h2')).toHaveText('Fight won');
  await expect(page.locator('#ov p')).toContainText(/\+\d+ XP and \+\d+ Tings/);
  expect(await state(page, () => G.gold)).toBeGreaterThan(0);
  expect(await state(page, () => G.kills)).toBeGreaterThan(0);
  await page.locator('#go').click();
  await expect(page.locator('#mapui'), 'the route map should appear').toBeVisible();
});

test('Cam chooses first, then Thomas', async ({ page }) => {
  await startRun(page);
  await goTo(page, 'fight');
  await expect(page.locator('#cmd .who')).toHaveText('Cam');
  await expect(page.locator('#cmd button')).toHaveText([/Attack/, /Items/, /Defend/]);
  await command(page, 'Defend').click();
  await expect(page.locator('#cmd .who')).toHaveText('Thomas');
  await expect(page.locator('#cmd button')).toHaveText([/Bite/, /Bark/, /Guard/, /Powers/]);
});

test('with two crooks you choose which one to attack, and Esc goes back', async ({ page }) => {
  await startRun(page);
  await goTo(page, 'elite');
  await command(page, 'Attack').click();
  await expect(page.locator('#cmd .who')).toHaveText('Choose a crook');
  await expect(page.locator('#cmd button')).toHaveCount(3); // two crooks and Back
  await page.keyboard.press('Escape');
  await expect(page.locator('#cmd .who')).toHaveText('Cam');
});

test('number keys work in battle', async ({ page }) => {
  await startRun(page);
  await goTo(page, 'fight');
  await page.keyboard.press('3');
  await expect(page.locator('#cmd .who')).toHaveText('Thomas');
});

test('a first aid kit heals Cam in battle and is used up', async ({ page }) => {
  await startRun(page);
  await goTo(page, 'fight');
  await state(page, () => { G.cam.hp = 5; for (const e of B.en) { e.a = 0; e.hp = e.mhp = 500; } });
  await command(page, 'Items').click();
  await command(page, 'First aid kit').click();
  await command(page, 'Bark').click();
  await expect(page.locator('#cmd .who')).toHaveText('Cam');
  expect(await state(page, () => G.cam.hp)).toBeGreaterThan(5);
  expect(await state(page, () => G.cam.inv.filter(i => i === 'potion').length)).toBe(1);
});

test('Thomas has no powers at level 1 and learns Howl at level 2', async ({ page }) => {
  await startRun(page);
  await goTo(page, 'fight');
  await command(page, 'Defend').click();
  await expect(command(page, 'Powers')).toBeDisabled();
  await state(page, () => { gainXp(need(1)); renderBattleUI(); });
  await command(page, 'Powers').click();
  await expect(command(page, 'Howl')).toBeEnabled();
  await expect(command(page, 'Toxic Fart')).toBeDisabled();
});

test('a power needs time to recharge after use', async ({ page }) => {
  await startRun(page);
  await state(page, () => gainXp(need(1)));
  await goTo(page, 'fight');
  await state(page, () => { for (const e of B.en) { e.a = 0; e.hp = e.mhp = 500; } });
  await command(page, 'Defend').click();
  await command(page, 'Powers').click();
  await command(page, 'Howl').click();
  await expect(page.locator('#cmd .who')).toHaveText('Cam');
  await command(page, 'Defend').click();
  await command(page, 'Powers').click();
  await expect(command(page, 'Howl')).toBeDisabled();
  await expect(command(page, 'Howl')).toContainText('Ready in');
});

test('Toxic Fart poisons the crooks', async ({ page }) => {
  await startRun(page);
  await state(page, () => { gainXp(need(1)); gainXp(need(2)); });
  await goTo(page, 'fight');
  await state(page, () => { for (const e of B.en) { e.a = 0; e.hp = e.mhp = 500; } });
  await command(page, 'Defend').click();
  await command(page, 'Powers').click();
  await command(page, 'Toxic Fart').click();
  await expect(page.locator('#cmd .who')).toHaveText('Cam');
  for (const hp of await state(page, () => B.en.map(e => e.hp))) expect(hp).toBeLessThan(500);
});

test('when Cam goes down the run ends, and a new run starts fresh', async ({ page }) => {
  await startRun(page);
  await goTo(page, 'fight');
  await state(page, () => { G.gold = 99; G.cam.hp = 1; for (const e of B.en) { e.a = 500; e.hp = e.mhp = 500; } G.tom.hp = 1; });
  await fightOn(page);
  await expect(page.locator('#ov h2')).toHaveText('Cam is down');
  await page.locator('#go').click();
  if (await page.locator('#dlg').isVisible()) await page.keyboard.press('Escape');
  await expect(page.locator('#mapui h2')).toContainText('District 1 of 8');
  await expect(page.locator('#chpt')).toHaveText('40 / 40');
  await expect(page.locator('#meta')).toContainText('Tings 0');
});
