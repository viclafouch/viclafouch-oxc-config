import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')

export type Diagnostic = { code: string; severity: string; filename: string }

type LintedFile = { filename: string; code: string }

type LintFileParams = LintedFile & { rule?: string }

type ProcessOutput = { stdout: string; stderr: string }

type LintReport = { diagnostics: Diagnostic[] }

export function matchIsProcessOutput(error: unknown): error is ProcessOutput {
  return (
    error instanceof Error &&
    'stdout' in error &&
    typeof error.stdout === 'string' &&
    'stderr' in error &&
    typeof error.stderr === 'string'
  )
}

function matchIsDiagnostic(diagnostic: unknown): diagnostic is Diagnostic {
  return (
    typeof diagnostic === 'object' &&
    diagnostic !== null &&
    'code' in diagnostic &&
    typeof diagnostic.code === 'string' &&
    'severity' in diagnostic &&
    typeof diagnostic.severity === 'string' &&
    'filename' in diagnostic &&
    typeof diagnostic.filename === 'string'
  )
}

function matchIsLintReport(report: unknown): report is LintReport {
  return (
    typeof report === 'object' &&
    report !== null &&
    'diagnostics' in report &&
    Array.isArray(report.diagnostics) &&
    report.diagnostics.every(matchIsDiagnostic)
  )
}

export function createLintWorkDir(name: string, configLines: string[]): string {
  const workDir = mkdtempSync(join(ROOT, `.oxlint.test-${name}-`))
  writeFileSync(join(workDir, 'oxlint.config.ts'), configLines.join('\n'))

  return workDir
}

export function lintFiles(
  workDir: string,
  files: readonly LintedFile[]
): Diagnostic[] {
  for (const { filename, code } of files) {
    const filePath = join(workDir, filename)
    mkdirSync(dirname(filePath), { recursive: true })
    writeFileSync(filePath, code)
  }
  const filenames = files.map(({ filename }) => {
    return filename
  })
  try {
    execFileSync(
      'oxlint',
      ['-c', 'oxlint.config.ts', '--format=json', ...filenames],
      { cwd: workDir, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }
    )
    return []
  } catch (error: unknown) {
    if (!matchIsProcessOutput(error)) {
      throw error
    }
    const report: unknown = JSON.parse(error.stdout)
    if (!matchIsLintReport(report)) {
      throw error
    }
    return report.diagnostics
  }
}

export function lintFile(
  workDir: string,
  { rule, filename, code }: LintFileParams
): Diagnostic[] {
  return lintFiles(workDir, [{ filename, code }]).filter((diagnostic) => {
    return rule === undefined || diagnostic.code === rule
  })
}
