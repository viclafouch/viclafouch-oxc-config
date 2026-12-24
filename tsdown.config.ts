import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: {
    index: 'index.ts',
    'formatting/index': 'formatting/index.ts',
    'plugins/viclafouch/index': 'plugins/viclafouch/index.ts'
  },
  exports: true,
  dts: { generator: 'tsrs', typecheck: true },
  deps: {
    onlyBundle: [],
    onlyImport: ['@oxlint/plugins', 'oxlint', 'oxfmt']
  },
  publint: { strict: true },
  attw: true,
  unused: { level: 'error', ignore: ['tsrs'] },
  failOnWarn: true,
  suppressWarnings: 'tsrs support is experimental'
})
