import { spawnSync } from 'node:child_process'
import { beforeEach, expect, it, vi } from 'vitest'

import { approveNpmStage } from '../../../../scripts/npm/approve.mts'
import { readReleasePolicy } from '../../../../scripts/npm/release-policy.mts'

vi.mock('node:child_process', () => ({ spawnSync: vi.fn() }))

const spawn = vi.mocked(spawnSync)
const id = '12345678-1234-4234-8234-123456789abc'
const name = '@socketregistry/packageurl-js'
const policy = readReleasePolicy()
const version =
  policy.mode === 'prerelease-only'
    ? `${policy.versionHint}-${policy.identifier}.1`
    : '1.8.0'

beforeEach(() => {
  spawn.mockReset()
})

it('waits for interactive npm approval while keeping the lookup and dispatch bounded', async () => {
  const result = { pid: 1, status: 0, signal: null, output: [], stderr: '' }
  const manifest = Buffer.from(JSON.stringify({ name, version })).toString(
    'base64',
  )
  spawn
    .mockReturnValueOnce({
      ...result,
      stdout: JSON.stringify({
        id,
        packageName: name,
        version,
        status: 'staged',
      }),
    })
    .mockReturnValueOnce({
      ...result,
      stdout: JSON.stringify({
        nameWithOwner: 'SocketDev/socket-packageurl-js',
        defaultBranchRef: { name: 'main' },
      }),
    })
    .mockReturnValueOnce({
      ...result,
      stdout: JSON.stringify({ encoding: 'base64', content: manifest }),
    })
    .mockReturnValue({ ...result, stdout: '' })

  await approveNpmStage(id, name)

  expect(
    spawn.mock.calls.map(([command, args, options]) => ({
      command,
      action: args?.slice(0, 2),
      stdio: options?.stdio,
      timeout: options?.timeout,
    })),
  ).toEqual([
    {
      command: 'pnpm',
      action: ['stage', 'view'],
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 120_000,
    },
    {
      command: 'gh',
      action: ['repo', 'view'],
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 120_000,
    },
    {
      command: 'gh',
      action: ['api', expect.stringContaining(`refs%2Ftags%2Fv${version}`)],
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 120_000,
    },
    {
      command: 'pnpm',
      action: ['stage', 'approve'],
      stdio: 'inherit',
      timeout: 0,
    },
    {
      command: 'gh',
      action: ['workflow', 'run'],
      stdio: 'inherit',
      timeout: 120_000,
    },
  ])
})
