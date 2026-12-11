'use server'

import { randomUUID } from 'crypto'
import { unlink } from 'fs/promises'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { ActionState } from '@/lib/action-state'
import { interpretRevision } from '@/lib/ai'
import { currentUser, publishingOpen, requestOrigin } from '@/lib/auth'
import { generateBrand } from '@/lib/brand'
import { checksBlock, runChecks } from '@/lib/checks'
import { briefSchema, missingFields, QUOTA, type BrandVersion, type SiteVersion } from '@/lib/domain'
import { liveDeployment, projectOwned } from '@/lib/records'
import { applyCommand, generateSite, parseRevision } from '@/lib/site'
import { readDb, updateDb, uploadPath } from '@/lib/store'
import { slugify } from '@/lib/text'
import { fieldErrors } from '@/lib/validate'

function touch(project: { updatedAt: string; lastError: string | null }) {
  project.updatedAt = new Date().toISOString()
  project.lastError = null
}

export async function saveBrief(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await currentUser()
  if (!user) return { error: 'Sign in again.' }
  let payload: unknown
  try {
    payload = JSON.parse(String(formData.get('payload') ?? ''))
  } catch {
    return { error: 'The brief could not be read. Save it again.' }
  }
  const parsed = briefSchema.safeParse(payload)
  if (!parsed.success) return { error: 'Some answers still need attention.', fieldErrors: fieldErrors(parsed.error) }
  const projectId = String(formData.get('projectId') ?? '')
  const saved = await updateDb((db) => {
    const owned = projectOwned(db, user.id, projectId)
    if (!owned) return 'missing' as const
    const assetIds = new Set(db.assets.filter((asset) => asset.projectId === projectId).map((asset) => asset.id))
    for (const product of parsed.data.products) {
      if (product.imageAssetId && !assetIds.has(product.imageAssetId)) return 'asset' as const
    }
    if (parsed.data.logoAssetId && !assetIds.has(parsed.data.logoAssetId)) return 'asset' as const
    if (parsed.data.useSuppliedLogo && !parsed.data.logoAssetId) return 'logo' as const
    owned.project.brief = parsed.data
    owned.project.narrative = parsed.data.narrative
    owned.project.name = parsed.data.businessName
    owned.project.briefRevision += 1
    owned.project.approvedBrandVersionId = null
    owned.project.approvedSiteVersionId = null
    owned.project.stage = missingFields(parsed.data).length ? 'awaiting_answers' : 'draft_brief'
    touch(owned.project)
    return 'ok' as const
  })
  if (saved === 'missing') return { error: 'That project is not in this workspace.' }
  if (saved === 'asset') return { error: 'Choose a photo that was uploaded to this project.' }
  if (saved === 'logo') return { error: 'Upload a logo or leave the supplied-logo option off.' }
  revalidatePath(`/app/projects/${projectId}/brief`)
  return { message: 'Brief saved.' }
}

export async function generateDirection(formData: FormData): Promise<void> {
  const user = await currentUser()
  if (!user) redirect('/login')
  const projectId = String(formData.get('projectId') ?? '')
  const result = await updateDb((db) => {
    const owned = projectOwned(db, user.id, projectId)
    if (!owned?.project.brief) return { error: 'Save a brief first.' }
    const missing = missingFields(owned.project.brief)
    if (missing.length) return { error: `Still needed: ${missing.map((item) => item.label.toLowerCase()).join(', ')}.` }
    const used = db.usage.filter((item) => item.projectId === projectId && item.kind === 'brand_generation').length
    if (used >= QUOTA.brandGenerations) return { error: 'This project has reached its brand generation quota.' }
    const edition = db.brandVersions.filter((item) => item.projectId === projectId).length
    const direction = generateBrand(owned.project.brief, edition)
    const now = new Date().toISOString()
    const version: BrandVersion = {
      ...direction,
      id: randomUUID(),
      projectId,
      version: edition + 1,
      briefRevision: owned.project.briefRevision,
      createdAt: now,
      summary: edition === 0 ? 'First direction from the saved brief.' : 'New direction from the saved brief.',
    }
    db.brandVersions.push(version)
    owned.project.currentBrandVersionId = version.id
    owned.project.approvedBrandVersionId = null
    owned.project.approvedSiteVersionId = null
    owned.project.stage = 'direction_review'
    owned.project.name = direction.name
    touch(owned.project)
    db.jobs.push({
      id: randomUUID(),
      projectId,
      kind: 'brand',
      status: 'succeeded',
      stages: ['Read the saved brief', 'Choose type and palette', 'Draw the symbol', 'Plan the pages'],
      error: null,
      createdAt: now,
    })
    db.usage.push({ id: randomUUID(), workspaceId: owned.workspace.id, projectId, kind: 'brand_generation', createdAt: now })
    return { error: null }
  })
  if (result.error) redirect(`/app/projects/${projectId}/brief?error=${encodeURIComponent(result.error)}`)
  revalidatePath(`/app/projects/${projectId}/direction`)
  redirect(`/app/projects/${projectId}/direction`)
}

