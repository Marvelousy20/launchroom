'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { requestReset, resetPassword, signIn, signUp } from '@/app/actions/auth'
import type { ActionState } from '@/lib/action-state'

function Submit({ children, pendingLabel }: { children: string; pendingLabel: string }) {
  const { pending } = useFormStatus()
  return (
    <button className="btn btn-primary" type="submit" disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  )
}

function Errors({ state }: { state: ActionState }) {
  return (
    <>
      {state.error ? <p className="note-bad" role="alert">{state.error}</p> : null}
      {state.message ? <p className="note-ok" role="status">{state.message}</p> : null}
      {state.devResetUrl ? (
        <p className="note-warn">
          Development reset link:{' '}
          <a href={state.devResetUrl}>{state.devResetUrl}</a>
        </p>
      ) : null}
    </>
  )
}

export function SignUpForm({ savedBrief }: { savedBrief: boolean }) {
  const [state, action] = useActionState(signUp, {} as ActionState)
  return (
    <form className="grid gap-4" action={action}>
      {savedBrief ? <p className="note">Your description is saved and will open as a project after the account is created.</p> : null}
      <label className="field">Name<input name="name" autoComplete="name" required /></label>
      {state.fieldErrors?.name ? <p className="field-error">{state.fieldErrors.name}</p> : null}
      <label className="field">Email<input name="email" type="email" autoComplete="email" required /></label>
      {state.fieldErrors?.email ? <p className="field-error">{state.fieldErrors.email}</p> : null}
      <label className="field">Password<input name="password" type="password" autoComplete="new-password" required minLength={8} /></label>
      <p className="hint">At least 8 characters.</p>
      {state.fieldErrors?.password ? <p className="field-error">{state.fieldErrors.password}</p> : null}
      <label className="field">Confirm password<input name="confirm" type="password" autoComplete="new-password" required /></label>
      {state.fieldErrors?.confirm ? <p className="field-error">{state.fieldErrors.confirm}</p> : null}
      <Submit pendingLabel="Creating account…">Create account</Submit>
      <Errors state={state} />
      <p className="text-sm text-muted">Already registered? <Link href="/login">Sign in</Link></p>
    </form>
  )
}

export function SignInForm({ savedBrief }: { savedBrief: boolean }) {
  const [state, action] = useActionState(signIn, {} as ActionState)
  return (
    <form className="grid gap-4" action={action}>
      {savedBrief ? <p className="note">Your description is saved and will open as a project after you sign in.</p> : null}
      <label className="field">Email<input name="email" type="email" autoComplete="email" required /></label>
      <label className="field">Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <Submit pendingLabel="Signing in…">Sign in</Submit>
      <Errors state={state} />
      <p className="text-sm text-muted">
        <Link href="/forgot-password">Forgot password</Link>
        {' · '}
        <Link href="/signup">Create an account</Link>
      </p>
    </form>
  )
}

export function ForgotForm() {
  const [state, action] = useActionState(requestReset, {} as ActionState)
  return (
    <form className="grid gap-4" action={action}>
      <label className="field">Email<input name="email" type="email" autoComplete="email" required /></label>
      <Submit pendingLabel="Requesting…">Send reset link</Submit>
      <Errors state={state} />
    </form>
  )
}

export function ResetForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPassword, {} as ActionState)
  return (
    <form className="grid gap-4" action={action}>
      <input type="hidden" name="token" value={token} />
      <label className="field">New password<input name="password" type="password" autoComplete="new-password" required minLength={8} /></label>
      <label className="field">Confirm password<input name="confirm" type="password" autoComplete="new-password" required /></label>
      <Submit pendingLabel="Saving…">Save password</Submit>
      <Errors state={state} />
    </form>
  )
}
