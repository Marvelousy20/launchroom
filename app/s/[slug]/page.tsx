import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import type { Metadata } from 'next'
import { SiteView } from '@/components/renderer/site-view'
import { readDb } from '@/lib/store'

async function load(slug: string) {
  await connection()
  const db = await readDb()
  const deployment = db.deployments.find((item) => item.slug === slug && item.status === 'live')
  if (!deployment) return null
  const project = db.projects.find((item) => item.id === deployment.projectId)
  const site = db.siteVersions.find((item) => item.id === deployment.siteVersionId)
  const brand = db.brandVersions.find((item) => item.id === site?.brandVersionId)
  if (!project?.brief || !site || !brand) return null
  return { project, site, brand, deployment }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const data = await load(slug)
  if (!data) return { title: 'Site not found' }
  return {
    title: data.project.name,
    description: data.project.brief?.offer || data.project.name,
    robots: { index: false, follow: false },
  }
}

async function Live({ params, page }: { params: Promise<{ slug: string }>; page: string }) {
  const { slug } = await params
  const data = await load(slug)
  if (!data) notFound()
  if (!data.site.document.pages.some((item) => item.slug === page)) notFound()
  return (
    <SiteView
      brand={data.brand}
      site={data.site.document}
      brief={data.project.brief!}
      pageSlug={page}
      versionId={data.site.id}
      pathBase={`/s/${slug}`}
      enquirySlug={slug}
    />
  )
}

export default function PublicSitePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<p className="p-8">Loading site…</p>}>
      <Live params={params} page="home" />
    </Suspense>
  )
}
