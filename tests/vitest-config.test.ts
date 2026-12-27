import { rmSync } from 'node:fs'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { createLintWorkDir, lintFile } from './lint-file'

const PREFER_TO_BE = 'vitest(prefer-to-be)'
const NO_STANDALONE_EXPECT = 'vitest(no-standalone-expect)'
const VALID_EXPECT = 'vitest(valid-expect)'
const REQUIRE_HOOK = 'vitest(require-hook)'
const NO_WALL_CLOCK = 'viclafouch(no-wall-clock-in-tests)'

const TOP_LEVEL_CALL = "import { run } from 'node:test'\n\nrun()\n"
const WALL_CLOCK_READING = 'export const startedAt = Date.now()\n'
const LOOSE_ASSERTION =
  "import { expect, it } from 'vitest'\n\nit('adds', () => {\n  expect(1 + 1).toEqual(2)\n})\n"

const createEvalSuite = (assertion: string) => {
  return [
    "import { expect } from 'vitest'",
    "import { describeEval } from 'vitest-evals'",
    "import { refundHarness } from './refund-harness.ts'",
    '',
    "describeEval('refund agent', { harness: refundHarness }, (it) => {",
    "  it('approves an invoice', async ({ run }) => {",
    "    const result = await run('Refund invoice inv_123')",
    '',
    `    ${assertion}`,
    '  })',
    '})',
    ''
  ].join('\n')
}

describe('vitest config', () => {
  let workDir: string

  beforeAll(() => {
    workDir = createLintWorkDir('vitest-config', [
      "import { defineConfig } from 'oxlint'",
      "import vitest from '../configs/vitest.ts'",
      '',
      'export default defineConfig({ extends: [vitest] })'
    ])
  })

  afterAll(() => {
    rmSync(workDir, { recursive: true, force: true })
  })

  it.each(['sum.fixture.ts', 'sum.eval.ts', 'tests/sum.ts'])(
    'checks the test file %s',
    (filename) => {
      const diagnostics = lintFile(workDir, {
        rule: PREFER_TO_BE,
        filename,
        code: LOOSE_ASSERTION
      })

      expect(diagnostics).toStrictEqual([
        expect.objectContaining({ code: PREFER_TO_BE, severity: 'error' })
      ])
    }
  )

  it.each(['tests/home.spec.tsx'])(
    'leaves the Playwright spec %s to the playwright config',
    (filename) => {
      const diagnostics = lintFile(workDir, {
        rule: NO_WALL_CLOCK,
        filename,
        code: WALL_CLOCK_READING
      })

      expect(diagnostics).toStrictEqual([])
    }
  )

  it.each(['refund.eval.ts', 'refund.test.ts'])(
    'accepts the describeEval suite of %s',
    (filename) => {
      const code = createEvalSuite("expect(result.output).toBe('approved')")

      expect(
        [REQUIRE_HOOK, NO_STANDALONE_EXPECT].flatMap((rule) => {
          return lintFile(workDir, { rule, filename, code })
        })
      ).toStrictEqual([])
    }
  )

  it('fails an expect() with no matcher in an eval suite', () => {
    const diagnostics = lintFile(workDir, {
      rule: VALID_EXPECT,
      filename: 'refund.eval.ts',
      code: createEvalSuite('expect(result.output)')
    })

    expect(diagnostics).toStrictEqual([
      expect.objectContaining({ code: VALID_EXPECT, severity: 'error' })
    ])
  })

  it('fails an expect() outside a test in an eval suite', () => {
    const diagnostics = lintFile(workDir, {
      rule: NO_STANDALONE_EXPECT,
      filename: 'refund.eval.ts',
      code: "import { expect } from 'vitest'\nimport { describeEval } from 'vitest-evals'\n\ndescribeEval('refund agent', {}, () => {\n  expect(1 + 1).toBe(2)\n})\n"
    })

    expect(diagnostics).toStrictEqual([
      expect.objectContaining({ code: NO_STANDALONE_EXPECT, severity: 'error' })
    ])
  })

  it('leaves the top-level call of a script alone', () => {
    const diagnostics = lintFile(workDir, {
      rule: REQUIRE_HOOK,
      filename: 'cli.ts',
      code: TOP_LEVEL_CALL
    })

    expect(diagnostics).toStrictEqual([])
  })

  it('fails a wall clock reading in a test file', () => {
    const diagnostics = lintFile(workDir, {
      rule: NO_WALL_CLOCK,
      filename: 'clock.test.ts',
      code: WALL_CLOCK_READING
    })

    expect(diagnostics).toStrictEqual([
      expect.objectContaining({ code: NO_WALL_CLOCK, severity: 'error' })
    ])
  })

  it('fails the top-level call of a test file', () => {
    const diagnostics = lintFile(workDir, {
      rule: REQUIRE_HOOK,
      filename: 'cli.test.ts',
      code: TOP_LEVEL_CALL
    })

    expect(diagnostics).toStrictEqual([
      expect.objectContaining({ code: REQUIRE_HOOK, severity: 'error' })
    ])
  })
})
