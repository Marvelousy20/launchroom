'use server'

import { redirect } from 'next/navigation'
import { randomUUID } from 'crypto'
import type { ActionState } from '@/lib/action-state'
import { clearSession, clientIp, currentUser, rememberBrief, requestOrigin, setSession, takeBrief } from '@/lib/auth'
import { createProjectFor } from '@/lib/create-project'
import { loginSchema, signupSchema } from '@/lib/domain'
import { sendEmail } from '@/lib/mail'
import { hashPassword, hashToken, newToken, verifyPassword } from '@/lib/password'
import { userByEmail } from '@/lib/records'
import { readDb, tooMany, updateDb, uploadPath } from '@/lib/store'
import { fieldErrors } from '@/lib/validate'
import { unlink } from 'fs/promises'

async function openPendingProject(userId: string): Promise<string | null> {
  const pending = await takeBrief()
  if (pending.trim().length < 20) return null
  const db = await readDb()
  const user = db.users.find((item) => item.id === userId)
  if (!user) return null
  const created = await createProjectFor(user, pending)
  return created.ok ? created.id : null
}

export async function signUp(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signupSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    confirm: formData.get('confirm'),
  })
  if (!parsed.success) return { error: 'Check the account details.', fieldErrors: fieldErrors(parsed.error) }
  const ip = await clientIp()
  const blocked = await updateDb((db) => tooMany(db, `signup:${ip}`, 8, 60 * 60 * 1000))
  if (blocked) return { error: 'Too many account attempts. Wait a while and try again.' }
  const email = parsed.data.email.toLowerCase()
  const passwordHash = await hashPassword(parsed.data.password)
  const created = await updateDb((db) => {
    if (userByEmail(db, email)) return null
    const now = new Date().toISOString()
    const user = { id: randomUUID(), email, name: parsed.data.name, passwordHash, createdAt: now }
    db.users.push(user)
    db.workspaces.push({
      id: randomUUID(),
      ownerId: user.id,
      name: `${parsed.data.name}'s workspace`,
      createdAt: now,
    })
    db.audit.push({ id: randomUUID(), actorId: user.id, action: 'account.create', projectId: null, createdAt: now })
    return user
  })
  if (!created) return { error: 'An account with that email already exists.', fieldErrors: { email: 'Use a different email or sign in.' } }
  await setSession(created.id)
  const projectId = await openPendingProject(created.id)
  redirect(projectId ? `/app/projects/${projectId}/brief` : '/app')
}

export async function signIn(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({ email: formData.get('email'), password: formData.get('password') })
  if (!parsed.success) return { error: 'Enter the email and password.', fieldErrors: fieldErrors(parsed.error) }
  const email = parsed.data.email.toLowerCase()
  const ip = await clientIp()
  const blocked = await updateDb((db) => tooMany(db, `login:${ip}:${email}`, 10, 15 * 60 * 1000))
  if (blocked) return { error: 'Too many sign-in attempts. Wait a while and try again.' }
  const db = await readDb()
  const user = userByEmail(db, email)
  const valid = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false
  if (!user || !valid) return { error: 'Email or password is incorrect.' }
  await setSession(user.id)
  const projectId = await openPendingProject(user.id)
  redirect(projectId ? `/app/projects/${projectId}/brief` : '/app')
}

export async function signOut(): Promise<void> {
  await clearSession()
  redirect('/')
}

export async function requestReset(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const ip = await clientIp()
  const blocked = await updateDb((db) => tooMany(db, `reset:${ip}`, 6, 60 * 60 * 1000))
  if (blocked) return { error: 'Too many reset attempts. Wait a while and try again.' }
  const generic = 'If the account exists and email delivery is configured, a reset link is sent. This page does not reveal whether the email is registered.'
  const db = await readDb()
  const user = userByEmail(db, email)
  const emailReady = Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM)
  if (!user) {
    if (!emailReady) {
      return { message: 'Password reset email is not available because no mail provider is configured. Use the contact form and choose Account access.' }
    }
    return { message: generic }
  }
  const token = newToken()
  const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString()
  await updateDb((database) => {
    database.resetTokens.push({
      id: randomUUID(),
      userId: user.id,
      tokenHash: hashToken(token),
      expiresAt: expires,
      usedAt: null,
    })
  })
  const origin = await requestOrigin()
  const url = `${origin}/reset-password?token=${encodeURIComponent(token)}`
  if (emailReady) {
    const sent = await sendEmail(user.email, 'Reset your lauunchroom password', `Reset your password:\n${url}\n\nThis link expires in one hour.`)
    if (!sent) return { error: 'The reset link could not be emailed. Use the contact form and choose Account access.' }
    return { message: generic }
  }
  if (process.env.NODE_ENV === 'development') {
    return { message: 'Email delivery is not configured. This development server is showing the reset link.', devResetUrl: url }
  }
  return { message: 'Password reset email is not available because no mail provider is configured. Use the contact form and choose Account access.' }
}

