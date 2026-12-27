import { rmSync } from 'node:fs'
import type { OxlintConfig } from 'oxlint'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  hooks,
  imports,
  jsxA11y,
  next,
  node,
  paraglide,
  playwright,
  react,
  reactNative,
  storybook,
  tanstackQuery,
  tanstackStart,
  testingLibrary,
  turbo,
  typescript,
  vitest,
  vitestSharedGraph
} from '../index'
import { BAD_EXAMPLES, IMPORTED_FILES, type BadExample } from './bad-examples'
import { createLintWorkDir, lintFiles, type Diagnostic } from './lint-file'

type Preset = {
  file: string
  preset: OxlintConfig
  examples: Record<string, BadExample>
}

const PRESETS: readonly Preset[] = [
  { file: 'hooks', preset: hooks, examples: {} },
  { file: 'imports', preset: imports, examples: BAD_EXAMPLES.imports },
  { file: 'jsx-a11y', preset: jsxA11y, examples: BAD_EXAMPLES['jsx-a11y'] },
  { file: 'next', preset: next, examples: BAD_EXAMPLES.next },
  { file: 'node', preset: node, examples: BAD_EXAMPLES.node },
  { file: 'paraglide', preset: paraglide, examples: {} },
  { file: 'playwright', preset: playwright, examples: BAD_EXAMPLES.playwright },
  { file: 'react', preset: react, examples: BAD_EXAMPLES.react },
  {
    file: 'react-native',
    preset: reactNative,
    examples: BAD_EXAMPLES['react-native']
  },
  { file: 'storybook', preset: storybook, examples: {} },
  {
    file: 'tanstack-query',
    preset: tanstackQuery,
    examples: BAD_EXAMPLES['tanstack-query']
  },
  {
    file: 'tanstack-start',
    preset: tanstackStart,
    examples: BAD_EXAMPLES['tanstack-start']
  },
  {
    file: 'testing-library',
    preset: testingLibrary,
    examples: BAD_EXAMPLES['testing-library']
  },
  { file: 'turbo', preset: turbo, examples: {} },
  { file: 'typescript', preset: typescript, examples: BAD_EXAMPLES.typescript },
  { file: 'vitest', preset: vitest, examples: BAD_EXAMPLES.vitest },
  {
    file: 'vitest-shared-graph',
    preset: vitestSharedGraph,
    examples: BAD_EXAMPLES['vitest-shared-graph']
  }
]

const PRESETS_THAT_LOAD_THE_NATIVE_PLUGINS = [
  'typescript',
  'react',
  'jsx-a11y',
  'imports'
]

function listRulesWithOptions(preset: OxlintConfig) {
  const rules = [preset, ...(preset.overrides ?? [])].flatMap((config) => {
    return Object.entries(config.rules ?? {})
  })
  const rulesWithOptions = rules.filter(([, setting]) => {
    return Array.isArray(setting) && setting.length > 1
  })

  return [
    ...new Set(
      rulesWithOptions.map(([rule]) => {
        return rule
      })
    )
  ].toSorted()
}

function toDiagnosticCode(rule: string): string {
  const [plugin, name] = rule.split('/')

  return name === undefined ? `eslint(${rule})` : `${plugin}(${name})`
}

describe.each(PRESETS)('$file', ({ file, preset, examples }) => {
  const files = Object.entries(examples).map(
    ([rule, { code, filename }], index) => {
      return { rule, code, filename: filename ?? `src/example-${index}.tsx` }
    }
  )
  let workDir: string
  let diagnostics: Diagnostic[]

  beforeAll(() => {
    const presets = [
      ...PRESETS_THAT_LOAD_THE_NATIVE_PLUGINS.filter((name) => {
        return name !== file
      }),
      file
    ]
    const presetImports = presets.map((name, index) => {
      return `import preset${index} from '../configs/${name}.ts'`
    })
    const presetNames = presets.map((_, index) => {
      return `preset${index}`
    })
    workDir = createLintWorkDir(`options-${file}`, [
      "import { defineConfig } from 'oxlint'",
      ...presetImports,
      '',
      `export default defineConfig({ extends: [${presetNames.join(', ')}] })`
    ])
    diagnostics = lintFiles(workDir, [...IMPORTED_FILES, ...files])
  })

  afterAll(() => {
    rmSync(workDir, { recursive: true, force: true })
  })

  it('has a bad example for each rule with options: add a missing one to bad-examples.ts', () => {
    expect(Object.keys(examples).toSorted()).toStrictEqual(
      listRulesWithOptions(preset)
    )
  })

  it.each(files)('$rule still reports', ({ rule, filename }) => {
    expect(diagnostics).toContainEqual(
      expect.objectContaining({ code: toDiagnosticCode(rule), filename })
    )
  })
})
