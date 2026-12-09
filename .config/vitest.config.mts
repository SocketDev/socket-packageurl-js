import path from 'node:path'
import { defineConfig } from 'vitest/config'

import coveragePolicy from './cover.json' with { type: 'json' }

export default defineConfig({
  root: path.resolve(import.meta.dirname, '..'),
  test: {
    include: ['test/**/*.test.mts'],
    setupFiles: ['test/utils/setup.mts'],
    testTimeout: 30_000,
    hookTimeout: 30_000,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.mts'],
      reporter: ['text', 'json', 'json-summary'],
      thresholds: coveragePolicy.thresholds,
    },
  },
})
