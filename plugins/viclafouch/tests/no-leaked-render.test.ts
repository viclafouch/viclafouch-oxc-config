import { RuleTester } from 'oxlint/plugins-dev'
import { describe, it } from 'vitest'
import { noLeakedRender } from '../rules/no-leaked-render'

// oxlint-disable-next-line typescript/strict-void-return -- the oxlint RuleTester docs assign the vitest describe as is
RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { lang: 'tsx' } }
})

ruleTester.run('no-leaked-render', noLeakedRender, {
  valid: [
    {
      name: 'a ternary ending in null',
      code: 'const Page = () => <div>{isOpen ? <Modal /> : null}</div>'
    },
    {
      name: 'a && in the condition of a ternary',
      code: 'const Page = () => <div>{isOpen && isReady ? <Modal /> : null}</div>'
    },
    {
      name: 'a && as a boolean prop',
      code: 'const Page = () => <Button disabled={isLoading && !isReady} />'
    },
    {
      name: 'a fallback rendered with || or ??',
      code: 'const Page = () => <div>{title || <Untitled />}{label ?? <Untitled />}</div>'
    }
  ],
  invalid: [
    {
      name: 'an element passed to a prop with &&',
      code: 'const Page = () => <Layout aside={isOpen && <Sidebar />} />',
      errors: [
        {
          messageId: 'leakedRender',
          suggestions: [
            {
              messageId: 'useTernary',
              output:
                'const Page = () => <Layout aside={isOpen ? <Sidebar /> : null} />'
            }
          ]
        }
      ]
    },
    {
      name: 'a fragment stored in a variable with &&',
      code: 'const footer = hasActions && <><Cancel /><Submit /></>',
      errors: [
        {
          messageId: 'leakedRender',
          suggestions: [
            {
              messageId: 'useTernary',
              output:
                'const footer = hasActions ? <><Cancel /><Submit /></> : null'
            }
          ]
        }
      ]
    },
    {
      name: 'a string rendered with &&',
      code: "const Cart = () => <p>{count && 'items'}</p>",
      errors: [
        {
          messageId: 'leakedRender',
          suggestions: [
            {
              messageId: 'useTernary',
              output: "const Cart = () => <p>{count ? 'items' : null}</p>"
            }
          ]
        }
      ]
    },
    {
      name: 'a && in the consequent of a ternary',
      code: 'const Page = () => <div>{isAdmin ? isOpen && <Modal /> : null}</div>',
      errors: [
        {
          messageId: 'leakedRender',
          suggestions: [
            {
              messageId: 'useTernary',
              output:
                'const Page = () => <div>{isAdmin ? isOpen ? <Modal /> : null : null}</div>'
            }
          ]
        }
      ]
    },
    {
      name: 'a chain of &&',
      code: 'const Page = () => <div>{isOpen && isReady && <Modal />}</div>',
      errors: [
        {
          messageId: 'leakedRender',
          suggestions: [
            {
              messageId: 'useTernary',
              output:
                'const Page = () => <div>{isOpen && isReady ? <Modal /> : null}</div>'
            }
          ]
        }
      ]
    },
    {
      name: 'parentheses around both operands',
      code: 'const Page = () => <div>{(isOpen || isPinned) && (\n  <Modal />\n)}</div>',
      errors: [
        {
          messageId: 'leakedRender',
          suggestions: [
            {
              messageId: 'useTernary',
              output:
                'const Page = () => <div>{(isOpen || isPinned) ? (\n  <Modal />\n) : null}</div>'
            }
          ]
        }
      ]
    },
    {
      name: 'a && in the branch of a nested ternary',
      code: "const Page = () => <div>{isAdmin ? <Admin /> : isGuest ? <Guest /> : count && 'items'}</div>",
      errors: [
        {
          messageId: 'leakedRender',
          suggestions: [
            {
              messageId: 'useTernary',
              output:
                "const Page = () => <div>{isAdmin ? <Admin /> : isGuest ? <Guest /> : count ? 'items' : null}</div>"
            }
          ]
        }
      ]
    }
  ]
})
