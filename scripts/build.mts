/**
 * @file Builds the package bundles and TypeScript declarations.
 */

import process from 'node:process'

import { rolldown, watch as rolldownWatch } from 'rolldown'
import type { InputOptions, RolldownOutput } from 'rolldown'
import colors from 'yoctocolors-cjs'

import { printFooter, printHeader } from './utils/terminal.mts'
import { errorMessage } from './utils/error-message.mts'

import { configs as rolldownConfigs } from '../.config/rolldown.config.mts'
import { parseBuildFlags } from './build-args.mts'
import { getBuildAnalysis } from './build-analysis.mts'
import { runSequence } from './utils/run-command.mts'

import { isMainModule } from './cli.mts'
import { runMain } from './cli.mts'

type BuildOptions = {
  quiet?: boolean | undefined
  skipClean?: boolean | undefined
}

type BuildOutputOptions = {
  analyze?: boolean | undefined
  quiet?: boolean | undefined
}

type BuildSourceResult = {
  buildTime: number
  exitCode: number
  outputs: readonly RolldownOutput[]
}

type SequenceCommand = {
  args?: string[] | undefined
  command: string
  options?:
    | {
        shell?: boolean | undefined
      }
    | undefined
}

/**
 * Build source code with rolldown. Returns { exitCode, buildTime, outputs } for
 * external logging.
 */
export async function buildSource(
  options: BuildOptions = {},
): Promise<BuildSourceResult> {
  const { quiet = false, skipClean = false } = options

  if (!quiet) {
    console.log('Building source code')
  }

  if (!skipClean) {
    const exitCode = await runSequence([
      {
        args: ['scripts/clean.mts', '--dist', '--quiet'],
        command: 'node',
      },
    ])
    if (exitCode !== 0) {
      if (!quiet) {
        console.error('Clean failed')
      }
      return { buildTime: 0, exitCode, outputs: [] }
    }
  }

  try {
    const startTime = Date.now()
    const outputs: RolldownOutput[] = []

    for (let i = 0, { length } = rolldownConfigs; i < length; i += 1) {
      const config = rolldownConfigs[i]!
      const buildConfig: InputOptions = {
        ...config,
        experimental: {
          ...config.experimental,
          attachDebugInfo: 'none',
        },
      }
      const bundle = await rolldown(buildConfig)
      const output = config.output
      if (!output || Array.isArray(output)) {
        throw new Error('Expected single output config per entry')
      }
      const result = await bundle.write(output)
      outputs.push(result)
      await bundle.close()
    }

    // Post-build load gate: a bundle that crashes at require() must fail the
    // BUILD, not a later consumer. The staged-publish workflow runs
    // `pnpm run build` and then stages the tarball without running
    // `check --all`, so this is the last repo-owned check before npm — 1.4.5
    // shipped a dist/exists.js that threw at module load and every green
    // lane missed it because nothing ever loaded the built entry.
    const gateExitCode = await runSequence([
      {
        args: ['scripts/check/dist-entries-are-requirable.mts'],
        command: 'node',
      },
    ])
    if (gateExitCode !== 0) {
      if (!quiet) {
        console.error('Built entry points failed the load probe')
      }
      return {
        buildTime: Date.now() - startTime,
        exitCode: gateExitCode,
        outputs,
      }
    }

    return { buildTime: Date.now() - startTime, exitCode: 0, outputs }
  } catch (e) {
    if (!quiet) {
      console.error('Source build failed')
      console.error(e)
    }
    return { buildTime: 0, exitCode: 1, outputs: [] }
  }
}

/**
 * Build TypeScript declarations. Returns exitCode for external logging.
 */
export async function buildTypes(options: BuildOptions = {}): Promise<number> {
  const { quiet = false, skipClean = false } = options

  if (!quiet) {
    console.log('Building TypeScript declarations')
  }

  const commands: SequenceCommand[] = []

  if (!skipClean) {
    commands.push({
      args: ['scripts/clean.mts', '--types', '--quiet'],
      command: 'node',
    })
  }

  commands.push({
    args: ['exec', 'tsgo', '--project', 'tsconfig.dts.json'],
    command: 'pnpm',
    options: {
      shell: process.platform === 'win32',
    },
  })

  const exitCode = await runSequence(commands)

  if (exitCode !== 0) {
    if (!quiet) {
      console.error('Type declarations build failed')
    }
  }

  return exitCode
}

export function getErrorMessage(error: unknown): string {
  return errorMessage(error)
}

/**
 * Watch mode for development with incremental builds (68% faster rebuilds).
 */
export async function watchBuild(
  options: BuildOutputOptions = {},
): Promise<number> {
  const { analyze = false, quiet = false } = options

  if (!quiet) {
    console.log('Starting watch mode')
    console.log('Watching for file changes…')
  }

  try {
    const watchers = rolldownConfigs.map(config => rolldownWatch(config))

    for (let i = 0, { length } = watchers; i < length; i += 1) {
      const watcher = watchers[i]!
      watcher.on('event', event => {
        if (event.code === 'BUNDLE_END' && !quiet) {
          console.log(`Rebuild succeeded (${event.duration}ms)`)
          if (analyze) {
            const analysis = getBuildAnalysis()
            console.log(`Bundle size: ${analysis.totalSize}`)
          }
        } else if (event.code === 'ERROR' && !quiet) {
          console.error('Rebuild failed')
          console.error(event.error)
        }
      })
    }

    process.on('SIGINT', async (): Promise<never> => {
      await Promise.allSettled(watchers.map(w => w.close()))
      process.exitCode = 0
      throw new Error('Watch mode interrupted')
    })

    // Keep the process alive until interrupted; the SIGINT handler above
    // owns shutdown. Returning the never-resolving promise gives every code
    // path an explicit return value.
    return await new Promise<never>(() => {})
  } catch (e) {
    if (!quiet) {
      console.error('Watch mode failed:', e)
    }
    return 1
  }
}

