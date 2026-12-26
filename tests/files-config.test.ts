import { rmSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createLintWorkDir, lintFile } from './lint-file'

const NO_DEFAULT_EXPORT = 'import(no-default-export)'
const NO_RELATIVE_PARENT = 'import(no-relative-parent-imports)'
const NO_CONSOLE = 'eslint(no-console)'
const NO_RESTRICTED = 'eslint(no-restricted-imports)'
const NO_JAVASCRIPT = 'viclafouch(no-javascript)'
const COMMENT_POLICY = 'viclafouch(comment-policy)'
const CONFIG_REASON = 'viclafouch(require-config-reason)'
const MAX_LINES = 'eslint(max-lines)'

const DEFAULT_EXPORT = 'export default 1\n'
const PARENT_IMPORT =
  "import { time } from '../time'\n\nexport const now = time\n"
const LOG = "console.log('ready')\n"
const COMMENT = '// The host runs the type check\nexport const port = 1\n'
const FILE_DISABLE = "/* oxlint-disable no-alert */\nalert('ready')\n"
const RULE_OFF = "export const lint = { rules: { 'no-alert': 'off' } }\n"
const MOST_LINES_OF_A_MODULE = 400
const MOST_LINES_OF_A_TEST = 700
const LONG_MODULE = 'export {}\n'.repeat(MOST_LINES_OF_A_MODULE + 1)
const LONG_TEST = 'export {}\n'.repeat(MOST_LINES_OF_A_TEST + 1)

describe('files that a preset knows', () => {
  let workDir: string

  beforeAll(() => {
    workDir = createLintWorkDir('files-config', [
      "import { defineConfig } from 'oxlint'",
      "import imports from '../configs/imports.ts'",
      "import next from '../configs/next.ts'",
      "import typescript from '../configs/typescript.ts'",
      '',
      'export default defineConfig({ extends: [typescript, next, imports] })'
    ])
  })

  afterAll(() => {
    rmSync(workDir, { recursive: true, force: true })
  })

  it.each([
    ['app/page.tsx', NO_DEFAULT_EXPORT, DEFAULT_EXPORT],
    ['apps/web/src/app/page.tsx', NO_DEFAULT_EXPORT, DEFAULT_EXPORT],
    ['scripts/oxlint/plugin.ts', NO_DEFAULT_EXPORT, DEFAULT_EXPORT],
    ['src/__tests__/time.test.ts', NO_RELATIVE_PARENT, PARENT_IMPORT],
    ['e2e/home.spec.ts', NO_RELATIVE_PARENT, PARENT_IMPORT],
    ['apps/web/scripts/seed.ts', NO_CONSOLE, LOG],
    ['vite.config.ts', COMMENT_POLICY, COMMENT],
    ['apps/web/oxlint.config.ts', COMMENT_POLICY, COMMENT],
    ['packages/next-config/index.ts', COMMENT_POLICY, COMMENT],
    ['vite.config.ts', CONFIG_REASON, RULE_OFF],
    ['src/time.test.ts', MAX_LINES, LONG_MODULE]
  ])('exempts %s from %s', (filename, rule, code) => {
    expect(lintFile(workDir, { rule, filename, code })).toStrictEqual([])
  })

  it.each([
    ['src/features/app/page.tsx', NO_DEFAULT_EXPORT, DEFAULT_EXPORT],
    ['src/oxlint/plugin.ts', NO_DEFAULT_EXPORT, DEFAULT_EXPORT],
    ['src/helpers/now.test.ts', NO_RELATIVE_PARENT, PARENT_IMPORT],
    ['src/scripts/track.ts', NO_CONSOLE, LOG],
    ['metro.config.js', NO_JAVASCRIPT, 'export const root = 1\n'],
    ['src/config.ts', COMMENT_POLICY, COMMENT],
    ['vite.config.ts', COMMENT_POLICY, FILE_DISABLE],
    ['apps/web/oxlint.config.ts', CONFIG_REASON, RULE_OFF],
    ['packages/oxlint-config/index.ts', CONFIG_REASON, RULE_OFF],
    ['src/time.ts', MAX_LINES, LONG_MODULE],
    ['src/time.test.ts', MAX_LINES, LONG_TEST]
  ])('keeps %s under %s', (filename, rule, code) => {
    expect(lintFile(workDir, { rule, filename, code })).toStrictEqual([
      expect.objectContaining({ code: rule, severity: 'error' })
    ])
  })

  it.each(['next/head'])('bans %s, which the App Router replaces', (source) => {
    const code = `import module from '${source}'\n\nexport const used = module\n`

    expect(
      lintFile(workDir, { rule: NO_RESTRICTED, filename: 'src/app.ts', code })
    ).toHaveLength(1)
  })
})
