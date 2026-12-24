import type { ESTree } from '@oxlint/plugins'

type TypeBinding = {
  alias: ESTree.TSTypeAliasDeclaration | null
  scope: ESTree.Node
}

type Substitution = {
  type: ESTree.TSType
  substitutions: Substitutions
}

type Substitutions = ReadonlyMap<string, Substitution>

type TypeArgument = {
  name: string
  type: ESTree.TSType
  isDefault: boolean
}

export type TypeMatcher = (
  type: ESTree.TSType,
  matches: (child: ESTree.TSType) => boolean
) => boolean

export type TypeBindings = ReturnType<typeof createTypeBindings>

function findTypeScope(node: ESTree.Node) {
  let current: ESTree.Node | null = node.parent
  while (current) {
    if (
      current.type === 'Program' ||
      current.type === 'BlockStatement' ||
      current.type === 'TSModuleBlock' ||
      current.type === 'StaticBlock' ||
      current.type === 'SwitchStatement'
    ) {
      return current
    }
    current = current.parent
  }
  return node
}

function measureAncestorDistance(ancestor: ESTree.Node, node: ESTree.Node) {
  let current: ESTree.Node | null = node
  let distance = 0
  while (current) {
    if (current === ancestor) {
      return distance
    }
    current = current.parent
    distance += 1
  }
  return null
}

function matchIsDescendant(node: ESTree.Node, ancestor: ESTree.Node) {
  return measureAncestorDistance(ancestor, node) !== null
}

export function resolveTypeArguments(
  alias: ESTree.TSTypeAliasDeclaration,
  reference: ESTree.TSTypeReference
) {
  const parameters = alias.typeParameters?.params ?? []
  const explicitArguments = reference.typeArguments?.params ?? []
  const typeArguments: TypeArgument[] = []
  for (const [index, parameter] of parameters.entries()) {
    const explicitArgument = explicitArguments[index]
    const type = explicitArgument ?? parameter.default
    if (!type) {
      return null
    }
    typeArguments.push({
      name: parameter.name.name,
      type,
      isDefault: !explicitArgument
    })
  }
  return typeArguments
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
  for (const { name, type, isDefault } of typeArguments) {
    next.set(name, { type, substitutions: new Map(isDefault ? next : base) })
  }
  return next
}

export function getTypeReferenceName(type: ESTree.TSType) {
  return type.type === 'TSTypeReference' && type.typeName.type === 'Identifier'
    ? type.typeName.name
    : null
}

function getDeclaredTypeParameterNames(node: ESTree.Node) {
  const parameters =
    'typeParameters' in node ? (node.typeParameters?.params ?? []) : []
  return parameters.map((parameter) => {
    return parameter.name.name
  })
}

