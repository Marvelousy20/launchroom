import Link from 'next/link'
import { requireUser } from '@/lib/auth'
import { workspaceOf } from '@/lib/records'
import { readDb } from '@/lib/store'

export default async function BrandFilesPage() {
  const user = await requireUser()
  const db = await readDb()
  const workspace = workspaceOf(db, user.id)
  const projects = db.projects.filter((project) => project.workspaceId === workspace?.id && project.currentBrandVersionId)
  return (
    <div>
      <h1 className="text-3xl">Brand files</h1>
      <p className="mt-2 max-w-prose text-sm text-muted">Downloads contain the SVG marks, a PNG symbol, an HTML guide and social frames from the current direction. Font files are not included.</p>
      {projects.length === 0 ? (
        <p className="mt-6 text-sm text-muted">Nothing to download until a project has a direction.</p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {projects.map((project) => (
            <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line p-4">
              <div>
                <p className="font-semibold">{project.name}</p>
                <p className="text-sm text-muted">{project.approvedBrandVersionId ? 'Direction approved' : 'Direction not approved yet'}</p>
              </div>
              <a className="btn btn-secondary" href={`/api/projects/${project.id}/brand-kit`}>Download kit</a>
            </li>
          ))}
        </ul>
      )}
      <Link className="btn btn-ghost mt-4" href="/app">Back to projects</Link>
    </div>
  )
}
