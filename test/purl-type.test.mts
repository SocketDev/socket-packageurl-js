/**
 * @file Tests for purl-type.mts — PurlTypeValidator, PurlType, and related
 *   utilities.
 */
import { describe, expect, it } from 'vitest'

import { PurlError } from '../src/error.mjs'
import { PurlType, PurlTypeValidator } from '../src/purl-type.mjs'
import type { PurlObject } from '../src/purl-type.mjs'

type PurlTypeHelpers = Record<
  string,
  {
    readonly validate: (
      purl: PurlObject,
      options?: { throws?: boolean | undefined } | undefined,
    ) => boolean
    readonly normalize: (purl: PurlObject) => PurlObject
  }
>
const PurlTypeT = PurlType as unknown as PurlTypeHelpers

describe('purl-type.mts — PurlTypeValidator default options', () => {
  it('defaults to {} and returns true when called without an options argument', () => {
    expect(PurlTypeValidator({ name: 'safe-name' })).toBe(true)
  })
})

describe('purl-type edge cases', () => {
  it('accepts fallback types when type and namespace are undefined', () => {
    expect(
      PurlTypeT['alpm']!.validate({ name: 'pacman' }, { throws: false }),
    ).toBe(true)
  })
})

describe('maven namespace slash validation', () => {
  it('returns false by default when a Maven namespace contains a slash', () => {
    expect(
      PurlTypeT['maven']!.validate({
        type: 'maven',
        namespace: 'org.apache/commons',
        name: 'commons-lang3',
        version: '3.12.0',
      }),
    ).toBe(false)
  })

  it('throws PurlError when validating maven namespace with slash directly', () => {
    expect(() =>
      PurlTypeT['maven']!.validate(
        {
          type: 'maven',
          namespace: 'org.apache/commons',
          name: 'commons-lang3',
          version: '3.12.0',
          qualifiers: undefined,
          subpath: undefined,
        },
        { throws: true },
      ),
    ).toThrow(PurlError)
  })
})

describe('ecosystem validators with default options', () => {
  it.each([
    [
      'conan',
      'a channel without a namespace',
      { name: 'zlib', qualifiers: { channel: 'stable' } },
    ],
    ['cran', 'a missing version', { name: 'ggplot2' }],
    ['swift', 'a missing namespace', { name: 'swift-nio', version: '2.0.0' }],
    ['swid', 'a missing tag_id qualifier', { name: 'example' }],
    ['vscode-extension', 'a missing publisher', { name: 'python' }],
    ['cocoapods', 'a plus sign in the pod name', { name: 'Example+Kit' }],
    ['pub', 'an uppercase package name', { name: 'Example' }],
  ] satisfies Array<[string, string, PurlObject]>)(
    '%s reports %s as invalid without throwing',
    (type, _scenario, input) => {
      expect(PurlTypeT[type]!.validate({ ...input, type })).toBe(false)
    },
  )

  it.each([
    ['cargo', 'serde'],
    ['conda', 'numpy'],
    ['gem', 'rails'],
    ['hackage', 'aeson'],
    ['mlflow', 'classifier'],
    ['nuget', 'Newtonsoft.Json'],
    ['oci', 'busybox'],
    ['opam', 'ocaml'],
    ['otp', 'kernel'],
    ['vcpkg', 'zlib'],
  ])('%s rejects a namespace by default', (type, name) => {
    expect(
      PurlTypeT[type]!.validate({ type, name, namespace: 'example' }),
    ).toBe(false)
  })
})
