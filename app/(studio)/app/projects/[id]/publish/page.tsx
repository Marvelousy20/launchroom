import Link from 'next/link'
import { notFound } from 'next/navigation'
import { rollbackSite } from '@/app/actions/studio'
import { PublishPanel } from '@/components/studio/publish-panel'
import { publishingOpen, requireUser } from '@/lib/auth'
import { checksBlock, runChecks } from '@/lib/checks'
import { liveDeployment, projectOwned } from '@/lib/records'
import { readDb } from '@/lib/store'

export default async function PublishPage({ params }: { params: Promise<{ id: string }> }) {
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
        <h1 className="text-3xl">Publish</h1>
        <p className="mt-2 text-sm text-muted">Build a website before running launch checks.</p>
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
  const live = liveDeployment(db, id)
  const canRollback = db.deployments.some((item) => item.projectId === id && item.status === 'replaced')
  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <h1 className="text-3xl">Publish</h1>
        <p className="mt-2 text-sm text-muted">Checks run against version {site.version}. Warnings do not block publishing. Failures do.</p>
      </div>
      <PublishPanel projectId={id} blocked={checksBlock(items)} items={items} />
      {live ? (
        <section className="rounded-2xl border border-line p-4">
          <h2 className="text-xl">Live site</h2>
          <p className="mt-2 text-sm"><a href={`/s/${live.slug}`}>/s/{live.slug}</a></p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a className="btn btn-secondary" href={`/s/${live.slug}`}>Open site</a>
            <a className="btn btn-secondary" href={`/api/projects/${id}/brand-kit`}>Download brand kit</a>
          </div>
          {canRollback ? (
            <form className="mt-3" action={rollbackSite}>
              <input type="hidden" name="projectId" value={id} />
              <button className="btn btn-secondary" type="submit">Roll back to the previous live version</button>
            </form>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}
