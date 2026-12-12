'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { deleteAccount, updateProfile } from '@/app/actions/auth'
import type { ActionState } from '@/lib/action-state'

function Save() {
  const { pending } = useFormStatus()
  return <button className="btn btn-primary" disabled={pending}>{pending ? 'Saving…' : 'Save name'}</button>
}

function Remove() {
  const { pending } = useFormStatus()
  return <button className="btn btn-danger" disabled={pending}>{pending ? 'Deleting…' : 'Delete account'}</button>
}

export function SettingsForms({ name, email }: { name: string; email: string }) {
  const [profile, save] = useActionState(updateProfile, {} as ActionState)
  const [removal, remove] = useActionState(deleteAccount, {} as ActionState)
  return (
    <div className="grid max-w-xl gap-8">
      <form className="grid gap-3" action={save}>
        <label className="field">Name<input name="name" defaultValue={name} required /></label>
        <p className="text-sm text-muted">{email}</p>
        <Save />
        {profile.error ? <p className="note-bad" role="alert">{profile.error}</p> : null}
        {profile.message ? <p className="note-ok" role="status">{profile.message}</p> : null}
      </form>
      <section>
        <h2 className="text-xl">Account data</h2>
        <p className="mt-2 text-sm text-muted">Download the projects, briefs and versions stored for this account. The password hash is not included. A website download is separate, from the project’s Export page.</p>
        <a className="btn btn-secondary mt-3" href="/api/account/export">Download JSON</a>
      </section>
      <form className="grid gap-3" action={remove}>
        <h2 className="text-xl">Delete account</h2>
        <p className="text-sm text-muted">This removes the account, projects and uploads from this server. Websites you already downloaded stay with you. Type {email} to confirm.</p>
        <label className="field">Account email<input name="confirm" autoComplete="off" /></label>
        <Remove />
        {removal.error ? <p className="note-bad" role="alert">{removal.error}</p> : null}
      </form>
    </div>
  )
}
