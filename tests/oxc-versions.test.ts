import { describe, expect, it } from 'vitest'
import {
  dependencies,
  devDependencies,
  peerDependencies
} from '../package.json' with { type: 'json' }

const ONE_MINOR = /^~\d+\.\d+\.\d+$/u

describe('the oxc versions', () => {
  it('should hold oxlint and oxfmt to the minor this config was tried on', () => {
    expect(peerDependencies.oxlint).toMatch(ONE_MINOR)
    expect(peerDependencies.oxfmt).toMatch(ONE_MINOR)
    expect(devDependencies.oxlint).toBe(peerDependencies.oxlint)
    expect(devDependencies.oxfmt).toBe(peerDependencies.oxfmt)
    expect(dependencies['@oxlint/plugins']).toBe(peerDependencies.oxlint)
  })
})
