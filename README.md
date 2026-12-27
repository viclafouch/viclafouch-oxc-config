# @viclafouch/oxc-config

Oxlint and oxfmt configuration for my TypeScript projects.

## Setup

1. Add `node_modules/` and the build folder to `.gitignore`: Oxlint and oxfmt read it to know what to skip.

   ```
   node_modules/
   dist/
   ```

2. Install the packages:

   ```bash
   pnpm add -D @viclafouch/oxc-config @viclafouch/tsconfig oxlint oxfmt tsrs
   ```

3. Create `tsconfig.json` from the [config of your stack](https://github.com/viclafouch/tsconfig#readme), here for Next.js. It sets `noEmit`: without it, `tsrs` writes a `.js` file beside each source.

   ```json
   {
     "extends": "@viclafouch/tsconfig/next.json",
     "include": ["**/*.ts", "**/*.tsx"]
   }
   ```

4. Set `"type": "module"` in `package.json`.

5. Pick the configs of your stack:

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

   `react` refuses the libraries and most of the syntax that make the React Compiler skip a component, even in a project that does not run the compiler.

   `vitest` lints the `*.test.ts` files and the `*.eval.ts` files of [vitest-evals](https://vitest-evals.sentry.dev), and `playwright` lints the `*.spec.ts` files and the `e2e/` folder.

6. Create `oxlint.config.ts`, here for Next.js:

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

7. Create `oxfmt.config.ts`:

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

8. Add the scripts to `package.json`:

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
