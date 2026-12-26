import { RuleTester } from 'oxlint/plugins-dev'
import { noJavascript } from '../rules/no-javascript'

const ruleTester = new RuleTester()

const CODE = 'const time = 1'

const VALID_FILES = ['time.ts']

const INVALID_FILES = ['time.jsx', 'time.mjs', 'time.cjs']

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
