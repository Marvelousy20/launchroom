import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { SiteView } from '@/components/renderer/site-view'
import { readDb } from '@/lib/store'
import { connection } from 'next/server'

async function Live({
  params,
}: {
  params: Promise<{ slug: string; page: string }>
}) {
  await connection()
  const { slug, page } = await params
  const db = await readDb()
  const deployment = db.deployments.find((item) => item.slug === slug && item.status === 'live')
  if (!deployment) notFound()
  const project = db.projects.find((item) => item.id === deployment.projectId)
  const site = db.siteVersions.find((item) => item.id === deployment.siteVersionId)
  const brand = db.brandVersions.find((item) => item.id === site?.brandVersionId)
  if (!project?.brief || !site || !brand) notFound()
  if (!site.document.pages.some((item) => item.slug === page)) notFound()
  return (
    <SiteView
      brand={brand}
      site={site.document}
      brief={project.brief}
      pageSlug={page}
      versionId={site.id}
      pathBase={`/s/${slug}`}
      enquirySlug={slug}
    />
  )
}

export default function PublicSubpage({ params }: { params: Promise<{ slug: string; page: string }> }) {
  return (
    <Suspense fallback={<p className="p-8">Loading site…</p>}>
      <Live params={params} />
    </Suspense>
  )
}
