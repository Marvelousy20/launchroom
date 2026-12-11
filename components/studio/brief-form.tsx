'use client'

import { useActionState, useRef, useState, useTransition } from 'react'
import { saveBrief } from '@/app/actions/studio'
import type { ActionState } from '@/lib/action-state'
import { missingFields, TONES, type Brief, type Tone } from '@/lib/domain'

type AssetOption = { id: string; fileName: string; kind: 'photo' | 'logo' }

function SaveButton({ pending }: { pending: boolean }) {
  return (
    <button className="btn btn-primary" type="submit" disabled={pending}>
      {pending ? 'Saving…' : 'Save brief'}
    </button>
  )
}

export function BriefForm({
  projectId,
  brief,
  assets,
}: {
  projectId: string
  brief: Brief
  assets: AssetOption[]
}) {
  const [draft, setDraft] = useState(brief)
  const [links, setLinks] = useState(brief.inspirationLinks.join('\n'))
  const [state, action] = useActionState(saveBrief, {} as ActionState)
  const [pending, startTransition] = useTransition()
  const payload: Brief = {
    ...draft,
    inspirationLinks: links.split('\n').map((item) => item.trim()).filter(Boolean),
  }
  const serialized = JSON.stringify(payload)
  const missing = missingFields(payload)
  const payloadField = useRef<HTMLInputElement>(null)

  function patch<K extends keyof Brief>(key: K, value: Brief[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (payloadField.current) payloadField.current.value = serialized
    const formData = new FormData(event.currentTarget)
    formData.set('projectId', projectId)
    formData.set('payload', serialized)
    startTransition(() => {
      action(formData)
    })
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <input type="hidden" name="projectId" value={projectId} />
      <input ref={payloadField} type="hidden" name="payload" defaultValue={serialized} />
      {missing.length ? (
        <div className="note-warn" role="status">
          <div>
            <p className="font-semibold">Still needed before a direction can be created</p>
            <ul className="mt-1 list-disc pl-5">
              {missing.map((item) => (
                <li key={item.id}>{item.label}: {item.detail}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <p className="note-ok" role="status">The brief has the facts needed to generate a direction.</p>
      )}
      <label className="field">Description<textarea name="narrative-visible" value={draft.narrative} onChange={(event) => patch('narrative', event.target.value)} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">Business name<input value={draft.businessName} onChange={(event) => patch('businessName', event.target.value)} /></label>
        <label className="field">Location, if you want it shown<input value={draft.location} onChange={(event) => patch('location', event.target.value)} /></label>
      </div>
      <label className="field">What you sell or provide<textarea value={draft.offer} onChange={(event) => patch('offer', event.target.value)} /></label>
      <label className="field">Who it is for<input value={draft.audience} onChange={(event) => patch('audience', event.target.value)} /></label>
      <label className="field">What makes it different, if you want that said<textarea value={draft.differentiators} onChange={(event) => patch('differentiators', event.target.value)} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          Tone
          <select value={draft.tone} onChange={(event) => patch('tone', event.target.value as Tone | '')}>
            <option value="">Choose</option>
            {TONES.map((tone) => (
              <option key={tone}>{tone}</option>
            ))}
          </select>
        </label>
        <label className="field">Language<input value={draft.language} onChange={(event) => patch('language', event.target.value)} /></label>
      </div>
      <fieldset className="grid gap-2">
        <legend className="text-sm font-semibold">What should a visitor do?</legend>
        {[
          ['enquiry', 'Send an enquiry'],
          ['whatsapp', 'Order or message on WhatsApp'],
          ['booking', 'Open a booking link I already use'],
        ].map(([value, label]) => (
          <label key={value} className="flex min-h-11 items-center gap-2">
            <input
              type="radio"
              name="conversion-ui"
              checked={draft.conversion === value}
              onChange={() => patch('conversion', value as Brief['conversion'])}
            />
            {label}
          </label>
        ))}
      </fieldset>
      {draft.conversion === 'whatsapp' ? (
        <label className="field">WhatsApp number<input value={draft.whatsappNumber} onChange={(event) => patch('whatsappNumber', event.target.value)} /></label>
      ) : null}
      {draft.conversion === 'booking' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field">Booking link<input value={draft.bookingUrl} onChange={(event) => patch('bookingUrl', event.target.value)} /></label>
          <label className="field">Button label<input value={draft.bookingLabel} onChange={(event) => patch('bookingLabel', event.target.value)} /></label>
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">Public email, optional<input value={draft.contactEmail} onChange={(event) => patch('contactEmail', event.target.value)} /></label>
        <label className="field">Public phone, optional<input value={draft.contactPhone} onChange={(event) => patch('contactPhone', event.target.value)} /></label>
        <label className="field">Address, optional<input value={draft.address} onChange={(event) => patch('address', event.target.value)} /></label>
        <label className="field">Hours, optional<input value={draft.hours} onChange={(event) => patch('hours', event.target.value)} /></label>
      </div>
      <div>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl">Products</h2>
          <button
            className="btn btn-secondary"
            type="button"
            onClick={() =>
              patch('products', [
                ...draft.products,
                { id: crypto.randomUUID(), name: '', description: '', price: '', imageAssetId: '' },
              ])
            }
          >
            Add product
          </button>
        </div>
        <p className="hint">Leave this empty if you do not want a catalogue. Do not add items you do not sell.</p>
        <div className="mt-3 grid gap-3">
          {draft.products.map((product, index) => (
            <div key={product.id} className="grid gap-2 rounded-xl border border-line p-3">
              <label className="field">Name<input value={product.name} onChange={(event) => {
                const products = [...draft.products]
                products[index] = { ...product, name: event.target.value }
                patch('products', products)
              }} /></label>
              <label className="field">Description<input value={product.description} onChange={(event) => {
                const products = [...draft.products]
                products[index] = { ...product, description: event.target.value }
                patch('products', products)
              }} /></label>
              <label className="field">Price, as you charge it<input value={product.price} onChange={(event) => {
                const products = [...draft.products]
                products[index] = { ...product, price: event.target.value }
                patch('products', products)
              }} /></label>
              <label className="field">
                Photo
                <select value={product.imageAssetId} onChange={(event) => {
                  const products = [...draft.products]
                  products[index] = { ...product, imageAssetId: event.target.value }
                  patch('products', products)
                }}>
                  <option value="">No photo</option>
                  {assets.filter((asset) => asset.kind === 'photo').map((asset) => (
                    <option key={asset.id} value={asset.id}>{asset.fileName}</option>
                  ))}
                </select>
              </label>
              <button className="btn btn-ghost px-0" type="button" onClick={() => patch('products', draft.products.filter((item) => item.id !== product.id))}>Remove</button>
            </div>
          ))}
        </div>
        <label className="mt-3 flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={draft.allowProductsWithoutPhotos} onChange={(event) => patch('allowProductsWithoutPhotos', event.target.checked)} />
          Publish products without photos. No stock image will be added.
        </label>
      </div>
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-xl">Services</h2>
          <button className="btn btn-secondary" type="button" onClick={() => patch('services', [...draft.services, { id: crypto.randomUUID(), name: '', description: '' }])}>Add service</button>
        </div>
        {draft.services.map((service, index) => (
          <div key={service.id} className="mt-3 grid gap-2 rounded-xl border border-line p-3">
            <label className="field">Name<input value={service.name} onChange={(event) => {
              const services = [...draft.services]
              services[index] = { ...service, name: event.target.value }
              patch('services', services)
            }} /></label>
            <label className="field">Description<textarea value={service.description} onChange={(event) => {
              const services = [...draft.services]
              services[index] = { ...service, description: event.target.value }
              patch('services', services)
            }} /></label>
            <button className="btn btn-ghost px-0" type="button" onClick={() => patch('services', draft.services.filter((item) => item.id !== service.id))}>Remove</button>
          </div>
        ))}
      </div>
      <label className="field">
        Inspiration links, one per line
        <textarea value={links} onChange={(event) => setLinks(event.target.value)} />
      </label>
      <p className="hint">Links are saved as notes. They are not fetched and their branding is not copied.</p>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={draft.useSuppliedLogo} onChange={(event) => patch('useSuppliedLogo', event.target.checked)} />
        Use my uploaded logo on the website instead of the generated mark.
      </label>
      <label className="field">
        Uploaded logo
        <select value={draft.logoAssetId} onChange={(event) => patch('logoAssetId', event.target.value)}>
          <option value="">None</option>
          {assets.filter((asset) => asset.kind === 'logo').map((asset) => (
            <option key={asset.id} value={asset.id}>{asset.fileName}</option>
          ))}
        </select>
      </label>
      {state.error ? <p className="note-bad" role="alert">{state.error}</p> : null}
      {state.message ? <p className="note-ok" role="status">{state.message}</p> : null}
      <SaveButton pending={pending} />
    </form>
  )
}
