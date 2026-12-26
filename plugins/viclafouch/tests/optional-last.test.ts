import { RuleTester } from 'oxlint/plugins-dev'
import { optionalLast } from '../rules/optional-last'

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { lang: 'tsx' } }
})

ruleTester.run('optional-last', optionalLast, {
  valid: [
    'type ButtonProps = { label: string; isActive?: boolean }',
    'type Settings = { isActive?: boolean; label: string }'
  ],
  invalid: [
    {
      code: 'type ButtonProps = { isActive?: boolean; label: string }',
      errors: [{ messageId: 'optional' }]
    },
    {
      code: 'type SendParams = { cc?: string; to: string }',
      errors: [{ messageId: 'optional' }]
    }
  ]
})
