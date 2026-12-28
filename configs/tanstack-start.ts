import type { OxlintConfig } from 'oxlint'
import { E2E_FILES, SERVER_FILES, TEST_FILES } from './globs/index.ts'
import { REACT_DOCTOR_PLUGIN, VICLAFOUCH_PLUGIN } from './js-plugins/index.ts'

/**
 * TanStack Start rules: the file names, the folders, the server code and the routes of an app.
 * Requires `@tanstack/eslint-plugin-router` as a peer dependency.
 *
 * @example
 * ```ts
 * extends: [typescript, react, hooks, jsxA11y, tanstackQuery, tanstackStart, imports]
 * ```
 */
export default {
  jsPlugins: [
    VICLAFOUCH_PLUGIN,
    REACT_DOCTOR_PLUGIN,
    '@tanstack/eslint-plugin-router'
  ],
  rules: {
    // Name each file in kebab-case
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/filename-case.md
    'unicorn/filename-case': [
      'error',
      { case: 'kebabCase', ignore: [String.raw`^routeTree\.gen\.ts$`] }
    ],

    // Order the options of a route so that TypeScript infers the context, the search and the loader data
    // https://tanstack.com/router/latest/docs/eslint/create-route-property-order.md
    '@tanstack/router/create-route-property-order': 'error',

    // Declare createServerFn in a *.functions.ts file, which the client imports safely
    // https://github.com/viclafouch/viclafouch-oxc-config/blob/main/plugins/viclafouch/README.md#server-function-file
    'viclafouch/server-function-file': 'error',

    // Create a TanStack store inside the React tree: a module store holds one state for every request of the server
    // https://github.com/viclafouch/viclafouch-oxc-config/blob/main/plugins/viclafouch/README.md#no-module-store
    'viclafouch/no-module-store': 'error',

    // Put each file of src/ in one of the shared folders, or in a `-` folder of the same name under its route
    // https://github.com/viclafouch/viclafouch-oxc-config/blob/main/plugins/viclafouch/README.md#app-folders
    'viclafouch/app-folders': 'error',

    // Read import.meta.env in src/env.ts only, where one schema checks every variable of the client
    // https://github.com/viclafouch/viclafouch-oxc-config/blob/main/plugins/viclafouch/README.md#env-file
    'viclafouch/env-file': 'error',

    // Throw the redirect() and notFound() of TanStack Router, which the router catches
    // https://tanstack.com/router/latest/docs/framework/react/guide/authenticated-routes.md
    'typescript/only-throw-error': [
      'error',
      {
        allow: [
          {
            from: 'package',
            package: '@tanstack/router-core',
            name: ['Redirect', 'NotFoundError']
          }
        ],
        allowThrowingAny: false,
        allowThrowingUnknown: false
      }
    ],

    // Require each route param name to be a valid JavaScript identifier
    // https://github.com/TanStack/router/tree/main/packages/eslint-plugin-router/src/rules/route-param-names
    '@tanstack/router/route-param-names': 'error',

    // Require a select on useRouterState() and useMatches(): without it, each navigation renders the component again
    // https://tanstack.com/router/latest/docs/eslint/no-unselected-router-state.md
    '@tanstack/router/no-unselected-router-state': 'error',

    // Require structuralSharing on a select that returns an object or an array
    // Silent until oxlint gives type information to JS plugins
    // https://tanstack.com/router/latest/docs/eslint/prefer-structural-sharing.md
    '@tanstack/router/prefer-structural-sharing': 'error',

    // Disallow redirect() and notFound() in a try block: the catch swallows the navigation
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-redirect-in-try-catch.md
    'react-doctor/tanstack-start-redirect-in-try-catch': 'error',

    // Require the POST method on a server function that writes: a GET request can be prefetched, or forged by another site
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-get-mutation.md
    'react-doctor/tanstack-start-get-mutation': 'error',

    // Require the Link of the router over a plain <a> for a page of the app, which would load the whole page again
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-no-anchor-element.md
    'react-doctor/tanstack-start-no-anchor-element': 'error',

    // Disallow import() of a *.functions.ts file: Start swaps the server code for a call on static imports only
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-no-dynamic-server-fn-import.md
    'react-doctor/tanstack-start-no-dynamic-server-fn-import': 'error',

    // Require <Scripts /> in the body of the root route: without it, no JavaScript reaches the browser
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-missing-scripts.md
    'react-doctor/tanstack-start-missing-scripts': 'error',

    // Require <HeadContent /> in the root route: without it, the head() of a route never renders
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-missing-head-content.md
    'react-doctor/tanstack-start-missing-head-content': 'error',

    // Order the methods of createServerFn: refuses .validator().middleware(), which the types of Start allow
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-server-fn-method-order.md
    'react-doctor/tanstack-start-server-fn-method-order': 'off',

    // Disallow two awaits in a row in a loader: does not see that the second one needs the first
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-loader-parallel-fetch.md
    'react-doctor/tanstack-start-loader-parallel-fetch': 'off',

    // Disallow navigate() during the render: also reports a call that an event triggers
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-no-navigate-in-render.md
    'react-doctor/tanstack-start-no-navigate-in-render': 'off',

    // Repeats @tanstack/router/create-route-property-order, which is on
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-route-property-order.md
    'react-doctor/tanstack-start-route-property-order': 'off',

    // Retired by React Doctor: a loader may fetch public data
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-no-direct-fetch-in-loader.md
    'react-doctor/tanstack-start-no-direct-fetch-in-loader': 'off',

    // Disallow a secret of the environment in a loader: viclafouch/env-file and node/no-process-env already refuse the read
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-no-secrets-in-loader.md
    'react-doctor/tanstack-start-no-secrets-in-loader': 'off',

    // Require .validator() on a server function that reads data: without it, the compiler types data as undefined
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-server-fn-validate-input.md
    'react-doctor/tanstack-start-server-fn-validate-input': 'off',

    // Disallow fetch() in an effect of a route file: misses one in a component or a hook, where the code of an app lives
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-no-useeffect-fetch.md
    'react-doctor/tanstack-start-no-useeffect-fetch': 'off',

    // Disallow "use server" in a handler: a directive of Next.js, which Start never reads
    // https://www.react.doctor/prompts/rules/react-doctor/tanstack-start-no-use-server-in-handler.md
    'react-doctor/tanstack-start-no-use-server-in-handler': 'off'

    // Waits until oxlint gives type information to JS plugins: both rules of @tanstack/eslint-plugin-start call getParserServices, and crash on each file without it
    // https://tanstack.com/start/latest/docs/eslint/eslint-plugin-start.md
  },
  overrides: [
    {
      // A route file keeps the characters of the router in its name: `__root`, `_layout`, `$id`, `(group)`, `[.]`, `{-$locale}`
      // https://tanstack.com/router/latest/docs/framework/react/routing/file-naming-conventions.md
      // A route file exports its `Route` and keeps its component local: the router plugin splits the component and keeps Fast Refresh on it
      // https://tanstack.com/router/latest/docs/framework/react/guide/automatic-code-splitting.md
      files: ['**/src/routes/**'],
      excludeFiles: ['**/src/routes/**/-*/**'],
      rules: {
        'unicorn/filename-case': [
          'error',
          { case: 'kebabCase', ignore: [String.raw`^[_$(\[{]`] }
        ],
        'react/only-export-components': 'off'
      }
    },
    {
      // The src/env.server.ts file reads process.env at each request, never at module scope
      // https://tanstack.com/start/latest/docs/framework/react/guide/environment-variables.md
      files: ['**/src/env.server.ts'],
      rules: {
        'node/no-process-env': 'off'
      }
    },
    {
      // Limit each fetch of the server: a service that never answers holds the request of a person
      // https://github.com/viclafouch/viclafouch-oxc-config/blob/main/plugins/viclafouch/README.md#fetch-signal
      files: [...SERVER_FILES],
      excludeFiles: [...TEST_FILES, ...E2E_FILES],
      rules: {
        'viclafouch/fetch-signal': 'error'
      }
    },
    {
      // A `.tsx` route stays out, even with a server handler: its component fetches from the browser. The router skips a file or a folder that starts with `-`
      // https://github.com/viclafouch/viclafouch-oxc-config/blob/main/plugins/viclafouch/README.md#fetch-signal
      files: ['**/src/routes/**/*.ts'],
      excludeFiles: [
        ...TEST_FILES,
        ...E2E_FILES,
        '**/src/routes/**/-*',
        '**/src/routes/**/-*/**'
      ],
      rules: {
        'viclafouch/fetch-signal': 'error'
      }
    },
    {
      // The server entry of Start is a default export
      // https://tanstack.com/start/latest/docs/framework/react/guide/server-entry-point.md
      files: ['**/src/server.ts'],
      rules: {
        'import/no-default-export': 'off'
      }
    }
  ]
} satisfies OxlintConfig
