import { expect, it, vi } from 'vitest'
import { assertCliHelp } from './utils/cli-help.mts'

it('prints command usage without running its work', () => {
  assertCliHelp('update-data-npm')
})

const mocks = vi.hoisted(() => ({
  confirm: vi.fn(async () => false),
  writeJson: vi.fn(),
}))

vi.mock(import('all-the-package-names/names.json'), () => ({ default: [] }))
vi.mock(import('all-the-package-names-v1.3905.0/names.json'), () => ({
  default: [],
}))

vi.mock(import('../scripts/utils/terminal.mts'), () => ({
  confirm: mocks.confirm,
}))
vi.mock(import('../scripts/utils/files.mts'), () => ({
  writeJson: mocks.writeJson,
}))

it('initializes maintenance dependencies and stops after declined updates', async () => {
  const { updateNpmData } = await import('../scripts/update-data-npm.mts')
  await updateNpmData()
  expect(mocks.confirm).toHaveBeenCalledTimes(2)
  expect(mocks.writeJson).not.toHaveBeenCalled()
})
