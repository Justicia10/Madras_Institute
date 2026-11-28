import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vitest/config'

/**
 * Integration test: Payload Local API terhadap database TEST terpisah
 * (TEST_DATABASE_URL, bawaan: postgres://postgres@localhost:54329/madras_test).
 * Database ini dikosongkan oleh test — JANGAN arahkan ke database production.
 */
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
    include: ['tests/int/**/*.int.spec.ts'],
    testTimeout: 60_000,
    hookTimeout: 120_000,
    fileParallelism: false,
  },
})
