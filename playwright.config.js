const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 90_000, // whole fights are played, which can be slow on a busy computer
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    process.env.CI ? ['github'] : ['list'],
    ['json', { outputFile: 'playwright-results.json' }],
    ['html', { open: 'never' }],
  ],
  use: { baseURL: 'http://localhost:8124/', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: {
    command: 'python3 -m http.server 8124',
    url: 'http://localhost:8124/',
    stderr: 'ignore',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } },
    // These check the rules of the game, which are the same on a phone. visual.spec.js checks the same screens at phone sizes.
    { name: 'phone', testIgnore: /variety|stats|outfits|charms/, use: { ...devices['Pixel 7'] } },
  ],
});