export async function approveDirection(formData: FormData): Promise<void> {
  const user = await currentUser()
  if (!user) redirect('/login')
  const projectId = String(formData.get('projectId') ?? '')
  await updateDb((db) => {
    const owned = projectOwned(db, user.id, projectId)
    if (!owned?.project.currentBrandVersionId) return
    owned.project.approvedBrandVersionId = owned.project.currentBrandVersionId
    const now = new Date().toISOString()
    db.approvals.push({
      id: randomUUID(),
      projectId,
      userId: user.id,
      target: 'brand',
      versionId: owned.project.currentBrandVersionId,
      createdAt: now,
    })
    touch(owned.project)
  })
  revalidatePath(`/app/projects/${projectId}/direction`)
  redirect(`/app/projects/${projectId}/direction`)
}

export async function buildSite(formData: FormData): Promise<void> {
  const user = await currentUser()
  if (!user) redirect('/login')
  const projectId = String(formData.get('projectId') ?? '')
  const result = await updateDb((db) => {
    const owned = projectOwned(db, user.id, projectId)
    const brand = db.brandVersions.find((item) => item.id === owned?.project.currentBrandVersionId)
    if (!owned?.project.brief || !brand) return { error: 'Create a brand direction first.' }
    if (owned.project.approvedBrandVersionId !== brand.id) return { error: 'Approve the current direction before building.' }
    if (brand.briefRevision !== owned.project.briefRevision) return { error: 'The brief changed. Create a new direction first.' }
    const used = db.usage.filter((item) => item.projectId === projectId && item.kind === 'site_generation').length
    if (used >= QUOTA.siteGenerations) return { error: 'This project has reached its site generation quota.' }
    const count = db.siteVersions.filter((item) => item.projectId === projectId).length
    const now = new Date().toISOString()
    const version: SiteVersion = {
      id: randomUUID(),
      projectId,
      version: count + 1,
      brandVersionId: brand.id,
      briefRevision: owned.project.briefRevision,
      createdAt: now,
      summary: 'Website built from the approved direction and brief.',
      document: generateSite(owned.project.brief, brand),
    }
    db.siteVersions.push(version)
    owned.project.currentSiteVersionId = version.id
    owned.project.approvedSiteVersionId = null
    owned.project.stage = 'site_review'
    touch(owned.project)
    db.jobs.push({
      id: randomUUID(),
      projectId,
      kind: 'site',
      status: 'succeeded',
      stages: ['Read the approved direction', 'Compose pages from the brief', 'Prepare the private preview'],
      error: null,
      createdAt: now,
    })
    db.usage.push({ id: randomUUID(), workspaceId: owned.workspace.id, projectId, kind: 'site_generation', createdAt: now })
    return { error: null }
  })
  if (result.error) redirect(`/app/projects/${projectId}/direction?error=${encodeURIComponent(result.error)}`)
  redirect(`/app/projects/${projectId}/preview`)
}

