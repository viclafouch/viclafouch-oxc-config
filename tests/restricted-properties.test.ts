import { rmSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createLintWorkDir, lintFile } from './lint-file'

const RESTRICTED_PROPERTY = 'eslint(no-restricted-properties)'

describe('typescript config, extended by tanstackQuery', () => {
  let workDir: string

  beforeAll(() => {
    workDir = createLintWorkDir('restricted-properties', [
      "import { defineConfig } from 'oxlint'",
      "import tanstackQuery from '../configs/tanstack-query.ts'",
      "import typescript from '../configs/typescript.ts'",
      '',
      'export default defineConfig({ extends: [typescript, tanstackQuery] })'
    ])
  })

  afterAll(() => {
    rmSync(workDir, { recursive: true, force: true })
  })

  it.each([
    ['Object.create', 'export const names: unknown = Object.create(null)\n'],
    [
      'Object.setPrototypeOf',
      'export const repair = (error: Error) => {\n  Object.setPrototypeOf(error, null)\n}\n'
    ],
    [
      'mutateAsync',
      'export const save = (mutation: { mutateAsync: () => void }) => mutation.mutateAsync()\n'
    ]
  ])('fails %s', (_name, code) => {
    expect(
      lintFile(workDir, {
        rule: RESTRICTED_PROPERTY,
        filename: 'src/a.ts',
        code
      })
    ).toStrictEqual([
      expect.objectContaining({ code: RESTRICTED_PROPERTY, severity: 'error' })
    ])
  })
})
