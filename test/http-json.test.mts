import { afterEach, expect, it, vi } from 'vitest'

import { httpJson } from '../src/http-json.mjs'

const url = 'https://registry.example/package'

afterEach(() => vi.unstubAllGlobals())

it('requests JSON and uses an explicit Accept header for registry POSTs', async () => {
  const fetch = vi.fn(async (_url: string, _init: RequestInit) =>
    Response.json({ found: true }),
  )
  vi.stubGlobal('fetch', fetch)

  await expect(httpJson(url)).resolves.toEqual({ found: true })
  await expect(
    httpJson(url, {
      body: '{}',
      headers: { Accept: 'application/json;api-version=1' },
      method: 'POST',
    }),
  ).resolves.toEqual({ found: true })

  const get = fetch.mock.calls[0]!
  const post = fetch.mock.calls[1]!
  expect(get[0]).toBe(url)
  expect(new Headers(get[1].headers).get('accept')).toBe('application/json')
  expect(post[1].method).toBe('POST')
  expect(new Headers(post[1].headers).get('accept')).toBe(
    'application/json;api-version=1',
  )
  expect(new Headers(post[1].headers).get('content-type')).toBe(
    'application/json',
  )
})

it('reports an HTTP status when the registry omits its reason phrase', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(null, { status: 404 })),
  )
  await expect(httpJson(url)).rejects.toThrow('HTTP 404: No status message')
})

it('reports a successful response with malformed JSON as a parse failure', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('{')),
  )
  await expect(httpJson(url)).rejects.toThrow('Failed to parse JSON response')
})
