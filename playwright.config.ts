import { defineConfig, devices } from '@playwright/test';

const small = { width: 360, height: 740 };

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: true,
  reporter: 'line',
  use: { baseURL: 'http://localhost:4330', actionTimeout: 5000 },
  // Always the built site with the real headers, never the development server.
  webServer: [
    { command: 'node scripts/preview-secure.ts', url: 'http://localhost:4330/', reuseExistingServer: false },
    { command: 'node scripts/preview-secure.ts --for-webkit', env: { PORT: '4331' }, url: 'http://localhost:4331/', reuseExistingServer: false },
  ],
  projects: [
    { name: 'unit', testDir: 'tests/unit' },
    { name: 'chromium', testDir: 'tests/browser', use: devices['Desktop Chrome'] },
    { name: 'chromium-360', testDir: 'tests/browser', use: { ...devices['Pixel 7'], viewport: small } },
    { name: 'webkit-360', testDir: 'tests/browser', use: { ...devices['iPhone 13'], viewport: small, baseURL: 'http://localhost:4331' } },
    { name: 'security', testDir: 'tests/security', use: devices['Desktop Chrome'] },
  ],
});
