'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { beginLaunch } from '@/app/actions/auth'
import type { ActionState } from '@/lib/action-state'

function Submit() {
  const { pending } = useFormStatus()
  return (
    <button className="btn btn-primary" type="submit" disabled={pending}>
      {pending ? 'Starting…' : 'Launch your business'}
    </button>
  )
}

export function StartForm() {
  const [state, action] = useActionState(beginLaunch, {} as ActionState)
  return (
    <form className="mt-6 grid gap-3" action={action}>
      <label className="field" htmlFor="description">
        <span>Describe your business</span>
        <textarea
          id="description"
          name="description"
          required
          minLength={20}
          maxLength={1800}
          placeholder="What you sell, who it is for, and what a visitor should do."
        />
      </label>
      {state.fieldErrors?.description ? <p className="field-error">{state.fieldErrors.description}</p> : null}
      {state.error ? <p className="note-bad" role="alert">{state.error}</p> : null}
      <div className="flex flex-wrap gap-3">
        <Submit />
        <a className="btn btn-secondary" href="/how-it-works">
          See how it works
        </a>
      </div>
      <p className="hint">If you are not signed in, this description is kept for the account you create next.</p>
    </form>
  )
}
