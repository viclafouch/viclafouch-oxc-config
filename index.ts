export type { OxlintConfig } from 'oxlint'

export { default as typescript } from './configs/typescript'
export { default as react } from './configs/react'
export { default as hooks } from './configs/hooks'
export { default as jsxA11y } from './configs/jsx-a11y'
export { default as next } from './configs/next'
export { default as reactNative } from './configs/react-native'
export { default as imports } from './configs/imports'
export { default as node } from './configs/node'
export { default as tanstackQuery } from './configs/tanstack-query'
export { default as tanstackStart } from './configs/tanstack-start'
export { default as paraglide } from './configs/paraglide'
export { default as turbo } from './configs/turbo'
export { default as vitest } from './configs/vitest'
export { default as vitestSharedGraph } from './configs/vitest-shared-graph'
export { default as testingLibrary } from './configs/testing-library'
export { default as storybook } from './configs/storybook'
export { default as playwright } from './configs/playwright'

export { E2E_FILES, TEST_FILES } from './configs/globs'
export {
  createNodeFilesOverride,
  createTerminalFilesOverride
} from './configs/overrides'
