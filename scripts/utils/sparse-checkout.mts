import { spawn } from './child.mts'

async function runGit(config: { dryRun: boolean; verbose: boolean }, args: string[]) {
  if (config.dryRun || config.verbose) console.log('git', ...args)
  if (!config.dryRun) await spawn('git', args, { throws: true })
}

export async function applySparsePatterns(
  submoduleWorktreeRoot: string,
  patterns: string,
  config: { dryRun: boolean; verbose: boolean; mode?: string | undefined },
): Promise<void> {
  const cfg = { __proto__: null, ...config } as typeof config
  const mode = cfg.mode
  if (mode !== undefined && mode !== 'no-cone') {
    throw new Error(
      `Unsupported sparse-mode "${mode}" for ${submoduleWorktreeRoot}; use "no-cone" or omit the field.`,
    )
  }
  const noCone = mode === 'no-cone'
  await runGit(cfg, [
    '-C',
    submoduleWorktreeRoot,
    'sparse-checkout',
    'init',
    ...(noCone ? ['--no-cone'] : []),
  ])
  await runGit(cfg, [
    '-C',
    submoduleWorktreeRoot,
    'sparse-checkout',
    'set',
    ...(noCone ? ['--no-cone'] : []),
    ...patterns.split(/\s+/).filter(Boolean),
  ])
}
