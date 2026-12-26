import type { OxlintOverride } from 'oxlint'

/**
 * Requires the full file name on each import of the files that Node.js runs as TypeScript:
 * type stripping resolves `./time.ts`, never `./time`.
 *
 * @example
 * ```ts
 * overrides: [createNodeFilesOverride(['scripts/**'])]
 * ```
 *
 * @see https://nodejs.org/api/typescript.md
 */
export function createNodeFilesOverride(files: OxlintOverride['files']) {
  return {
    files,
    rules: {
      'import/extensions': [
        'error',
        'always',
        { ignorePackages: true, checkTypeImports: true }
      ]
    }
  } satisfies OxlintOverride
}

/**
 * Allows `console` in the files that talk to the person who runs them.
 * The `typescript` preset already covers a `scripts/` folder outside `src/`.
 *
 * @example
 * ```ts
 * overrides: [createTerminalFilesOverride(['tasks/**'])]
 * ```
 *
 * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-console.md
 */
export function createTerminalFilesOverride(files: OxlintOverride['files']) {
  return {
    files,
    rules: {
      'no-console': 'off'
    }
  } satisfies OxlintOverride
}
