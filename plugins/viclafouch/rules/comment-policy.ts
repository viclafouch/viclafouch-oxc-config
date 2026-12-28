import { defineRule, type Comment, type Context } from '@oxlint/plugins'

const DISABLE_DIRECTIVE = /^\s*oxlint-disable(?<scope>-next-line|-line)?\b/u
const TYPESCRIPT_DIRECTIVE = /^\s*@ts-/u
const TRIPLE_SLASH_REFERENCE = '/ <reference'
const WORKAROUND = /^[\s*]*WORKAROUND\(https:\/\/[^\s)]+\):[\s*]+[^\s*]/u
const FILE_LEVEL_DISABLE_ALLOWED_RULE = 'no-console'

const matchIsToolDirective = (comment: Comment) => {
  return (
    comment.type === 'Shebang' ||
    TYPESCRIPT_DIRECTIVE.test(comment.value) ||
    (comment.type === 'Line' &&
      comment.value.startsWith(TRIPLE_SLASH_REFERENCE))
  )
}

const getDisabledRules = (value: string) => {
  const [rules = ''] = value.replace(/^\s*oxlint-disable/u, '').split('--')

  return rules.trim()
}

const matchIsCommentAllowed = ([options]: Context['options']) => {
  return (
    typeof options === 'object' &&
    options !== null &&
    'allowComments' in options &&
    options.allowComments === true
  )
}

export const commentPolicy = defineRule({
  meta: {
    type: 'suggestion',
    messages: {
      comment:
        'Ship zero comments: name the intent in the code. Only the workaround of a bug you do not own takes one, with its report: `WORKAROUND(https://…): why, and when to delete it`, in one `/* */` block when it is long.',
      fileLevelDisable:
        'Disable a rule on one line with `oxlint-disable-next-line`, never for the whole file (only `no-console` may be).'
    },
    schema: [
      {
        type: 'object',
        properties: { allowComments: { type: 'boolean' } },
        additionalProperties: false
      }
    ],
    defaultOptions: [{ allowComments: false }]
  },
  createOnce(context) {
    const checkComment = (comment: Comment, isCommentAllowed: boolean) => {
      if (matchIsToolDirective(comment)) {
        return
      }

      const directive = DISABLE_DIRECTIVE.exec(comment.value)

      if (directive === null) {
        if (!isCommentAllowed && !WORKAROUND.test(comment.value)) {
          context.report({ node: comment, messageId: 'comment' })
        }

        return
      }

      if (
        directive.groups?.scope === undefined &&
        getDisabledRules(comment.value) !== FILE_LEVEL_DISABLE_ALLOWED_RULE
      ) {
        context.report({ node: comment, messageId: 'fileLevelDisable' })
      }
    }

    return {
      Program() {
        const isCommentAllowed = matchIsCommentAllowed(context.options)

        for (const comment of context.sourceCode.getAllComments()) {
          checkComment(comment, isCommentAllowed)
        }
      }
    }
  }
})
