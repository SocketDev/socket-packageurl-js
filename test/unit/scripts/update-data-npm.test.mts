import nock from 'nock'
import { expect, it } from 'vitest'

import { hasNpmRegistryEntry } from '../../../scripts/update-data-npm.mts'

it('keeps a scoped legacy name without a latest dist-tag', async () => {
  const registry = nock('https://registry.npmjs.org')
    .get('/%40legacy%2FOldName')
    .reply(200, { name: '@legacy/OldName', 'dist-tags': {} })

  await expect(hasNpmRegistryEntry('@legacy/OldName')).resolves.toBe(true)
  expect(registry.isDone()).toBe(true)
})

it('treats a missing package as unavailable', async () => {
  nock('https://registry.npmjs.org').get('/OldName').reply(404)

  await expect(hasNpmRegistryEntry('OldName')).resolves.toBe(false)
})

it('aborts the refresh on a registry error', async () => {
  nock('https://registry.npmjs.org').get('/OldName').reply(503)

  await expect(hasNpmRegistryEntry('OldName')).rejects.toThrow('HTTP 503')
})
