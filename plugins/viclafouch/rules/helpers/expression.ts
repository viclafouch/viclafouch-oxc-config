import type { ESTree } from '@oxlint/plugins'

const KNOWN_EVIDENCE_TYPES = new Set([
  'ObjectExpression',
  'ArrayExpression',
  'ArrowFunctionExpression',
  'ClassExpression',
  'FunctionExpression',
  'NewExpression',
  'Literal',
  'TemplateLiteral',
  'UnaryExpression'
])
export function unwrapExpression(expression: ESTree.Expression) {
  let current = expression
  while (
    current.type === 'ParenthesizedExpression' ||
    current.type === 'TSAsExpression' ||
    current.type === 'TSSatisfiesExpression' ||
    current.type === 'TSTypeAssertion' ||
    current.type === 'TSNonNullExpression'
  ) {
    current = current.expression
  }
  return current
}

export function matchIsKnownEvidence(expression: ESTree.Expression) {
  return KNOWN_EVIDENCE_TYPES.has(unwrapExpression(expression).type)
}
