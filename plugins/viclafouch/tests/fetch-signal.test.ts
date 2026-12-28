import { RuleTester } from 'oxlint/plugins-dev'
import { fetchSignal } from '../rules/fetch-signal'

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { lang: 'ts' } }
})

const ERRORS = [{ messageId: 'missingSignal' }]

ruleTester.run('fetch-signal', fetchSignal, {
  valid: [
    {
      name: 'a timeout',
      code: 'await fetch(url, { signal: AbortSignal.timeout(5000) })'
    },
    {
      name: 'the signal of the caller',
      code: "const read = (signal: AbortSignal) => fetch(url, { method: 'HEAD', signal })"
    },
    {
      name: 'options that may carry a signal',
      code: 'await fetch(url, { ...init, headers })'
    },
    {
      name: 'options built elsewhere',
      code: 'await fetch(url, init)'
    },
    {
      name: 'a request, with the signal in the call',
      code: 'await fetch(new Request(url), { signal })'
    },
    {
      name: 'a key that may be the signal',
      code: 'await fetch(url, { [key]: value })'
    },
    {
      name: 'arguments that may carry a signal',
      code: 'const read = (...args: Parameters<typeof fetch>) => fetch(...args)'
    },
    {
      name: 'a fetch received as a param',
      code: 'const read = (fetch: typeof globalThis.fetch) => fetch(url)'
    },
    {
      name: 'the method of another object',
      code: 'await queryClient.fetch(url)'
    }
  ],
  invalid: [
    {
      name: 'an address alone',
      code: 'await fetch(url)',
      errors: ERRORS
    },
    {
      name: 'options without a signal',
      code: "await fetch(url, { method: 'POST', body })",
      errors: ERRORS
    },
    {
      name: 'options without a signal, behind a type',
      code: "await fetch(url, { method: 'POST' } satisfies RequestInit)",
      errors: ERRORS
    },
    {
      name: 'a request, even with its own signal',
      code: 'await fetch(new Request(url, { signal }))',
      errors: ERRORS
    },
    {
      name: 'the fetch of globalThis',
      code: 'await globalThis.fetch(url)',
      errors: ERRORS
    }
  ]
})
