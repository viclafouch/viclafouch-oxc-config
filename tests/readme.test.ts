import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { allConfigFiles, toCamelCase } from './config-files'

const README = readFileSync(
  resolve(import.meta.dirname, '../README.md'),
  'utf8'
)
const VERSION = /\d+\.\d+|[<>]=? ?\d+/gu

describe('the README', () => {
  it('should leave each version to package.json, which moves with every release of oxc', () => {
    expect(README.match(VERSION)).toBeNull()
  })

  it.each(allConfigFiles.map(toCamelCase))(
    'should tell when to pick `%s`',
    (name) => {
      expect(README).toContain(`\`${name}\``)
    }
  )
})
