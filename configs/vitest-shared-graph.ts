import type { OxlintConfig } from 'oxlint'
import { E2E_FILES, TEST_FILES } from './globs/index.ts'

const SHARED_MODULE_GRAPH =
  'The tests share one module graph (isolate: false). A module mock leaks across files. Pass the dependency in, or put a fake network in front of it.'

/**
 * For a project that runs Vitest with `isolate: false`, after `vitest`.
 *
 * @example
 * ```ts
 * extends: [typescript, vitest, vitestSharedGraph, imports]
 * ```
 */
export default {
  overrides: [
    {
      files: [...TEST_FILES],
      excludeFiles: [...E2E_FILES],
      plugins: ['vitest'],
      rules: {
        // Disallow a module mock, which reaches the other test files
        // https://oxc.rs/docs/guide/usage/linter/rules/vitest/no-restricted-vi-methods.md
        'vitest/no-restricted-vi-methods': [
          'error',
          { mock: SHARED_MODULE_GRAPH, doMock: SHARED_MODULE_GRAPH }
        ]
      }
    }
  ]
} satisfies OxlintConfig
