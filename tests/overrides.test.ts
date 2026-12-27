import { rmSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createLintWorkDir, lintFile } from './lint-file'

const EXTENSIONS = 'import(extensions)'
const NO_CONSOLE = 'eslint(no-console)'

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
})

describe('createTerminalFilesOverride', () => {
  let workDir: string

  beforeAll(() => {
    workDir = createLintWorkDir('terminal-files', [
      "import { defineConfig } from 'oxlint'",
      "import typescript from '../configs/typescript.ts'",
      "import { createTerminalFilesOverride } from '../configs/overrides/index.ts'",
      '',
      "export default defineConfig({ extends: [typescript], overrides: [createTerminalFilesOverride(['tasks/**'])] })"
    ])
  })

  afterAll(() => {
    rmSync(workDir, { recursive: true, force: true })
  })

  it('passes a console.log in a file that talks to a terminal', () => {
    expect(
      lintFile(workDir, {
        rule: NO_CONSOLE,
        filename: 'tasks/seed.ts',
        code: "console.log('ready')\n"
      })
    ).toStrictEqual([])
  })
})

describe('node config', () => {
  let workDir: string

  beforeAll(() => {
    workDir = createLintWorkDir('node-config', [
      "import { defineConfig } from 'oxlint'",
      "import imports from '../configs/imports.ts'",
      "import node from '../configs/node.ts'",
      '',
      'export default defineConfig({ extends: [node, imports] })'
    ])
  })

  afterAll(() => {
    rmSync(workDir, { recursive: true, force: true })
  })

  it.each(['seed.ts', 'seed.tsx', 'seed.mts', 'seed.cts'])(
    'fails an import without its extension in %s, wherever the config stands',
    (filename) => {
      expect(
        lintFile(workDir, {
          rule: EXTENSIONS,
          filename,
          code: "import { time } from './time'\n\nexport const seed = time\n"
        })
      ).toStrictEqual([
        expect.objectContaining({ code: EXTENSIONS, severity: 'error' })
      ])
    }
  )
})
