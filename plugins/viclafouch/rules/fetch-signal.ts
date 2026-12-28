import { defineRule, type ESTree, type SourceCode } from '@oxlint/plugins'
import { getPropertyName, resolveVariable } from './helpers/ast'
import { unwrapExpression } from './helpers/expression'

function matchIsGlobalFetch(
  sourceCode: SourceCode,
  { callee }: ESTree.CallExpression
) {
  if (callee.type === 'MemberExpression') {
    return (
      callee.object.type === 'Identifier' &&
      callee.object.name === 'globalThis' &&
      getPropertyName(callee) === 'fetch'
    )
  }
  if (callee.type !== 'Identifier' || callee.name !== 'fetch') {
    return false
  }
  const definitions = resolveVariable(sourceCode, callee)?.defs ?? []
  return definitions.length === 0
}

function matchMayCarrySignal(options: ESTree.Expression) {
  const expression = unwrapExpression(options)
  return (
    expression.type !== 'ObjectExpression' ||
    expression.properties.some((property) => {
      return (
        property.type === 'SpreadElement' ||
        property.computed ||
        (property.key.type === 'Identifier' &&
          property.key.name === 'signal') ||
        (property.key.type === 'Literal' && property.key.value === 'signal')
      )
    })
  )
}

function matchMayHaveLimit([
  resource,
  options
]: ESTree.CallExpression['arguments']) {
  if (resource?.type === 'SpreadElement' || options?.type === 'SpreadElement') {
    return true
  }
  return options !== undefined && matchMayCarrySignal(options)
}

export const fetchSignal = defineRule({
  meta: {
    type: 'problem',
    messages: {
      missingSignal:
        'Give this `fetch` a limit, such as `signal: AbortSignal.timeout(ms)`: without one, a service that never answers holds the request for minutes.'
    },
    schema: []
  },
  createOnce(context) {
    return {
      CallExpression(node) {
        if (
          matchIsGlobalFetch(context.sourceCode, node) &&
          !matchMayHaveLimit(node.arguments)
        ) {
          context.report({ node, messageId: 'missingSignal' })
        }
      }
    }
  }
})
