import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import plugin from '../plugins/viclafouch'

const README = readFileSync(
  resolve(import.meta.dirname, '../plugins/viclafouch/README.md'),
  'utf8'
)
const RULE_ROW = /^\| \[`(?<name>[a-z-]+)`\]\(rules\/\k<name>\.ts\)/gmu
const SECTION = /^## (?<title>.+)$/gmu

describe('the README of the plugin', () => {
  it('should give each rule one row', () => {
    const names = [...README.matchAll(RULE_ROW)].map((row) => {
      return row.groups?.name
    })

    expect(names).toStrictEqual(Object.keys(plugin.rules))
  })

  it('should never explain a rule in a section of its own', () => {
    const titles = [...README.matchAll(SECTION)].map((section) => {
      return section.groups?.title
    })

    expect(titles).toStrictEqual(['Rules', 'Add a rule'])
  })
})
