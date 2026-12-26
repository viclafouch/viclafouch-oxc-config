import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Each preset test starts the oxlint binary
    testTimeout: 15_000,
    setupFiles: ['vitest.setup.ts']
  }
})