export async function resetPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const token = String(formData.get('token') ?? '')
  const password = String(formData.get('password') ?? '')
  const confirm = String(formData.get('confirm') ?? '')
  if (password.length < 8 || password.length > 72) return { error: 'Use 8 to 72 characters.' }
  if (password !== confirm) return { error: 'Passwords do not match.' }
  const tokenHash = hashToken(token)
  const result = await updateDb((db) => {
    const row = db.resetTokens.find((item) => item.tokenHash === tokenHash && !item.usedAt)
    if (!row || Date.parse(row.expiresAt) < Date.now()) return 'invalid' as const
    const user = db.users.find((item) => item.id === row.userId)
    if (!user) return 'invalid' as const
    row.usedAt = new Date().toISOString()
    return { userId: user.id }
  })
  if (result === 'invalid') return { error: 'This reset link is invalid or expired.' }
  const passwordHash = await hashPassword(password)
  await updateDb((db) => {
    const user = db.users.find((item) => item.id === result.userId)
    if (user) user.passwordHash = passwordHash
    db.audit.push({
      id: randomUUID(),
      actorId: result.userId,
      action: 'account.password-reset',
      projectId: null,
      createdAt: new Date().toISOString(),
    })
  })
  await setSession(result.userId)
  redirect('/app')
}

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await currentUser()
  if (!user) return { error: 'Sign in again.' }
  const name = String(formData.get('name') ?? '').trim()
  if (name.length < 2 || name.length > 80) return { error: 'Enter a name between 2 and 80 characters.' }
  await updateDb((db) => {
    const record = db.users.find((item) => item.id === user.id)
    const workspace = db.workspaces.find((item) => item.ownerId === user.id)
    if (record) record.name = name
    if (workspace) workspace.name = `${name}'s workspace`
  })
  return { message: 'Name saved.' }
}

export async function deleteAccount(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await currentUser()
  if (!user) return { error: 'Sign in again.' }
  if (String(formData.get('confirm') ?? '').trim().toLowerCase() !== user.email) {
    return { error: 'Type the account email to confirm deletion.' }
  }
  const assetIds = await updateDb((db) => {
    const workspace = db.workspaces.find((item) => item.ownerId === user.id)
    const projectIds = new Set(db.projects.filter((item) => item.workspaceId === workspace?.id).map((item) => item.id))
    const assets = db.assets.filter((item) => projectIds.has(item.projectId)).map((item) => item.id)
    db.users = db.users.filter((item) => item.id !== user.id)
    db.workspaces = db.workspaces.filter((item) => item.ownerId !== user.id)
    db.projects = db.projects.filter((item) => !projectIds.has(item.id))
    db.assets = db.assets.filter((item) => !projectIds.has(item.projectId))
    db.brandVersions = db.brandVersions.filter((item) => !projectIds.has(item.projectId))
    db.siteVersions = db.siteVersions.filter((item) => !projectIds.has(item.projectId))
    db.approvals = db.approvals.filter((item) => !projectIds.has(item.projectId))
    db.jobs = db.jobs.filter((item) => !projectIds.has(item.projectId))
    db.checkRuns = db.checkRuns.filter((item) => !projectIds.has(item.projectId))
    db.deployments = db.deployments.filter((item) => !projectIds.has(item.projectId))
    db.revisionRequests = db.revisionRequests.filter((item) => !projectIds.has(item.projectId))
    db.enquiries = db.enquiries.filter((item) => !projectIds.has(item.projectId))
    db.resetTokens = db.resetTokens.filter((item) => item.userId !== user.id)
    db.usage = db.usage.filter((item) => item.workspaceId !== workspace?.id)
    db.audit.push({
      id: randomUUID(),
      actorId: user.id,
      action: 'account.delete',
      projectId: null,
      createdAt: new Date().toISOString(),
    })
    return assets
  })
  await Promise.all(assetIds.map(async (assetId) => unlink(uploadPath(assetId)).catch(() => undefined)))
  await clearSession()
  redirect('/')
}

export async function beginLaunch(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const description = String(formData.get('description') ?? '').trim()
  if (description.length < 20 || description.length > 1800) {
    return {
      error: 'Describe the business in one or two sentences.',
      fieldErrors: { description: 'Include what you sell, who it is for, and what visitors should do.' },
    }
  }
  const user = await currentUser()
  if (!user) {
    await rememberBrief(description)
    redirect('/signup')
  }
  const created = await createProjectFor(user, description)
  if (!created.ok) return { error: created.error }
  redirect(`/app/projects/${created.id}/brief`)
}
