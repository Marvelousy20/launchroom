import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireUser } from '@/lib/auth'
import { STAGE_LABEL } from '@/lib/domain'
import { nextStep, projectOwned } from '@/lib/records'
import { readDb } from '@/lib/store'
import { formatWhen } from '@/lib/text'

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await requireUser()
  const db = await readDb()
  const owned = projectOwned(db, user.id, id)
  if (!owned) notFound()
  const step = nextStep(db, owned.project)
  const enquiries = db.enquiries.filter((item) => item.projectId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const jobs = db.jobs.filter((item) => item.projectId === id).slice(-3).reverse()
  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm text-muted">{STAGE_LABEL[owned.project.stage]}</p>
        <h1 className="text-3xl">{owned.project.name}</h1>
        <p className="text-sm text-muted">Saved {formatWhen(owned.project.updatedAt)}</p>
      </div>
      <section className="rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-xl">Next</h2>
        <p className="mt-2 text-sm">{step.detail}</p>
        <Link className="btn btn-primary mt-3" href={step.href}>{step.label}</Link>
        {owned.project.lastError ? <p className="note-bad mt-3">{owned.project.lastError}</p> : null}
      </section>
      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-secondary" href={`/app/projects/${id}/brief`}>Brief</Link>
        <Link className="btn btn-secondary" href={`/app/projects/${id}/direction`}>Direction</Link>
        <Link className="btn btn-secondary" href={`/app/projects/${id}/preview`}>Preview</Link>
        <Link className="btn btn-secondary" href={`/app/projects/${id}/export`}>Export</Link>
      </div>
      <section>
        <h2 className="text-xl">Recent jobs</h2>
        {jobs.length === 0 ? <p className="mt-2 text-sm text-muted">No generation has run yet.</p> : (
          <ul className="mt-2 grid gap-2">
            {jobs.map((job) => (
              <li key={job.id} className="text-sm">
                {job.kind} · {job.status}. {job.stages.join(' · ')}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="text-xl">Enquiries</h2>
        {enquiries.length === 0 ? <p className="mt-2 text-sm text-muted">The downloaded contact form does not send messages here. Connect your own form endpoint after export.</p> : (
          <ul className="mt-2 grid gap-3">
            {enquiries.map((item) => (
              <li key={item.id} className="rounded-xl border border-line p-3 text-sm">
                <p className="font-semibold">{item.name} · {item.email}</p>
                <p className="text-muted">{formatWhen(item.createdAt)}</p>
                <p className="mt-2">{item.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
