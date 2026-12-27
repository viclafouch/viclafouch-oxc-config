import { execFile } from 'node:child_process'
import { unlink, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { promisify } from 'node:util'
import { describe, it, expect } from 'vitest'
import { allConfigFiles, toCamelCase } from './config-files'
import { matchIsProcessOutput } from './lint-file'

// oxlint-disable-next-line typescript/strict-void-return -- promisify reads the custom promisified execFile, as the Node docs show
const execFileAsync = promisify(execFile)

const ROOT = resolve(import.meta.dirname, '..')
const DUMMY_FILE = resolve(ROOT, 'index.ts')

function tmpConfigPath(name: string): string {
  return resolve(ROOT, `.oxlint.test-${name}.ts`)
}

async function validateConfig(
  name: string,
  configLines: string[]
): Promise<string> {
  const tmpPath = tmpConfigPath(name)

  await writeFile(tmpPath, configLines.join('\n'))
  try {
    await execFileAsync('oxlint', ['-c', tmpPath, DUMMY_FILE], {
      cwd: ROOT,
      encoding: 'utf8'
    })
    return ''
  } catch (error: unknown) {
    if (!matchIsProcessOutput(error)) {
      throw error
    }
    return error.stdout || error.stderr
  } finally {
    await unlink(tmpPath).catch(() => {})
  }
}

function presetConfigLines(name: string): string[] {
  const varName = toCamelCase(name)

  return [
    "import { defineConfig } from 'oxlint'",
    `import ${varName} from './configs/${name}.ts'`,
    '',
    `export default defineConfig({ extends: [${varName}] })`
  ]
}

describe('configs, rules and options validated by oxlint', () => {
  it.each(allConfigFiles)('%s', async (name) => {
    expect(await validateConfig(name, presetConfigLines(name))).toBe('')
  })
})

describe('presets after typescript', () => {
  const presets = allConfigFiles.filter((name) => {
    return name !== 'typescript'
  })

  it.each(presets)('%s leaves categories to typescript', async (name) => {
    const preset = import(`../configs/${name}.ts`)

    await expect(preset).resolves.toHaveProperty('default')
    await expect(preset).resolves.not.toHaveProperty('default.categories')
  })
})
