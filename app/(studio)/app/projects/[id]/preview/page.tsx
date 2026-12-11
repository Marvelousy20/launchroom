import Link from 'next/link'
import { notFound } from 'next/navigation'
import { approveSite } from '@/app/actions/studio'
import { PreviewWorkspace } from '@/components/studio/preview-workspace'
import { requireUser } from '@/lib/auth'
import { projectOwned } from '@/lib/records'
import { readDb } from '@/lib/store'

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await requireUser()
  const db = await readDb()
  const owned = projectOwned(db, user.id, id)
  if (!owned) notFound()
  const current = db.siteVersions.find((item) => item.id === owned.project.currentSiteVersionId)
  if (!current) {
    return (
      <div>
        <h1 className="text-3xl">Preview</h1>
        <p className="mt-2 text-sm text-muted">Build the website after the direction is approved.</p>
        <Link className="btn btn-primary mt-4" href={`/app/projects/${id}/direction`}>Go to the direction</Link>
      </div>
    )
  }
  const versions = db.siteVersions
    .filter((item) => item.projectId === id)
    .sort((a, b) => b.version - a.version)
    .map((item) => ({ id: item.id, version: item.version, summary: item.summary }))
  const approved = owned.project.approvedSiteVersionId === current.id
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Version {current.version}{approved ? ' · Approved' : ' · Draft'}</p>
          <h1 className="text-3xl">Preview</h1>
          <p className="text-sm text-muted">{current.summary}</p>
        </div>
        <form action={approveSite}>
          <input type="hidden" name="projectId" value={id} />
          <button className="btn btn-primary" type="submit">Approve this version</button>
        </form>
      </div>
      <PreviewWorkspace
        projectId={id}
        versionId={current.id}
        pages={current.document.navigation.map((item) => ({ slug: item.slug, title: item.label }))}
        versions={versions}
      />
    </div>
  )
}
