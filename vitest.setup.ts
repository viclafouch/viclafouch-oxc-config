import { RuleTester } from 'oxlint/plugins-dev'
import { describe, it } from 'vitest'

RuleTester.describe = (name, runTests) => {
  describe(name, () => {
    runTests()
  })
}

RuleTester.it = it
