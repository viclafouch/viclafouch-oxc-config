import { rmSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createLintWorkDir, lintFile } from './lint-file'

const NO_PROCESS_ENV = 'node(no-process-env)'
const NO_UNUSED_VARS = 'eslint(no-unused-vars)'
const TYPE_DEFINITIONS = 'typescript(consistent-type-definitions)'
const NUMBER_CASE = 'unicorn(number-literal-case)'
const MERGED_INTERFACE =
  'interface ImportMetaEnv {\n  readonly VITE_URL: string\n}\n'

describe('typescript and imports configs', () => {
  let workDir: string

  beforeAll(() => {
    workDir = createLintWorkDir('typescript-config', [
      "import { defineConfig } from 'oxlint'",
      "import imports from '../configs/imports.ts'",
      "import typescript from '../configs/typescript.ts'",
      '',
      'export default defineConfig({ extends: [typescript, imports] })'
    ])
  })

  afterAll(() => {
    rmSync(workDir, { recursive: true, force: true })
  })

  it.each([
    {
      title: 'process.env outside src/env.ts',
      rule: NO_PROCESS_ENV,
      filename: 'src/time.ts',
      code: 'export const home = process.env.HOME\n'
    },
    {
      title: 'an interface in a module',
      rule: TYPE_DEFINITIONS,
      filename: 'src/vite-env.ts',
      code: MERGED_INTERFACE
    }
  ])('fails $title', ({ rule, filename, code }) => {
    expect(lintFile(workDir, { rule, filename, code })).toStrictEqual([
      expect.objectContaining({ code: rule, severity: 'error' })
    ])
  })

  it.each([
    {
      title: 'process.env in src/env.ts',
      rule: NO_PROCESS_ENV,
      filename: 'src/env.ts',
      code: 'export const home = process.env.HOME\n'
    },
    {
      title: 'an unused parameter that starts with an underscore',
      rule: NO_UNUSED_VARS,
      filename: 'src/read.ts',
      code: 'export const read = (_url: string) => {\n  return 1\n}\n'
    },
    {
      title: 'an interface in a declaration file',
      rule: TYPE_DEFINITIONS,
      filename: 'src/vite-env.d.ts',
      code: MERGED_INTERFACE
    },
    {
      title: 'a hexadecimal literal as oxfmt writes it',
      rule: NUMBER_CASE,
      filename: 'src/color.ts',
      code: 'export const white = 0xff\n'
    }
  ])('passes $title', ({ rule, filename, code }) => {
    expect(lintFile(workDir, { rule, filename, code })).toStrictEqual([])
  })
})
