import { defineConfig } from 'oxlint'
import imports from './configs/imports.ts'
import { createNodeFilesOverride } from './configs/overrides/index.ts'
import typescript from './configs/typescript.ts'
import vitest from './configs/vitest.ts'

export default defineConfig({
  extends: [typescript, vitest, imports],
  overrides: [
    createNodeFilesOverride(['*.config.ts', 'configs/**', 'formatting/**']),
    {
      // Each rule of a preset sits under its reason and the URL of its docs
      files: ['configs/**', 'formatting/**'],
      rules: {
        'viclafouch/comment-policy': ['error', { allowComments: true }]
      }
    },
    {
      // A preset declares each rule of its plugins, one after the other
      files: ['configs/*.ts'],
      rules: {
        'max-lines': 'off'
      }
    },
    {
      // A project imports a preset, and Oxlint loads a plugin, through the default export
      files: ['configs/*.ts', 'plugins/viclafouch/index.ts'],
      rules: {
        'import/no-default-export': 'off'
      }
    }
  ]
})
