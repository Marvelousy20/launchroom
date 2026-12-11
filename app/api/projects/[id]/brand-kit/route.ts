import { currentUser } from '@/lib/auth'
import { brandKitZip } from '@/lib/kit'
import { projectOwned } from '@/lib/records'
import { readDb } from '@/lib/store'

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const user = await currentUser()
  if (!user) return new Response('Sign in required', { status: 401 })
  const db = await readDb()
  const owned = projectOwned(db, user.id, id)
  if (!owned?.project.brief) return new Response('Not found', { status: 404 })
  const brandId = owned.project.approvedBrandVersionId ?? owned.project.currentBrandVersionId
  const brand = db.brandVersions.find((item) => item.id === brandId)
  if (!brand) return new Response('Approve or create a direction before downloading a kit.', { status: 404 })
  const zip = brandKitZip(brand, owned.project.brief)
  const filename = `${owned.project.name.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'brand'}-kit.zip`
  return new Response(new Uint8Array(zip), {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
