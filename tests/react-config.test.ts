import { rmSync } from 'node:fs'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createLintWorkDir, lintFile } from './lint-file'

const COMPONENT_PROPS_NAME = 'viclafouch(component-props-name)'
const NO_CONTEXT_PROVIDER = 'viclafouch(no-context-provider)'
const NO_FORWARD_REF = 'viclafouch(no-forward-ref)'
const NO_LEAKED_RENDER = 'viclafouch(no-leaked-render)'
const RESTRICTED_TYPES = 'typescript(no-restricted-types)'

describe('react config', () => {
  let workDir: string

  beforeAll(() => {
    workDir = createLintWorkDir('react-config', [
      "import { defineConfig } from 'oxlint'",
      "import react from '../configs/react.ts'",
      '',
      'export default defineConfig({ extends: [react] })'
    ])
  })

  afterAll(() => {
    rmSync(workDir, { recursive: true, force: true })
  })

  describe('component props name', () => {
    it('fails a .tsx component typed with a bare Props', () => {
      const diagnostics = lintFile(workDir, {
        rule: COMPONENT_PROPS_NAME,
        filename: 'bare-props.tsx',
        code: 'export const Button = ({ label }: Props) => <button>{label}</button>\n'
      })

      expect(diagnostics).toStrictEqual([
        expect.objectContaining({
          code: COMPONENT_PROPS_NAME,
          severity: 'error'
        })
      ])
    })

    it('ignores a .ts file', () => {
      const diagnostics = lintFile(workDir, {
        rule: COMPONENT_PROPS_NAME,
        filename: 'bare-props.ts',
        code: 'export const Button = ({ label }: Props) => label\n'
      })

      expect(diagnostics).toStrictEqual([])
    })
  })

  describe('component types', () => {
    it('fails a .tsx component typed through FC', () => {
      const diagnostics = lintFile(workDir, {
        rule: RESTRICTED_TYPES,
        filename: 'function-component.tsx',
        code: 'export const Rating: React.FC<RatingProps> = ({ value }) => <span>{value}</span>\n'
      })

      expect(diagnostics).toStrictEqual([
        expect.objectContaining({ code: RESTRICTED_TYPES, severity: 'error' })
      ])
    })
  })

  describe('no context provider', () => {
    it('fails a context rendered through its Provider', () => {
      const diagnostics = lintFile(workDir, {
        rule: NO_CONTEXT_PROVIDER,
        filename: 'context-provider.tsx',
        code: 'export const App = () => <ThemeContext.Provider value={theme}><Page /></ThemeContext.Provider>\n'
      })

      expect(diagnostics).toStrictEqual([
        expect.objectContaining({
          code: NO_CONTEXT_PROVIDER,
          severity: 'error'
        })
      ])
    })
  })

  describe('no forward ref', () => {
    it('fails the named import of forwardRef', () => {
      const diagnostics = lintFile(workDir, {
        rule: NO_FORWARD_REF,
        filename: 'named-forward-ref.tsx',
        code: "import { forwardRef } from 'react'\nexport const Input = forwardRef(render)\n"
      })

      expect(diagnostics).toStrictEqual([
        expect.objectContaining({ code: NO_FORWARD_REF, severity: 'error' })
      ])
    })
  })

  describe('no leaked render', () => {
    it('fails an element rendered with &&', () => {
      const diagnostics = lintFile(workDir, {
        rule: NO_LEAKED_RENDER,
        filename: 'leaked-render.tsx',
        code: 'export const Page = () => <div>{isOpen && <Modal />}</div>\n'
      })

      expect(diagnostics).toStrictEqual([
        expect.objectContaining({ code: NO_LEAKED_RENDER, severity: 'error' })
      ])
    })
  })
})
