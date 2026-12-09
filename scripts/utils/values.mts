import semver from 'semver'

export function compareVersions(a: string, b: string): -1 | 0 | 1 | undefined {
  try {
    return semver.compare(a, b)
  } catch {
    return undefined
  }
}

export function compareStr(a: string, b: string): number {
  return a === b ? 0 : a < b ? -1 : 1
}

export function isPlainObject(
  value: unknown,
): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false
  const proto: unknown = Object.getPrototypeOf(value)
  return proto === null || proto === Object.prototype
}

export function normalizePath(value: string): string {
  return value.replaceAll('\\', '/')
}
