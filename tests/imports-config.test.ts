import { rmSync } from 'node:fs'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createLintWorkDir, lintFile } from './lint-file'

const NO_UNASSIGNED_IMPORT = 'import(no-unassigned-import)'
const EXTENSIONS = 'import(extensions)'

describe('imports config', () => {
  let workDir: string

  beforeAll(() => {
    workDir = createLintWorkDir('imports-config', [
      "import { defineConfig } from 'oxlint'",
      "import imports from '../configs/imports.ts'",
      '',
      'export default defineConfig({ extends: [imports] })'
    ])
  })

  afterAll(() => {
    rmSync(workDir, { recursive: true, force: true })
  })

  describe('no-unassigned-import', () => {
    it('fails an unassigned import of a module outside the allow list', () => {
      const diagnostics = lintFile(workDir, {
        rule: NO_UNASSIGNED_IMPORT,
        filename: 'polyfill.ts',
        code: "import 'core-js/stable'\n\nexport const IS_READY = true\n"
      })

      expect(diagnostics).toStrictEqual([
        expect.objectContaining({
          code: NO_UNASSIGNED_IMPORT,
          severity: 'error'
        })
      ])
    })
  })

  describe('extensions', () => {
    it('passes a worker script import with the url suffix of Vite', () => {
      const diagnostics = lintFile(workDir, {
        rule: EXTENSIONS,
        filename: 'player.ts',
        code: "import workerUrl from './hls.worker.js?url'\n\nexport const WORKER_URL = workerUrl\n"
      })

      expect(diagnostics).toStrictEqual([])
    })

    it('fails a script import that keeps its extension', () => {
      const diagnostics = lintFile(workDir, {
        rule: EXTENSIONS,
        filename: 'cart.ts',
        code: "import { formatPrice } from './price.js'\n\nexport const PRICE = formatPrice(1)\n"
      })

      expect(diagnostics).toStrictEqual([
        expect.objectContaining({ code: EXTENSIONS, severity: 'error' })
      ])
    })
  })
})
