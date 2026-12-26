import type { ESTree } from '@oxlint/plugins'
import {
  getTypeReferenceName,
  resolveTypeArguments,
  type TypeBindings
} from './type-bindings'

type Substitutions = ReadonlyMap<string, ESTree.TSType>

export type TypeEnvironment = {
  interfaces: ReadonlyMap<string, ESTree.TSInterfaceDeclaration[]>
  typeBindings: TypeBindings
}

export type Resolution = {
  environment: TypeEnvironment
  substitutions: Substitutions
  resolving: ReadonlySet<string>
}

const BUILT_INS = new Set([
  'Record',
  'Readonly',
  'Partial',
  'Required',
  'Pick',
  'Omit',
  'PropertyKey',
  'NonNullable'
])

const TRANSPARENT_WRAPPERS = new Set([
  'Readonly',
  'Partial',
  'Required',
  'NonNullable'
])

export function matchIsBuiltIn(
  name: string,
  use: ESTree.Node,
  environment: TypeEnvironment
) {
  return (
    BUILT_INS.has(name) &&
    !environment.typeBindings.matchIsLocallyDeclared(name, use)
  )
}

export function matchIsTransparentWrapper(
  name: string,
  use: ESTree.Node,
  environment: TypeEnvironment
) {
  return (
    TRANSPARENT_WRAPPERS.has(name) && matchIsBuiltIn(name, use, environment)
  )
}

export function unwrapTransparentType(type: ESTree.TSType) {
  let current = type
  while (
    current.type === 'TSParenthesizedType' ||
    (current.type === 'TSTypeOperator' && current.operator === 'readonly')
  ) {
    current = current.typeAnnotation
  }
  return current
}

export function matchIsUnappliedReferenceTo(type: ESTree.TSType, name: string) {
  const unwrapped = unwrapTransparentType(type)
  return (
    unwrapped.type === 'TSTypeReference' &&
    getTypeReferenceName(unwrapped) === name &&
    !unwrapped.typeArguments?.params.length
  )
}

function resolveSubstitution(
  type: ESTree.TSType,
  substitutions: Substitutions,
  resolving: ReadonlySet<string> = new Set()
): ESTree.TSType {
  const name = getTypeReferenceName(unwrapTransparentType(type))
  const substitution = name ? substitutions.get(name) : undefined
  if (!name || !substitution || resolving.has(name)) {
    return type
  }
  return resolveSubstitution(
    substitution,
    substitutions,
    new Set([...resolving, name])
  )
}

function substituteTypeParameters(
  alias: ESTree.TSTypeAliasDeclaration,
  reference: ESTree.TSTypeReference,
  base: Substitutions
) {
  const typeArguments = resolveTypeArguments(alias, reference)
  if (!typeArguments) {
    return null
  }
  const next = new Map(base)
  for (const { name, type } of typeArguments) {
    next.set(name, resolveSubstitution(type, next))
  }
  return next
}

export function resolveAlias(
  reference: ESTree.TSTypeReference,
  name: string,
  resolution: Resolution
) {
  const alias = resolution.environment.typeBindings.findVisibleAlias(
    name,
    reference
  )
  const substitutions =
    alias && !resolution.resolving.has(name)
      ? substituteTypeParameters(alias, reference, resolution.substitutions)
      : null
  if (!alias || !substitutions) {
    return null
  }
  return {
    alias,
    resolution: {
      environment: resolution.environment,
      substitutions,
      resolving: new Set([...resolution.resolving, name])
    }
  }
}

export function startResolution(environment: TypeEnvironment): Resolution {
  return { environment, substitutions: new Map(), resolving: new Set() }
}
