import { defineConfig, devices } from '@playwright/test'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const evidence = process.env.DESIGN_EVIDENCE_DIR || join(tmpdir(), 'gift-registry-design')

export default defineConfig({
  testDir: 'tests/design',
  outputDir: join(evidence, 'playwright'),
  timeout: 45000,
  expect: { timeout: 8000 },
  workers: 1,
  fullyParallel: false,
  reporter: [['list'], ['json', { outputFile: join(evidence, 'design-results.json') }]],
  use: {
    baseURL: 'http://127.0.0.1:5194/',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    reducedMotion: 'reduce',
  },
  projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }],
  webServer: {
    command: 'pnpm dev:mock --port 5194 --strictPort',
    url: 'http://127.0.0.1:5194/',
    reuseExistingServer: false,
    timeout: 60000,
  },
})
