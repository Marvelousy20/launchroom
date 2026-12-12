import Link from 'next/link'
import { requireUser } from '@/lib/auth'
import { STAGE_LABEL } from '@/lib/domain'
import { nextStep, workspaceOf } from '@/lib/records'
import { readDb } from '@/lib/store'
import { formatWhen } from '@/lib/text'

export default async function ProjectsPage() {
  const user = await requireUser()
  const db = await readDb()
  const workspace = workspaceOf(db, user.id)
  const projects = db.projects
    .filter((project) => project.workspaceId === workspace?.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl">Projects</h1>
          <p className="text-sm text-muted">Each project is one business, from the brief to a website you can download.</p>
        </div>
        <Link className="btn btn-primary" href="/app/projects/new">New project</Link>
      </div>
      {projects.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-xl">No projects yet</h2>
          <p className="mt-2 max-w-prose text-sm text-muted">Start with a description of the business. Nothing is seeded here.</p>
          <Link className="btn btn-primary mt-4" href="/app/projects/new">Create a project</Link>
        </div>
      ) : (
        <ul className="mt-6 grid gap-3">
          {projects.map((project) => {
            const step = nextStep(db, project)
            return (
              <li key={project.id} className="rounded-2xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl">{project.name}</h2>
                    <p className="text-sm text-muted">{STAGE_LABEL[project.stage]} · Saved {formatWhen(project.updatedAt)}</p>
                    <p className="mt-2 text-sm">{step.detail}</p>
                  </div>
                  <Link className="btn btn-primary" href={step.href}>{step.label}</Link>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
