import type { OxlintConfig } from 'oxlint'
import { createNodeFilesOverride } from './overrides/index.ts'

/**
 * For a project whose TypeScript files all run in Node.js, with no bundler.
 * A project that mixes both names its files with `createNodeFilesOverride`.
 *
 * @example
 * ```ts
 * extends: [typescript, imports, node]
 * ```
 */
export default {
  overrides: [createNodeFilesOverride(['**/*.{ts,tsx,mts,cts}'])]
} satisfies OxlintConfig
