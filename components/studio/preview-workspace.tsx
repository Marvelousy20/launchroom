'use client'

import { useState } from 'react'
import { restoreSite, reviseSite } from '@/app/actions/studio'
import { RevisionBox } from '@/components/studio/revision-box'

export function PreviewWorkspace({
  projectId,
  versionId,
  pages,
  versions,
}: {
  projectId: string
  versionId: string
  pages: { slug: string; title: string }[]
  versions: { id: string; version: number; summary: string }[]
}) {
  const [page, setPage] = useState(pages[0]?.slug ?? 'home')
  const [mode, setMode] = useState<'desktop' | 'mobile'>('desktop')
  const [tab, setTab] = useState<'preview' | 'changes'>('preview')
  const [compare, setCompare] = useState('')
  const path = page === 'home' ? '' : `/${page}`
  const src = `/preview/${projectId}/${versionId}${path}`

  return (
    <div>
      <div className="mb-3 flex gap-2 lg:hidden">
        <button className="btn btn-secondary" type="button" aria-pressed={tab === 'preview'} onClick={() => setTab('preview')}>Preview</button>
        <button className="btn btn-secondary" type="button" aria-pressed={tab === 'changes'} onClick={() => setTab('changes')}>Changes</button>
      </div>
      <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className={`${tab === 'preview' ? 'hidden lg:grid' : 'grid'} content-start gap-4`}>
          <RevisionBox action={reviseSite} projectId={projectId} label="Ask for one change to the website" />
          <form action={restoreSite} className="grid gap-2 rounded-2xl border border-line p-3">
            <input type="hidden" name="projectId" value={projectId} />
            <label className="field">
              Restore an earlier version
              <select name="versionId" defaultValue={versions[0]?.id}>
                {versions.map((item) => (
                  <option key={item.id} value={item.id}>Version {item.version}: {item.summary}</option>
                ))}
              </select>
            </label>
            <button className="btn btn-secondary" type="submit">Restore as a new draft</button>
          </form>
          <label className="field">
            Compare with
            <select value={compare} onChange={(event) => setCompare(event.target.value)}>
              <option value="">Do not compare</option>
              {versions.filter((item) => item.id !== versionId).map((item) => (
                <option key={item.id} value={item.id}>Version {item.version}</option>
              ))}
            </select>
          </label>
        </aside>
        <div className={`${tab === 'changes' ? 'hidden lg:block' : ''} preview-grid rounded-2xl p-3`}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <label className="field min-w-40">
              <span className="sr-only">Page</span>
              <select value={page} onChange={(event) => setPage(event.target.value)}>
                {pages.map((item) => (
                  <option key={item.slug} value={item.slug}>{item.title}</option>
                ))}
              </select>
            </label>
            <button className="btn btn-secondary" type="button" aria-pressed={mode === 'desktop'} onClick={() => setMode('desktop')}>Desktop</button>
            <button className="btn btn-secondary" type="button" aria-pressed={mode === 'mobile'} onClick={() => setMode('mobile')}>Mobile</button>
          </div>
          <div className="grid gap-3" style={{ gridTemplateColumns: compare ? '1fr 1fr' : '1fr' }}>
            <iframe title="Website preview" src={src} className="h-[720px] rounded-xl border border-line bg-white" style={{ width: mode === 'mobile' ? 390 : '100%', maxWidth: '100%', marginInline: mode === 'mobile' ? 'auto' : undefined }} />
            {compare ? (
              <iframe title="Earlier version" src={`/preview/${projectId}/${compare}${path}`} className="h-[720px] w-full rounded-xl border border-line bg-white" />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
