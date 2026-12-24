import { defineConfig, devices } from '@playwright/test';

// Set TEST_PORT to run parts of the suite side by side. Each part uses this port and the next one.
const port = Number(process.env['TEST_PORT'] ?? 4330);
const site = `http://localhost:${port}`;
const siteForWebKit = `http://localhost:${port + 1}`;
const small = { width: 360, height: 740 };

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: true,
  // Half the cores: the 3D maps draw in software, and more workers overload the machine until clicks time out.
  workers: '50%',
  reporter: 'line',
  // The offline copy has its own tests. Elsewhere it would only add 170 requests to every new visitor.
  use: { baseURL: site, actionTimeout: 5000, serviceWorkers: 'block' },
  // Always the built site with the real headers, never the development server.
  webServer: [
    { command: 'node scripts/preview-secure.ts', env: { PORT: String(port) }, url: `${site}/`, reuseExistingServer: false },
    { command: 'node scripts/preview-secure.ts --for-webkit', env: { PORT: String(port + 1) }, url: `${siteForWebKit}/`, reuseExistingServer: false },
  ],
  projects: [
    { name: 'unit', testDir: 'tests/unit' },
    { name: 'chromium', testDir: 'tests/browser', use: devices['Desktop Chrome'] },
    { name: 'chromium-360', testDir: 'tests/browser', use: { ...devices['Pixel 7'], viewport: small } },
    { name: 'webkit-360', testDir: 'tests/browser', use: { ...devices['iPhone 13'], viewport: small, baseURL: siteForWebKit } },
    { name: 'security', testDir: 'tests/security', use: devices['Desktop Chrome'] },
    { name: 'security-webkit', testDir: 'tests/security', testMatch: 'share-alert.spec.ts', use: { ...devices['iPhone 13'], viewport: small, baseURL: siteForWebKit } },
  ],
});
