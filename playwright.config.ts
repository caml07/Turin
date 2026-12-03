import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  expect: { timeout: 7_500 },
  retries: 0,
  workers: 1,
  reporter: 'list',
  outputDir: '.verification/evidence/playwright-run',
  use: {
    baseURL: 'http://127.0.0.1:5182',
    browserName: 'chromium',
    headless: true,
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  webServer: {
    command: 'pnpm --filter @turin/web dev --host 127.0.0.1 --port 5182 --strictPort',
    url: 'http://127.0.0.1:5182',
    reuseExistingServer: false,
    timeout: 30_000
  }
});
