import { defineConfig } from 'oxlint'
import imports from './configs/imports.ts'
import typescript from './configs/typescript.ts'
import vitest from './configs/vitest.ts'

export default defineConfig({
  extends: [typescript, imports, vitest],
  options: {
    typeAware: true
  },
  rules: {
    'import/no-default-export': 'off',
    'import/extensions': 'off'
  },
  overrides: [
    {
      files: ['configs/**', 'formatting/**'],
      rules: {
        'viclafouch/comment-policy': 'off',
        'max-lines': 'off'
      }
    },
    {
      files: ['tests/**'],
      rules: {
        'node/no-process-env': 'off'
      }
    }
  ]
})
