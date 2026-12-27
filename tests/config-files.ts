import { readdirSync } from 'node:fs'
import { basename, resolve } from 'node:path'

export const allConfigFiles = readdirSync(
  resolve(import.meta.dirname, '../configs')
)
  .filter((file) => {
    return file.endsWith('.ts')
  })
  .map((file) => {
    return basename(file, '.ts')
  })

export function toCamelCase(kebab: string): string {
  return kebab.replaceAll(/-([a-z])/gu, (_, char: string) => {
    return char.toUpperCase()
  })
}
