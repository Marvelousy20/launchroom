'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import type { ActionState } from '@/lib/action-state'

function Submit() {
  const { pending } = useFormStatus()
  return (
    <button className="btn btn-primary" type="submit" disabled={pending}>
      {pending ? 'Applying…' : 'Apply change'}
    </button>
  )
}

export function RevisionBox({
  action,
  projectId,
  label,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>
  projectId: string
  label: string
}) {
  const [state, formAction] = useActionState(action, {} as ActionState)
  return (
    <form className="grid gap-3" action={formAction}>
      <input type="hidden" name="projectId" value={projectId} />
      <label className="field">
        {label}
        <textarea name="instruction" required minLength={3} placeholder="Make it warmer" />
      </label>
      <Submit />
      {state.error ? <p className="note-bad" role="alert">{state.error}</p> : null}
      {state.message ? <p className="note" role="status">{state.message}</p> : null}
    </form>
  )
}
