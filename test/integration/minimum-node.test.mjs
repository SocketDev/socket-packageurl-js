import assert from 'node:assert/strict'
import { test } from 'node:test'

test('loads the published entry points on Node 18.20.8', async () => {
  assert.equal(process.versions.node, '18.20.8')
  const { PackageURL } = await import('@socketregistry/packageurl-js')
  const { purlExists } = await import('@socketregistry/packageurl-js/exists')
  const purl = new PackageURL('npm', '', 'example', '1.0.0', {
    z: 'last',
    a: 'first',
  })
  assert.equal(purl.toString(), 'pkg:npm/example@1.0.0?a=first&z=last')
  assert.equal(typeof purlExists, 'function')
  assert.equal(Array.prototype.toSorted, undefined)
})
