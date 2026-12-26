import { RuleTester } from 'oxlint/plugins-dev'
import { commentPolicy } from '../rules/comment-policy'

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { lang: 'tsx' } }
})

ruleTester.run('comment-policy', commentPolicy, {
  valid: [
    '// oxlint-disable-next-line no-await-in-loop -- the polling is sequential\nawait poll()',
    "/* oxlint-disable no-console */\nconsole.log('done')",
    '// @ts-expect-error the library types are wrong\nlibrary.call()',
    '/// <reference types="vite/client" />',
    {
      name: 'a comment where the option allows it',
      code: '// the host runs the type check\nexport default {}',
      options: [{ allowComments: true }]
    }
  ],
  invalid: [
    {
      code: '// read the cookie\nreadCookie()',
      errors: [{ messageId: 'comment' }]
    },
    {
      code: '/* oxlint-disable no-await-in-loop */\nawait poll()',
      errors: [{ messageId: 'fileLevelDisable' }]
    },
    {
      name: 'a disable for the whole file, where the option allows a comment',
      code: '/* oxlint-disable no-await-in-loop */\nawait poll()',
      options: [{ allowComments: true }],
      errors: [{ messageId: 'fileLevelDisable' }]
    }
  ]
})
