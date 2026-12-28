export type BadExample = { code: string; filename?: string }

const REPEATED_LINE = 'export {}\n'
const MOST_LINES_OF_A_MODULE = 400
const LINES_OVER_THE_LIMIT_OF_A_FUNCTION = 251
const PATHS_OVER_THE_LIMIT_OF_A_FUNCTION = 21
const LINES_OVER_THE_LIMIT_OF_A_SNAPSHOT = 51
const LEVELS_OVER_THE_LIMIT = 4

const MODULES_OVER_THE_LIMIT_OF_A_BARREL = Array.from(
  { length: 11 },
  (_, index) => {
    return `module-${index}`
  }
)

const EXPORT_OF_MANY_MODULES = MODULES_OVER_THE_LIMIT_OF_A_BARREL.map(
  (name) => {
    return `export * from './${name}'\n`
  }
).join('')

export const IMPORTED_FILES = [
  {
    filename: 'src/time.ts',
    code: 'export type Time = { now: number }\nexport const time: Time = { now: 1 }\n'
  },
  ...MODULES_OVER_THE_LIMIT_OF_A_BARREL.map((name, index) => {
    return {
      filename: `src/${name}.ts`,
      code: `export const time${index} = ${index}\n`
    }
  })
] as const satisfies readonly Required<BadExample>[]

const nest = (depth: number, open: string, close: string) => {
  return `${open.repeat(depth)}${close.repeat(depth)}`
}

const inTest = (body: string) => {
  return `import { expect, it, vi } from 'vitest'\n\nit('adds', () => {\n  ${body}\n})\n`
}

