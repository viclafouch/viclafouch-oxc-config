import { RuleTester } from 'oxlint/plugins-dev'
import { requireConfigReason } from '../rules/require-config-reason'

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { lang: 'ts' } }
})

ruleTester.run('require-config-reason', requireConfigReason, {
  valid: [
    {
      name: 'a config that adds nothing to the presets',
      code: 'export default defineConfig({ extends: [typescript, imports] })'
    },
    {
      name: 'a rule under its reason',
      code: "defineConfig({ rules: {\n// The app predates the folders\n'viclafouch/app-folders': 'off'\n} })"
    },
    {
      name: 'an override under its reason',
      code: "defineConfig({ overrides: [\n// React Email reads the default export\n{ files: ['emails/**'], rules: { 'import/no-default-export': 'off' } }\n] })"
    },
    {
      name: 'an override that opens on its reason',
      code: "defineConfig({ overrides: [{\n// React Email reads the default export\nfiles: ['emails/**'], rules: { 'import/no-default-export': 'off' } }] })"
    },
    {
      name: 'a named override under its reason',
      code: "// React Email reads the default export\nconst EMAILS = {\nfiles: ['emails/**'], rules: { 'import/no-default-export': 'off' } } satisfies OxlintOverride"
    },
    {
      name: 'one reason for a whole list of ignored paths',
      code: "defineConfig({\n// Written by the tools\nignorePatterns: ['a.gen.ts', 'b.gen.ts'] })"
    },
    {
      name: 'the ignored paths of the shared config',
      code: "defineConfig({ ignorePatterns: [...oxfmtConfig.ignorePatterns,\n// Written by TanStack Router\n'src/routeTree.gen.ts'] })"
    },
    {
      name: 'a constant of ignored paths under its reason',
      code: "// Written by the tools\nconst IGNORED = ['a/**', 'b/**']\ndefineConfig({ ignorePatterns: IGNORED })"
    },
    {
      name: 'ignored paths spread under their reason',
      code: "const IGNORED = ['a/**', 'b/**']\ndefineConfig({ ignorePatterns: [\n// Written by the tools\n...IGNORED] })"
    },
    {
      name: 'a files key that belongs to no override',
      code: "export const manifest = { name: 'app', files: ['dist'] }"
    },
    {
      name: 'the rules of another config',
      code: 'defineConfig({ rules: { ...next.rules } })'
    },
    {
      name: 'a reason that names an oxlint plugin',
      code: "defineConfig({ rules: {\n// oxlint-plugin-react-doctor reports it\n'react/no-danger': 'off' } })"
    },
    {
      name: 'a reason above a directive',
      code: "defineConfig({ rules: {\n// The CLI prints\n// oxlint-disable-next-line no-magic-numbers -- the limit of the host\n'max-lines': ['error', { max: 90 }] } })"
    },
    {
      name: 'the rules that a plugin implements',
      code: "export default definePlugin({ meta: { name: 'app' }, rules: { 'no-foo': noFoo } })"
    },
    {
      name: 'an override that spreads its files, under its reason',
      code: "defineConfig({ overrides: [\n// React Email reads the default export\n{ ...EMAILS, rules: { 'import/no-default-export': 'off' } }] })"
    },
    {
      name: 'an override that opens on its reason, then a spread',
      code: "defineConfig({ overrides: [{\n// React Email reads the default export\n...EMAILS, rules: { 'import/no-default-export': 'off' } }] })"
    },
    {
      name: 'an exported constant under its reason',
      code: "// React Email reads the default export\nexport const EMAILS = { files: ['emails/**'], rules: { 'import/no-default-export': 'off' } } as const satisfies OxlintOverride"
    },
    {
      name: 'an override that a function returns under its reason',
      code: "function exemptEmails() {\n// React Email reads the default export\nreturn { files: ['emails/**'], rules: { 'import/no-default-export': 'off' } }\n}"
    }
  ],
  invalid: [
    {
      name: 'an Oxfmt override alone',
      code: "defineConfig({ overrides: [{ files: ['*.json'], options: { printWidth: 200 } }] })",
      errors: [{ messageId: 'missingReason', data: { name: 'override' } }]
    },
    {
      name: 'a rule alone, in an object with a type',
      code: "defineConfig({ rules: { 'no-console': 'off' } satisfies Rules })",
      errors: [{ messageId: 'missingReason', data: { name: "'no-console'" } }]
    },
    {
      name: 'a rule alone, in a constant',
      code: "const RULES = { 'no-console': 'off' }\ndefineConfig({ rules: { ...RULES } })",
      errors: [{ messageId: 'missingReason', data: { name: "'no-console'" } }]
    },
    {
      name: 'a constant that two configs share, once',
      code: "const RULES = { 'no-console': 'off' }\nexport const a = { rules: RULES }\nexport const b = { rules: { ...RULES } }",
      errors: [{ messageId: 'missingReason', data: { name: "'no-console'" } }]
    },
    {
      name: 'a constant that spreads itself',
      code: "var RULES = { ...RULES, 'no-console': 'off' }\ndefineConfig({ rules: RULES })",
      errors: [{ messageId: 'missingReason', data: { name: "'no-console'" } }]
    },
    {
      name: 'an ignored path alone, in a constant',
      code: "const IGNORED = ['a/**'] as const\ndefineConfig({ ignorePatterns: IGNORED })",
      errors: [{ messageId: 'missingReason', data: { name: "'a/**'" } }]
    },
    {
      name: 'a rule alone',
      code: "defineConfig({ rules: { 'viclafouch/app-folders': 'off' } })",
      errors: [
        {
          messageId: 'missingReason',
          data: { name: "'viclafouch/app-folders'" }
        }
      ]
    },
    {
      name: 'a second rule under the reason of the first one',
      code: "defineConfig({ rules: {\n// The CLI prints\n'no-console': 'off',\n'max-lines': 'off'\n} })",
      errors: [{ messageId: 'missingReason', data: { name: "'max-lines'" } }]
    },
    {
      name: 'a comment at the end of the line before',
      code: "defineConfig({ rules: {\n// The CLI prints\n'no-console': 'off', // for now\n'max-lines': 'off'\n} })",
      errors: [{ messageId: 'missingReason', data: { name: "'max-lines'" } }]
    },
    {
      name: 'an empty comment',
      code: "defineConfig({ rules: {\n//\n'no-console': 'off'\n} })",
      errors: [{ messageId: 'missingReason', data: { name: "'no-console'" } }]
    },
    {
      name: 'an override alone',
      code: "defineConfig({ overrides: [{ files: ['emails/**'], rules: { 'import/no-default-export': 'off' } }] })",
      errors: [{ messageId: 'missingReason', data: { name: 'override' } }]
    },
    {
      name: 'an override under the reason of the config',
      code: "// The lint of the app\nexport default defineConfig({ overrides: [{ files: ['emails/**'], rules: { 'no-console': 'off' } }] })",
      errors: [{ messageId: 'missingReason', data: { name: 'override' } }]
    },
    {
      name: 'an ignored path alone',
      code: "defineConfig({ ignorePatterns: ['src/routeTree.gen.ts'] })",
      errors: [
        { messageId: 'missingReason', data: { name: "'src/routeTree.gen.ts'" } }
      ]
    }
  ]
})
