import { publishingOpen, requireUser } from '@/lib/auth'
import { QUOTA } from '@/lib/domain'
import { workspaceOf } from '@/lib/records'
import { readDb } from '@/lib/store'

export default async function BillingPage() {
  const user = await requireUser()
  const db = await readDb()
  const workspace = workspaceOf(db, user.id)
  const projectIds = new Set(db.projects.filter((project) => project.workspaceId === workspace?.id).map((project) => project.id))
  const usage = db.usage.filter((item) => projectIds.has(item.projectId))
  const count = (kind: 'brand_generation' | 'site_generation' | 'revision') => usage.filter((item) => item.kind === kind).length
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl">Billing</h1>
      <p className="mt-2 text-sm text-muted">
        {publishingOpen()
          ? 'Checkout is closed, so this workspace is not charged. Website download is available until a payment provider is connected.'
          : 'Billing is marked on, but no payment provider is connected. Website download is paused so the product does not take money for a charge it cannot process.'}
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <section className="rounded-2xl border border-line p-4">
          <h2 className="text-lg">Brand identity</h2>
          <p className="mt-2 text-sm text-muted">Direction and kit. Price not published.</p>
        </section>
        <section className="rounded-2xl border border-line p-4">
          <h2 className="text-lg">Brand and website</h2>
          <p className="mt-2 text-sm text-muted">Site, revisions and a downloadable website. Price not published.</p>
        </section>
        <section className="rounded-2xl border border-line p-4">
          <h2 className="text-lg">Further revisions</h2>
          <p className="mt-2 text-sm text-muted">Return to a saved project, revise, and download again. Price not published.</p>
        </section>
      </div>
      <dl className="mt-6 grid gap-2 text-sm">
        <div>Projects in this workspace: {projectIds.size} of {QUOTA.projects}</div>
        <div>Brand generations used: {count('brand_generation')}</div>
        <div>Site generations used: {count('site_generation')}</div>
        <div>Revisions used: {count('revision')}</div>
        <div>Per project caps while checkout is closed: {QUOTA.brandGenerations} brand generations, {QUOTA.siteGenerations} site generations, {QUOTA.revisions} revisions.</div>
      </dl>
    </div>
  )
}
