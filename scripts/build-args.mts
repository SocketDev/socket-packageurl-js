import { parseArgs } from 'node:util'

import { getScriptArgs } from './cli.mts'

export function parseBuildFlags(argv?: readonly string[]) {
  const { values: parsed } = parseArgs({
    args: [...getScriptArgs({ argv })],
    options: {
      src: {
        type: 'boolean',
        default: false,
      },
      types: {
        type: 'boolean',
        default: false,
      },
      watch: {
        type: 'boolean',
        default: false,
      },
      analyze: {
        type: 'boolean',
        default: false,
      },
      silent: {
        type: 'boolean',
        default: false,
      },
      quiet: {
        type: 'boolean',
        default: false,
      },
    },
    allowPositionals: false,
  })
  return {
    __proto__: null,
    src: Boolean(parsed.src),
    types: Boolean(parsed.types),
    watch: Boolean(parsed.watch),
    analyze: Boolean(parsed.analyze),
    silent: Boolean(parsed.silent),
    quiet: Boolean(parsed.quiet),
  }
}
