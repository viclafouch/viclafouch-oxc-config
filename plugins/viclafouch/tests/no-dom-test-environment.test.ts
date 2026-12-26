import { RuleTester } from 'oxlint/plugins-dev'
import { noDomTestEnvironment } from '../rules/no-dom-test-environment'

const ruleTester = new RuleTester()

const PRAGMA = ['@vitest', 'environment'].join('-')

ruleTester.run('no-dom-test-environment', noDomTestEnvironment, {
  valid: [
    {
      name: 'a package whose name starts with jsdom',
      code: "import { setup } from 'jsdom-testing-mocks'"
    },
    {
      name: 'the pragma name in a string',
      code: `const label = '${PRAGMA}'`
    }
  ],
  invalid: [
    {
      name: 'a node pragma',
      code: `// ${PRAGMA} node\nimport { sum } from './sum'`,
      errors: [{ messageId: 'domEnvironment', line: 1 }]
    },
    {
      name: 'an import of a happy-dom subpath',
      code: "import { Window } from 'happy-dom/lib/window'",
      errors: [{ messageId: 'domEnvironment' }]
    },
    {
      name: 'a dynamic import of jsdom',
      code: "const { JSDOM } = await import('jsdom')",
      errors: [{ messageId: 'domEnvironment' }]
    },
    {
      name: 'a require of happy-dom',
      code: "const { Window } = require('happy-dom')",
      errors: [{ messageId: 'domEnvironment' }]
    },
    {
      name: 'an import-equals require of jsdom',
      filename: 'setup.ts',
      code: "import jsdom = require('jsdom')",
      errors: [{ messageId: 'domEnvironment' }]
    },
    {
      name: 'a re-export of jsdom',
      code: "export { JSDOM } from 'jsdom'",
      errors: [{ messageId: 'domEnvironment' }]
    }
  ]
})
