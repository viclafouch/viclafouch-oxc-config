import { defineRule, type ESTree, type Variable } from '@oxlint/plugins'
import { findEnclosingFunction, resolveVariable } from './helpers/ast'
import { matchIsKnownEvidence, unwrapExpression } from './helpers/expression'
import {
  findLocalFunction,
  findPredicateSubjectIndex,
  findVariableAnnotation,
  getOwnerName,
  getKeyName,
  getParameterAnnotation,
  getParameterName
} from './helpers/function-signature'
import { createTypeBindings } from './helpers/type-bindings'
import type { TypeEnvironment } from './helpers/type-resolution'
import {
  classifyWideningTarget,
  collectTopLevelInterfaces,
  matchIsInformativeType,
  type WideningTarget
} from './helpers/widening-target'

const ACCUMULATOR_TARGETS = new Set<WideningTarget>([
  'open dictionary',
  'generic container'
])

function findDeclarator(variable: Variable) {
  const [definition] = variable.defs
  return variable.defs.length === 1 &&
    definition?.type === 'Variable' &&
    definition.node.type === 'VariableDeclarator'
    ? definition.node
    : null
}

function findStableInitializer(variable: Variable) {
  const declarator = findDeclarator(variable)
  const isStable =
    declarator?.parent.type === 'VariableDeclaration' &&
    declarator.parent.kind === 'const' &&
    variable.references.every((reference) => {
      return reference.init || !reference.isWrite()
    })
  return isStable ? declarator.init : null
}

function matchIsUnknownType(type: ESTree.TSType): boolean {
  if (type.type === 'TSParenthesizedType') {
    return matchIsUnknownType(type.typeAnnotation)
  }
  if (type.type === 'TSUnionType') {
    return type.types.some(matchIsUnknownType)
  }
  return type.type === 'TSUnknownKeyword'
}

function matchIsEmptyObject(expression: ESTree.Expression) {
  const unwrapped = unwrapExpression(expression)
  return (
    unwrapped.type === 'ObjectExpression' && unwrapped.properties.length === 0
  )
}

function matchIsInsideAssertion(node: ESTree.Node) {
  return (
    node.parent?.type === 'TSAsExpression' ||
    node.parent?.type === 'TSTypeAssertion'
  )
}

