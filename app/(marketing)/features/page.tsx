import type { Metadata } from 'next'
import Link from 'next/link'
import { publicMetadata } from '@/lib/branding'

export const metadata: Metadata = publicMetadata(
  '/features',
  'Features',
  'Brand marks, website copy and a downloadable website, created from the facts you provide.',
)

export default function FeaturesPage() {
  return (
    <article className="wrap py-12 lg:py-16">
      <p className="text-sm font-semibold text-muted">What you receive</p>
      <h1 className="mt-2 max-w-[16ch] text-[clamp(36px,5vw,56px)]">A brand, a website, and the files to own it.</h1>
      <p className="mt-4 max-w-[62ch] text-muted">
        You describe the business. Lauunchroom produces the brand direction, the pages and a website you can download. You deploy it yourself.
      </p>
      <div className="mt-8 grid gap-4 lg:grid-cols-12">
        <section className="rounded-2xl border border-line bg-surface p-5 lg:col-span-7">
          <h2 className="text-2xl">Brand creation</h2>
          <p className="mt-2 text-muted">From your brief, Lauunchroom draws a symbol, wordmark, reversed wordmark and monogram, plus a palette with hex values and contrast pairings. Type is chosen from a small set of SIL Open Font License families. Font files are not put in the download.</p>
        </section>
        <section className="rounded-2xl bg-surface-secondary p-5 lg:col-span-5">
          <h2 className="text-2xl">Copy</h2>
          <p className="mt-2 text-muted">Headlines and page text come from the offer, audience and details you saved. Missing facts are left out. You can upload product photographs. Professional and Business also include AI imagery.</p>
        </section>
        <section className="rounded-2xl bg-surface-secondary p-5 lg:col-span-5">
          <h2 className="text-2xl">Website</h2>
          <p className="mt-2 text-muted">Home, about and contact are generated as real pages. A product or service list is added only when you enter those items. The private preview has desktop and mobile widths.</p>
        </section>
        <section className="rounded-2xl border border-line bg-surface p-5 lg:col-span-7">
          <h2 className="text-2xl">Revisions and export</h2>
          <p className="mt-2 text-muted">You can ask for a warmer palette, a new symbol, a clearer price, a product moved to the top, or a headline you write in quotes. Approval is tied to one version. Export runs checks, then downloads that version as static source code and a brand kit. You deploy it yourself. You can come back, revise, and download again.</p>
        </section>
      </div>
      <section className="mt-8">
        <h2 className="text-2xl">Outside this product</h2>
        <ul className="mt-3 grid gap-2 text-muted sm:grid-cols-2">
          <li>Hosting, domain registration or DNS</li>
          <li>Native checkout, inventory or memberships</li>
          <li>A calendar or booking system of our own</li>
          <li>Trademark clearance</li>
          <li>A drag-and-drop builder or code editor</li>
          <li>Card payments</li>
        </ul>
      </section>
      <Link className="btn btn-primary mt-8" href="/signup">Create your website</Link>
    </article>
  )
}