async function storeRevision(userId: string, projectId: string, instruction: string, scope: 'brand' | 'site'): Promise<ActionState> {
  const db = await readDb()
  const owned = projectOwned(db, userId, projectId)
  if (!owned?.project.brief) return { error: 'Save a brief first.' }
  const brand = db.brandVersions.find((item) => item.id === owned.project.currentBrandVersionId)
  const site = db.siteVersions.find((item) => item.id === owned.project.currentSiteVersionId)
  if (!brand) return { error: 'Create a direction before requesting a change.' }
  if (scope === 'site' && !site) return { error: 'Build the website before requesting that change.' }
  const used = db.usage.filter((item) => item.projectId === projectId && item.kind === 'revision').length
  if (used >= QUOTA.revisions) return { error: 'This project has reached its revision quota.' }

  let parsed = parseRevision(instruction, owned.project.brief)
  if (parsed.kind === 'unknown') {
    const names = owned.project.brief.products.map((product) => product.name)
    const modeled = await interpretRevision(instruction, names)
    if (modeled?.kind === 'command') parsed = { kind: 'command', command: modeled.command }
    else if (modeled?.kind === 'clarify') parsed = { kind: 'clarify', question: modeled.question }
  }
  if (parsed.kind !== 'command') {
    await updateDb((database) => {
      database.revisionRequests.push({
        id: randomUUID(),
        projectId,
        userId,
        instruction,
        outcome: 'clarify',
        summary: parsed.question,
        createdAt: new Date().toISOString(),
      })
    })
    return { message: parsed.question }
  }
  if (parsed.command.type === 'headline' && !instruction.toLowerCase().includes(parsed.command.text.toLowerCase())) {
    return { message: 'Put the exact new headline in quotes.' }
  }
  const applied = applyCommand(parsed.command, owned.project.brief, brand, scope === 'site' ? site!.document : site?.document ?? null)
  if (!applied.ok) {
    await updateDb((database) => {
      database.revisionRequests.push({
        id: randomUUID(),
        projectId,
        userId,
        instruction,
        outcome: 'clarify',
        summary: applied.question,
        createdAt: new Date().toISOString(),
      })
    })
    return { message: applied.question }
  }
  await updateDb((database) => {
    const fresh = projectOwned(database, userId, projectId)
    if (!fresh) return
    const now = new Date().toISOString()
    const brandCount = database.brandVersions.filter((item) => item.projectId === projectId).length
    const brandChanged = JSON.stringify(applied.brand.logos) !== JSON.stringify(brand.logos) || JSON.stringify(applied.brand.palette) !== JSON.stringify(brand.palette) || applied.brand.headline !== brand.headline || applied.brand.subhead !== brand.subhead
    let brandId = brand.id
    if (brandChanged) {
      const version: BrandVersion = {
        ...applied.brand,
        id: randomUUID(),
        projectId,
        version: brandCount + 1,
        briefRevision: fresh.project.briefRevision,
        createdAt: now,
        summary: applied.summary.join(' '),
      }
      database.brandVersions.push(version)
      fresh.project.currentBrandVersionId = version.id
      fresh.project.approvedBrandVersionId = null
      brandId = version.id
    }
    if (applied.site) {
      const siteCount = database.siteVersions.filter((item) => item.projectId === projectId).length
      const version: SiteVersion = {
        id: randomUUID(),
        projectId,
        version: siteCount + 1,
        brandVersionId: brandId,
        briefRevision: fresh.project.briefRevision,
        createdAt: now,
        summary: applied.summary.join(' '),
        document: applied.site,
      }
      database.siteVersions.push(version)
      fresh.project.currentSiteVersionId = version.id
      fresh.project.approvedSiteVersionId = null
      fresh.project.stage = 'site_review'
    } else {
      fresh.project.stage = 'direction_review'
    }
    touch(fresh.project)
    database.revisionRequests.push({
      id: randomUUID(),
      projectId,
      userId,
      instruction,
      outcome: 'applied',
      summary: applied.summary.join(' '),
      createdAt: now,
    })
    database.usage.push({
      id: randomUUID(),
      workspaceId: fresh.workspace.id,
      projectId,
      kind: 'revision',
      createdAt: now,
    })
  })
  revalidatePath(`/app/projects/${projectId}`)
  return { message: applied.summary.join(' ') }
}

