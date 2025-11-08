import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/playwright',
  // Increase per-test timeout to reduce transient timeouts seen on Windows CI/dev hosts
  timeout: 120_000,
  retries: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    headless: true,
    viewport: { width: 1280, height: 720 },
    actionTimeout: 20_000,
    // Base URL for tests — use the local proxy so tests don't touch privileged ports
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:5001',
    // Collect a trace on first retry to aid debugging flaky failures
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } }
  ]
});
