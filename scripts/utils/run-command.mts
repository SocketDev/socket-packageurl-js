import process from 'node:process'
import { spawn } from './child.mts'
import type { SpawnOptions } from './child.mts'

export type CommandOptions = SpawnOptions
export type SequenceEntry = {
  args?: string[] | undefined
  command: string
  options?: CommandOptions | undefined
}

/**
 * Run a command and return a promise that resolves with the exit code.
 */
export async function runCommand(
  command: string,
  args: string[],
  options: CommandOptions = {},
): Promise<number> {
  const result = await spawn(command, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    ...options,
    throws: false,
  })
  return result.code ?? 1
}

/**
 * Run multiple commands in sequence, stopping on first failure.
 */
export async function runSequence(commands: SequenceEntry[]): Promise<number> {
  for (const { args = [], command, options = {} } of commands) {
    const exitCode: number = await runCommand(command, args, options)
    if (exitCode !== 0) {
      return exitCode
    }
  }
  return 0
}
