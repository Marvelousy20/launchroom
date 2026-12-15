'use server'

import { randomUUID } from 'crypto'
import type { ActionState } from '@/lib/action-state'
import { clientIp } from '@/lib/auth'
import { liveDeployment } from '@/lib/records'
import { tooMany, updateDb } from '@/lib/store'
import { isEmail } from '@/lib/validate'

export async function submitEnquiry(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (String(formData.get('company') ?? '').trim()) return { message: 'Message received.' }
  const slug = String(formData.get('slug') ?? '')
  const name = String(formData.get('name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const message = String(formData.get('message') ?? '').trim()
  if (name.length < 2 || name.length > 80) return { error: 'Enter your name.' }
  if (!isEmail(email)) return { error: 'Enter a valid email.' }
  if (message.length < 10 || message.length > 4000) return { error: 'Write a message of at least a sentence.' }
  if (phone.length > 40) return { error: 'That phone number is too long.' }
  const ip = await clientIp()
  const blocked = await updateDb((db) => tooMany(db, `enquiry:${ip}:${slug}`, 8, 60 * 60 * 1000))
  if (blocked) return { error: 'Too many messages were sent. Try again later.' }
  const saved = await updateDb((db) => {
    const deployment = db.deployments.find((item) => item.slug === slug && item.status === 'live')
    if (!deployment) return false
    const live = liveDeployment(db, deployment.projectId)
    if (!live || live.id !== deployment.id) return false
    db.enquiries.push({
      id: randomUUID(),
      projectId: deployment.projectId,
      name,
      email: email.toLowerCase(),
      phone,
      message,
      createdAt: new Date().toISOString(),
    })
    return true
  })
  if (!saved) return { error: 'This form is not accepting messages.' }
  return { message: 'Your message has been delivered to this business’s lauunchroom inbox.' }
}