export function createTypeBindings() {
  const bindingsByName = new Map<string, TypeBinding[]>()
  const inferTypes: ESTree.TSInferType[] = []

  const addBinding = (
    name: string,
    node: ESTree.Node,
    alias: ESTree.TSTypeAliasDeclaration | null = null
  ) => {
    const binding = { alias, scope: findTypeScope(node) }
    const bindings = bindingsByName.get(name)
    if (bindings) {
      bindings.push(binding)
    } else {
      bindingsByName.set(name, [binding])
    }
  }

  const collectInferNames = (extendsType: ESTree.TSType) => {
    return inferTypes
      .filter((inferType) => {
        return matchIsDescendant(inferType, extendsType)
      })
      .map((inferType) => {
        return inferType.typeParameter.name.name
      })
  }

  const collectImplicitNames = (node: ESTree.Node, child: ESTree.Node) => {
    if (
      node.type === 'TSMappedType' &&
      (child === node.nameType || child === node.typeAnnotation)
    ) {
      return [node.key.name]
    }
    if (node.type === 'TSConditionalType' && child === node.trueType) {
      return collectInferNames(node.extendsType)
    }
    return []
  }

  const collectTypeParameterNames = (use: ESTree.Node) => {
    const names = new Set<string>()
    let descendant = use
    let current: ESTree.Node | null = use
    while (current && current.type !== 'Program') {
      for (const name of [
        ...getDeclaredTypeParameterNames(current),
        ...collectImplicitNames(current, descendant)
      ]) {
        names.add(name)
      }
      descendant = current
      current = current.parent
    }
    return names
  }

  const findNearestBindings = (name: string, use: ESTree.Node) => {
    let nearestDistance = Number.POSITIVE_INFINITY
    let nearest: TypeBinding[] = []
    for (const binding of bindingsByName.get(name) ?? []) {
      const distance = measureAncestorDistance(binding.scope, use)
      if (distance !== null && distance < nearestDistance) {
        nearestDistance = distance
        nearest = [binding]
      } else if (distance === nearestDistance) {
        nearest = [...nearest, binding]
      }
    }
    return nearest
  }

  const findVisibleAlias = (name: string, use: ESTree.Node) => {
    if (collectTypeParameterNames(use).has(name)) {
      return null
    }
    const bindings = findNearestBindings(name, use)
    return bindings.length === 1 ? (bindings[0]?.alias ?? null) : null
  }

  const matchIsLocallyDeclared = (name: string, use: ESTree.Node) => {
    return (
      collectTypeParameterNames(use).has(name) ||
      findNearestBindings(name, use).length > 0
    )
  }

  const matchResolvedType = (type: ESTree.TSType, matcher: TypeMatcher) => {
    const evaluate = (
      current: ESTree.TSType,
      substitutions: Substitutions,
      resolvingAliases: ReadonlySet<ESTree.TSTypeAliasDeclaration>
    ): boolean => {
      const name = getTypeReferenceName(current)
      if (current.type === 'TSTypeReference' && name) {
        const substitution = substitutions.get(name)
        if (substitution && !current.typeArguments?.params.length) {
          return evaluate(
            substitution.type,
            substitution.substitutions,
            resolvingAliases
          )
        }
        const alias = findVisibleAlias(name, current)
        const nextSubstitutions =
          alias && !resolvingAliases.has(alias)
            ? substituteTypeParameters(alias, current, substitutions)
            : null
        if (alias && nextSubstitutions) {
          return evaluate(
            alias.typeAnnotation,
            nextSubstitutions,
            new Set([...resolvingAliases, alias])
          )
        }
      }
      return matcher(current, (child) => {
        return evaluate(child, substitutions, resolvingAliases)
      })
    }
    return evaluate(type, new Map(), new Set())
  }

  return {
    findVisibleAlias,
    matchIsLocallyDeclared,
    matchResolvedType,
    reset() {
      bindingsByName.clear()
      inferTypes.splice(0)
    },
    visitor: {
      TSTypeAliasDeclaration(node: ESTree.TSTypeAliasDeclaration) {
        addBinding(node.id.name, node, node)
      },
      TSInterfaceDeclaration(node: ESTree.TSInterfaceDeclaration) {
        addBinding(node.id.name, node)
      },
      TSEnumDeclaration(node: ESTree.TSEnumDeclaration) {
        addBinding(node.id.name, node)
      },
      ClassDeclaration(node: ESTree.Class) {
        if (node.id) {
          addBinding(node.id.name, node)
        }
      },
      ClassExpression(node: ESTree.Class) {
        if (node.id) {
          addBinding(node.id.name, node)
        }
      },
      ImportSpecifier(node: ESTree.ImportSpecifier) {
        addBinding(node.local.name, node)
      },
      ImportDefaultSpecifier(node: ESTree.ImportDefaultSpecifier) {
        addBinding(node.local.name, node)
      },
      ImportNamespaceSpecifier(node: ESTree.ImportNamespaceSpecifier) {
        addBinding(node.local.name, node)
      },
      TSInferType(node: ESTree.TSInferType) {
        inferTypes.push(node)
      }
    }
  }
}
