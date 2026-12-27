import type { OxlintConfig } from 'oxlint'
import { E2E_FILES } from './globs/index.ts'

/**
 * Playwright e2e testing rules, on the files of `E2E_FILES`.
 * Requires `eslint-plugin-playwright` as a peer dependency.
 *
 * @example
 * ```ts
 * extends: [typescript, imports, vitest, playwright]
 * ```
 */
export default {
  jsPlugins: ['eslint-plugin-playwright'],
  overrides: [
    {
      // Playwright rules apply to the specs of E2E_FILES only, so a Vitest test keeps the vitest config
      files: [...E2E_FILES],
      rules: {
        // Enforce consistent spacing between test blocks
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/consistent-spacing-between-blocks.md
        'playwright/consistent-spacing-between-blocks': 'error',

        // Enforce an assertion in each test body: a helper named expect* counts as one
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/expect-expect.md
        'playwright/expect-expect': [
          'error',
          { assertFunctionPatterns: ['^expect[A-Z]'] }
        ],

        // Enforce a maximum depth to nested describe calls
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/max-nested-describe.md
        'playwright/max-nested-describe': ['error', { max: 3 }],

        // Enforce Playwright APIs to be awaited
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/missing-playwright-await.md
        'playwright/missing-playwright-await': [
          'error',
          { includePageLocatorMethods: true }
        ],

        // Disallow calling expect conditionally
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-conditional-expect.md
        'playwright/no-conditional-expect': 'error',

        // Disallow conditional logic in tests
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-conditional-in-test.md
        'playwright/no-conditional-in-test': 'error',

        // Disallow duplicate setup and teardown hooks
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-duplicate-hooks.md
        'playwright/no-duplicate-hooks': 'error',

        // Disallow multiple test.slow() calls in the same test
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-duplicate-slow.md
        'playwright/no-duplicate-slow': 'error',

        // Disallow usage of element handles
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-element-handle.md
        'playwright/no-element-handle': 'error',

        // Disallow usage of page.$eval() and page.$$eval()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-eval.md
        'playwright/no-eval': 'error',

        // Disallow usage of .only annotation
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-focused-test.md
        'playwright/no-focused-test': 'error',

        // Disallow usage of the { force: true } option
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-force-option.md
        'playwright/no-force-option': 'error',

        // Disallow nested test.step() methods
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-nested-step.md
        'playwright/no-nested-step': 'error',

        // Disallow usage of the networkidle option
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-networkidle.md
        'playwright/no-networkidle': 'error',

        // Disallow using page.pause()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-page-pause.md
        'playwright/no-page-pause': 'error',

        // Disallow usage of the .skip annotation
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-skipped-test.md
        'playwright/no-skipped-test': ['error', { disallowFixme: true }],

        // Disallow using expect outside of test blocks
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-standalone-expect.md
        'playwright/no-standalone-expect': 'error',

        // Prevent unsafe variable references in page.evaluate()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-unsafe-references.md
        'playwright/no-unsafe-references': 'error',

        // Disallow unused locators
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-unused-locators.md
        'playwright/no-unused-locators': 'error',

        // Disallow unnecessary awaits for Playwright methods
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-useless-await.md
        'playwright/no-useless-await': 'error',

        // Disallow usage of not matchers when a specific matcher exists
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-useless-not.md
        'playwright/no-useless-not': 'error',

        // Disallow usage of page.waitForNavigation()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-wait-for-navigation.md
        'playwright/no-wait-for-navigation': 'error',

        // Disallow usage of page.waitForSelector()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-wait-for-selector.md
        'playwright/no-wait-for-selector': 'error',

        // Disallow usage of page.waitForTimeout()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-wait-for-timeout.md
        'playwright/no-wait-for-timeout': 'error',

        // Prefer having hooks in a consistent order
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/prefer-hooks-in-order.md
        'playwright/prefer-hooks-in-order': 'error',

        // Suggest having hooks before any test cases
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/prefer-hooks-on-top.md
        'playwright/prefer-hooks-on-top': 'error',

        // Suggest locators over page methods
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/prefer-locator.md
        'playwright/prefer-locator': 'error',

        // Suggest using toHaveCount()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/prefer-to-have-count.md
        'playwright/prefer-to-have-count': 'error',

        // Suggest using toHaveLength()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/prefer-to-have-length.md
        'playwright/prefer-to-have-length': 'error',

        // Suggest using web first assertions
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/prefer-web-first-assertions.md
        'playwright/prefer-web-first-assertions': 'error',

        // Enforce valid describe() callback
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/valid-describe-callback.md
        'playwright/valid-describe-callback': 'error',

        // Require promises that have expectations in their chain to be valid
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/valid-expect-in-promise.md
        'playwright/valid-expect-in-promise': 'error',

        // Enforce valid expect() usage
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/valid-expect.md
        'playwright/valid-expect': 'error',

        // Enforce valid tag format in test blocks
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/valid-test-tags.md
        'playwright/valid-test-tags': 'error',

        // Enforce valid titles
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/valid-title.md
        'playwright/valid-title': 'error',

        // Enforce a maximum number of assertion calls in a test body
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/max-expects.md
        'playwright/max-expects': 'error',

        // Disallow commented out tests
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-commented-out-tests.md
        'playwright/no-commented-out-tests': 'error',

        // Disallow usage of first(), last(), and nth() methods
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-nth-methods.md
        'playwright/no-nth-methods': 'error',

        // Disallow using raw locators
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-raw-locators.md
        'playwright/no-raw-locators': 'error',

        // Disallow usage of the .slow annotation
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-slowed-test.md
        'playwright/no-slowed-test': 'error',

        // Suggest using the built-in comparison matchers
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/prefer-comparison-matcher.md
        'playwright/prefer-comparison-matcher': 'error',

        // Suggest using the built-in equality matchers
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/prefer-equality-matcher.md
        'playwright/prefer-equality-matcher': 'error',

        // Enforce lowercase test names
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/prefer-lowercase-title.md
        'playwright/prefer-lowercase-title': 'error',

        // Suggest built-in locators over page.locator()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/prefer-native-locators.md
        'playwright/prefer-native-locators': 'error',

        // Suggest using toStrictEqual()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/prefer-strict-equal.md
        'playwright/prefer-strict-equal': 'error',

        // Suggest using toBe()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/prefer-to-be.md
        'playwright/prefer-to-be': 'error',

        // Suggest using toContain()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/prefer-to-contain.md
        'playwright/prefer-to-contain': 'error',

        // Require setup and teardown code to be within a hook
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/require-hook.md
        'playwright/require-hook': 'error',

        // Require a message for toThrow()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/require-to-throw-message.md
        'playwright/require-to-throw-message': 'error',

        // Require test cases and hooks to be inside a test.describe block
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/require-top-level-describe.md
        'playwright/require-top-level-describe': 'error',

        // Disallow using getByTitle()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-get-by-title.md
        'playwright/no-get-by-title': 'off',

        // Disallow setup and teardown hooks
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-hooks.md
        'playwright/no-hooks': 'off',

        // Require assertions to use expect.soft()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/require-soft-assertions.md
        'playwright/require-soft-assertions': 'off',

        // Require test blocks to have tags
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/require-tags.md
        'playwright/require-tags': 'off',

        // Require a timeout option for toPass()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/require-to-pass-timeout.md
        'playwright/require-to-pass-timeout': 'error',

        // Disallow specific locator methods
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-restricted-locators.md
        'playwright/no-restricted-locators': 'off',

        // Disallow specific matchers & modifiers: no list to give it
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-restricted-matchers.md
        'playwright/no-restricted-matchers': 'off',

        // Disallow specific roles in getByRole()
        // https://github.com/playwright-community/eslint-plugin-playwright/blob/main/docs/rules/no-restricted-roles.md
        'playwright/no-restricted-roles': 'off',

        // Disallow the timeout option on an action: set the timeouts once in playwright.config.ts
        // https://github.com/mskelton/eslint-plugin-playwright/blob/main/docs/rules/no-action-timeout.md
        'playwright/no-action-timeout': 'error',

        // Disallow an export in a test file
        // https://github.com/mskelton/eslint-plugin-playwright/blob/main/docs/rules/no-export.md
        'playwright/no-export': 'error',

        // Disallow two tests with the same title
        // https://github.com/mskelton/eslint-plugin-playwright/blob/main/docs/rules/no-identical-title.md
        'playwright/no-identical-title': 'error',

        // Repeats no-magic-numbers, which already reports a timeout written as a number
        // https://github.com/mskelton/eslint-plugin-playwright/blob/main/docs/rules/no-magic-timeouts.md
        'playwright/no-magic-timeouts': 'off',

        // A parameterized title in a loop needs a template literal
        // https://github.com/mskelton/eslint-plugin-playwright/blob/main/docs/rules/no-template-literal-title.md
        'playwright/no-template-literal-title': 'off',

        // Disallow a return statement in a test
        // https://github.com/mskelton/eslint-plugin-playwright/blob/main/docs/rules/no-test-return-statement.md
        'playwright/no-test-return-statement': 'error',

        // Disallow an assertion on a Locator that can never fail
        // https://github.com/mskelton/eslint-plugin-playwright/blob/main/docs/rules/no-unnecessary-assertions.md
        'playwright/no-unnecessary-assertions': 'error',

        // Playwright/expect-expect already requires an assertion, and a final cleanup step is legitimate
        // https://github.com/mskelton/eslint-plugin-playwright/blob/main/docs/rules/prefer-ending-with-an-expect.md
        'playwright/prefer-ending-with-an-expect': 'off',

        // Require a reason on test.skip() and test.fixme()
        // https://github.com/mskelton/eslint-plugin-playwright/blob/main/docs/rules/require-annotation-reason.md
        'playwright/require-annotation-reason': 'error',

        // A fixture with no dependency needs an empty pattern: async ({}, provide) => {}
        // https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-empty-pattern.md
        'no-empty-pattern': 'off'
      }
    }
  ]
} satisfies OxlintConfig
