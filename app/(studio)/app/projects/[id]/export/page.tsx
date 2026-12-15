import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ExportPanel } from '@/components/studio/export-panel'
import { publishingOpen, requireUser } from '@/lib/auth'
import { checksBlock, runChecks } from '@/lib/checks'
import { projectOwned } from '@/lib/records'
import { readDb } from '@/lib/store'

export default async function ExportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await requireUser()
  const db = await readDb()
  const owned = projectOwned(db, user.id, id)
  if (!owned?.project.brief) notFound()
  const site = db.siteVersions.find((item) => item.id === owned.project.currentSiteVersionId)
  const brand = db.brandVersions.find((item) => item.id === site?.brandVersionId)
  if (!site || !brand) {
    return (
      <div>
        <h1 className="text-3xl">Export</h1>
        <p className="mt-2 text-sm text-muted">Build a website before running the download checks.</p>
        <Link className="btn btn-primary mt-4" href={`/app/projects/${id}/direction`}>Go to the direction</Link>
      </div>
    )
  }
  const items = runChecks({
    brief: owned.project.brief,
    brand,
    site: site.document,
    siteVersionId: site.id,
    approvedSiteVersionId: owned.project.approvedSiteVersionId,
    publishingOpen: publishingOpen(),
    knownAssetIds: db.assets.filter((asset) => asset.projectId === id).map((asset) => asset.id),
  })
  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <h1 className="text-3xl">Export</h1>
        <p className="mt-2 text-sm text-muted">Checks run against version {site.version}. Warnings do not block the download. Failures do. Lauunchroom does not host the site after you download it.</p>
      </div>
      <ExportPanel projectId={id} blocked={checksBlock(items)} items={items} />
      <p className="text-sm text-muted">You can come back, ask for another change, approve the new version, and download again. The private preview stays available while you do.</p>
    </div>
  )
}
