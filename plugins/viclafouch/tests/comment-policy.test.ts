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
    '// WORKAROUND(https://crbug.com/576472301): Chrome replays the end of the last video. Delete it once the flag is on\nconst FLUSH_MS = 150',
    '/*\n * WORKAROUND(https://crbug.com/576472301): Chrome replays the end of the last video.\n * Delete it once the flag is on.\n */\nconst FLUSH_MS = 150',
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
      name: 'a workaround without the report of its bug',
      code: '// WORKAROUND: Chrome replays the end of the last video\nconst FLUSH_MS = 150',
      errors: [{ messageId: 'comment' }]
    },
    {
      name: 'the second line of a workaround, outside its block',
      code: '// WORKAROUND(https://crbug.com/576472301): Chrome replays the end of the last video.\n// Delete it once the flag is on\nconst FLUSH_MS = 150',
      errors: [{ messageId: 'comment', line: 2 }]
    },
    {
      name: 'a workaround without its reason',
      code: '/*\n * WORKAROUND(https://crbug.com/576472301):\n *\n */\nconst FLUSH_MS = 150',
      errors: [{ messageId: 'comment' }]
    },
    {
      name: 'a comment that only names a workaround',
      code: '// see WORKAROUND(https://crbug.com/576472301): the flush\nconst FLUSH_MS = 150',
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
