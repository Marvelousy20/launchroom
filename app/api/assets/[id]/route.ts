import { currentUser } from '@/lib/auth'
import { liveDeployment } from '@/lib/records'
import { readDb, readUpload } from '@/lib/store'

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const db = await readDb()
  const asset = db.assets.find((item) => item.id === id)
  if (!asset) return new Response('Not found', { status: 404 })
  const user = await currentUser()
  const workspace = db.workspaces.find((item) => item.id === asset.workspaceId)
  const owns = Boolean(user && workspace && workspace.ownerId === user.id)
  const live = liveDeployment(db, asset.projectId)
  const site = live ? db.siteVersions.find((item) => item.id === live.siteVersionId) : null
  const project = db.projects.find((item) => item.id === asset.projectId)
  const published =
    Boolean(live && site && JSON.stringify(site.document).includes(asset.id)) ||
    Boolean(live && project?.brief?.useSuppliedLogo && project.brief.logoAssetId === asset.id)
  if (!owns && !published) return new Response('Not found', { status: 404 })
  const bytes = await readUpload(asset.id).catch(() => null)
  if (!bytes) return new Response('Not found', { status: 404 })
  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': asset.mime,
      'Content-Disposition': `inline; filename="${asset.fileName.replace(/"/g, '')}"`,
      'Cache-Control': published ? 'public, max-age=300' : 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
