'use server'

import { randomUUID } from 'crypto'
import type { ActionState } from '@/lib/action-state'
import { clientIp, providers } from '@/lib/auth'
import { planEnquirySchema } from '@/lib/domain'
import { SUPPORT_EMAIL, sendEmail } from '@/lib/mail'
import { planById, planPrice } from '@/lib/plans'
import { tooMany, updateDb } from '@/lib/store'
import { fieldErrors } from '@/lib/validate'

export async function submitPlanEnquiry(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (String(formData.get('company') ?? '').trim()) return { message: 'Your plan request is in.' }
  const parsed = planEnquirySchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    plan: formData.get('plan'),
    note: formData.get('note') ?? '',
  })
  if (!parsed.success) return { error: 'Check the form and try again.', fieldErrors: fieldErrors(parsed.error) }
  const ip = await clientIp()
  const blocked = await updateDb((db) => tooMany(db, `plan:${ip}`, 5, 60 * 60 * 1000))
  if (blocked) return { error: 'Too many requests from this network. Wait an hour and try again.' }
  const plan = planById(parsed.data.plan)
  const note = parsed.data.note?.trim() || 'No extra note.'
  const body = `Plan request: ${plan.name} (${planPrice(plan)})\n\n${note}`
  await updateDb((db) => {
    db.supportMessages.push({
      id: randomUUID(),
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: '',
      category: 'billing',
      message: body,
      createdAt: new Date().toISOString(),
      ip,
    })
  })
  if (providers().email) {
    await sendEmail(
      SUPPORT_EMAIL,
      `Lauunchroom plan request: ${plan.name}`,
      `${parsed.data.name} <${parsed.data.email}>\n\n${body}`,
    )
  }
  return {
    message: `Your ${plan.name} request is in. Lauunchroom will reply at ${parsed.data.email}. You can also write to ${SUPPORT_EMAIL}.`,
  }
}
