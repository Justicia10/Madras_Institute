import { defineConfig, devices } from '@playwright/test'
import 'dotenv/config'

/**
 * E2E berjalan terhadap BUILD PRODUCTION (`pnpm build` lebih dulu) agar
 * service worker & caching teruji seperti di Vercel. Data uji ditulis ke
 * database terpisah (E2E_DATABASE_URL, bawaan: madras_e2e di Postgres lokal).
 *
 *   pnpm build && pnpm test:e2e
 */
const PORT = 3000
const baseURL = `http://localhost:${PORT}`
const e2eDatabaseUrl = process.env.E2E_DATABASE_URL || 'postgres://postgres@localhost:54329/madras_e2e'
process.env.E2E_DATABASE_URL = e2eDatabaseUrl

export default defineConfig({
  testDir: './tests/e2e',
  globalSetup: './tests/e2e/global-setup.ts',
  globalTeardown: './tests/e2e/global-teardown.ts',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  timeout: 60_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    locale: 'id-ID',
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1366, height: 860 },
        // PLAYWRIGHT_CHANNEL=chrome memakai Chrome terpasang (tanpa unduh browser).
        channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
      },
    },
  ],
  webServer: {
    command: `node node_modules/next/dist/bin/next start --port ${PORT}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: {
      DATABASE_URL: e2eDatabaseUrl,
      // Runner memakai --import=tsx/esm; server Next tidak boleh mewarisinya.
      NODE_OPTIONS: '--no-deprecation',
      // Tanpa token Blob: upload media uji disimpan lokal.
      BLOB_READ_WRITE_TOKEN: '',
    },
  },
})
