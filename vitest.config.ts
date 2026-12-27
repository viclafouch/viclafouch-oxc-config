import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
    // Vitest hides the console of a passing test from an agent
    silent: false,
    sequence: { shuffle: { files: true, tests: true } },
    projects: [
      {
        extends: true,
        test: {
          name: 'presets',
          include: ['tests/*.test.ts'],
          // Each preset test starts the oxlint binary
          testTimeout: 15_000,
          expect: { requireAssertions: true }
        }
      },
      {
        extends: true,
        test: {
          // The RuleTester of Oxlint asserts by itself, so Vitest counts no assertion
          name: 'rules',
          include: ['plugins/**/tests/*.test.ts'],
          setupFiles: ['vitest.setup.ts']
        }
      }
    ]
  }
})
