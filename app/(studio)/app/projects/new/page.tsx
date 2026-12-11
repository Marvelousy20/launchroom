'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { beginLaunch } from '@/app/actions/auth'
import type { ActionState } from '@/lib/action-state'

function Submit() {
  const { pending } = useFormStatus()
  return <button className="btn btn-primary" disabled={pending}>{pending ? 'Creating…' : 'Create project'}</button>
}

export default function NewProjectPage() {
  const [state, action] = useActionState(beginLaunch, {} as ActionState)
  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl">New project</h1>
      <p className="mt-2 text-sm text-muted">Write what the business sells, who it is for, and what a visitor should do. You can correct the extracted brief on the next screen.</p>
      <form className="mt-5 grid gap-3" action={action}>
        <label className="field">
          Description
          <textarea name="description" required minLength={20} maxLength={1800} />
        </label>
        {state.error ? <p className="note-bad" role="alert">{state.error}</p> : null}
        <Submit />
      </form>
    </div>
  )
}
