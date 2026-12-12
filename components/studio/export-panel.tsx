'use client'

import { useState } from 'react'
import type { CheckItem } from '@/lib/domain'

export function ExportPanel({ projectId, blocked, items }: { projectId: string; blocked: boolean; items: CheckItem[] }) {
  const [ready, setReady] = useState(false)
  return (
    <div className="grid gap-4">
      <ul className="grid gap-2">
        {items.map((item) => (
          <li key={item.id} className={item.status === 'fail' ? 'note-bad' : item.status === 'warn' ? 'note-warn' : 'note-ok'}>
            <div>
              <p className="font-semibold">{item.status === 'pass' ? 'Pass' : item.status === 'warn' ? 'Warning' : 'Blocked'} · {item.label}</p>
              <p>{item.detail}</p>
            </div>
          </li>
        ))}
      </ul>
      {blocked ? <p>Fix the blocked checks before downloading.</p> : (
        <div className="grid gap-3">
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={ready} onChange={(event) => setReady(event.target.checked)} />
            I approve downloading this exact version.
          </label>
          {ready ? (
            <a className="btn btn-primary w-fit" href={`/api/projects/${projectId}/website`}>Download website</a>
          ) : (
            <button className="btn btn-primary w-fit" type="button" disabled>Download website</button>
          )}
          <a className="btn btn-secondary w-fit" href={`/api/projects/${projectId}/brand-kit`}>Download brand kit</a>
          <p className="text-sm text-muted">The website zip is static HTML, CSS, the images used on the site, and the brand files. It does not include account secrets. Deploy it with a host you choose. The README explains the contact form.</p>
        </div>
      )}
    </div>
  )
}
