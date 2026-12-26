import type { ESTree } from '@oxlint/plugins'
import { getTypeReferenceName } from './type-bindings'
import {
  matchIsBuiltIn,
  matchIsTransparentWrapper,
  matchIsUnappliedReferenceTo,
  resolveAlias,
  startResolution,
  unwrapTransparentType,
  type Resolution,
  type TypeEnvironment
} from './type-resolution'

export type WideningTarget =
  | 'anonymous object'
  | 'generic container'
  | 'object'
  | 'open dictionary'
  | 'unknown'

type UnsafeValue = 'any' | 'empty object' | 'object' | 'union' | 'unknown'

const BROAD_KEY_TYPES = new Set([
  'TSStringKeyword',
  'TSNumberKeyword',
  'TSSymbolKeyword'
])

const WIDENING_KEYWORDS = new Map<string, 'object' | 'unknown'>([
  ['TSUnknownKeyword', 'unknown'],
  ['TSObjectKeyword', 'object']
])

const UNSAFE_KEYWORDS = new Map<string, UnsafeValue>([
  ...WIDENING_KEYWORDS,
  ['TSAnyKeyword', 'any']
])

export function collectTopLevelInterfaces(program: ESTree.Program) {
  const interfaces = new Map<string, ESTree.TSInterfaceDeclaration[]>()
  for (const statement of program.body) {
    const declaration =
      statement.type === 'ExportNamedDeclaration' ||
      statement.type === 'ExportDefaultDeclaration'
        ? statement.declaration
        : statement
    if (declaration?.type === 'TSInterfaceDeclaration') {
      interfaces.set(declaration.id.name, [
        ...(interfaces.get(declaration.id.name) ?? []),
        declaration
      ])
    }
  }
  return interfaces
}

function matchIsEffectivelyEmptyMember(member: ESTree.TSSignature) {
  return (
    member.type === 'TSPropertySignature' &&
    member.optional &&
    member.typeAnnotation !== null &&
    member.typeAnnotation !== undefined &&
    unwrapTransparentType(member.typeAnnotation.typeAnnotation).type ===
      'TSNeverKeyword'
  )
}

function matchIsEffectivelyEmptyInterface(
  declarations: ESTree.TSInterfaceDeclaration[]
) {
  const [declaration] = declarations
  return (
    declarations.length === 1 &&
    declaration !== undefined &&
    declaration.extends.length === 0 &&
    declaration.body.body.every(matchIsEffectivelyEmptyMember)
  )
}

function findUnsafeIntersection(
  intersection: ESTree.TSIntersectionType,
  resolution: Resolution
) {
  const unsafeMembers = intersection.types.map((member) => {
    return findUnsafeValue(member, resolution)
  })
  if (unsafeMembers.includes('any')) {
    return 'any'
  }
  return unsafeMembers.includes(null) ? null : (unsafeMembers[0] ?? null)
}

function findUnsafeValue(
  type: ESTree.TSType,
  resolution: Resolution
): UnsafeValue | null {
  const unwrapped = unwrapTransparentType(type)
  const keyword = UNSAFE_KEYWORDS.get(unwrapped.type)
  if (keyword) {
    return keyword
  }
  if (unwrapped.type === 'TSTypeLiteral') {
    return unwrapped.members.every(matchIsEffectivelyEmptyMember)
      ? 'empty object'
      : null
  }
  if (unwrapped.type === 'TSUnionType') {
    return unwrapped.types.some((member) => {
      return findUnsafeValue(member, resolution) !== null
    })
      ? 'union'
      : null
  }
  if (unwrapped.type === 'TSIntersectionType') {
    return findUnsafeIntersection(unwrapped, resolution)
  }
  return unwrapped.type === 'TSTypeReference'
    ? findUnsafeReference(unwrapped, resolution)
    : null
}

function findUnsafeReference(
  reference: ESTree.TSTypeReference,
  resolution: Resolution
): UnsafeValue | null {
  const name = getTypeReferenceName(reference)
  if (!name) {
    return null
  }
  const { environment, substitutions } = resolution
  if (matchIsTransparentWrapper(name, reference, environment)) {
    const wrapped = reference.typeArguments?.params[0]
    return wrapped ? findUnsafeValue(wrapped, resolution) : null
  }
  const substitution = substitutions.get(name)
  if (substitution) {
    return matchIsUnappliedReferenceTo(substitution, name)
      ? null
      : findUnsafeValue(substitution, resolution)
  }
  const interfaces = environment.interfaces.get(name)
  if (interfaces) {
    return matchIsEffectivelyEmptyInterface(interfaces) ? 'empty object' : null
  }
  const resolved = resolveAlias(reference, name, resolution)
  return resolved
    ? findUnsafeValue(resolved.alias.typeAnnotation, resolved.resolution)
    : null
}

export function matchIsInformativeType(
  type: ESTree.TSType,
  environment: TypeEnvironment
) {
  return findUnsafeValue(type, startResolution(environment)) === null
}

