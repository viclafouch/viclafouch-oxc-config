import { rmSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createLintWorkDir, lintFile } from './lint-file'

const NO_DEFAULT_EXPORT = 'import(no-default-export)'
const NO_RELATIVE_PARENT = 'import(no-relative-parent-imports)'
const NO_CONSOLE = 'eslint(no-console)'
const NO_RESTRICTED = 'eslint(no-restricted-imports)'
const NO_JAVASCRIPT = 'viclafouch(no-javascript)'

const DEFAULT_EXPORT = 'export default 1\n'
const PARENT_IMPORT =
  "import { time } from '../time'\n\nexport const now = time\n"
const LOG = "console.log('ready')\n"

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
    ['src/app/page.tsx', NO_DEFAULT_EXPORT, DEFAULT_EXPORT],
    ['apps/web/app/page.tsx', NO_DEFAULT_EXPORT, DEFAULT_EXPORT],
    ['apps/web/src/app/page.tsx', NO_DEFAULT_EXPORT, DEFAULT_EXPORT],
    ['scripts/oxlint/plugin.ts', NO_DEFAULT_EXPORT, DEFAULT_EXPORT],
    ['src/__tests__/time.test.ts', NO_RELATIVE_PARENT, PARENT_IMPORT],
    ['e2e/home.spec.ts', NO_RELATIVE_PARENT, PARENT_IMPORT],
    ['apps/web/scripts/seed.ts', NO_CONSOLE, LOG]
  ])('exempts %s from %s', (filename, rule, code) => {
    expect(lintFile(workDir, { rule, filename, code })).toStrictEqual([])
  })

  it.each([
    ['src/pages/index.tsx', NO_DEFAULT_EXPORT, DEFAULT_EXPORT],
    ['src/features/app/page.tsx', NO_DEFAULT_EXPORT, DEFAULT_EXPORT],
    ['src/oxlint/plugin.ts', NO_DEFAULT_EXPORT, DEFAULT_EXPORT],
    ['src/helpers/now.test.ts', NO_RELATIVE_PARENT, PARENT_IMPORT],
    ['src/scripts/track.ts', NO_CONSOLE, LOG],
    ['metro.config.js', NO_JAVASCRIPT, 'export const root = 1\n']
  ])('keeps %s under %s', (filename, rule, code) => {
    expect(lintFile(workDir, { rule, filename, code })).toStrictEqual([
      expect.objectContaining({ code: rule, severity: 'error' })
    ])
  })

  it.each([
    'next/head',
    'next/router',
    'next/app',
    'next/document',
    'next/legacy/image'
  ])('bans %s, which the App Router replaces', (source) => {
    const code = `import module from '${source}'\n\nexport const used = module\n`

    expect(
      lintFile(workDir, { rule: NO_RESTRICTED, filename: 'src/app.ts', code })
    ).toHaveLength(1)
  })
})
