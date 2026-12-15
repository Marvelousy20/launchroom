'use client'

import { SiteFooter, SiteHeader } from '@/components/marketing/chrome'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap py-20">
        <h1 className="text-4xl">Something went wrong</h1>
        <p className="mt-3 text-muted">The page could not be loaded. Try again.</p>
        <button className="btn btn-primary mt-6" type="button" onClick={() => reset()}>
          Try again
        </button>
      </main>
      <SiteFooter />
    </>
  )
}
