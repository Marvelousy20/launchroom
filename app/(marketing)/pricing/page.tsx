import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'lauunchroom is not charging yet. Checkout opens only with approved prices.',
}

const plans = [
  ['Brand identity', 'A direction you can approve: symbol, wordmarks, palette, type notes and a downloadable kit. No website is generated.'],
  ['Brand and website', 'The brand plus a brochure, service or small catalogue site, revisions, launch checks and a downloadable static website.'],
  ['Further revisions', 'Return to a saved project, request another change, and download the updated version. lauunchroom does not host the site.'],
]

export default function PricingPage() {
  return (
    <article className="wrap py-12 lg:py-16">
      <h1 className="max-w-[16ch] text-[clamp(36px,5vw,56px)]">Checkout is closed.</h1>
      <p className="mt-4 max-w-[62ch] text-muted">
        lauunchroom will not show a price, take a payment, or sell a feature that is not running. The three outcomes below describe the product. Amounts, allowances and refunds need the operator’s approval before anyone is charged.
      </p>
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {plans.map(([title, body]) => (
          <section key={title} className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-2xl">{title}</h2>
            <p className="mt-3 text-sm text-muted">{body}</p>
            <p className="mt-4 text-sm font-semibold">Price not set</p>
          </section>
        ))}
      </div>
      <section className="mt-8 max-w-[68ch]">
        <h2 className="text-2xl">What you can do now</h2>
        <p className="mt-2 text-muted">
          On this server, creating a project, generating a brand and website, and downloading the result are available because billing is not connected. When billing is turned on without a payment provider, download stops rather than pretending a charge succeeded. There is no unlimited plan.
        </p>
        <p className="mt-3 text-muted">Hosting is not part of the product. You deploy the downloaded site with a provider you choose. Any future price will be shown before purchase, and it will not include a hosting fee this product does not provide.</p>
      </section>
      <Link className="btn btn-primary mt-8" href="/signup">Create an account</Link>
    </article>
  )
}
