import { z } from 'zod'

export function normalizeWhatsapp(input: string): string | null {
  const digits = input.replace(/\D/g, '')
  if (digits.length < 10 || digits.length > 15) return null
  return digits
}

export function normalizeHttpsUrl(input: string): string | null {
  try {
    const url = new URL(input.trim())
    if (url.protocol !== 'https:') return null
    if (url.username || url.password) return null
    if (url.hostname === 'localhost' || url.hostname.endsWith('.local')) return null
    return url.toString()
  } catch {
    return null
  }
}

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    if (!out[key]) out[key] = issue.message
  }
  return out
}

export function isEmail(value: string): boolean {
  return z.email().safeParse(value).success
}
