import { RuleTester } from 'oxlint/plugins-dev'
import { describe, it } from 'vitest'
import { noJavascript } from '../rules/no-javascript'

// oxlint-disable-next-line typescript/strict-void-return -- the oxlint RuleTester docs assign the vitest describe as is
RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester()

const CODE = 'const time = 1'

const VALID_FILES = ['time.ts', 'time.tsx', 'time.mts', 'time.cts', 'js.ts']

const INVALID_FILES = ['time.js', 'time.jsx', 'time.mjs', 'time.cjs']

ruleTester.run('no-javascript', noJavascript, {
  valid: VALID_FILES.map((filename) => {
    return { name: filename, filename: `/app/src/${filename}`, code: CODE }
  }),
  invalid: INVALID_FILES.map((filename) => {
    return {
      name: filename,
      filename: `/app/src/${filename}`,
      code: CODE,
      errors: [{ messageId: 'noJavascript' }]
    }
  })
})
