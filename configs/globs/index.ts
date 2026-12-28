import type { OxlintOverride } from 'oxlint'

export const TOOL_CONFIG_FILES = [
  '**/*.config.{ts,mts,cts,tsx,js,mjs,cjs}',
  '**/codegen.ts',
  '**/sanity.cli.ts',
  '**/.storybook/**'
] as const satisfies readonly string[]

// A package of a monorepo that holds a shared config, such as packages/oxlint-config
export const CONFIG_PACKAGE_FILES = [
  '**/packages/*-config/**'
] as const satisfies readonly string[]

export const OXC_CONFIG_FILES = [
  '**/{oxlint,oxfmt}.config.{ts,mts}',
  '**/packages/oxlint-config/**'
] as const satisfies readonly string[]

export const STORY_FILES = [
  '**/*.stories.{ts,tsx}'
] as const satisfies readonly string[]

// The router of Next.js and Expo Router read the same folder, in an app or in each app of a monorepo
export const APP_ROUTE_FILES = [
  '{,apps/*/}{,src/}app/**'
] as const satisfies readonly string[]

export const DECLARATION_FILES = [
  '**/*.d.ts'
] as const satisfies readonly string[]

export const LINT_PLUGIN_FILES = [
  '**/scripts/oxlint/plugin.ts'
] as const satisfies readonly string[]

export const TERMINAL_FILES = [
  '**/scripts/**'
] as const satisfies readonly string[]

export const ENVIRONMENT_FILES = [
  '**/src/env.ts'
] as const satisfies readonly string[]

// What the server of TanStack Start runs, next to its routes
export const SERVER_FILES = [
  '**/*.{server,functions}.{ts,tsx}',
  '**/src/server/**',
  '**/src/routes/**/-server/**',
  '**/src/{server,start}.ts'
] as const satisfies readonly string[]

export const TEST_FILES: OxlintOverride['files'] = [
  '**/*.{test,test-d,eval,fixture}.{ts,tsx,mts,cts}',
  '**/tests/**',
  '**/__tests__/**',
  '**/__mocks__/**'
]

export const TEST_FOLDERS = [
  '**/tests/**',
  '**/__tests__/**',
  '**/e2e/**'
] as const satisfies readonly string[]

export const E2E_FILES: OxlintOverride['files'] = [
  '**/*.spec.{ts,tsx,mts,cts}',
  '**/e2e/**'
]
