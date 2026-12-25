import { RuleTester } from 'oxlint/plugins-dev'
import { describe, it } from 'vitest'
import { noUnknownReturns } from '../rules/no-unknown-returns'

// oxlint-disable-next-line typescript/strict-void-return -- the oxlint RuleTester docs assign the vitest describe as is
RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { lang: 'ts' } }
})

ruleTester.run('no-unknown-returns', noUnknownReturns, {
  valid: [
    {
      name: 'a named domain type',
      code: 'function parse(): User { return user }'
    },
    {
      name: 'a type parameter that shadows an unknown alias',
      code: 'type Value = unknown\nfunction generic<Value>(): Value { return value }'
    },
    {
      name: 'a mapped type key that shadows an unknown alias',
      code: 'type Key = unknown\ntype Mapped<Input> = { [Key in keyof Input]: () => Key }'
    },
    {
      name: 'an infer type that shadows an unknown alias',
      code: 'type Item = unknown\ntype Unpacked<Input> = Input extends Promise<infer Item> ? () => Item : never'
    },
    {
      name: 'an alias of an object with an unknown field',
      code: 'type Result = { value: unknown }\nfunction load(): Result { return result }'
    },
    {
      name: 'a promise of a domain type',
      code: 'function load(): Promise<User> { return promise }'
    },
    {
      name: 'a generic alias applied to a domain type',
      code: 'type Identity<T> = T\nfunction load(): Identity<User> { return user }'
    },
    {
      name: 'a block alias that shadows an unknown alias',
      code: 'type Value = unknown\nfunction outer() { type Value = User\nfunction load(): Value { return user } }'
    }
  ],
  invalid: [
    {
      name: 'a function declaration',
      code: 'function load(): unknown { return input }',
      errors: [{ messageId: 'unknownReturn' }]
    },
    {
      name: 'an arrow function',
      code: 'const load = (): unknown => input',
      errors: [{ messageId: 'unknownReturn' }]
    },
    {
      name: 'a function type',
      code: 'type Loader = () => unknown',
      errors: [{ messageId: 'unknownReturn' }]
    },
    {
      name: 'a method signature',
      code: 'interface Loader { load(): unknown }',
      errors: [{ messageId: 'unknownReturn' }]
    },
    {
      name: 'a declared function',
      code: 'declare function load(): unknown',
      errors: [{ messageId: 'unknownReturn' }]
    },
    {
      name: 'a union with unknown',
      code: 'function load(): string | unknown { return input }',
      errors: [{ messageId: 'unknownReturn' }]
    },
    {
      name: 'a promise of unknown',
      code: 'function load(): Promise<unknown> { return promise }',
      errors: [{ messageId: 'unknownReturn' }]
    },
    {
      name: 'an alias of unknown declared after its use',
      code: 'function load(): UnknownValue { return input }\ntype UnknownValue = unknown',
      errors: [{ messageId: 'unknownReturn' }]
    },
    {
      name: 'an infer type outside the true branch keeps the unknown alias',
      code: 'type Item = unknown\ntype Fallback<Input> = Input extends infer Item ? string : () => Item',
      errors: [{ messageId: 'unknownReturn' }]
    },
    {
      name: 'a generic alias that wraps unknown in a promise',
      code: 'type Identity<T> = T\ntype Wrapped<T> = Promise<Identity<T>>\nfunction load(): Wrapped<unknown> { return promise }',
      errors: [{ messageId: 'unknownReturn' }]
    }
  ]
})
