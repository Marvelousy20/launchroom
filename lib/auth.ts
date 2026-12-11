import 'server-only'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { readSessionToken, signSession } from './password'
import { readDb, sessionSecret } from './store'
import type { User } from './domain'

const SESSION = 'lr_session'
const PENDING = 'lr_pending'

export async function getSession(): Promise<{ userId: string } | null> {
  const token = (await cookies()).get(SESSION)?.value
  if (!token) return null
  return readSessionToken(token, await sessionSecret())
}

export async function currentUser(): Promise<User | null> {
  const session = await getSession()
  if (!session) return null
  const db = await readDb()
  return db.users.find((user) => user.id === session.userId) ?? null
}

export async function requireUser(): Promise<User> {
  const user = await currentUser()
  if (!user) redirect('/login')
  return user
}

export async function setSession(userId: string): Promise<void> {
  const token = signSession(userId, await sessionSecret())
  ;(await cookies()).set(SESSION, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  })
}

export async function clearSession(): Promise<void> {
  ;(await cookies()).delete(SESSION)
}

export async function rememberBrief(text: string): Promise<void> {
  ;(await cookies()).set(PENDING, text.slice(0, 1800), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60,
  })
}

export async function takeBrief(): Promise<string> {
  const value = (await cookies()).get(PENDING)?.value ?? ''
  if (value) (await cookies()).delete(PENDING)
  return value
}

export async function peekBrief(): Promise<string> {
  return (await cookies()).get(PENDING)?.value ?? ''
}

export async function clientIp(): Promise<string> {
  const headerStore = await headers()
  const forwarded = headerStore.get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim() || 'local'
}

export async function requestOrigin(): Promise<string> {
  const headerStore = await headers()
  const host = headerStore.get('x-forwarded-host') ?? headerStore.get('host') ?? 'localhost:3000'
  const proto = headerStore.get('x-forwarded-proto') ?? (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https')
  return `${proto}://${host}`
}

export function providers() {
  return {
    ai: Boolean(process.env.OPENAI_API_KEY),
    email: Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM && process.env.CONTACT_INBOX),
    billingEnabled: process.env.BILLING_ENABLED === 'true',
    operator: Boolean(process.env.OPERATOR_EMAIL),
  }
}

export function publishingOpen(): boolean {
  return process.env.BILLING_ENABLED !== 'true'
}

export function isOperator(email: string): boolean {
  const operator = process.env.OPERATOR_EMAIL?.trim().toLowerCase()
  return Boolean(operator && operator === email.toLowerCase())
}
