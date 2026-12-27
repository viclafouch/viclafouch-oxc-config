import { RuleTester } from 'oxlint/plugins-dev'
import { noDynamicIn } from '../rules/no-dynamic-in'

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { lang: 'ts' } }
})

const ERRORS = [{ messageId: 'dynamicIn' }]

ruleTester.run('no-dynamic-in', noDynamicIn, {
  valid: [
    {
      name: 'a literal key that narrows a union',
      code: "const isUser = 'id' in value"
    },
    {
      name: 'a constant that holds a literal key',
      code: "const KEY = 'id'\nconst isUser = KEY in value"
    },
    {
      name: 'a constant that holds a symbol',
      code: "const BRAND = Symbol('brand')\nconst isBranded = BRAND in value"
    },
    {
      name: 'a private field',
      code: 'class Box { #size = 1; static matchIsBox(value: object) { return #size in value } }'
    },
    {
      name: 'a loop over the keys',
      code: 'for (const key in options) { read(key) }'
    },
    {
      name: 'a mapped type',
      code: 'type Labels = { [TKey in Keys]: string }'
    },
    {
      name: 'the lookup of an own key',
      code: 'const isKnown = Object.hasOwn(CATEGORIES, slug)'
    }
  ],
  invalid: [
    {
      name: 'a parameter as the key',
      code: 'const matchIsKnown = (slug: string) => slug in CATEGORIES',
      errors: ERRORS
    },
    {
      name: 'a property as the key',
      code: 'const isKnown = params.slug in CATEGORIES',
      errors: ERRORS
    },
    {
      name: 'a constant that holds a computed key',
      code: 'const slug = readSlug()\nconst isKnown = slug in CATEGORIES',
      errors: ERRORS
    },
    {
      name: 'a let that starts with a literal key',
      code: "let key = 'id'\nkey = readKey()\nconst isKnown = key in CATEGORIES",
      errors: ERRORS
    },
    {
      name: 'an expression that computes the key',
      code: 'const isKnown = (prefix + "-id") in CATEGORIES',
      errors: ERRORS
    }
  ]
})
