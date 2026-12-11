import { NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { currentUser } from '@/lib/auth'
import { projectOwned } from '@/lib/records'
import { saveUpload, updateDb } from '@/lib/store'

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (!origin || !host) return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

function sniff(buffer: Buffer): 'image/png' | 'image/jpeg' | 'image/webp' | null {
  if (buffer.length > 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return 'image/png'
  }
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg'
  if (buffer.length > 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp'
  }
  return null
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const back = new URL(`/app/projects/${id}/brief`, request.url)
  if (!sameOrigin(request)) {
    back.searchParams.set('error', 'Upload was rejected.')
    return NextResponse.redirect(back)
  }
  const user = await currentUser()
  if (!user) return NextResponse.redirect(new URL('/login', request.url))
  const form = await request.formData()
  const file = form.get('file')
  const kind = form.get('kind') === 'logo' ? 'logo' : 'photo'
  if (!(file instanceof File)) {
    back.searchParams.set('error', 'Choose an image to upload.')
    return NextResponse.redirect(back)
  }
  if (file.size > 5 * 1024 * 1024) {
    back.searchParams.set('error', 'Images must be 5 MB or smaller.')
    return NextResponse.redirect(back)
  }
  const bytes = Buffer.from(await file.arrayBuffer())
  const mime = sniff(bytes)
  if (!mime) {
    back.searchParams.set('error', 'Upload a PNG, JPEG, or WebP image.')
    return NextResponse.redirect(back)
  }
  const assetId = randomUUID()
  const saved = await updateDb((db) => {
    const owned = projectOwned(db, user.id, id)
    if (!owned) return false
    db.assets.push({
      id: assetId,
      projectId: id,
      workspaceId: owned.workspace.id,
      fileName: file.name.slice(0, 120) || 'image',
      mime,
      bytes: bytes.length,
      kind,
      createdAt: new Date().toISOString(),
    })
    if (owned.project.brief && kind === 'logo') owned.project.brief.logoAssetId = assetId
    return true
  })
  if (!saved) {
    back.searchParams.set('error', 'That project is not in this workspace.')
    return NextResponse.redirect(back)
  }
  await saveUpload(assetId, bytes)
  back.searchParams.set('uploaded', '1')
  return NextResponse.redirect(back)
}
