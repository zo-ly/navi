import { defineConfig, devices } from '@playwright/test'

const PORT = 3100

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    channel: 'chrome',
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  // 测的是自托管实际运行的 standalone 产物，所以要先 npm run build
  webServer: {
    command:
      'cp -R .next/static .next/standalone/.next/ && cp -R public .next/standalone/ && node .next/standalone/server.js',
    env: { PORT: String(PORT), HOSTNAME: 'localhost', NODE_ENV: 'production' },
    port: PORT,
    reuseExistingServer: false,
  },
})
