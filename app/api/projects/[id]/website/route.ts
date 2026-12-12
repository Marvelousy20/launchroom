import { randomUUID } from 'crypto'
import { currentUser, publishingOpen } from '@/lib/auth'
import { checksBlock, runChecks } from '@/lib/checks'
import { websiteZip, type ExportAsset } from '@/lib/export-site'
import { projectOwned } from '@/lib/records'
import { readDb, readUpload, updateDb } from '@/lib/store'
import { slugify } from '@/lib/text'

function referencedAssetIds(brief: { useSuppliedLogo: boolean; logoAssetId: string; products: { imageAssetId: string }[] }, siteProducts: string[]): string[] {
  const ids = new Set(siteProducts.filter(Boolean))
  if (brief.useSuppliedLogo && brief.logoAssetId) ids.add(brief.logoAssetId)
  return [...ids]
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const user = await currentUser()
  if (!user) return new Response('Sign in required', { status: 401 })
  const db = await readDb()
  const owned = projectOwned(db, user.id, id)
  if (!owned?.project.brief) return new Response('Not found', { status: 404 })
  const site = db.siteVersions.find((item) => item.id === owned.project.currentSiteVersionId)
  const brand = db.brandVersions.find((item) => item.id === site?.brandVersionId)
  if (!site || !brand) return new Response('Build a website before downloading it.', { status: 404 })
  const knownAssetIds = db.assets.filter((asset) => asset.projectId === id).map((asset) => asset.id)
  const items = runChecks({
    brief: owned.project.brief,
    brand,
    site: site.document,
    siteVersionId: site.id,
    approvedSiteVersionId: owned.project.approvedSiteVersionId,
    publishingOpen: publishingOpen(),
    knownAssetIds,
  })
  if (checksBlock(items)) {
    return new Response('Download is blocked until the failed checks are fixed.', { status: 409 })
  }
  const productIds = site.document.pages
    .flatMap((page) => page.sections)
    .flatMap((section) => (section.type === 'catalogue' ? section.products.map((product) => product.imageAssetId) : []))
  const ids = referencedAssetIds(owned.project.brief, productIds)
  const assets: ExportAsset[] = []
  for (const assetId of ids) {
    const record = db.assets.find((asset) => asset.id === assetId && asset.projectId === id)
    if (!record) return new Response('A referenced image is not in this project.', { status: 409 })
    try {
      assets.push({ id: record.id, mime: record.mime, data: await readUpload(record.id) })
    } catch {
      return new Response('A referenced image file is missing. Upload it again before downloading.', { status: 409 })
    }
  }
  const zip = websiteZip({
    brand,
    brief: owned.project.brief,
    site: site.document,
    versionId: site.id,
    versionLabel: String(site.version),
    assets,
  })
  await updateDb((fresh) => {
    const project = fresh.projects.find((item) => item.id === id)
    if (project) {
      project.stage = 'live'
      project.lastError = null
      project.updatedAt = new Date().toISOString()
    }
    fresh.audit.push({
      id: randomUUID(),
      actorId: user.id,
      action: 'site.export',
      projectId: id,
      createdAt: new Date().toISOString(),
    })
    fresh.checkRuns.push({
      id: randomUUID(),
      projectId: id,
      siteVersionId: site.id,
      createdAt: new Date().toISOString(),
      items,
    })
  })
  const filename = `${slugify(owned.project.name)}-website.zip`
  return new Response(new Uint8Array(zip), {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