async function buildAll(config: BuildOutputOptions): Promise<number> {
  const { quiet, analyze } = {
    __proto__: null,
    ...config,
  } as typeof config
  if (!quiet) {
    console.log('Building package (source + types)')
  }

  // Clean all directories first (once)
  if (!quiet) {
    console.log('Cleaning build directories')
  }
  let exitCode = await runSequence([
    {
      args: ['scripts/clean.mts', '--dist', '--quiet'],
      command: 'node',
    },
  ])
  if (exitCode !== 0) {
    if (!quiet) {
      console.error('Clean failed')
    }
    return exitCode
  }

  // Run source and types builds in parallel
  const results = await Promise.allSettled([
    buildSource({
      quiet,
      skipClean: true,
    }),
    buildTypes({ quiet, skipClean: true }),
  ])

  const srcResult: BuildSourceResult =
    results[0].status === 'fulfilled'
      ? results[0].value
      : { buildTime: 0, exitCode: 1, outputs: [] }
  const typesExitCode = results[1].status === 'fulfilled' ? results[1].value : 1

  // Log completion messages in order
  if (!quiet) {
    if (srcResult.exitCode === 0) {
      console.log(`Source build complete in ${srcResult.buildTime}ms`)

      if (analyze) {
        const analysis = getBuildAnalysis()
        console.log('Build output:')
        for (const file of analysis.files) {
          console.log(`${file.name}: ${file.size}`)
        }
        console.log(`Total bundle size: ${analysis.totalSize}`)
      }
    }

    if (typesExitCode === 0) {
      console.log('Type declarations built')
    }
  }

  exitCode = srcResult.exitCode !== 0 ? srcResult.exitCode : typesExitCode
  return exitCode
}

async function buildSourceOnly(config: BuildOutputOptions): Promise<number> {
  const { quiet, analyze } = {
    __proto__: null,
    ...config,
  } as typeof config
  if (!quiet) {
    console.log('Building source only')
  }
  const { buildTime, exitCode: srcExitCode } = await buildSource({
    quiet,
  })
  const exitCode = srcExitCode
  if (exitCode === 0 && !quiet) {
    console.log(`Source build complete in ${buildTime}ms`)

    if (analyze) {
      const analysis = getBuildAnalysis()
      console.log('Build output:')
      for (const file of analysis.files) {
        console.log(`${file.name}: ${file.size}`)
      }
      console.log(`Total bundle size: ${analysis.totalSize}`)
    }
  }
  return exitCode
}

async function buildTypesOnly(
  config: Pick<BuildOptions, 'quiet'>,
): Promise<number> {
  const { quiet } = config
  if (!quiet) {
    console.log('Building TypeScript declarations only')
  }
  const exitCode = await buildTypes({ quiet })
  if (exitCode === 0 && !quiet) {
    console.log('Type declarations built')
  }
  return exitCode
}

async function main(): Promise<void> {
  try {
    const values = parseBuildFlags()

    const quiet = [values.quiet, values.silent].includes(true)
    if (!quiet) {
      printHeader('Build Runner')
    }

    let exitCode = 0

    // Handle watch mode
    if (values.watch) {
      exitCode = await watchBuild({ quiet, analyze: values.analyze })
    }
    // Build types only
    else if (values.types && !values.src) {
      exitCode = await buildTypesOnly({ quiet })
    }
    // Build source only
    else if (values.src && !values.types) {
      exitCode = await buildSourceOnly({
        quiet,
        analyze: values.analyze,
      })
    }
    // Build everything (default)
    else {
      exitCode = await buildAll({ quiet, analyze: values.analyze })
    }

    // Print final status and footer
    if (!quiet) {
      if (exitCode === 0) {
        console.log(colors.green('Build completed successfully!'))
      } else {
        console.error(colors.red('Build failed'))
      }
      printFooter()
    }

    if (exitCode !== 0) {
      process.exitCode = exitCode
    }
  } catch (e) {
    console.error(`Build runner failed: ${getErrorMessage(e)}`)
    process.exitCode = 1
  }
}

const SCRIPT_META = {
  describe: 'builds source and type declarations',
  help: 'Build Runner\n\nUsage: pnpm build [options]\n\nOptions:\n  --help       Show this help message\n  --src        Build source code only\n  --types      Build TypeScript declarations only\n  --watch      Watch mode with incremental rebuilds\n  --analyze    Show bundle size analysis\n  --quiet, --silent  Suppress progress messages\n\nExamples:\n  pnpm build              # Full build (source + types)\n  pnpm build --src        # Build source only\n  pnpm build --types      # Build types only\n  pnpm build --watch      # Watch mode\n  pnpm build --analyze    # Build with size analysis',
  json: 'result',
} as const

if (isMainModule(import.meta.url)) {
  runMain(main, SCRIPT_META)
}
