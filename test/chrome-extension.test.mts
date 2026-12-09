/**
 * @file Tests for chrome-extension.mts — validate and related utilities.
 */
import { describe, expect, it } from 'vitest'

import { chromeExtensionValidate as validateChromeExtension } from '../src/purl-types/chrome-extension.mjs'

describe('per-type validate: chrome-extension', () => {
  it('returns false for a short extension ID by default', () => {
    expect(validateChromeExtension({ name: 'short' })).toBe(false)
  })

  it('returns false for a version with more than four segments by default', () => {
    expect(
      validateChromeExtension({
        name: 'hlepfoohegkhhmjieoechaddaejaokhf',
        version: '1.2.3.4.5',
      }),
    ).toBe(false)
  })

  it('rejects a non-empty namespace', () => {
    expect(
      validateChromeExtension({
        name: 'hlepfoohegkhhmjieoechaddaejaokhf',
        namespace: 'store',
        type: 'chrome-extension',
      }),
    ).toBe(false)
  })
})
