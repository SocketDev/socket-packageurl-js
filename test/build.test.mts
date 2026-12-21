import { expect, it } from 'vitest'
import { parseBuildFlags } from '../scripts/build-args.mts'
import { assertCliHelp } from './utils/cli-help.mts'

it('build help parses flags and prints usage', () => {
  assertCliHelp('build')
})

it('accepts the runner JSON flag while rejecting retired build flags', () => {
  expect(parseBuildFlags(['--json', '--types'])).toMatchObject({ types: true })
  expect(() => parseBuildFlags(['--needed'])).toThrow('Unknown option')
})
