import process from 'node:process'
import { createInterface } from 'node:readline/promises'

export function createSectionHeader(
  title: string,
  { width = 55, borderChar = '═' } = {},
): string {
  const border = borderChar.repeat(width)
  return `${border}\n  ${title}\n${border}`
}

export function printHeader(title: string): void {
  console.log(createSectionHeader(title))
}

export function printFooter(): void {
  console.log('─'.repeat(55))
}

export function isQuiet(args: readonly string[]): boolean {
  return args.includes('--quiet') || args.includes('-q')
}

export async function confirm(options: {
  message: string
  default: boolean
}): Promise<boolean> {
  if (!process.stdin.isTTY) return false
  const prompt = createInterface({
    input: process.stdin,
    output: process.stdout,
  })
  try {
    const suffix = options.default ? '[Y/n]' : '[y/N]'
    const answer = (
      await prompt.question(`${options.message} ${suffix} `)
    ).trim()
    return answer ? /^(?:y|yes)$/i.test(answer) : options.default
  } finally {
    prompt.close()
  }
}
