import { deleteAsset, generateDirection } from '@/app/actions/studio'
import { BriefForm } from '@/components/studio/brief-form'
import { requireUser } from '@/lib/auth'
import { missingFields } from '@/lib/domain'
import { projectOwned } from '@/lib/records'
import { readDb } from '@/lib/store'
import { notFound } from 'next/navigation'

export default async function BriefPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string; uploaded?: string }>
}) {
  const { id } = await params
  const query = await searchParams
  const user = await requireUser()
  const db = await readDb()
  const owned = projectOwned(db, user.id, id)
  if (!owned?.project.brief) notFound()
  const assets = db.assets.filter((asset) => asset.projectId === id)
  const ready = missingFields(owned.project.brief).length === 0
  return (
    <div className="grid max-w-3xl gap-6">
      <div>
        <h1 className="text-3xl">Brief</h1>
        <p className="mt-2 text-sm text-muted">Correct anything that was extracted. Generation uses this saved brief, not the first paragraph alone.</p>
      </div>
      {query.error ? <p className="note-bad" role="alert">{query.error}</p> : null}
      {query.uploaded ? <p className="note-ok" role="status">Image uploaded.</p> : null}
      <div className="grid gap-3 rounded-2xl border border-line p-4 sm:grid-cols-2">
        <form action={`/api/projects/${id}/assets`} method="post" encType="multipart/form-data" className="grid gap-2">
          <input type="hidden" name="kind" value="photo" />
          <label className="field">Product photo<input type="file" name="file" accept="image/png,image/jpeg,image/webp" required /></label>
          <button className="btn btn-secondary" type="submit">Upload photo</button>
        </form>
        <form action={`/api/projects/${id}/assets`} method="post" encType="multipart/form-data" className="grid gap-2">
          <input type="hidden" name="kind" value="logo" />
          <label className="field">Your logo<input type="file" name="file" accept="image/png,image/jpeg,image/webp" required /></label>
          <button className="btn btn-secondary" type="submit">Upload logo</button>
        </form>
        <ul className="sm:col-span-2 text-sm text-muted">
          {assets.map((asset) => (
            <li key={asset.id} className="flex items-center justify-between gap-2">
              <span>{asset.kind}: {asset.fileName}</span>
              <form action={deleteAsset}>
                <input type="hidden" name="projectId" value={id} />
                <input type="hidden" name="assetId" value={asset.id} />
                <button className="btn btn-ghost" type="submit">Remove</button>
              </form>
            </li>
          ))}
        </ul>
      </div>
      <BriefForm projectId={id} brief={owned.project.brief} assets={assets.map(({ id: assetId, fileName, kind }) => ({ id: assetId, fileName, kind }))} />
      <form action={generateDirection}>
        <input type="hidden" name="projectId" value={id} />
        <button className="btn btn-primary" type="submit" disabled={!ready} aria-disabled={!ready}>
          Create brand direction
        </button>
        {!ready ? <p className="hint mt-2">Save the brief after the missing answers are filled in.</p> : null}
      </form>
    </div>
  )
}
