import type { Metadata } from 'next'
import Link from 'next/link'
import { publicMetadata } from '@/lib/branding'

export const metadata: Metadata = publicMetadata(
  '/how-it-works',
  'How it works',
  'Five steps from a business description to a brand and a website you can download.',
)

const stages = [
  ['Describe the business', 'You write in ordinary language and can attach photos. Lauunchroom asks only for missing facts that would change the result: name, offer, audience, tone, and the visitor action. You edit the readback before anything is generated.'],
  ['Direct the brand', 'You see a rendered logo, palette, type and page plan. You approve it or ask for a change. The full website is not built until that direction is approved. Trademark clearance is not included.'],
  ['Build the website', 'Pages use the approved brief. About and contact are always there. Products, prices and photos appear only if you supplied them. WhatsApp and booking buttons use destinations you entered.'],
  ['Revise in plain English', 'The preview is private. Desktop and mobile frames show the real layout. A revision creates a new version and leaves earlier versions intact. Nothing is downloaded until you approve that version.'],
  ['Export', 'Checks cover required pages, links, contrast, the visitor action, and whether this exact version is approved. If a check fails, the download stays closed. A successful download is a static website and brand kit, with a README for local preview and deployment on a host you choose.'],
]

export default function HowPage() {
  return (
    <article className="wrap py-12 lg:py-16">
      <h1 className="max-w-[14ch] text-[clamp(36px,5vw,56px)]">You approve. Lauunchroom produces.</h1>
      <p className="mt-4 max-w-[60ch] text-muted">There are two kinds of steps. You decide the facts and the direction. Lauunchroom does the production and waits at each gate. The result is yours to deploy.</p>
      <ol className="mt-8 grid gap-4">
        {stages.map(([title, body], index) => (
          <li key={title} className="grid gap-2 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-[72px_1fr]">
            <p className="font-[family-name:var(--font-serif)] text-3xl text-persimmon">0{index + 1}</p>
            <div>
              <h2 className="text-2xl">{title}</h2>
              <p className="mt-2 max-w-[68ch] text-muted">{body}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link className="btn btn-primary mt-8" href="/signup">Create your website</Link>
    </article>
  )
}