export const noKnownValueWidening = defineRule({
  meta: {
    type: 'problem',
    messages: {
      widening:
        'Let TypeScript infer {{subject}}, check it with `satisfies`, or name its type: the {{target}} type throws away what TypeScript knows.'
    },
    schema: []
  },
  createOnce(context) {
    const typeBindings = createTypeBindings()
    const pendingChecks: ((environment: TypeEnvironment) => void)[] = []

    const defer = (check: (environment: TypeEnvironment) => void) => {
      pendingChecks.push(check)
    }

    const matchIsKnownValue = (
      expression: ESTree.Expression,
      visited: ReadonlySet<Variable> = new Set()
    ): boolean => {
      if (matchIsKnownEvidence(expression)) {
        return true
      }
      const unwrapped = unwrapExpression(expression)
      const variable =
        unwrapped.type === 'Identifier'
          ? resolveVariable(context.sourceCode, unwrapped)
          : null
      if (!variable || visited.has(variable)) {
        return false
      }
      const initializer = findStableInitializer(variable)
      return (
        initializer !== null &&
        matchIsKnownValue(initializer, new Set([...visited, variable]))
      )
    }

    const matchIsKnownArgument = (
      expression: ESTree.Expression,
      environment: TypeEnvironment,
      visited: ReadonlySet<Variable> = new Set()
    ): boolean => {
      if (
        expression.type === 'ParenthesizedExpression' ||
        expression.type === 'TSNonNullExpression' ||
        expression.type === 'TSSatisfiesExpression'
      ) {
        return matchIsKnownArgument(expression.expression, environment, visited)
      }
      if (
        expression.type === 'TSAsExpression' ||
        expression.type === 'TSTypeAssertion'
      ) {
        return matchIsInformativeType(expression.typeAnnotation, environment)
      }
      if (expression.type === 'CallExpression') {
        const returnType = findLocalFunction(
          context.sourceCode,
          expression.callee
        )?.returnType?.typeAnnotation
        return (
          returnType !== undefined &&
          matchIsInformativeType(returnType, environment)
        )
      }
      if (expression.type !== 'Identifier') {
        return matchIsKnownEvidence(expression)
      }
      const variable = resolveVariable(context.sourceCode, expression)
      if (!variable || visited.has(variable)) {
        return false
      }
      const annotation = findVariableAnnotation(context.sourceCode, variable)
      if (annotation) {
        return matchIsInformativeType(annotation.typeAnnotation, environment)
      }
      const initializer = findStableInitializer(variable)
      return (
        initializer !== null &&
        matchIsKnownArgument(
          initializer,
          environment,
          new Set([...visited, variable])
        )
      )
    }

    const reportWidening = (
      expression: ESTree.Expression,
      target: WideningTarget | null,
      subject: string
    ) => {
      if (
        !target ||
        (ACCUMULATOR_TARGETS.has(target) && matchIsEmptyObject(expression)) ||
        !matchIsKnownValue(expression)
      ) {
        return
      }
      context.report({
        node: expression,
        messageId: 'widening',
        data: { subject, target }
      })
    }

    const checkAnnotatedFlow = (
      expression: ESTree.Expression,
      annotation: ESTree.TSTypeAnnotation | null | undefined,
      subject: string
    ) => {
      if (annotation) {
        defer((environment) => {
          reportWidening(
            expression,
            classifyWideningTarget(annotation.typeAnnotation, environment),
            subject
          )
        })
      }
    }

    const checkAssertion = (
      node: ESTree.TSAsExpression | ESTree.TSTypeAssertion
    ) => {
      if (!matchIsInsideAssertion(node)) {
        defer((environment) => {
          reportWidening(
            node.expression,
            classifyWideningTarget(node.typeAnnotation, environment),
            'the asserted value'
          )
        })
      }
    }

    const runPendingChecks = (program: ESTree.Program) => {
      const environment = {
        interfaces: collectTopLevelInterfaces(program),
        typeBindings
      }
      for (const check of pendingChecks) {
        check(environment)
      }
    }

    return {
      ...typeBindings.visitor,
      before() {
        typeBindings.reset()
        pendingChecks.splice(0)
      },
      VariableDeclarator(node) {
        if (node.init && node.id.type === 'Identifier') {
          checkAnnotatedFlow(
            node.init,
            node.id.typeAnnotation,
            `the binding \`${node.id.name}\``
          )
        }
      },
      PropertyDefinition(node) {
        if (node.value) {
          checkAnnotatedFlow(
            node.value,
            node.typeAnnotation,
            `the property \`${getKeyName(context.sourceCode, node.key)}\``
          )
        }
      },
      AccessorProperty(node) {
        if (node.value) {
          checkAnnotatedFlow(
            node.value,
            node.typeAnnotation,
            `the property \`${getKeyName(context.sourceCode, node.key)}\``
          )
        }
      },
      AssignmentExpression(node) {
        if (node.operator !== '=' || node.left.type !== 'Identifier') {
          return
        }
        const variable = resolveVariable(context.sourceCode, node.left)
        const declarator = variable ? findDeclarator(variable) : null
        if (declarator?.id.type === 'Identifier') {
          checkAnnotatedFlow(
            node.right,
            declarator.id.typeAnnotation,
            `the binding \`${declarator.id.name}\``
          )
        }
      },
      CallExpression(node) {
        const owner = findLocalFunction(context.sourceCode, node.callee)
        const index = owner
          ? findPredicateSubjectIndex(context.sourceCode, owner)
          : null
        const parameter = index === null ? undefined : owner?.params[index]
        const argument = index === null ? undefined : node.arguments[index]
        const annotation = parameter ? getParameterAnnotation(parameter) : null
        if (
          !owner ||
          !parameter ||
          !argument ||
          argument.type === 'SpreadElement' ||
          !annotation ||
          !matchIsUnknownType(annotation.typeAnnotation)
        ) {
          return
        }
        defer((environment) => {
          if (matchIsKnownArgument(argument, environment)) {
            context.report({
              node: argument,
              messageId: 'widening',
              data: {
                subject: `the argument \`${getParameterName(parameter, context.sourceCode)}\` of \`${getOwnerName(context.sourceCode, owner)}\``,
                target: 'unknown'
              }
            })
          }
        })
      },
      ReturnStatement(node) {
        const owner = findEnclosingFunction(node)
        if (node.argument) {
          checkAnnotatedFlow(
            node.argument,
            owner?.returnType,
            `the return value of \`${getOwnerName(context.sourceCode, owner)}\``
          )
        }
      },
      ArrowFunctionExpression(node) {
        if (node.body.type !== 'BlockStatement') {
          checkAnnotatedFlow(
            node.body,
            node.returnType,
            `the return value of \`${getOwnerName(context.sourceCode, node)}\``
          )
        }
      },
      TSAsExpression: checkAssertion,
      TSTypeAssertion: checkAssertion,
      'Program:exit': runPendingChecks
    }
  }
})
