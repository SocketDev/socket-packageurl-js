/**
 * Report the outer error and its cause in build and maintenance scripts.
 */
export function errorMessage(value: unknown): string {
  const messages: string[] = []
  const seen = new Set<unknown>()
  let current = value
  while (current !== null && current !== undefined && !seen.has(current)) {
    seen.add(current)
    if (!(current instanceof Error)) {
      const message = String(current)
      if (message) messages.push(message)
      break
    }
    if (current.message) messages.push(current.message)
    current = current.cause
  }
  return messages.join(': ') || 'Unknown error'
}
