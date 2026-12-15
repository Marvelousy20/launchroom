import { Suspense } from 'react'
import { peekBrief } from '@/lib/auth'
import { SignUpForm } from '@/components/auth-forms'
import { privateMetadata } from '@/lib/branding'

export const metadata = { ...privateMetadata, title: 'Create an account' }

async function Form() {
  const saved = (await peekBrief()).length > 0
  return <SignUpForm savedBrief={saved} />
}

export default function SignUpPage() {
  return (
    <article className="wrap max-w-lg py-12">
      <h1 className="text-4xl">Create an account</h1>
      <p className="mt-2 text-muted">The account holds your projects, approvals and downloads.</p>
      <div className="mt-6">
        <Suspense fallback={<p>Loading…</p>}>
          <Form />
        </Suspense>
      </div>
    </article>
  )
}
