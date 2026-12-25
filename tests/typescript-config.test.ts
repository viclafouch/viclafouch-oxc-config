import { rmSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createLintWorkDir, lintFile } from './lint-file'

const NO_PROCESS_ENV = 'node(no-process-env)'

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
    }
  ])('passes $title', ({ rule, filename, code }) => {
    expect(lintFile(workDir, { rule, filename, code })).toStrictEqual([])
  })
})
