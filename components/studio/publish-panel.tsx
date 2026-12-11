'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { publishSite } from '@/app/actions/studio'
import type { ActionState } from '@/lib/action-state'
import type { CheckItem } from '@/lib/domain'

function PublishButton() {
  const { pending } = useFormStatus()
  return <button className="btn btn-primary" disabled={pending}>{pending ? 'Publishing…' : 'Publish this version'}</button>
}

export function PublishPanel({ projectId, blocked, items }: { projectId: string; blocked: boolean; items: CheckItem[] }) {
  const [state, action] = useActionState(publishSite, {} as ActionState)
  return (
    <div className="grid gap-4">
      <ul className="grid gap-2">
        {items.map((item) => (
          <li key={item.id} className={item.status === 'fail' ? 'note-bad' : item.status === 'warn' ? 'note-warn' : 'note-ok'}>
            <div>
              <p className="font-semibold">{item.status === 'pass' ? 'Pass' : item.status === 'warn' ? 'Warning' : 'Blocked'} · {item.label}</p>
              <p>{item.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      {blocked ? <p>Fix the blocked checks before publishing.</p> : (
        <form className="grid gap-3" action={action}>
          <input type="hidden" name="projectId" value={projectId} />
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" name="confirm" value="yes" required />
            I approve publishing this exact version.
          </label>
          <PublishButton />
        </form>
      )}
      {state.error ? <p className="note-bad" role="alert">{state.error}</p> : null}
      {state.message ? <p className="note-ok" role="status">{state.message}</p> : null}
    </div>
  )
}
