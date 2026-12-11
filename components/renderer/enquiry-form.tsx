'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { submitEnquiry } from '@/app/actions/enquiry'
import type { ActionState } from '@/lib/action-state'

function SendButton() {
  const { pending } = useFormStatus()
  return (
    <button className="cs-button" type="submit" disabled={pending}>
      {pending ? 'Sending…' : 'Send message'}
    </button>
  )
}

export function EnquiryForm({ slug }: { slug: string }) {
  const [state, action] = useActionState(submitEnquiry, {} as ActionState)
  return (
    <form className="cs-form" action={action}>
      <input className="cs-hp" tabIndex={-1} autoComplete="off" name="company" aria-hidden="true" />
      <input type="hidden" name="slug" value={slug} />
      <label>
        Name
        <input name="name" autoComplete="name" required />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Phone, if you want a call back
        <input name="phone" autoComplete="tel" />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={10} />
      </label>
      <SendButton />
      {state.error ? <p role="alert">{state.error}</p> : null}
      {state.message ? <p role="status">{state.message}</p> : null}
    </form>
  )
}
