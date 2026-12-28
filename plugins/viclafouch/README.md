# viclafouch

The `viclafouch` plugin holds the frontend conventions that no native oxlint rule enforces.
`@viclafouch/oxc-config` ships the plugin, so you install nothing more.

## Rules

The name of a rule opens its code. Its messages tell the fix, and its file in [`tests/`](tests) holds the examples that pass and fail.

| Rule | Asks |
| --- | --- |
| [`app-folders`](rules/app-folders.ts) | Put each file of src/ in one of the shared folders, or in a `-` folder of the same name under its route |
| [`boolean-function-name`](rules/boolean-function-name.ts) | Name a type guard matchIs*, matchAs* or matchHas* |
| [`boolean-name`](rules/boolean-name.ts) | Name a boolean is*, has*, should* or can* |
| [`comment-policy`](rules/comment-policy.ts) | Ship zero comments but the workaround of an outside bug, and disable a rule on one line, never on a whole file: the naming carries the intent |
| [`component-props-name`](rules/component-props-name.ts) | Name the props type of a component after it: `ButtonProps` for `Button` |
| [`destructure-in-signature`](rules/destructure-in-signature.ts) | Destructure the params in the function signature, not in its body |
| [`env-file`](rules/env-file.ts) | Read import.meta.env in src/env.ts only, where one schema checks every variable of the client |
| [`fetch-signal`](rules/fetch-signal.ts) | Limit each fetch of the server: a service that never answers holds the request of a person |
| [`functional-update`](rules/functional-update.ts) | Derive the next state from the previous one: setCount((previous) => previous + 1), never setCount(count + 1) |
| [`jsx-blank-line`](rules/jsx-blank-line.ts) | Keep sibling JSX elements on consecutive lines, with no blank line between them |
| [`no-chained-type-assertions`](rules/no-chained-type-assertions.ts) | Disallow a chain of type assertions such as `as unknown as User` |
| [`no-context-provider`](rules/no-context-provider.ts) | Render a context as `<ThemeContext value={x}>`, never `<ThemeContext.Provider>` |
| [`no-dom-test-environment`](rules/no-dom-test-environment.ts) | Disallow a per-file environment and a DOM emulator: a DOM test runs in Vitest browser mode |
| [`no-dynamic-in`](rules/no-dynamic-in.ts) | Look a computed key up with Object.hasOwn(): `in` also finds the keys of the prototype |
| [`no-forward-ref`](rules/no-forward-ref.ts) | Pass `ref` as a prop, never through `forwardRef` from react |
| [`no-hookless-use-function`](rules/no-hookless-use-function.ts) | Disallow a `use` function that calls no hook: rename it to a plain function |
| [`no-javascript`](rules/no-javascript.ts) | Write each file in TypeScript: no compiler reads a JavaScript file |
| [`no-known-value-widening`](rules/no-known-value-widening.ts) | Disallow an explicit broad or anonymous type over a value TypeScript already knows: infer it |
| [`no-leaked-render`](rules/no-leaked-render.ts) | Render a conditional child with `cond ? <X /> : null`, never `&&`: a falsy `0` renders |
| [`no-link-as-button`](rules/no-link-as-button.ts) | Style a link as a button instead of rendering it through a button: a screen reader would announce a button |
| [`no-module-store`](rules/no-module-store.ts) | Create a TanStack store inside the React tree: a module store holds one state for every request of the server |
| [`no-noop-subscribe`](rules/no-noop-subscribe.ts) | Give useSyncExternalStore a subscribe that registers its listener, never a no-op |
| [`no-real-time-wait-in-tests`](rules/no-real-time-wait-in-tests.ts) | Disallow a sleep on a real timer in a test that does not fake the timers |
| [`no-test-timeout-or-unreasoned-skip`](rules/no-test-timeout-or-unreasoned-skip.ts) | Disallow a per-test timeout or retry, and a skip without its ticket |
| [`no-unknown-returns`](rules/no-unknown-returns.ts) | Disallow `unknown` and `Promise<unknown>` as a return type |
| [`no-wall-clock-in-tests`](rules/no-wall-clock-in-tests.ts) | Disallow a real clock reading, such as Date.now(), new Date() or process.hrtime(), in a test that does not fake the clock |
| [`optional-last`](rules/optional-last.ts) | Put the optional properties of a *Params or *Props type after the required ones |
| [`params-type-name`](rules/params-type-name.ts) | Name the params object type of a function *Params, instead of an inline type |
| [`query-naming`](rules/query-naming.ts) | Keep a query result whole and name it *Query, and name a mutation *Mutation |
| [`require-config-reason`](rules/require-config-reason.ts) | Say why above each rule, override and ignored path that a project adds to the presets |
| [`require-suppression-reason`](rules/require-suppression-reason.ts) | Require the reason of each disable directive: `// oxlint-disable-next-line <rule> -- <reason>` |
| [`server-function-file`](rules/server-function-file.ts) | Declare createServerFn in a *.functions.ts file, which the client imports safely |

## Add a rule

1. Write the rule in `rules/`, with the `createOnce` API of the [oxlint JS plugins](https://oxc.rs/docs/guide/usage/linter/writing-js-plugins.md).
2. Test the rule in `tests/`, with the `RuleTester` of `oxlint/plugins-dev`.
3. Add the rule to `index.ts`.
4. Enable the rule at `'error'` in the shared config that owns the convention.
5. Give the rule its row above. An option lives in the messages and the tests of the rule, never here.

Some rules come from other plugins: see [their licenses](LICENSES.md).
