import process from 'node:process'
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export interface ScriptMeta {
  describe: string
  help: string
  json?: string
}

export function isMainModule(importMetaUrl: string): boolean {
  const entry = process.argv[1]
  if (!entry) return false
  try {
    return realpathSync(fileURLToPath(importMetaUrl)) === realpathSync(entry)
  } catch {
    return false
  }
}

export type ScriptResult = { exitCode: number; data?: unknown; error?: string }

export function getScriptArgs(options?: { argv?: readonly string[] | undefined }): readonly string[] {
  return (options?.argv ?? process.argv.slice(2)).filter(arg => arg !== '--json')
}

export function runMain(
  main: () => void | number | ScriptResult | Promise<void | number | ScriptResult>,
  meta: ScriptMeta,
): void {
  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    process.stdout.write(`${meta.help}\n`)
    return
  }
  if (process.argv.includes('--describe')) {
    process.stdout.write(`${meta.describe}\n`)
    return
  }
  Promise.resolve().then(main).then(result => {
    if (typeof result === 'number') process.exitCode = result
    if (result && typeof result === 'object') {
      process.exitCode = result.exitCode
      if (process.argv.includes('--json') && result.data !== undefined) {
        process.stdout.write(JSON.stringify(result.data, null, 2) + '\n')
      }
      if (result.error) process.stderr.write(result.error + '\n')
    }
  }).catch(error => {
    process.stderr.write(`${String(error)}\n`)
    process.exitCode = 1
  })
}
