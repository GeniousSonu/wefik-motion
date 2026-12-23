import { defineConfig, devices } from '@playwright/test'

const PORT = 3218
// CI downloads all three engines. Locally we use the installed Edge so nothing is downloaded; PW_CHANNEL=chrome uses Chrome instead.
const allBrowsers = Boolean(process.env.CI || process.env.PW_ALL)
const local = allBrowsers ? {} : { channel: process.env.PW_CHANNEL || 'msedge' }

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    command: `pnpm exec next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...local } },
    { name: 'mobile', use: { ...devices['Pixel 7'], ...local } },
    ...(allBrowsers
      ? [
          { name: 'firefox', use: devices['Desktop Firefox'] },
          { name: 'webkit', use: devices['Desktop Safari'] },
        ]
      : []),
  ],
})
