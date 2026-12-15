import { currentUser } from '@/lib/auth'
import { readDb } from '@/lib/store'

export async function GET() {
  const user = await currentUser()
  if (!user) return new Response('Sign in required', { status: 401 })
  const db = await readDb()
  const workspace = db.workspaces.find((item) => item.ownerId === user.id)
  const projectIds = new Set(db.projects.filter((item) => item.workspaceId === workspace?.id).map((item) => item.id))
  const body = {
    exportedAt: new Date().toISOString(),
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt },
    workspace: workspace ? { id: workspace.id, name: workspace.name } : null,
    projects: db.projects.filter((item) => projectIds.has(item.id)),
    assets: db.assets
      .filter((item) => projectIds.has(item.projectId))
      .map(({ id, projectId, fileName, mime, bytes, kind, createdAt }) => ({ id, projectId, fileName, mime, bytes, kind, createdAt })),
    brandVersions: db.brandVersions.filter((item) => projectIds.has(item.projectId)),
    siteVersions: db.siteVersions.filter((item) => projectIds.has(item.projectId)),
    approvals: db.approvals.filter((item) => projectIds.has(item.projectId)),
    deployments: db.deployments.filter((item) => projectIds.has(item.projectId)),
    enquiries: db.enquiries.filter((item) => projectIds.has(item.projectId)),
  }
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': 'attachment; filename="lauunchroom-export.json"',
      'Cache-Control': 'private, no-store',
    },
  })
}
