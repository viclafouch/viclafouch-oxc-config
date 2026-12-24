import { rmSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createLintWorkDir, lintFile } from './lint-file'

const EXTENSIONS = 'import(extensions)'

describe('createNodeFilesOverride', () => {
  let workDir: string

  beforeAll(() => {
    workDir = createLintWorkDir('node-files', [
      "import { defineConfig } from 'oxlint'",
      "import imports from '../configs/imports.ts'",
      "import { createNodeFilesOverride } from '../configs/overrides/index.ts'",
      '',
      "export default defineConfig({ extends: [imports], overrides: [createNodeFilesOverride(['scripts/**'])] })"
    ])
  })

  afterAll(() => {
    rmSync(workDir, { recursive: true, force: true })
  })

  it('fails an import without its extension in a file that Node.js runs', () => {
    expect(
      lintFile(workDir, {
        rule: EXTENSIONS,
        filename: 'scripts/seed.ts',
        code: "import { time } from './time'\n\nexport const seed = time\n"
      })
    ).toStrictEqual([
      expect.objectContaining({ code: EXTENSIONS, severity: 'error' })
    ])
  })

  it('passes an import with its extension in a file that Node.js runs', () => {
    expect(
      lintFile(workDir, {
        rule: EXTENSIONS,
        filename: 'scripts/seed.ts',
        code: "import { time } from './time.ts'\n\nexport const seed = time\n"
      })
    ).toStrictEqual([])
  })
})
