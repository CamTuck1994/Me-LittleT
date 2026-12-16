const { test, expect, title, startRun, state } = require('./helpers');

test('the game loads and shows the title screen', async ({ page }) => {
  await title(page);
  await expect(page.locator('#go'), 'the start button should appear').toBeVisible();
});

test('a new run starts with the right health, weapon and pack', async ({ page }) => {
  await startRun(page);
  await expect(page.locator('#chpt')).toHaveText('40 / 40');
  await expect(page.locator('#thpt')).toHaveText('28 / 28');
  await expect(page.locator('#pw')).toContainText('+0');
  await expect(page.locator('#inv')).toContainText('First aid kit ×2');
  await expect(page.locator('#inv')).toContainText('Bacon treat ×1');
  await expect(page.locator('#meta')).toContainText('Tings 0');
});

test('the opening story can be read to the end with Enter', async ({ page }) => {
  await title(page);
  await page.locator('#go').click();
  await expect(page.locator('#dlg'), 'the story scene should appear').toBeVisible();
  const lines = await state(page, () => STORY.intro.length);
  for (let i = 0; i < lines * 2 && await page.locator('#dlg').isVisible(); i++) await page.keyboard.press('Enter');
  await expect(page.locator('#mapui'), 'the route map should appear').toBeVisible();
});

test('Esc skips a story scene', async ({ page }) => {
  await title(page);
  await page.locator('#go').click();
  await expect(page.locator('#dlg'), 'the story scene should appear').toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#mapui'), 'the route map should appear').toBeVisible();
});

test('nothing scrolls sideways', async ({ page }) => {
  const overflow = () => state(page, () => document.documentElement.scrollWidth - window.innerWidth);
  await title(page);
  expect(await overflow(), 'title screen').toBeLessThanOrEqual(1);
  await page.locator('#go').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#mapui'), 'the route map should appear').toBeVisible();
  expect(await overflow(), 'route map').toBeLessThanOrEqual(1);
  await state(page, () => startBattle('fight'));
  await expect(page.locator('#bui'), 'the battle menu should appear').toBeVisible();
  expect(await overflow(), 'battle').toBeLessThanOrEqual(1);
});
