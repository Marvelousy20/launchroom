import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'crypto'
import { promisify } from 'util'

const scrypt = promisify(scryptCallback)

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const derived = (await scrypt(password, salt, 32)) as Buffer
  return `scrypt$${salt}$${derived.toString('hex')}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, hex] = stored.split('$')
  if (scheme !== 'scrypt' || !salt || !hex) return false
  const derived = (await scrypt(password, salt, 32)) as Buffer
  const expected = Buffer.from(hex, 'hex')
  if (derived.length !== expected.length) return false
  return timingSafeEqual(derived, expected)
}

export function signSession(userId: string, secret: string, now = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ userId, exp: now + 1000 * 60 * 60 * 24 * 30 })).toString(
    'base64url',
  )
  const sig = createHmac('sha256', secret).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

export function readSessionToken(
  token: string,
  secret: string,
  now = Date.now(),
): { userId: string } | null {
  const [payload, sig] = token.split('.')
  if (!payload || !sig) return null
  const expected = createHmac('sha256', secret).update(payload).digest('base64url')
  const actualBuf = Buffer.from(sig)
  const expectedBuf = Buffer.from(expected)
  if (actualBuf.length !== expectedBuf.length || !timingSafeEqual(actualBuf, expectedBuf)) return null
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as {
      userId?: unknown
      exp?: unknown
    }
    if (typeof data.userId !== 'string' || typeof data.exp !== 'number' || data.exp < now) return null
    return { userId: data.userId }
  } catch {
    return null
  }
}

export function hashToken(token: string): string {
  return createHmac('sha256', 'launchroom-reset').update(token).digest('hex')
}

export function newToken(): string {
  return randomBytes(32).toString('base64url')
}
