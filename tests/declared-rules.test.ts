import { execFileSync } from 'node:child_process'
import type { OxlintConfig, OxlintOverride } from 'oxlint'
import { beforeAll, describe, expect, it } from 'vitest'
import {
  hooks,
  imports,
  jsxA11y,
  next,
  react,
  typescript,
  vitest
} from '../index'

type NativeRule = { scope: string; value: string }

function listConfigs(): (OxlintConfig | OxlintOverride)[] {
  const presets: OxlintConfig[] = [
    typescript,
    react,
    hooks,
    jsxA11y,
    next,
    imports,
    vitest
  ]

  return presets.flatMap((preset) => {
    return [preset, ...(preset.overrides ?? [])]
  })
}

const PLUGINS_WITHOUT_A_PRESET = ['eslint', 'oxc'] as const

const RULES_OUTPUT_MAX_BYTES = 10_000_000

function toScope(plugin: string): string {
  return plugin.replace('@typescript-eslint', 'typescript').replace('-', '_')
}

function matchIsNativeRule(rule: unknown): rule is NativeRule {
  return (
    typeof rule === 'object' &&
    rule !== null &&
    'scope' in rule &&
    typeof rule.scope === 'string' &&
    'value' in rule &&
    typeof rule.value === 'string'
  )
}

function listLoadedScopes(): string[] {
  const plugins = listConfigs().flatMap((config) => {
    return config.plugins ?? []
  })

  return [
    ...new Set([...PLUGINS_WITHOUT_A_PRESET, ...plugins].map(toScope))
  ].toSorted()
}

function listNativeRules(): NativeRule[] {
  const rules: unknown = JSON.parse(
    execFileSync('oxlint', ['--rules', '--format=json'], {
      encoding: 'utf8',
      maxBuffer: RULES_OUTPUT_MAX_BYTES
    })
  )

  if (!Array.isArray(rules) || !rules.every(matchIsNativeRule)) {
    throw new TypeError('oxlint --rules changed its JSON output')
  }

  return rules
}

function listDeclaredRules(): Set<string> {
  const names = listConfigs().flatMap((config) => {
    return Object.keys(config.rules ?? {})
  })

  return new Set(
    names.map((name) => {
      const [plugin, rule] = name.split('/')

      return rule === undefined || plugin === undefined
        ? `eslint/${name}`
        : `${toScope(plugin)}/${rule}`
    })
  )
}

describe('rules of the native plugins that a preset loads', () => {
  let nativeRules: NativeRule[]
  let declaredRules: Set<string>

  beforeAll(() => {
    nativeRules = listNativeRules()
    declaredRules = listDeclaredRules()
  })

  it.each(listLoadedScopes())(
    'declares each %s rule at error or off: add a missing one to configs/',
    (scope) => {
      const rulesOfScope = nativeRules.filter((rule) => {
        return rule.scope === scope
      })
      const undeclaredRules = rulesOfScope.filter((rule) => {
        return !declaredRules.has(`${scope}/${rule.value}`)
      })

      expect(rulesOfScope).not.toHaveLength(0)
      expect(undeclaredRules).toStrictEqual([])
    }
  )
})
