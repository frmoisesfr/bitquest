import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
const channel =
  process.env.PW_CHANNEL || (existsSync('/Applications/Google Chrome.app') ? 'chrome' : undefined)
export default defineConfig({
  testDir: 'tests',
  outputDir: 'test-results',
  workers: 3,
  timeout: 30000,
  use: {
    baseURL: 'http://127.0.0.1:4173',

    trace: 'retain-on-failure',
    reducedMotion: 'reduce',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', channel } },
    ...(process.env.PW_ALL === '1'
      ? [
          { name: 'firefox', use: { browserName: 'firefox' as const } },
          { name: 'webkit', use: { browserName: 'webkit' as const } },
        ]
      : []),
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
  },
})
