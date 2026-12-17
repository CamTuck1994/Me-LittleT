const { test, step, expect, title, startRun, state } = require('./helpers');

// The necklace offers a first charm after the story. Leave it and go to the map.
const leaveCharm = async page => {
  await expect(page.locator('#ov h2'), 'the first charm choice should appear').toHaveText('The necklace hums');
  await page.locator('#cskip').click();
  await expect(page.locator('#mapui'), 'the route map should appear').toBeVisible();
};

test('the game loads and shows the title screen', async ({ page }) => {
  await step(page, 'Open the game. The title "Me and Little T" appears', () => title(page));
  await step(page, 'Check the start button is there', () => expect(page.locator('#go'), 'the start button should appear').toBeVisible());
});

test('a new run starts with the right health, weapon and pack', async ({ page }) => {
  await step(page, 'Start a new run and skip the story', () => startRun(page));
  await step(page, 'Check Cam has 40 of 40 health and Thomas has 28 of 28', async () => {
    await expect(page.locator('#chpt')).toHaveText('40 / 40');
    await expect(page.locator('#thpt')).toHaveText('28 / 28');
  });
  await step(page, 'Check Cam starts with his bare fists (+0)', () => expect(page.locator('#pw')).toContainText('+0'));
  await step(page, 'Check the pack holds 2 first aid kits and 1 bacon treat, with no Tings', async () => {
    await expect(page.locator('#inv')).toContainText('First aid kit ×2');
    await expect(page.locator('#inv')).toContainText('Bacon treat ×1');
    await expect(page.locator('#meta')).toContainText('Tings 0');
  });
});

test('the opening story can be read to the end with Enter', async ({ page }) => {
  await step(page, 'Open the game and press the start button. The story begins', async () => {
    await title(page);
    await page.locator('#go').click();
    await expect(page.locator('#dlg'), 'the story scene should appear').toBeVisible();
  });
  await step(page, 'Press Enter until the story ends. The first charm choice appears, then the route map', async () => {
    const lines = await state(page, () => STORY.intro.length);
    for (let i = 0; i < lines * 2 && await page.locator('#dlg').isVisible(); i++) await page.keyboard.press('Enter');
    await leaveCharm(page);
  });
});

test('Esc skips a story scene', async ({ page }) => {
  await step(page, 'Open the game and press the start button. The story begins', async () => {
    await title(page);
    await page.locator('#go').click();
    await expect(page.locator('#dlg'), 'the story scene should appear').toBeVisible();
  });
  await step(page, 'Press Esc. The first charm choice appears, then the route map', async () => {
    await page.keyboard.press('Escape');
    await leaveCharm(page);
  });
});

test('nothing scrolls sideways', async ({ page }) => {
  const fits = async () => expect(await state(page, () => document.documentElement.scrollWidth - window.innerWidth), 'the page should not be wider than the screen').toBeLessThanOrEqual(1);
  await step(page, 'Open the game. Check the title screen fits the width of the screen', async () => {
    await title(page);
    await fits();
  });
  await step(page, 'Go to the route map. Check it fits', async () => {
    await page.locator('#go').click();
    await page.keyboard.press('Escape');
    await leaveCharm(page);
    await fits();
  });
  await step(page, 'Start a fight. Check the battle screen fits', async () => {
    await state(page, () => startBattle('fight'));
    await expect(page.locator('#bui'), 'the battle menu should appear').toBeVisible();
    await fits();
  });
});