function matchIsBroadKey(type: ESTree.TSType, resolution: Resolution): boolean {
  const unwrapped = unwrapTransparentType(type)
  if (BROAD_KEY_TYPES.has(unwrapped.type)) {
    return true
  }
  if (unwrapped.type === 'TSUnionType') {
    return unwrapped.types.some((member) => {
      return matchIsBroadKey(member, resolution)
    })
  }
  const name = getTypeReferenceName(unwrapped)
  if (unwrapped.type !== 'TSTypeReference' || !name) {
    return false
  }
  const { environment, substitutions } = resolution
  const substitution = substitutions.get(name)
  if (substitution && !matchIsUnappliedReferenceTo(substitution, name)) {
    return matchIsBroadKey(substitution, resolution)
  }
  if (name === 'PropertyKey' && matchIsBuiltIn(name, unwrapped, environment)) {
    return true
  }
  const alias = environment.typeBindings.findVisibleAlias(name, unwrapped)
  if (
    !alias ||
    (alias.typeParameters?.params.length ?? 0) > 0 ||
    resolution.resolving.has(name)
  ) {
    return false
  }
  return matchIsBroadKey(alias.typeAnnotation, {
    ...resolution,
    resolving: new Set([...resolution.resolving, name])
  })
}

function matchIsOpenRecord(
  type: ESTree.TSTypeReference,
  resolution: Resolution
) {
  const key = type.typeArguments?.params[0]
  return !key || matchIsBroadKey(key, { ...resolution, resolving: new Set() })
}

function matchHasIndexSignature(literal: ESTree.TSTypeLiteral) {
  return literal.members.some((member) => {
    return member.type === 'TSIndexSignature'
  })
}

function classifyAliasTarget(
  type: ESTree.TSType,
  resolution: Resolution
): WideningTarget | null {
  const unwrapped = unwrapTransparentType(type)
  const keyword = WIDENING_KEYWORDS.get(unwrapped.type)
  if (keyword) {
    return keyword
  }
  if (unwrapped.type === 'TSTypeLiteral') {
    return matchHasIndexSignature(unwrapped) ? 'open dictionary' : null
  }
  if (unwrapped.type === 'TSMappedType') {
    return matchIsBroadKey(unwrapped.constraint, {
      ...resolution,
      resolving: new Set()
    })
      ? 'open dictionary'
      : null
  }
  return unwrapped.type === 'TSTypeReference'
    ? classifyAliasReference(unwrapped, resolution)
    : null
}

function classifyAliasReference(
  reference: ESTree.TSTypeReference,
  resolution: Resolution
): WideningTarget | null {
  const name = getTypeReferenceName(reference)
  if (!name) {
    return null
  }
  const { environment, substitutions } = resolution
  const substitution = substitutions.get(name)
  if (substitution) {
    return matchIsUnappliedReferenceTo(substitution, name)
      ? null
      : classifyAliasTarget(substitution, resolution)
  }
  if (matchIsTransparentWrapper(name, reference, environment)) {
    const wrapped = reference.typeArguments?.params[0]
    return wrapped ? classifyAliasTarget(wrapped, resolution) : null
  }
  if (name === 'Record' && matchIsBuiltIn(name, reference, environment)) {
    return matchIsOpenRecord(reference, resolution) ? 'open dictionary' : null
  }
  const resolved = resolveAlias(reference, name, resolution)
  return resolved
    ? classifyAliasTarget(resolved.alias.typeAnnotation, resolved.resolution)
    : null
}

export function classifyWideningTarget(
  type: ESTree.TSType,
  environment: TypeEnvironment
): WideningTarget | null {
  const unwrapped = unwrapTransparentType(type)
  const keyword = WIDENING_KEYWORDS.get(unwrapped.type)
  if (keyword) {
    return keyword
  }
  if (unwrapped.type === 'TSTypeLiteral') {
    if (matchHasIndexSignature(unwrapped)) {
      return 'open dictionary'
    }
    return unwrapped.members.length > 0 ? 'anonymous object' : null
  }
  if (unwrapped.type === 'TSMappedType') {
    return 'open dictionary'
  }
  return unwrapped.type === 'TSTypeReference'
    ? classifyWideningReference(unwrapped, environment)
    : null
}

function classifyWideningReference(
  reference: ESTree.TSTypeReference,
  environment: TypeEnvironment
): WideningTarget | null {
  const name = getTypeReferenceName(reference)
  if (!name) {
    return null
  }
  if (matchIsTransparentWrapper(name, reference, environment)) {
    const wrapped = reference.typeArguments?.params[0]
    return wrapped ? classifyWideningTarget(wrapped, environment) : null
  }
  if (name === 'Record' && matchIsBuiltIn(name, reference, environment)) {
    return matchIsOpenRecord(reference, startResolution(environment))
      ? 'open dictionary'
      : null
  }
  const resolved = resolveAlias(reference, name, startResolution(environment))
  if (!resolved) {
    return null
  }
  const target = classifyAliasTarget(
    resolved.alias.typeAnnotation,
    resolved.resolution
  )
  if ((resolved.alias.typeParameters?.params.length ?? 0) === 0) {
    return target
  }
  return target === 'open dictionary' ? 'generic container' : null
}
