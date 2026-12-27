import { defineRule, type ESTree, type SourceCode } from '@oxlint/plugins'
import { resolveVariable } from './helpers/ast'

function matchIsSymbolCall(node: ESTree.Expression) {
  return (
    node.type === 'CallExpression' &&
    node.callee.type === 'Identifier' &&
    node.callee.name === 'Symbol'
  )
}

function matchIsFixedKey(node: ESTree.Expression) {
  return (
    node.type === 'Literal' ||
    (node.type === 'TemplateLiteral' && node.expressions.length === 0) ||
    matchIsSymbolCall(node)
  )
}

function resolveConstant(sourceCode: SourceCode, node: ESTree.Expression) {
  if (node.type !== 'Identifier') {
    return node
  }
  const [definition] = resolveVariable(sourceCode, node)?.defs ?? []
  const isConstant =
    definition?.parent?.type === 'VariableDeclaration' &&
    definition.parent.kind === 'const'
  const init =
    isConstant && definition.node.type === 'VariableDeclarator'
      ? definition.node.init
      : null
  return init ?? node
}

export const noDynamicIn = defineRule({
  meta: {
    type: 'problem',
    messages: {
      dynamicIn:
        'Look a computed key up with `Object.hasOwn(object, key)`: `in` also finds the keys of the prototype, such as `constructor`.'
    },
    schema: []
  },
  createOnce(context) {
    return {
      BinaryExpression(
        node: ESTree.BinaryExpression | ESTree.PrivateInExpression
      ) {
        if (node.operator !== 'in' || node.left.type === 'PrivateIdentifier') {
          return
        }
        if (!matchIsFixedKey(resolveConstant(context.sourceCode, node.left))) {
          context.report({ node, messageId: 'dynamicIn' })
        }
      }
    }
  }
})
