import 'server-only'
import { randomBytes } from 'crypto'
import { mkdir, readFile, rename, writeFile } from 'fs/promises'
import path from 'path'
import { emptyDb, type Database } from './domain'

const dataDir = path.join(process.cwd(), 'data')
const dbFile = path.join(dataDir, 'db.json')
const secretFile = path.join(dataDir, 'session.secret')
const uploadDir = path.join(dataDir, 'uploads')

let queue: Promise<unknown> = Promise.resolve()

export function uploadPath(id: string): string {
  return path.join(uploadDir, id)
}

export async function readDb(): Promise<Database> {
  await mkdir(dataDir, { recursive: true })
  try {
    const raw = await readFile(dbFile, 'utf8')
    const parsed = JSON.parse(raw) as Database
    return { ...emptyDb(), ...parsed }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return emptyDb()
    throw error
  }
}

export async function updateDb<T>(mutator: (db: Database) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await readDb()
    const result = await mutator(db)
    await mkdir(dataDir, { recursive: true })
    const tmp = `${dbFile}.${process.pid}.tmp`
    await writeFile(tmp, JSON.stringify(db), 'utf8')
    await rename(tmp, dbFile)
    return result
  })
  queue = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

export function tooMany(db: Database, key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const row = db.rateLimits.find((item) => item.key === key)
  const hits = (row?.hits ?? []).filter((stamp) => now - stamp < windowMs)
  if (hits.length >= limit) {
    if (row) row.hits = hits
    else db.rateLimits.push({ key, hits })
    return true
  }
  hits.push(now)
  if (row) row.hits = hits
  else db.rateLimits.push({ key, hits })
  if (db.rateLimits.length > 400) db.rateLimits.splice(0, db.rateLimits.length - 400)
  return false
}

export async function sessionSecret(): Promise<string> {
  const fromEnv = process.env.SESSION_SECRET?.trim()
  if (fromEnv && fromEnv.length >= 32) return fromEnv
  await mkdir(dataDir, { recursive: true })
  try {
    const existing = (await readFile(secretFile, 'utf8')).trim()
    if (existing.length >= 32) return existing
  } catch {
    /* create below */
  }
  const secret = randomBytes(32).toString('hex')
  await writeFile(secretFile, secret, { encoding: 'utf8', mode: 0o600 })
  return secret
}

export async function saveUpload(id: string, data: Buffer): Promise<void> {
  await mkdir(uploadDir, { recursive: true })
  await writeFile(uploadPath(id), data)
}

export async function readUpload(id: string): Promise<Buffer> {
  return readFile(uploadPath(id))
}

export function secretIsFromEnv(): boolean {
  return Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 32)
}
