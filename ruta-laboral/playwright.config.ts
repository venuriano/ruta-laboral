import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './e2e/src',
  testMatch: '**/*.e2e-spec.ts',
  timeout: 180000,
  expect: { timeout: 15000 },
  workers: 1,
  fullyParallel: false,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    channel: 'msedge',
    viewport: { width: 1440, height: 1100 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: [
    { command: 'node scripts/serve.mjs', url: 'http://127.0.0.1:4173', reuseExistingServer: true },
    {
      command: 'node node_modules/json-server/lib/bin.js api/db.json --host 0.0.0.0 --port 3001',
      url: 'http://127.0.0.1:3001/opportunities',
      reuseExistingServer: true,
    },
  ],
});
