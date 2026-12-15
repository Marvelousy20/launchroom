import { Suspense } from 'react'
import { peekBrief } from '@/lib/auth'
import { SignInForm } from '@/components/auth-forms'
import { privateMetadata } from '@/lib/branding'

export const metadata = { ...privateMetadata, title: 'Sign in' }

async function Form() {
  const saved = (await peekBrief()).length > 0
  return <SignInForm savedBrief={saved} />
}

export default function LoginPage() {
  return (
    <article className="wrap max-w-lg py-12">
      <h1 className="text-4xl">Sign in</h1>
      <div className="mt-6">
        <Suspense fallback={<p>Loading…</p>}>
          <Form />
        </Suspense>
      </div>
    </article>
  )
}
