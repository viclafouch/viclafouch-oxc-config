import type { ESTree, SourceCode, Variable } from '@oxlint/plugins'
import { resolveVariable, type FunctionNode } from './ast'
import { unwrapExpression } from './expression'

const FUNCTION_TYPES = new Set([
  'ArrowFunctionExpression',
  'FunctionDeclaration',
  'FunctionExpression',
  'TSDeclareFunction',
  'TSEmptyBodyFunctionExpression'
])

function matchIsFunctionLike(node: ESTree.Node): node is FunctionNode {
  return FUNCTION_TYPES.has(node.type)
}

export function getParameterAnnotation(
  parameter: ESTree.ParamPattern
): ESTree.TSTypeAnnotation | null | undefined {
  if (parameter.type === 'TSParameterProperty') {
    return getParameterAnnotation(parameter.parameter)
  }
  if (parameter.type === 'RestElement') {
    return (
      parameter.typeAnnotation ?? getParameterAnnotation(parameter.argument)
    )
  }
  if (parameter.type === 'AssignmentPattern') {
    return parameter.typeAnnotation ?? getParameterAnnotation(parameter.left)
  }
  return parameter.typeAnnotation
}

export function getParameterName(
  parameter: ESTree.ParamPattern,
  sourceCode: SourceCode
): string {
  if (parameter.type === 'TSParameterProperty') {
    return getParameterName(parameter.parameter, sourceCode)
  }
  if (parameter.type === 'AssignmentPattern') {
    return getParameterName(parameter.left, sourceCode)
  }
  if (parameter.type === 'RestElement') {
    return getParameterName(parameter.argument, sourceCode)
  }
  if (parameter.type === 'Identifier') {
    return parameter.name
  }
  const text = sourceCode.getText(parameter)
  return parameter.typeAnnotation
    ? text.slice(0, parameter.typeAnnotation.start - parameter.start).trimEnd()
    : text
}

export function findLocalFunction(
  sourceCode: SourceCode,
  callee: ESTree.Expression
) {
  const unwrapped = unwrapExpression(callee)
  if (matchIsFunctionLike(unwrapped)) {
    return unwrapped
  }
  const variable =
    unwrapped.type === 'Identifier'
      ? resolveVariable(sourceCode, unwrapped)
      : null
  const [definition] = variable?.defs ?? []
  if (!variable || variable.defs.length !== 1 || !definition) {
    return null
  }
  if (
    definition.type === 'FunctionName' &&
    matchIsFunctionLike(definition.node)
  ) {
    return definition.node
  }
  const initializer =
    definition.type === 'Variable' &&
    definition.node.type === 'VariableDeclarator' &&
    definition.node.init
      ? unwrapExpression(definition.node.init)
      : null
  return initializer && matchIsFunctionLike(initializer) ? initializer : null
}

export function findVariableAnnotation(
  sourceCode: SourceCode,
  variable: Variable
) {
  const [definition] = variable.defs
  if (variable.defs.length !== 1 || !definition) {
    return null
  }
  if (
    definition.type === 'Variable' &&
    definition.node.type === 'VariableDeclarator' &&
    definition.node.id.type === 'Identifier'
  ) {
    return definition.node.id.typeAnnotation ?? null
  }
  if (
    definition.type !== 'Parameter' ||
    !matchIsFunctionLike(definition.node)
  ) {
    return null
  }
  const parameter = definition.node.params.find((candidate) => {
    return getParameterName(candidate, sourceCode) === variable.name
  })
  return parameter ? (getParameterAnnotation(parameter) ?? null) : null
}

export function findPredicateSubjectIndex(
  sourceCode: SourceCode,
  owner: FunctionNode
) {
  const predicate = owner.returnType?.typeAnnotation
  if (
    predicate?.type !== 'TSTypePredicate' ||
    predicate.parameterName.type !== 'Identifier'
  ) {
    return null
  }
  const subjectName = predicate.parameterName.name
  const index = owner.params.findIndex((parameter) => {
    return getParameterName(parameter, sourceCode) === subjectName
  })
  return index === -1 ? null : index
}

export function getKeyName(sourceCode: SourceCode, key: ESTree.PropertyKey) {
  if (key.type === 'Identifier' || key.type === 'PrivateIdentifier') {
    return key.name
  }
  return key.type === 'Literal' ? String(key.value) : sourceCode.getText(key)
}

export function getOwnerName(
  sourceCode: SourceCode,
  owner: FunctionNode | null
) {
  if (owner?.id) {
    return owner.id.name
  }
  const parent = owner?.parent
  if (
    parent?.type === 'VariableDeclarator' &&
    parent.id.type === 'Identifier'
  ) {
    return parent.id.name
  }
  if (parent?.type === 'MethodDefinition') {
    return getKeyName(sourceCode, parent.key)
  }
  return 'anonymous function'
}
