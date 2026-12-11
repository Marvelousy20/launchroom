import 'server-only'
import { randomUUID } from 'crypto'
import { extractBrief } from './brief'
import { missingFields, QUOTA, type Project, type User } from './domain'
import { updateDb } from './store'

export async function createProjectFor(
  user: User,
  narrative: string,
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const brief = extractBrief(narrative)
  const missing = missingFields(brief)
  try {
    return await updateDb((db) => {
      const workspace = db.workspaces.find((item) => item.ownerId === user.id)
      if (!workspace) return { ok: false as const, error: 'The workspace is missing.' }
      const count = db.projects.filter((item) => item.workspaceId === workspace.id).length
      if (count >= QUOTA.projects) {
        return { ok: false as const, error: `This workspace is limited to ${QUOTA.projects} projects while checkout is closed.` }
      }
      const now = new Date().toISOString()
      const project: Project = {
        id: randomUUID(),
        workspaceId: workspace.id,
        name: brief.businessName || 'Untitled project',
        stage: missing.length ? 'awaiting_answers' : 'draft_brief',
        narrative: narrative.trim(),
        brief,
        briefRevision: 1,
        createdAt: now,
        updatedAt: now,
        currentBrandVersionId: null,
        currentSiteVersionId: null,
        approvedBrandVersionId: null,
        approvedSiteVersionId: null,
        publishedSlug: null,
        lastError: null,
      }
      db.projects.push(project)
      db.audit.push({
        id: randomUUID(),
        actorId: user.id,
        action: 'project.create',
        projectId: project.id,
        createdAt: now,
      })
      return { ok: true as const, id: project.id }
    })
  } catch {
    return { ok: false, error: 'The project could not be saved.' }
  }
}
