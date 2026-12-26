import { RuleTester } from 'oxlint/plugins-dev'
import { destructureInSignature } from '../rules/destructure-in-signature'

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { lang: 'tsx' } }
})

ruleTester.run('destructure-in-signature', destructureInSignature, {
  valid: [
    'const build = (params: BuildParams) => { const { name } = other; return name }',
    'const build = (params: BuildParams) => { const { name } = params; return save(params, name) }'
  ],
  invalid: [
    {
      code: 'const build = (params: BuildParams) => { const { name } = params; const { size } = params; return name + size }',
      errors: [{ messageId: 'destructure' }, { messageId: 'destructure' }]
    }
  ]
})
