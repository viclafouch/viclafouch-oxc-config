import { RuleTester } from 'oxlint/plugins-dev'
import { describe, it } from 'vitest'
import { requireSuppressionReason } from '../rules/require-suppression-reason'

// oxlint-disable-next-line typescript/strict-void-return -- the oxlint RuleTester docs assign the vitest describe as is
RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester()

ruleTester.run('require-suppression-reason', requireSuppressionReason, {
  valid: [
    {
      name: 'a next-line directive with its reason',
      code: '// oxlint-disable-next-line no-console -- the CLI prints its report\nconsole.log(report)'
    },
    {
      name: 'an enable directive, which suppresses nothing',
      code: '/* oxlint-disable no-console -- the CLI prints its report */\nconsole.log(report)\n/* oxlint-enable no-console */'
    }
  ],
  invalid: [
    {
      name: 'a next-line directive without a reason',
      code: '// oxlint-disable-next-line no-console\nconsole.log(report)',
      errors: [{ messageId: 'missingReason', line: 1 }]
    },
    {
      name: 'a directive with an empty reason',
      code: '// oxlint-disable-next-line no-console --   \nconsole.log(report)',
      errors: [{ messageId: 'missingReason', line: 1 }]
    }
  ]
})
