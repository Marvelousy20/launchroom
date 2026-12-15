'use server'

import { randomUUID } from 'crypto'
import type { ActionState } from '@/lib/action-state'
import { clientIp, providers } from '@/lib/auth'
import { contactSchema } from '@/lib/domain'
import { sendEmail } from '@/lib/mail'
import { tooMany, updateDb } from '@/lib/store'
import { fieldErrors } from '@/lib/validate'

export async function submitContact(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (String(formData.get('company') ?? '').trim()) return { message: 'Message received.' }
  const parsed = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone') ?? '',
    category: formData.get('category'),
    message: formData.get('message'),
  })
  if (!parsed.success) return { error: 'Check the form and try again.', fieldErrors: fieldErrors(parsed.error) }
  const ip = await clientIp()
  const blocked = await updateDb((db) => tooMany(db, `contact:${ip}`, 5, 60 * 60 * 1000))
  if (blocked) return { error: 'Too many messages from this network. Wait an hour and try again.' }
  await updateDb((db) => {
    db.supportMessages.push({
      id: randomUUID(),
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone ?? '',
      category: parsed.data.category,
      message: parsed.data.message,
      createdAt: new Date().toISOString(),
      ip,
    })
  })
  if (providers().email && process.env.CONTACT_INBOX) {
    await sendEmail(
      process.env.CONTACT_INBOX,
      `Lauunchroom support: ${parsed.data.category}`,
      `${parsed.data.name} <${parsed.data.email}>\n${parsed.data.phone}\n\n${parsed.data.message}`,
    )
  }
  return {
    message: providers().email
      ? 'Your message is stored in the support inbox and a copy was sent to the operator.'
      : 'Your message is stored in the Lauunchroom support inbox. This deployment does not publish an email address or a response time.',
  }
}