export async function reviseDirection(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await currentUser()
  if (!user) return { error: 'Sign in again.' }
  const instruction = String(formData.get('instruction') ?? '').trim()
  if (instruction.length < 3 || instruction.length > 1000) return { error: 'Describe one change in a sentence.' }
  return storeRevision(user.id, String(formData.get('projectId') ?? ''), instruction, 'brand')
}

export async function reviseSite(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await currentUser()
  if (!user) return { error: 'Sign in again.' }
  const instruction = String(formData.get('instruction') ?? '').trim()
  if (instruction.length < 3 || instruction.length > 1000) return { error: 'Describe one change in a sentence.' }
  return storeRevision(user.id, String(formData.get('projectId') ?? ''), instruction, 'site')
}

export async function restoreSite(formData: FormData): Promise<void> {
  const user = await currentUser()
  if (!user) redirect('/login')
  const projectId = String(formData.get('projectId') ?? '')
  const versionId = String(formData.get('versionId') ?? '')
  await updateDb((db) => {
    const owned = projectOwned(db, user.id, projectId)
    const source = db.siteVersions.find((item) => item.id === versionId && item.projectId === projectId)
    if (!owned || !source) return
    const count = db.siteVersions.filter((item) => item.projectId === projectId).length
    const now = new Date().toISOString()
    const copy: SiteVersion = {
      ...structuredClone(source),
      id: randomUUID(),
      version: count + 1,
      createdAt: now,
      summary: `Restored from version ${source.version}.`,
    }
    db.siteVersions.push(copy)
    owned.project.currentSiteVersionId = copy.id
    owned.project.currentBrandVersionId = copy.brandVersionId
    owned.project.approvedSiteVersionId = null
    owned.project.stage = 'site_review'
    touch(owned.project)
  })
  redirect(`/app/projects/${projectId}/preview`)
}

export async function approveSite(formData: FormData): Promise<void> {
  const user = await currentUser()
  if (!user) redirect('/login')
  const projectId = String(formData.get('projectId') ?? '')
  await updateDb((db) => {
    const owned = projectOwned(db, user.id, projectId)
    if (!owned?.project.currentSiteVersionId) return
    owned.project.approvedSiteVersionId = owned.project.currentSiteVersionId
    const now = new Date().toISOString()
    db.approvals.push({
      id: randomUUID(),
      projectId,
      userId: user.id,
      target: 'site',
      versionId: owned.project.currentSiteVersionId,
      createdAt: now,
    })
    db.audit.push({ id: randomUUID(), actorId: user.id, action: 'site.approve', projectId, createdAt: now })
    touch(owned.project)
  })
  redirect(`/app/projects/${projectId}/publish`)
}

