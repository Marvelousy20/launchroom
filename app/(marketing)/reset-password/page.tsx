import { Suspense } from 'react'
import { ResetForm } from '@/components/auth-forms'
import { privateMetadata } from '@/lib/branding'

export const metadata = { ...privateMetadata, title: 'Choose a new password' }

async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = '' } = await searchParams
  return token ? <ResetForm token={token} /> : <p className="note-bad">This reset link is missing its token.</p>
}

export default function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return (
    <article className="wrap max-w-lg py-12">
      <h1 className="text-4xl">Choose a new password</h1>
      <div className="mt-6">
        <Suspense fallback={<p>Loading reset form…</p>}>
          <Reset searchParams={searchParams} />
        </Suspense>
      </div>
    </article>
  )
}
