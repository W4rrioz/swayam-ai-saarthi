import { defineConfig, devices } from '@playwright/test';

// Ensure loopback requests to the local Vite server bypass any environment HTTP proxy.
process.env.NO_PROXY = process.env.NO_PROXY
  ? `${process.env.NO_PROXY},127.0.0.1,localhost`
  : '127.0.0.1,localhost';
process.env.no_proxy = process.env.no_proxy
  ? `${process.env.no_proxy},127.0.0.1,localhost`
  : '127.0.0.1,localhost';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4517',
    headless: true,
    trace: 'retain-on-failure',
    launchOptions: {
      args: ['--proxy-bypass-list=<-loopback>'],
    },
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npx vite --host 127.0.0.1 --port 4517 --strictPort',
    url: 'http://127.0.0.1:4517',
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
