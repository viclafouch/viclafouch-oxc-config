// A preset that sets no-restricted-properties again replaces the list of the preset before it, so each one spreads this list
export const RESTRICTED_PROPERTIES = [
  {
    object: 'Object',
    property: 'create',
    message:
      'Write the object with braces, a `Map` for a dictionary, or a class for a shared prototype.'
  },
  {
    object: 'Object',
    property: 'setPrototypeOf',
    message:
      'Write a class: one that extends `Error` keeps its prototype since ES2015, and `instanceof` works.'
  }
] as const satisfies readonly object[]