export async function publishSite(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await currentUser()
  if (!user) return { error: 'Sign in again.' }
  if (formData.get('confirm') !== 'yes') return { error: 'Confirm that this exact version should go live.' }
  const projectId = String(formData.get('projectId') ?? '')
  const snapshot = await readDb()
  const owned = projectOwned(snapshot, user.id, projectId)
  if (!owned?.project.brief) return { error: 'The project is missing.' }
  const site = snapshot.siteVersions.find((item) => item.id === owned.project.currentSiteVersionId)
  const brand = snapshot.brandVersions.find((item) => item.id === site?.brandVersionId)
  if (!site || !brand) return { error: 'Build and approve a website first.' }
  const items = runChecks({
    brief: owned.project.brief,
    brand,
    site: site.document,
    siteVersionId: site.id,
    approvedSiteVersionId: owned.project.approvedSiteVersionId,
    publishingOpen: publishingOpen(),
    knownAssetIds: snapshot.assets.filter((asset) => asset.projectId === projectId).map((asset) => asset.id),
  })
  await updateDb((db) => {
    db.checkRuns.push({ id: randomUUID(), projectId, siteVersionId: site.id, createdAt: new Date().toISOString(), items })
    const project = db.projects.find((item) => item.id === projectId)
    if (project) project.stage = 'checking'
  })
  if (checksBlock(items)) {
    return { error: 'Publishing is blocked until the failed checks are fixed.' }
  }
  const previous = liveDeployment(snapshot, projectId)
  let slug = owned.project.publishedSlug
  const deploymentId = randomUUID()
  await updateDb((db) => {
    const fresh = projectOwned(db, user.id, projectId)
    if (!fresh) return
    if (!slug) {
      const base = slugify(fresh.project.name)
      let next = base
      let n = 2
      while (db.projects.some((item) => item.publishedSlug === next && item.id !== projectId)) {
        next = `${base}-${n++}`
      }
      slug = next
      fresh.project.publishedSlug = slug
    }
    const currentLive = db.deployments.find((item) => item.projectId === projectId && item.status === 'live')
    if (currentLive) currentLive.status = 'replaced'
    db.deployments.push({
      id: deploymentId,
      projectId,
      siteVersionId: site.id,
      slug: slug!,
      status: 'live',
      createdAt: new Date().toISOString(),
      error: null,
    })
    fresh.project.stage = 'publishing'
    touch(fresh.project)
  })
  if (!slug) return { error: 'A public address could not be reserved.' }
  const origin = await requestOrigin()
  const url = `${origin}/s/${slug}`
  let verified = false
  let reason = 'The live URL could not be confirmed.'
  try {
    const response = await fetch(url, { cache: 'no-store' })
    const html = await response.text()
    verified = response.ok && html.includes(`data-site-version="${site.id}"`)
    if (!verified) reason = `The live URL responded with ${response.status} and did not serve the approved version.`
  } catch {
    reason = 'The server could not reach the published URL, so the previous live version was kept.'
  }
  if (!verified) {
    await updateDb((db) => {
      const deployment = db.deployments.find((item) => item.id === deploymentId)
      if (deployment) {
        deployment.status = 'failed'
        deployment.error = reason
      }
      if (previous) {
        const prior = db.deployments.find((item) => item.id === previous.id)
        if (prior) prior.status = 'live'
      }
      const project = db.projects.find((item) => item.id === projectId)
      if (project) {
        project.stage = previous ? 'live' : 'site_review'
        project.lastError = reason
      }
    })
    return { error: reason }
  }
  await updateDb((db) => {
    const project = db.projects.find((item) => item.id === projectId)
    if (project) {
      project.stage = 'live'
      touch(project)
    }
    db.audit.push({
      id: randomUUID(),
      actorId: user.id,
      action: 'site.publish',
      projectId,
      createdAt: new Date().toISOString(),
    })
  })
  revalidatePath(`/s/${slug}`)
  revalidatePath(`/app/projects/${projectId}/publish`)
  return { message: `Published at ${url}` }
}

export async function rollbackSite(formData: FormData): Promise<void> {
  const user = await currentUser()
  if (!user) redirect('/login')
  const projectId = String(formData.get('projectId') ?? '')
  await updateDb((db) => {
    const owned = projectOwned(db, user.id, projectId)
    if (!owned) return
    const history = db.deployments
      .filter((item) => item.projectId === projectId && item.status === 'replaced')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const target = history[0]
    if (!target) return
    const current = db.deployments.find((item) => item.projectId === projectId && item.status === 'live')
    if (current) current.status = 'replaced'
    target.status = 'live'
    owned.project.stage = 'live'
    touch(owned.project)
  })
  redirect(`/app/projects/${projectId}/publish`)
}

export async function deleteAsset(formData: FormData): Promise<void> {
  const user = await currentUser()
  if (!user) redirect('/login')
  const projectId = String(formData.get('projectId') ?? '')
  const assetId = String(formData.get('assetId') ?? '')
  await updateDb((db) => {
    const owned = projectOwned(db, user.id, projectId)
    if (!owned) return
    db.assets = db.assets.filter((asset) => !(asset.id === assetId && asset.projectId === projectId))
    if (owned.project.brief) {
      if (owned.project.brief.logoAssetId === assetId) owned.project.brief.logoAssetId = ''
      owned.project.brief.products = owned.project.brief.products.map((product) =>
        product.imageAssetId === assetId ? { ...product, imageAssetId: '' } : product,
      )
    }
  })
  await unlink(uploadPath(assetId)).catch(() => undefined)
  redirect(`/app/projects/${projectId}/brief`)
}
