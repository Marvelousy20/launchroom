import type { Database, Deployment, Project, User } from './domain'

export function workspaceOf(db: Database, userId: string) {
  return db.workspaces.find((workspace) => workspace.ownerId === userId) ?? null
}

export function projectOwned(db: Database, userId: string, projectId: string) {
  const workspace = workspaceOf(db, userId)
  if (!workspace) return null
  const project = db.projects.find((item) => item.id === projectId && item.workspaceId === workspace.id) ?? null
  if (!project) return null
  return { workspace, project }
}

export function liveDeployment(db: Database, projectId: string): Deployment | null {
  return db.deployments.find((item) => item.projectId === projectId && item.status === 'live') ?? null
}

export function userByEmail(db: Database, email: string): User | null {
  return db.users.find((user) => user.email === email.toLowerCase()) ?? null
}

export type NextStep = { href: string; label: string; detail: string }

export function nextStep(db: Database, project: Project): NextStep {
  const base = `/app/projects/${project.id}`
  const brand = db.brandVersions.find((item) => item.id === project.currentBrandVersionId) ?? null
  const site = db.siteVersions.find((item) => item.id === project.currentSiteVersionId) ?? null
  const live = liveDeployment(db, project.id)
  if (project.lastError && project.stage === 'failed') {
    return { href: `${base}/brief`, label: 'Review and try again', detail: project.lastError }
  }
  if (!project.brief) {
    return { href: `${base}/brief`, label: 'Describe the business', detail: 'Start with what you sell, who it is for, and what visitors should do.' }
  }
  const briefReady = project.brief.businessName && project.brief.offer && project.brief.audience && project.brief.tone && project.brief.conversion
  if (!briefReady || project.stage === 'awaiting_answers') {
    return { href: `${base}/brief`, label: 'Answer the open questions', detail: 'Generation waits for the facts that would otherwise be guessed.' }
  }
  if (!brand || brand.briefRevision !== project.briefRevision) {
    return { href: `${base}/brief`, label: 'Create the brand direction', detail: 'The saved brief is ready. The direction is generated from that brief.' }
  }
  if (project.approvedBrandVersionId !== brand.id) {
    return { href: `${base}/direction`, label: 'Review the brand direction', detail: 'Approve it, or describe one change.' }
  }
  if (!site || site.brandVersionId !== brand.id || site.briefRevision !== project.briefRevision) {
    return { href: `${base}/direction`, label: 'Build the website', detail: 'The approved direction is the source for the site.' }
  }
  if (project.approvedSiteVersionId !== site.id) {
    return {
      href: `${base}/preview`,
      label: live ? 'Review the draft' : 'Review the website',
      detail: live ? 'The live site stays as it is until you approve and publish this draft.' : 'Approve this exact version, or ask for one change.',
    }
  }
  if (!live || live.siteVersionId !== site.id) {
    return { href: `${base}/publish`, label: live ? 'Publish the approved draft' : 'Check and publish', detail: 'Publishing runs the launch checks against the approved version.' }
  }
  return { href: `${base}/publish`, label: 'Open the live site', detail: 'This approved version is the one visitors see.' }
}
