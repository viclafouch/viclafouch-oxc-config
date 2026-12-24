import { defineRule } from '@oxlint/plugins'

const JAVASCRIPT_FILE = /\.[cm]?jsx?$/u

export const noJavascript = defineRule({
  meta: {
    type: 'problem',
    messages: {
      noJavascript:
        'Write this file in TypeScript, where the compiler checks it. Node.js runs a `.ts` file as it is, and Babel, Metro, Next.js, PostCSS and Vite load a `.ts` config.'
    },
    schema: []
  },
  createOnce(context) {
    return {
      Program(node) {
        if (JAVASCRIPT_FILE.test(context.filename)) {
          context.report({ node, messageId: 'noJavascript' })
        }
      }
    }
  }
})
