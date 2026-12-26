import { RuleTester } from 'oxlint/plugins-dev'
import { functionalUpdate } from '../rules/functional-update'

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { lang: 'tsx' } }
})

ruleTester.run('functional-update', functionalUpdate, {
  valid: [
    'const [count, setCount] = React.useState(0)\nsetCount(total)',
    'const [count, setCount] = React.useState(0)\nsetCount(settings.count)'
  ],
  invalid: [
    {
      code: 'const [count, setCount] = React.useState(0)\nsetCount(count + 1)',
      errors: [{ messageId: 'functional' }]
    }
  ]
})
