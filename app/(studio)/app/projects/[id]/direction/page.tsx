import Link from 'next/link'
import { notFound } from 'next/navigation'
import { approveDirection, buildSite } from '@/app/actions/studio'
import { RevisionBox } from '@/components/studio/revision-box'
import { reviseDirection } from '@/app/actions/studio'
import { swatch } from '@/lib/brand'
import { requireUser } from '@/lib/auth'
import { projectOwned } from '@/lib/records'
import { readDb } from '@/lib/store'

export default async function DirectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error } = await searchParams
  const user = await requireUser()
  const db = await readDb()
  const owned = projectOwned(db, user.id, id)
  if (!owned) notFound()
  const brand = db.brandVersions.find((item) => item.id === owned.project.currentBrandVersionId)
  if (!brand) {
    return (
      <div>
        <h1 className="text-3xl">Direction</h1>
        <p className="mt-2 text-sm text-muted">Save a complete brief before creating a direction.</p>
        <Link className="btn btn-primary mt-4" href={`/app/projects/${id}/brief`}>Go to the brief</Link>
      </div>
    )
  }
  const approved = owned.project.approvedBrandVersionId === brand.id
  return (
    <div className="grid gap-6">
      {error ? <p className="note-bad" role="alert">{error}</p> : null}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Version {brand.version}</p>
          <h1 className="text-3xl">{brand.name}</h1>
        </div>
        <a className="btn btn-secondary" href={`/api/projects/${id}/brand-kit`}>Download brand kit</a>
      </div>
      <p className="max-w-3xl text-sm text-muted">{brand.rationale}</p>
      <div className="grid gap-4 lg:grid-cols-2">
        {(['symbol', 'primary', 'reversed', 'monogram'] as const).map((key) => (
          <figure key={key} className="rounded-2xl border border-line bg-surface p-3">
            <figcaption className="text-sm font-semibold capitalize">{key}</figcaption>
            <div className="mt-2 overflow-auto" dangerouslySetInnerHTML={{ __html: brand.logos[key] }} />
          </figure>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {brand.palette.map((item) => (
          <div key={item.role} className="rounded-xl border border-line p-3">
            <div className="h-12 rounded-lg border border-line" style={{ background: item.hex }} />
            <p className="mt-2 text-sm font-semibold">{item.name}</p>
            <p className="font-mono text-sm">{item.hex}</p>
          </div>
        ))}
      </div>
      <ul className="text-sm">
        {brand.pairings.map((pairing) => (
          <li key={`${pairing.background}-${pairing.foreground}`}>
            {pairing.foreground} on {pairing.background}: {pairing.contrast}:1 {pairing.pass ? 'passes AA' : 'fails AA'}
          </li>
        ))}
      </ul>
      <p className="text-sm">
        {brand.typography.displayFamily} and {brand.typography.bodyFamily}. {brand.typography.license}. {brand.typography.source}
      </p>
      <p className="font-[family-name:var(--font-serif)] text-3xl">{brand.headline}</p>
      <p>{brand.subhead}</p>
      <ol className="grid gap-2 text-sm">
        {brand.pagePlan.map((page) => (
          <li key={page.slug}><strong>{page.title}.</strong> {page.purpose}</li>
        ))}
      </ol>
      <p className="text-sm text-muted">{brand.trademarkNote}</p>
      <p className="text-sm">Accent {swatch(brand, 'accent')}</p>
      <RevisionBox action={reviseDirection} projectId={id} label="Ask for one change to this direction" />
      <div className="flex flex-wrap gap-2">
        <form action={approveDirection}>
          <input type="hidden" name="projectId" value={id} />
          <button className="btn btn-primary" type="submit">{approved ? 'Approved' : 'Approve this direction'}</button>
        </form>
        <form action={buildSite}>
          <input type="hidden" name="projectId" value={id} />
          <button className="btn btn-secondary" type="submit" disabled={!approved}>Build the website</button>
        </form>
      </div>
    </div>
  )
}
