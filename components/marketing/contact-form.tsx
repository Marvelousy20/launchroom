'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { submitContact } from '@/app/actions/contact'
import type { ActionState } from '@/lib/action-state'

function Submit() {
  const { pending } = useFormStatus()
  return (
    <button className="btn btn-primary" type="submit" disabled={pending}>
      {pending ? 'Sending…' : 'Send message'}
    </button>
  )
}

export function ContactForm() {
  const [state, action] = useActionState(submitContact, {} as ActionState)
  return (
    <form className="grid gap-4" action={action} noValidate>
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="field">
        Name
        <input name="name" autoComplete="name" required />
      </label>
      {state.fieldErrors?.name ? <p className="field-error">{state.fieldErrors.name}</p> : null}
      <label className="field">
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      {state.fieldErrors?.email ? <p className="field-error">{state.fieldErrors.email}</p> : null}
      <label className="field">
        Phone, optional
        <input name="phone" autoComplete="tel" />
      </label>
      <label className="field">
        Topic
        <select name="category" defaultValue="general">
          <option value="general">General</option>
          <option value="project">Project support</option>
          <option value="privacy">Privacy</option>
          <option value="billing">Billing</option>
          <option value="access">Account access</option>
        </select>
      </label>
      <label className="field">
        Message
        <textarea name="message" required minLength={10} />
      </label>
      {state.fieldErrors?.message ? <p className="field-error">{state.fieldErrors.message}</p> : null}
      <Submit />
      {state.error ? <p className="note-bad" role="alert">{state.error}</p> : null}
      {state.message ? <p className="note-ok" role="status">{state.message}</p> : null}
    </form>
  )
}
