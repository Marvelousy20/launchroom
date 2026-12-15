'use server'

import { randomUUID } from 'crypto'
import type { ActionState } from '@/lib/action-state'
import { clientIp, providers } from '@/lib/auth'
import { contactSchema } from '@/lib/domain'
import { SUPPORT_EMAIL, sendEmail } from '@/lib/mail'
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
  const emailed = providers().email
    ? await sendEmail(
        SUPPORT_EMAIL,
        `Lauunchroom support: ${parsed.data.category}`,
        `${parsed.data.name} <${parsed.data.email}>\n${parsed.data.phone}\n\n${parsed.data.message}`,
      )
    : false
  return {
    message: emailed
      ? `Your message was sent to ${SUPPORT_EMAIL}.`
      : `Your message is saved. Email was not sent from this form. Write to ${SUPPORT_EMAIL} if you need a reply now.`,
  }
}
