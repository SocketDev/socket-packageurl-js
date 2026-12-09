/**
 * @file CI validation script for publishing workflow. Runs test, check, and
 *   build steps in sequence.
 */

import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { spawn } from './utils/child.mts'
import { printHeader } from './utils/terminal.mts'
import { errorMessage } from './utils/error-message.mts'

import { isMainModule } from './cli.mts'
import { runMain } from './cli.mts'

const __dirname: string = path.dirname(fileURLToPath(import.meta.url))
const rootPath: string = path.resolve(__dirname, '..')

export async function runCommand(
  command: string,
  args: string[],
): Promise<number> {
  const result = await spawn(command, args, {
    cwd: rootPath,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    throws: false,
  })
  return result.code ?? 1
}

async function main(): Promise<void> {
  try {
    printHeader('CI Validation')

    const checkStatus = await runCommand('pnpm', ['run', 'check'])
    if (checkStatus !== 0) {
      console.error('Checks failed')
      process.exitCode = checkStatus
      return
    }

    const exitCode = await runCommand('pnpm', ['test'])
    if (exitCode !== 0) {
      console.error('Tests failed')
      process.exitCode = exitCode
      return
    }
    console.log('Tests passed')

    console.log('CI validation completed successfully!')
  } catch (e) {
    const message = errorMessage(e)
    console.error(`CI validation failed: ${message}`)
    process.exitCode = 1
  }
}

const SCRIPT_META = {
  describe: 'builds and validates the project',
  help: 'Usage: pnpm ci-validate [options]\n--help  Show command usage',
  json: 'result',
} as const

if (isMainModule(import.meta.url)) {
  runMain(main, SCRIPT_META)
}
