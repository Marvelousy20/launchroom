import { Suspense } from 'react'
import { StudioFrame } from '@/components/studio/shell'

export const metadata = { robots: { index: false, follow: false } }
export const instant = false

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-6">Loading your workspace…</p>}>
      <StudioFrame>{children}</StudioFrame>
    </Suspense>
  )
}
