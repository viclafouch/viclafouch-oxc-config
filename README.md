# @viclafouch/oxc-config

Oxlint and oxfmt configuration for my TypeScript projects.

## Setup

1. Install the packages:

   ```bash
   pnpm add -D @viclafouch/oxc-config oxlint oxfmt tsrs
   ```

2. Set `"type": "module"` in `package.json`.

3. Pick the configs of your stack:

   | Stack                      | Configs                                                               |
   | -------------------------- | --------------------------------------------------------------------- |
   | Next.js                    | `typescript`, `react`, `hooks`, `jsxA11y`, `next`, `imports`          |
   | React Router or Vite React | `typescript`, `react`, `hooks`, `jsxA11y`, `imports`                  |
   | TanStack Start             | `typescript`, `react`, `hooks`, `jsxA11y`, `tanstackStart`, `imports` |
   | React Native               | `typescript`, `react`, `hooks`, `reactNative`, `imports`              |
   | A library, with a bundler  | `typescript`, `imports`                                               |
   | Node.js, with no bundler   | `typescript`, `imports`, `node`                                       |

   `node` requires the full file name on each import, which Node.js needs to run TypeScript.

   Add the config of each tool that the project uses, before `imports`:

   | Tool                         | Config                              | Plugin to install               |
   | ---------------------------- | ----------------------------------- | ------------------------------- |
   | TanStack Query               | `tanstackQuery`                     | `@tanstack/eslint-plugin-query` |
   | Paraglide JS                 | `paraglide`                         | `@inlang/paraglide-js`          |
   | Turborepo                    | `turbo`                             | `eslint-plugin-turbo`           |
   | Vitest                       | `vitest`                            |                                 |
   | Testing Library              | `testingLibrary`                    | `eslint-plugin-testing-library` |
   | Playwright                   | `playwright`                        | `eslint-plugin-playwright`      |
   | Vitest with `isolate: false` | `vitestSharedGraph`, after `vitest` |                                 |
   | Storybook                    | `storybook`                         | `eslint-plugin-storybook`       |

   `tanstackStart` needs `@tanstack/eslint-plugin-router`, and `reactNative` needs `eslint-plugin-react-native`.

   `vitest` lints the `*.test.ts` files, and `playwright` lints the `*.spec.ts` files and the `e2e/` folder.

4. Create `oxlint.config.ts`, here for Next.js:

   ```typescript
   import { defineConfig } from 'oxlint'
   import {
     typescript,
     react,
     hooks,
     jsxA11y,
     next,
     imports
   } from '@viclafouch/oxc-config'

   export default defineConfig({
     extends: [typescript, react, hooks, jsxA11y, next, imports]
   })
   ```

   A project that runs some of its TypeScript files with Node.js, with no bundler, names them:

   ```typescript
   import { createNodeFilesOverride } from '@viclafouch/oxc-config'

   export default defineConfig({
     overrides: [createNodeFilesOverride(['scripts/**'])]
   })
   ```

   `createTerminalFilesOverride` takes the files that write to the terminal, and allows `console` there. A `scripts/` folder outside `src/` needs nothing.

   Say why above each rule, override and ignored path that you add: `viclafouch/require-config-reason` refuses one without its comment.
   Change `max-lines` or `viclafouch/comment-policy` in an override: the presets set them by file, which beats a top-level rule.

   ```typescript
   export default defineConfig({
     overrides: [
       {
         // React Email reads the default export of each email
         files: ['src/emails/*.tsx'],
         rules: { 'import/no-default-export': 'off' }
       }
     ]
   })
   ```

5. Create `oxfmt.config.ts`:

   ```typescript
   import { defineConfig } from 'oxfmt'
   import { oxfmtConfig } from '@viclafouch/oxc-config/formatting'

   export default defineConfig(oxfmtConfig)
   ```

   Your own `ignorePatterns` replaces the shared one, so spread it first:

   ```typescript
   export default defineConfig({
     ...oxfmtConfig,
     ignorePatterns: [
       ...oxfmtConfig.ignorePatterns,
       // Written by Prisma
       'src/generated/**'
     ]
   })
   ```

6. Add the scripts to `package.json`:

   ```json
   {
     "scripts": {
       "typecheck": "tsrs",
       "lint": "oxlint",
       "lint:fix": "oxlint --fix && oxfmt",
       "format": "oxfmt",
       "format:check": "oxfmt --check"
     }
   }
   ```

Run `pnpm typecheck` and `pnpm lint` to check the project.

## Requirements

- Node.js >= 26
- `oxlint` 1.99 and `oxfmt` 0.84
- `tsrs` 7.1 or later, the Rust port of TypeScript: Oxlint runs the type-aware rules through it
- `oxlint-disable` comments: no other disable comment counts
