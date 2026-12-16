const { test, step, expect, startRun, goTo, state } = require('./helpers');

test('the map shows the district and only the next stop can be chosen', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  await step(page, 'Check the map says "District 1 of 8" and shows 5 stages', async () => {
    await expect(page.locator('#mapui h2')).toContainText('District 1 of 8');
    await expect(page.locator('.col')).toHaveCount(5);
  });
  await step(page, 'Check only the 2 stops in the first stage can be chosen', async () => {
    await expect(page.locator('.node:not(:disabled)')).toHaveCount(2);
    await expect(page.locator('.col').first().locator('.node:not(:disabled)')).toHaveCount(2);
  });
});

test('every district has a shop and ends with its boss', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  const bosses = ['Nimble Nigel', 'Burglar Bev', 'Rocco Chains', 'Silent Sid', 'Big Mags', 'Doc Rusty', 'Iron Ivan', 'The Kingpin'];
  for (let d = 1; d <= 8; d++) {
    await step(page, `Jump to district ${d}. Check it has a shop and ends with ${bosses[d - 1]}`, async () => {
      await page.evaluate(d => { G.depth = d; newDistrict(); showMap(); }, d);
      await expect(page.locator('#mapui h2')).toContainText(`District ${d} of 8`);
      await expect(page.locator('.col').last()).toContainText(bosses[d - 1]);
      expect(await page.locator('.node.shop').count(), `district ${d} should have a shop`).toBeGreaterThan(0);
    });
  }
});

test('number keys choose a stop', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  await step(page, 'Set the first 2 stops to a café and a street fight', () => state(page, () => { G.route.cols[0] = [{ t: 'cafe' }, { t: 'fight' }]; showMap(); }));
  await step(page, 'Press 2. The street fight starts', async () => {
    await page.keyboard.press('2');
    await expect(page.locator('#bui'), 'the battle menu should appear').toBeVisible();
  });
});

test('the late café gives back half of Cam and Thomas\'s health', async ({ page }) => {
  await step(page, 'Start a new run, then lower Cam to 10 health and Thomas to 5', async () => {
    await startRun(page);
    await state(page, () => { G.cam.hp = 10; G.tom.hp = 5; ui(); });
  });
  await step(page, 'Visit the late café', async () => {
    await goTo(page, 'cafe');
    await expect(page.locator('#ov h2')).toHaveText('Late-night café');
  });
  await step(page, 'Check Cam now has 30 of 40 health and Thomas has 19 of 28', async () => {
    await expect(page.locator('#chpt')).toHaveText('30 / 40');
    await expect(page.locator('#thpt')).toHaveText('19 / 28');
  });
  await step(page, 'Press Continue. The route map appears', async () => {
    await page.locator('#go').click();
    await expect(page.locator('#mapui'), 'the route map should appear').toBeVisible();
  });
});

test('a first aid kit heals Cam between fights and is used up', async ({ page }) => {
  await step(page, 'Start a new run, then lower Cam to 5 health', async () => {
    await startRun(page);
    await state(page, () => { G.cam.hp = 5; showMap(); });
  });
  await step(page, 'Use a first aid kit from the pack', () => page.locator('#inv button', { hasText: 'First aid kit' }).click());
  await step(page, 'Check Cam now has 25 of 40 health and 1 first aid kit is left', async () => {
    await expect(page.locator('#chpt')).toHaveText('25 / 40');
    await expect(page.locator('#inv')).toContainText('First aid kit ×1');
  });
});

test('a first aid kit is not wasted at full health', async ({ page }) => {
  await step(page, 'Start a new run. Cam has full health', () => startRun(page));
  await step(page, 'Press the first aid kit in the pack', () => page.locator('#inv button', { hasText: 'First aid kit' }).click());
  await step(page, 'Check there are still 2 first aid kits', () => expect(page.locator('#inv')).toContainText('First aid kit ×2'));
});