export const BAD_EXAMPLES = {
  imports: {
    'import/first': {
      code: "import { time } from './time'\nimport { z } from 'zod'\n\nexport const used = [time, z]\n"
    },
    'import/no-duplicates': {
      code: "import { a } from './time'\nimport { b } from './time'\n\nexport const used = [a, b]\n"
    },
    'import/no-unassigned-import': { code: "import 'core-js/stable'\n" },
    'import/no-namespace': {
      code: "import * as time from './time'\n\nexport const used = time\n"
    },
    'import/extensions': {
      code: "import { time } from './time.js'\n\nexport const used = time\n"
    },
    'import/consistent-type-specifier-style': {
      code: "import { type Time } from './time'\n\nexport const used: Time[] = []\n"
    }
  },
  'jsx-a11y': {
    'jsx-a11y/control-has-associated-label': {
      code: 'export const Field = () => <input />\n'
    }
  },
  next: {
    'no-restricted-imports': {
      code: "import Head from 'next/head'\n\nexport const used = Head\n"
    },
    'jsx-a11y/anchor-is-valid': {
      code: 'export const Home = () => <a href="#">Home</a>\n'
    }
  },
  playwright: {
    'playwright/expect-expect': {
      code: "import { test } from '@playwright/test'\n\ntest('opens', async ({ page }) => {\n  await page.goto('/')\n})\n",
      filename: 'e2e/expect.spec.ts'
    },
    'playwright/max-nested-describe': {
      code: `import { test } from '@playwright/test'\n\n${nest(LEVELS_OVER_THE_LIMIT, "test.describe('page', () => {\n", '})\n')}`,
      filename: 'e2e/nested.spec.ts'
    },
    'playwright/missing-playwright-await': {
      code: "import { test } from '@playwright/test'\n\ntest('opens', async ({ page }) => {\n  page.getByRole('button').click()\n})\n",
      filename: 'e2e/await.spec.ts'
    },
    'playwright/no-skipped-test': {
      code: "import { test } from '@playwright/test'\n\ntest.fixme('opens', async () => {})\n",
      filename: 'e2e/skipped.spec.ts'
    }
  },
  react: {
    'react/jsx-pascal-case': {
      code: 'export const Page = () => <Side_Bar />\n'
    },
    'react/jsx-filename-extension': {
      code: 'export const Page = () => <main />\n',
      filename: 'src/extension.jsx'
    },
    'react/jsx-no-useless-fragment': {
      code: 'export const Page = () => <><main /></>\n'
    },
    'react/button-has-type': {
      code: 'export const Page = () => <button type="reset">Clear</button>\n'
    },
    'react/function-component-definition': {
      code: 'export function Page() {\n  return <main />\n}\n'
    },
    'react/no-did-update-set-state': {
      code: "import React from 'react'\n\nexport class Page extends React.Component {\n  componentDidUpdate() {\n    this.setState({ isOpen: true })\n  }\n}\n"
    },
    'react/no-did-mount-set-state': {
      code: "import React from 'react'\n\nexport class Page extends React.Component {\n  componentDidMount() {\n    this.setState({ isOpen: true })\n  }\n}\n"
    },
    'react/no-unsafe': {
      code: "import React from 'react'\n\nexport class Page extends React.Component {\n  componentWillMount() {}\n}\n"
    },
    'react/only-export-components': {
      code: 'export const formatPrice = () => 1\nexport const Page = () => <main />\n'
    },
    'no-restricted-imports': {
      code: "import { useState } from 'react'\n\nexport const used = useState\n"
    },
    'typescript/no-restricted-types': {
      code: 'export const Page: React.FC = () => <main />\n'
    }
  },
  'react-native': {
    'no-restricted-imports': {
      code: "import { useState } from 'react'\n\nexport const used = useState\n"
    }
  },
  'tanstack-query': {
    'no-restricted-properties': {
      code: 'export const save = (mutation: { mutateAsync: () => void }) => mutation.mutateAsync()\n'
    }
  },
  'tanstack-start': {
    'unicorn/filename-case': {
      code: REPEATED_LINE,
      filename: 'src/formatPrice.ts'
    },
    'typescript/only-throw-error': {
      code: "export const fail = () => {\n  throw 'closed'\n}\n"
    }
  },
  'testing-library': {
    'testing-library/no-dom-import': {
      code: "import { screen } from '@testing-library/dom'\n\nexport const used = screen\n",
      filename: 'src/dom.test.tsx'
    }
  },
  typescript: {
    'no-restricted-properties': {
      code: 'export const repair = (error: Error) => {\n  Object.setPrototypeOf(error, null)\n}\n'
    },
    'array-callback-return': {
      code: 'export const read = (names: string[]) => names.map((name) => {\n  name.trim()\n})\n'
    },
    complexity: {
      code: `export const read = (step: number) => {\n${'  if (step) step\n'.repeat(PATHS_OVER_THE_LIMIT_OF_A_FUNCTION)}}\n`
    },
    'max-depth': {
      code: `export const read = (step: number) => {\n${nest(LEVELS_OVER_THE_LIMIT, 'if (step) {\n', '}\n')}}\n`
    },
    'max-lines-per-function': {
      code: `export const read = (step: number) => {\n${'  step\n'.repeat(LINES_OVER_THE_LIMIT_OF_A_FUNCTION)}}\n`
    },
    'no-else-return': {
      code: 'export const read = (step: number) => {\n  if (step === 1) {\n    return 1\n  } else if (step === 2) {\n    return 2\n  }\n  return 3\n}\n'
    },
    'no-return-assign': {
      code: 'export const read = (step: number) => {\n  return (step = 1)\n}\n'
    },
    'no-unmodified-loop-condition': {
      code: 'export const read = (isOpen: boolean) => {\n  while (isOpen) {\n    read(isOpen)\n  }\n}\n'
    },
    'id-length': { code: 'export const q = 1\n' },
    'object-shorthand': {
      code: 'export const time = { read: function () {} }\n'
    },
    'arrow-body-style': { code: 'export const read = () => 1\n' },
    'one-var': { code: 'export const first = 1, second = 2\n' },
    'id-denylist': { code: 'export const res = 1\n' },
    'prefer-const': { code: 'let name = 1\nexport const read = name\n' },
    'prefer-destructuring': {
      code: 'export const read = (user: { name: string }) => {\n  const name = user.name\n  return name\n}\n'
    },
    'no-cond-assign': {
      code: 'export const read = (step: number) => {\n  if ((step = 1)) read(step)\n}\n'
    },
    'no-console': { code: "console.log('ready')\n" },
    'no-warning-comments': { code: '// @nocommit\nexport {}\n' },
    'no-magic-numbers': {
      code: 'export const read = (step: number) => step * 42\n'
    },
    'no-void': { code: 'export const read = () => void 0\n' },
    'unicorn/filename-case': {
      code: REPEATED_LINE,
      filename: 'src/formatPrice.ts'
    },
    'unicorn/numeric-separators-style': {
      code: 'export const price = 10_00\n'
    },
    'no-empty-function': {
      code: 'export class Time {\n  get now() {}\n}\n'
    },
    'no-unused-vars': { code: 'const name = 1\n' },
    'typescript/ban-ts-comment': {
      code: '// @ts-ignore\nexport const name = 1\n'
    },
    'typescript/consistent-type-definitions': {
      code: 'export interface Time { now: number }\n'
    },
    'typescript/consistent-type-imports': {
      code: "import { Time } from './time'\n\nexport const read = (time: Time) => time\n"
    },
    'typescript/consistent-type-exports': {
      code: "import type { Time } from './time'\n\nexport { Time }\n"
    },
    'typescript/explicit-member-accessibility': {
      code: 'export class Time {\n  public now = 1\n}\n'
    },
    'logical-assignment-operators': {
      code: 'export const read = (step: number) => {\n  if (!step) step = 1\n}\n'
    },
    'prefer-regex-literals': {
      code: 'export const pattern = new RegExp(/time/u)\n'
    },
    'oxc/no-barrel-file': {
      code: EXPORT_OF_MANY_MODULES,
      filename: 'src/index.ts'
    },
    'unicorn/no-instanceof-builtins': {
      code: 'export const read = (names: unknown) => names instanceof Map\n'
    },
    'unicorn/prefer-ternary': {
      code: 'export const read = (isOpen: boolean) => {\n  if (isOpen) {\n    return 1\n  } else {\n    return 2\n  }\n}\n'
    },
    'unicorn/prefer-export-from': {
      code: "import { time } from './time'\n\nexport { time }\n"
    },
    'typescript/no-extraneous-class': {
      code: 'export class Time {\n  static now = 1\n}\n'
    },
    'typescript/consistent-type-assertions': {
      code: 'export const time = { now: 1 } as { now: number }\n'
    },
    'max-lines': {
      code: REPEATED_LINE.repeat(MOST_LINES_OF_A_MODULE + 1)
    },
    'typescript/prefer-promise-reject-errors': {
      code: "export const read = async () => Promise.reject('closed')\n"
    },
    'typescript/only-throw-error': {
      code: 'export const fail = (reason: unknown) => {\n  throw reason\n}\n'
    },
    'typescript/prefer-nullish-coalescing': {
      code: 'export const read = (time: { now: number } | null) => time || { now: 1 }\n'
    },
    'typescript/switch-exhaustiveness-check': {
      code: "export const read = (step: 'open' | 'closed') => {\n  switch (step) {\n    case 'open':\n      return 1\n  }\n  return 2\n}\n"
    },
    'typescript/restrict-plus-operands': {
      code: "export const read = (step: number) => step + 'px'\n"
    },
    'viclafouch/comment-policy': {
      code: "/* oxlint-disable no-alert */\nalert('ready')\n",
      filename: 'vite.config.ts'
    }
  },
  vitest: {
    'vitest/consistent-each-for': {
      code: "import { expect, it } from 'vitest'\n\nit.for([1])('adds %s', (step) => {\n  expect(step).toBe(1)\n})\n",
      filename: 'src/each.test.ts'
    },
    'vitest/no-standalone-expect': {
      code: "import { describe, expect } from 'vitest'\n\ndescribe('sum', () => {\n  expect(1 + 1).toBe(2)\n})\n",
      filename: 'src/standalone.test.ts'
    },
    'vitest/require-hook': {
      code: "import { it } from 'vitest'\n\nstart()\n\nit('adds', () => {})\n",
      filename: 'src/hook.test.ts'
    },
    'vitest/valid-title': {
      code: "import { it } from 'vitest'\n\nit('', () => {})\n",
      filename: 'src/title.test.ts'
    },
    'vitest/max-nested-describe': {
      code: `import { describe } from 'vitest'\n\n${nest(LEVELS_OVER_THE_LIMIT, "describe('page', () => {\n", '})\n')}`,
      filename: 'src/nested.test.ts'
    },
    'vitest/no-large-snapshots': {
      code: inTest(
        `expect(1).toMatchInlineSnapshot(\`${'\n1'.repeat(LINES_OVER_THE_LIMIT_OF_A_SNAPSHOT)}\`)`
      ),
      filename: 'src/snapshot.test.ts'
    },
    'vitest/expect-expect': {
      code: inTest('start()'),
      filename: 'src/expect.test.ts'
    }
  },
  node: {
    'import/extensions': {
      code: "import { time } from './time'\n\nexport const used = time\n",
      filename: 'src/extension.ts'
    }
  },
  'vitest-shared-graph': {
    'vitest/no-restricted-vi-methods': {
      code: "import { vi } from 'vitest'\n\nvi.mock(import('./time'))\n",
      filename: 'src/graph.test.ts'
    }
  }
} satisfies Record<string, Record<string, BadExample>>
