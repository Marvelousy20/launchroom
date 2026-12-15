import type { Metadata } from 'next'
import Link from 'next/link'
import { publicMetadata } from '@/lib/branding'

export const metadata: Metadata = publicMetadata(
  '/about',
  'About',
  'Lauunchroom helps a founder create a brand and a website they can download and deploy themselves.',
)

const principles = [
  ['The founder directs', 'Creative decisions stay with the person who owns the business. Lauunchroom executes the production.'],
  ['No invented facts', 'Products, prices, reviews, addresses and hours appear only when the founder supplies them.'],
  ['Approval before download', 'A download is a specific approved version. Later edits stay in draft until they are approved and exported again.'],
  ['Honest scope', 'Enquiry forms, WhatsApp links and links to an existing booking service are supported. Checkout and native scheduling are not claimed.'],
]

export default function AboutPage() {
  return (
    <article>
      <section className="wrap py-12 lg:py-16">
        <p className="text-sm font-semibold text-muted">About Lauunchroom</p>
        <h1 className="mt-3 max-w-[18ch] text-[clamp(36px,5vw,60px)]">
          A founder should be able to <span className="serif italic">own</span> a brand and a website without becoming a designer or hiring a studio for every page.
        </h1>
      </section>
      <section className="border-y border-line bg-surface">
        <div className="wrap grid gap-8 py-12 lg:grid-cols-2 lg:py-16">
          <div>
            <h2 className="text-[clamp(26px,3vw,36px)]">The problem</h2>
            <p className="mt-3 text-muted">A small product or service business needs a name treatment, a clear offer and a page that a visitor can act on. The usual routes are a long agency engagement or a generic builder that still expects the founder to design, write and wire everything.</p>
          </div>
          <div>
            <h2 className="text-[clamp(26px,3vw,36px)]">The approach</h2>
            <p className="mt-3 text-muted">Lauunchroom starts with Nigerian small-business founders and stays usable elsewhere. You describe the business. Lauunchroom asks what it must not guess, proposes a direction, builds the site from that direction, and gives you the approved files to deploy yourself.</p>
          </div>
        </div>
      </section>
      <section className="wrap py-12 lg:py-16">
        <h2 className="text-[clamp(26px,3vw,36px)]">Principles</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {principles.map(([title, body]) => (
            <article key={title} className="rounded-2xl border border-line p-5">
              <h3 className="text-xl">{title}</h3>
              <p className="mt-2 text-sm text-muted">{body}</p>
            </article>
          ))}
        </div>
        <p className="mt-6 max-w-[62ch] text-sm text-muted">Lauunchroom is the product, not an agency portfolio. Judge it by the brand and website it produces from a brief you supply.</p>
        <Link className="btn btn-primary mt-6" href="/signup">Create your website</Link>
      </section>
    </article>
  )
}
