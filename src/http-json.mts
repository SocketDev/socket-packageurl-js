/**
 * JSON requests shared by the registry existence checks.
 */
type JsonRequestOptions = {
  body?: string
  headers?: Record<string, string>
  method?: 'GET' | 'POST'
}

export async function httpJson<T = unknown>(
  url: string,
  options?: JsonRequestOptions,
): Promise<T> {
  const headers = new Headers(options?.headers)
  if (!headers.has('accept')) headers.set('accept', 'application/json')
  if (options?.body && !headers.has('content-type')) {
    headers.set('content-type', 'application/json')
  }

  let response: Response
  try {
    response = await fetch(url, {
      ...options,
      headers,
      signal: AbortSignal.timeout(30_000),
    })
  } catch (cause) {
    throw new Error('HTTP request failed', { cause })
  }
  if (!response.ok) {
    await response.body?.cancel()
    throw new Error(
      `HTTP ${response.status}: ${response.statusText || 'No status message'}`,
    )
  }
  try {
    return (await response.json()) as T
  } catch (cause) {
    throw new Error('Failed to parse JSON response', { cause })
  }
}
