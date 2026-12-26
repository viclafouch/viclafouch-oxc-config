import type { OxfmtConfig } from 'oxfmt'

/**
 * Shared oxfmt configuration (formatting + import sorting).
 *
 * Usage:
 *
 * ```ts
 * // oxfmt.config.ts
 * import { defineConfig } from 'oxfmt'
 * import { oxfmtConfig } from '@viclafouch/oxc-config/formatting'
 *
 * export default defineConfig(oxfmtConfig)
 * ```
 *
 * With overrides:
 *
 * ```ts
 * export default defineConfig({
 *   ...oxfmtConfig,
 *   ignorePatterns: [
 *     ...oxfmtConfig.ignorePatterns,
 *     // Written by Prisma
 *     'src/generated/**'
 *   ]
 * })
 * ```
 */
export const oxfmtConfig = {
  semi: false,
  singleQuote: true,
  printWidth: 80,
  trailingComma: 'none',
  ignorePatterns: [
    // Oxfmt pads each table cell to the widest one: a long link stretches every line, and one edited cell rewrites the whole table
    '**/*.{md,mdx}',
    // Written by TanStack Router
    '**/routeTree.gen.ts'
  ],
  sortImports: {
    newlinesBetween: false,
    customGroups: [
      {
        groupName: 'react',
        elementNamePattern: ['react', 'react-**']
      },
      {
        groupName: 'frameworks',
        elementNamePattern: ['next', 'next/**', '@remix**', 'expo', 'expo-**']
      },
      // Aliases come before unscoped packages, so an alias path never matches [!@]*
      {
        groupName: 'aliases',
        elementNamePattern: ['@/*', '@/**', '~/*', '~**/*', '#/*', '#/**']
      },
      {
        groupName: 'unscoped',
        selector: 'external',
        elementNamePattern: ['[!@]*', '[!@]*/**']
      },
      {
        groupName: 'scoped',
        selector: 'external',
        elementNamePattern: ['@*/**', '@*']
      }
    ],
    groups: [
      'react',
      'frameworks',
      'builtin',
      'unscoped',
      'scoped',
      'aliases',
      ['value-internal', 'type-internal'],
      [
        'value-parent',
        'value-sibling',
        'value-index',
        'type-parent',
        'type-sibling',
        'type-index'
      ],
      'unknown'
    ]
  }
} satisfies OxfmtConfig
