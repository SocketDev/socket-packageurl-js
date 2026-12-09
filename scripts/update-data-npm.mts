import Module from 'node:module'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import validateNpmPackageName from 'validate-npm-package-name'

import { writeJson } from './utils/files.mts'
import { confirm } from './utils/terminal.mts'

import { isMainModule } from './cli.mts'
import { runMain } from './cli.mts'
import { compareVersions } from './utils/values.mts'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const rootPath = path.join(__dirname, '..')
const dataPath = path.join(rootPath, 'data')
const npmDataPath = path.join(dataPath, 'npm')
const npmBuiltinNamesJsonPath = path.join(npmDataPath, 'builtin-names.json')
const npmLegacyNamesJsonPath = path.join(npmDataPath, 'legacy-names.json')

export async function hasNpmRegistryEntry(name: string): Promise<boolean> {
  if (!name || name === '.' || name === '..') return false
  // Check the package document so a missing dist-tag cannot drop a name.
  const response = await fetch(
    `https://registry.npmjs.org/${encodeURIComponent(name)}`,
    {
      headers: { accept: 'application/vnd.npm.install-v1+json' },
      signal: AbortSignal.timeout(30_000),
    },
  )
  await response.body?.cancel()
  if (response.status === 404) return false
  if (!response.ok)
    throw new Error(
      `npm registry returned HTTP ${response.status} for ${name}.`,
    )
  return true
}

export async function updateNpmData(): Promise<void> {
  const next = '25.0.0'
  const naturalCompare = new Intl.Collator('en', { numeric: true }).compare
  const nodeVersion: string = process.version.slice(1)
  const isGteNext: boolean = (compareVersions(nodeVersion, next) ?? -1) >= 0
  if (
    await confirm({
      message: `Update builtin package names?${isGteNext ? '' : ` (Requires Node >=${next})`}`,
      default: true,
    })
  ) {
    if (isGteNext) {
      const builtinNames: string[] = Module.builtinModules
        // Node 23 introduces 'node:sea', 'node:sqlite', 'node:test', and 'node:test/reporters'
        // that have no unprefixed version so we skip them
        .filter(n => !n.startsWith('node:'))
        // engines.node is < 20, so Array#toSorted is unavailable at the
        // supported floor.
        // oxlint-disable-next-line unicorn/no-array-sort -- Node <20 floor
        .sort(naturalCompare)
      await writeJson(npmBuiltinNamesJsonPath, builtinNames, { spaces: 2 })
    } else {
      console.warn(`Skipping… (Running ${nodeVersion})`)
    }
  }

  if (
    !(await confirm({
      message: 'Update npm package names data?',
      default: false,
    }))
  ) {
    return
  }
  const {
    0: { default: allThePackageNamesData },
    1: { default: allThePackageNamesV1Data },
  } = await Promise.all([
    import('all-the-package-names/names.json', { with: { type: 'json' } }),
    import('all-the-package-names-v1.3905.0/names.json', {
      with: { type: 'json' },
    }),
  ])
  const allThePackageNames: string[] = [
    ...new Set([
      // Load the 43.1MB names.json file of 'all-the-package-names@2.0.0'
      // which keeps the json file smaller while still covering the changes from:
      // https://blog.npmjs.org/post/168978377570/new-package-moniker-rules.html
      ...allThePackageNamesData,
      // Load the 24.7MB names.json from 'all-the-package-names@1.3905.0',
      // the last v1 release, because it has different names resolved by
      // npm's replicate.npmjs.com service
      ...allThePackageNamesV1Data,
    ]),
  ]
  const rawLegacyNames: string[] = allThePackageNames
    // Don't simply check validateNpmPackageName(n).validForOldPackages
    // Instead let registry.npmjs.org be our source of truth to whether a
    // package exists or not
    .filter(n => !validateNpmPackageName(n).validForNewPackages)
    // engines.node is < 20, so Array#toSorted is unavailable at the
    // supported floor.
    // oxlint-disable-next-line unicorn/no-array-sort -- Node <20 floor
    .sort(naturalCompare)
  const legacyNames: string[] = []
  const invalidNames: string[] = []
  for (let index = 0, { length } = rawLegacyNames; index < length; index += 3) {
    const batch = rawLegacyNames.slice(index, index + 3)
    const available = await Promise.all(batch.map(hasNpmRegistryEntry))
    for (const [offset, exists] of available.entries()) {
      const name = batch[offset]!
      if (exists) legacyNames.push(name)
      else invalidNames.push(name)
    }
  }
  await writeJson(npmLegacyNamesJsonPath, legacyNames, { spaces: 2 })
  if (invalidNames.length) {
    console.warn('Removed missing packages:', invalidNames)
  }
}

const SCRIPT_META = {
  describe: 'updates npm package name data',
  help: 'Usage: pnpm update-data-npm [options]\n--help  Show command usage',
  json: 'result',
} as const

if (isMainModule(import.meta.url)) {
  runMain(updateNpmData, SCRIPT_META)
}
