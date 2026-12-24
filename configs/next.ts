import type { OxlintConfig } from 'oxlint'
import { APP_ROUTE_FILES } from './globs/index.ts'
import { REACT_DOCTOR_PLUGIN } from './js-plugins/index.ts'
import react from './react.ts'

const [, { patterns: REACT_PATTERNS }] = react.rules['no-restricted-imports']

/**
 * Next.js specific rules (App Router only, fonts, scripts).
 *
 * @example
 * ```ts
 * extends: [typescript, react, hooks, jsxA11y, next, imports]
 * ```
 */
export default {
  plugins: ['nextjs'],
  jsPlugins: [REACT_DOCTOR_PLUGIN],
  rules: {
    // Enforce font-display property on Google Fonts
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/google-font-display.md
    'nextjs/google-font-display': 'error',

    // Enforce preconnect is used with Google Fonts
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/google-font-preconnect.md
    'nextjs/google-font-preconnect': 'error',

    // Enforce id attribute on next/script components with inline content
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/inline-script-id.md
    'nextjs/inline-script-id': 'error',

    // Enforce next/script is used for Google Analytics
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/next-script-for-ga.md
    'nextjs/next-script-for-ga': 'error',

    // Disallow assignment to the module variable
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-assign-module-variable.md
    'nextjs/no-assign-module-variable': 'error',

    // Disallow async client components
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-async-client-component.md
    'nextjs/no-async-client-component': 'error',

    // Pages Router only: the App Router takes a beforeInteractive script in its root layout
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-before-interactive-script-outside-document.md
    'nextjs/no-before-interactive-script-outside-document': 'off',

    // Disallow manual stylesheet tags
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-css-tags.md
    'nextjs/no-css-tags': 'error',

    // Pages Router only: no-restricted-imports bans next/document
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-document-import-in-page.md
    'nextjs/no-document-import-in-page': 'off',

    // Pages Router only: no-restricted-imports bans next/document
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-duplicate-head.md
    'nextjs/no-duplicate-head': 'off',

    // Pages Router only: a root layout of the App Router may render <head>
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-head-element.md
    'nextjs/no-head-element': 'off',

    // Pages Router only: no-restricted-imports bans next/head
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-head-import-in-document.md
    'nextjs/no-head-import-in-document': 'off',

    // Disallow <a> for an internal page: next/link keeps the client navigation
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-html-link-for-pages.md
    'nextjs/no-html-link-for-pages': 'error',

    // Disallow using <img> element
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-img-element.md
    'nextjs/no-img-element': 'error',

    // Disallow a font <link> in a page: next/font serves the font, with no request to another host
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-page-custom-font.md
    'nextjs/no-page-custom-font': 'error',

    // Pages Router only: no-restricted-imports bans next/head
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-script-component-in-head.md
    'nextjs/no-script-component-in-head': 'off',

    // Pages Router only: the App Router has no _document
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-styled-jsx-in-document.md
    'nextjs/no-styled-jsx-in-document': 'off',

    // Disallow a synchronous <script>, which blocks the parser
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-sync-scripts.md
    'nextjs/no-sync-scripts': 'error',

    // Pages Router only: no-restricted-imports bans next/head
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-title-in-document-head.md
    'nextjs/no-title-in-document-head': 'off',

    // Pages Router only: it checks getStaticProps, getStaticPaths and getServerSideProps
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-typos.md
    'nextjs/no-typos': 'off',

    // Disallow unwanted polyfill.io usage
    // https://oxc.rs/docs/guide/usage/linter/rules/nextjs/no-unwanted-polyfillio.md
    'nextjs/no-unwanted-polyfillio': 'error',

    // Keep the bans of the react config, and ban what the App Router replaces: next/head renders nothing there, with no error
    // https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-restricted-imports.md
    // https://nextjs.org/docs/app/guides/migrating/app-router-migration
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          ...REACT_PATTERNS,
          {
            group: ['next/head'],
            message:
              'Export `metadata` or `generateMetadata` from the page or the layout.'
          },
          {
            group: ['next/router'],
            message: 'Use the hooks of `next/navigation`.'
          },
          {
            group: ['next/app', 'next/document'],
            message: 'Use the root layout, `app/layout.tsx`.'
          },
          {
            group: ['next/legacy/image'],
            message: 'Use `next/image`.'
          }
        ]
      }
    ],

    // Flags a dynamic route, where useSearchParams renders on the server, and next build already fails a prerendered one
    // https://www.react.doctor/prompts/rules/react-doctor/nextjs-no-use-search-params-without-suspense.md
    'react-doctor/nextjs-no-use-search-params-without-suspense': 'off',

    // Disallow redirect() and notFound() in a try block: the catch swallows the navigation
    // https://www.react.doctor/prompts/rules/react-doctor/nextjs-no-redirect-in-try-catch.md
    'react-doctor/nextjs-no-redirect-in-try-catch': 'error',

    // Override anchor-is-valid for Next Link component
    // https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/anchor-is-valid.md
    'jsx-a11y/anchor-is-valid': [
      'error',
      {
        components: ['Link'],
        specialLink: ['hrefLeft', 'hrefRight'],
        aspects: ['invalidHref', 'preferButton']
      }
    ]
  },
  overrides: [
    {
      // Next.js loads each route file through the default export
      files: [...APP_ROUTE_FILES],
      rules: {
        'import/no-default-export': 'off'
      }
    }
  ]
} satisfies OxlintConfig
