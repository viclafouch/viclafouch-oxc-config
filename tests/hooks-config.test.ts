import { rmSync } from 'node:fs'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createLintWorkDir, lintFile } from './lint-file'

const NO_NOOP_SUBSCRIBE = 'viclafouch(no-noop-subscribe)'

describe('hooks config', () => {
  let workDir: string

  beforeAll(() => {
    workDir = createLintWorkDir('hooks-config', [
      "import { defineConfig } from 'oxlint'",
      "import hooks from '../configs/hooks.ts'",
      '',
      'export default defineConfig({ extends: [hooks] })'
    ])
  })

  afterAll(() => {
    rmSync(workDir, { recursive: true, force: true })
  })

  describe('no-op subscribe', () => {
    it('fails a useSyncExternalStore with a no-op subscribe', () => {
      const diagnostics = lintFile(workDir, {
        rule: NO_NOOP_SUBSCRIBE,
        filename: 'use-is-mac.ts',
        code: [
          "import { useSyncExternalStore } from 'react'",
          '',
          'const subscribeToNothing = () => {',
          '  return () => {}',
          '}',
          '',
          'export const useIsMac = () => {',
          '  return useSyncExternalStore(',
          '    subscribeToNothing,',
          "    () => navigator.userAgent.includes('Mac'),",
          '    () => false',
          '  )',
          '}',
          ''
        ].join('\n')
      })

      expect(diagnostics).toStrictEqual([
        expect.objectContaining({
          code: NO_NOOP_SUBSCRIBE,
          severity: 'error'
        })
      ])
    })
  })
})
