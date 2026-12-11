import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { SiteView } from '@/components/renderer/site-view'
import { requireUser } from '@/lib/auth'
import { projectOwned } from '@/lib/records'
import { readDb } from '@/lib/store'

export const metadata = { robots: { index: false, follow: false } }

async function Frame({
  params,
}: {
  params: Promise<{ projectId: string; versionId: string; page?: string[] }>
}) {
  const { projectId, versionId, page } = await params
  const user = await requireUser()
  const db = await readDb()
  const owned = projectOwned(db, user.id, projectId)
  const site = db.siteVersions.find((item) => item.id === versionId && item.projectId === projectId)
  const brand = db.brandVersions.find((item) => item.id === site?.brandVersionId)
  if (!owned?.project.brief || !site || !brand) notFound()
  const slug = page?.[0] ?? 'home'
  if (!site.document.pages.some((item) => item.slug === slug)) notFound()
  return (
    <SiteView
      brand={brand}
      site={site.document}
      brief={owned.project.brief}
      pageSlug={slug}
      versionId={site.id}
      pathBase={`/preview/${projectId}/${versionId}`}
    />
  )
}

export default function PreviewPage({
  params,
}: {
  params: Promise<{ projectId: string; versionId: string; page?: string[] }>
}) {
  return (
    <Suspense fallback={<p className="p-8">Loading preview…</p>}>
      <Frame params={params} />
    </Suspense>
  )
}
