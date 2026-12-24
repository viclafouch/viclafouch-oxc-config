import type { OxlintConfig } from 'oxlint'
import { STORY_FILES } from './globs/index.ts'

/**
 * Storybook rules, on the stories and on the main config.
 * Requires `eslint-plugin-storybook` as a peer dependency.
 *
 * @example
 * ```ts
 * extends: [typescript, react, hooks, jsxA11y, storybook, imports]
 * ```
 */
export default {
  jsPlugins: ['eslint-plugin-storybook'],
  overrides: [
    {
      files: [...STORY_FILES],
      rules: {
        // Require await on an interaction, or the next step runs too early
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/await-interactions.md
        'storybook/await-interactions': 'error',

        // Pass the context when a play function calls the one of another story
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/context-in-play-function.md
        'storybook/context-in-play-function': 'error',

        // Require the component property on the meta: the docs table reads it
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/csf-component.md
        'storybook/csf-component': 'error',

        // Require a default export in a story file
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/default-exports.md
        'storybook/default-exports': 'error',

        // Disallow the old | and . separators in a title
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/hierarchy-separator.md
        'storybook/hierarchy-separator': 'error',

        // Require satisfies Meta on the meta, which keeps the type of the args
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/meta-satisfies-type.md
        'storybook/meta-satisfies-type': 'error',

        // Disallow a name equal to the one Storybook derives
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/no-redundant-story-name.md
        'storybook/no-redundant-story-name': 'error',

        // Import from the framework package, never from the renderer
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/no-renderer-packages.md
        'storybook/no-renderer-packages': 'error',

        // Disallow storiesOf, which Storybook 8 removed
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/no-stories-of.md
        'storybook/no-stories-of': 'error',

        // The title sets the place of a story in the sidebar
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/no-title-property-in-meta.md
        'storybook/no-title-property-in-meta': 'off',

        // Name a story in PascalCase
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/prefer-pascal-case.md
        'storybook/prefer-pascal-case': 'error',

        // Require a static title, id and tags: Storybook indexes them without running the file
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/static-csf-properties.md
        'storybook/static-csf-properties': 'error',

        // Require at least one story in a story file
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/story-exports.md
        'storybook/story-exports': 'error',

        // Use the expect of storybook/test
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/use-storybook-expect.md
        'storybook/use-storybook-expect': 'error',

        // Use the queries of storybook/test, never testing-library directly
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/use-storybook-testing-library.md
        'storybook/use-storybook-testing-library': 'error'
      }
    },
    {
      files: ['**/.storybook/main.{js,cjs,mjs,ts}'],
      rules: {
        // Require each addon of the main config in package.json
        // https://github.com/storybookjs/storybook/blob/next/code/lib/eslint-plugin/docs/rules/no-uninstalled-addons.md
        'storybook/no-uninstalled-addons': 'error'
      }
    }
  ]
} satisfies OxlintConfig
