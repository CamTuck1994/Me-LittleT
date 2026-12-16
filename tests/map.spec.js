const { test, expect, startRun, goTo, state } = require('./helpers');

test('the map shows the district and only the next stop can be chosen', async ({ page }) => {
  await startRun(page);
  await expect(page.locator('#mapui h2')).toContainText('District 1 of 8');
  await expect(page.locator('.col')).toHaveCount(5);
  await expect(page.locator('.node:not(:disabled)')).toHaveCount(2);
  await expect(page.locator('.col').first().locator('.node:not(:disabled)')).toHaveCount(2);
});

test('every district has a shop and ends with its boss', async ({ page }) => {
  await startRun(page);
  const bosses = ['Nimble Nigel', 'Burglar Bev', 'Rocco Chains', 'Silent Sid', 'Big Mags', 'Doc Rusty', 'Iron Ivan', 'The Kingpin'];
  for (let d = 1; d <= 8; d++) {
    await page.evaluate(d => { G.depth = d; newDistrict(); showMap(); }, d);
    await expect(page.locator('#mapui h2')).toContainText(`District ${d} of 8`);
    await expect(page.locator('.col').last()).toContainText(bosses[d - 1]);
    expect(await page.locator('.node.shop').count(), `shops in district ${d}`).toBeGreaterThan(0);
  }
});

test('number keys choose a stop', async ({ page }) => {
  await startRun(page);
  await state(page, () => { G.route.cols[0] = [{ t: 'cafe' }, { t: 'fight' }]; showMap(); });
  await page.keyboard.press('2');
  await expect(page.locator('#bui'), 'the battle menu should appear').toBeVisible();
});

test('the late café gives back half of Cam and Thomas\'s health', async ({ page }) => {
  await startRun(page);
  await state(page, () => { G.cam.hp = 10; G.tom.hp = 5; });
  await goTo(page, 'cafe');
  await expect(page.locator('#ov h2')).toHaveText('Late-night café');
  await expect(page.locator('#chpt')).toHaveText('30 / 40');
  await expect(page.locator('#thpt')).toHaveText('19 / 28');
  await page.locator('#go').click();
  await expect(page.locator('#mapui'), 'the route map should appear').toBeVisible();
});

test('a first aid kit heals Cam between fights and is used up', async ({ page }) => {
  await startRun(page);
  await state(page, () => { G.cam.hp = 5; showMap(); });
  await page.locator('#inv button', { hasText: 'First aid kit' }).click();
  await expect(page.locator('#chpt')).toHaveText('25 / 40');
  await expect(page.locator('#inv')).toContainText('First aid kit ×1');
});

test('a first aid kit is not wasted at full health', async ({ page }) => {
  await startRun(page);
  await page.locator('#inv button', { hasText: 'First aid kit' }).click();
  await expect(page.locator('#inv')).toContainText('First aid kit ×2');
});
