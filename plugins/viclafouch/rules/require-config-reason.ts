import { defineRule, type ESTree, type SourceCode } from '@oxlint/plugins'
import { resolveVariable } from './helpers/ast'
import { unwrapExpression } from './helpers/expression'

type ObjectEntry = ESTree.ObjectExpression['properties'][number]

const DIRECTIVE = /^\s*(?:oxlint-(?:disable|enable)|@ts-)/u

function findValue({ properties }: ESTree.ObjectExpression, name: string) {
  for (const property of properties) {
    if (property.type === 'Property' && !property.computed) {
      const { key } = property
      const keyName = key.type === 'Identifier' ? key.name : null
      if (keyName === name || (key.type === 'Literal' && key.value === name)) {
        return property
      }
    }
  }
  return null
}

function resolveConstant(
  sourceCode: SourceCode,
  expression: ESTree.Expression
): ESTree.Expression {
  const unwrapped = unwrapExpression(expression)
  if (unwrapped.type !== 'Identifier') {
    return unwrapped
  }
  const definition = resolveVariable(sourceCode, unwrapped)?.defs[0]
  return definition?.type === 'Variable' &&
    definition.node.type === 'VariableDeclarator' &&
    definition.node.init
    ? unwrapExpression(definition.node.init)
    : unwrapped
}

function findOuterExpression(node: ESTree.Node): ESTree.Node {
  const { parent } = node
  return parent?.type === 'TSSatisfiesExpression' ||
    parent?.type === 'TSAsExpression' ||
    parent?.type === 'ParenthesizedExpression'
    ? findOuterExpression(parent)
    : node
}

function findOwnStatement(node: ESTree.Node) {
  const { parent } = findOuterExpression(node)
  if (
    parent?.type === 'ExportDefaultDeclaration' ||
    parent?.type === 'ReturnStatement'
  ) {
    return parent
  }
  if (parent?.type !== 'VariableDeclarator') {
    return null
  }
  const declaration = parent.parent
  return declaration?.parent?.type === 'ExportNamedDeclaration'
    ? declaration.parent
    : declaration
}

function matchIsOverride(node: ESTree.ObjectExpression) {
  const { parent } = findOuterExpression(node)
  const list = parent?.type === 'ArrayExpression' ? parent.parent : null
  const hasSettings =
    findValue(node, 'rules') !== null || findValue(node, 'options') !== null
  return (
    (findValue(node, 'files') !== null && hasSettings) ||
    (list?.type === 'Property' &&
      list.key.type === 'Identifier' &&
      list.key.name === 'overrides')
  )
}

function matchHasReasonAbove(sourceCode: SourceCode, node: ESTree.Node) {
  let line = node.loc.start.line - 1
  for (const { value, loc } of sourceCode
    .getCommentsBefore(node)
    .toReversed()) {
    const textBefore = sourceCode.lines[loc.start.line - 1]?.slice(
      0,
      loc.start.column
    )
    if (loc.end.line !== line || textBefore?.trim() !== '') {
      return false
    }
    if (!DIRECTIVE.test(value)) {
      return value.trim() !== ''
    }
    line = loc.start.line - 1
  }
  return false
}

export const requireConfigReason = defineRule({
  meta: {
    type: 'suggestion',
    messages: {
      missingReason:
        'Say why on the line above `{{name}}`: the fact of this project that the shared config does not know. With no such fact, delete it.'
    },
    schema: []
  },
  createOnce(context) {
    const visitedNodes = new Set<ESTree.Node>()

    const visitConstant = (expression: ESTree.Expression) => {
      const resolved = resolveConstant(context.sourceCode, expression)
      if (visitedNodes.has(resolved)) {
        return null
      }
      visitedNodes.add(resolved)
      return resolved
    }

    const checkReason = (node: ESTree.Node, name: string) => {
      if (!matchHasReasonAbove(context.sourceCode, node)) {
        context.report({ node, messageId: 'missingReason', data: { name } })
      }
    }

    const checkOverride = (override: ESTree.ObjectExpression) => {
      const hasReason = [
        override,
        override.properties[0],
        findOwnStatement(override)
      ].some((node) => {
        return node && matchHasReasonAbove(context.sourceCode, node)
      })
      if (!hasReason) {
        context.report({
          node: override,
          messageId: 'missingReason',
          data: { name: 'override' }
        })
      }
    }

    const checkRules = (rules: ESTree.Expression) => {
      const resolved = visitConstant(rules)
      const entries: readonly ObjectEntry[] =
        resolved?.type === 'ObjectExpression' ? resolved.properties : []
      for (const entry of entries) {
        if (entry.type === 'SpreadElement') {
          checkRules(entry.argument)
        } else {
          checkReason(entry, context.sourceCode.getText(entry.key))
        }
      }
    }

    const checkIgnoredPaths = (paths: ESTree.Expression) => {
      const resolved = visitConstant(paths)
      const statement = resolved && findOwnStatement(resolved)
      if (
        resolved?.type !== 'ArrayExpression' ||
        (statement && matchHasReasonAbove(context.sourceCode, statement))
      ) {
        return
      }
      for (const element of resolved.elements) {
        if (element?.type === 'SpreadElement') {
          if (!matchHasReasonAbove(context.sourceCode, element)) {
            checkIgnoredPaths(element.argument)
          }
        } else if (element) {
          checkReason(element, context.sourceCode.getText(element))
        }
      }
    }

    return {
      Program() {
        visitedNodes.clear()
      },
      ObjectExpression(node) {
        if (matchIsOverride(node)) {
          checkOverride(node)

          return
        }

        const rules = findValue(node, 'rules')
        const isPlugin = findValue(node, 'meta') !== null
        if (rules && !isPlugin) {
          checkRules(rules.value)
        }

        const ignorePatterns = findValue(node, 'ignorePatterns')
        if (
          ignorePatterns &&
          !matchHasReasonAbove(context.sourceCode, ignorePatterns)
        ) {
          checkIgnoredPaths(ignorePatterns.value)
        }
      }
    }
  }
})
