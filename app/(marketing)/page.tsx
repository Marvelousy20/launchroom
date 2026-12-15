import type { Metadata } from 'next'
import Link from 'next/link'
import { Compass, Download, LayoutTemplate, MessageSquareText, PenLine } from 'lucide-react'
import { MaisonShowcase } from '@/components/marketing/maison-showcase'
import { StartForm } from '@/components/marketing/start-form'
import { publicMetadata } from '@/lib/branding'
import { PLANS, planHref, planPrice, pricingSummary } from '@/lib/plans'

export const metadata: Metadata = publicMetadata(
  '/',
  'Your business. Your brand. Your website.',
  'Describe your business and let AI create your brand identity, website copy and a complete website you can download and make your own.',
)

const steps = [
  {
    tone: 'describe',
    icon: PenLine,
    title: 'Describe',
    body: 'Tell us about your business, audience and goals.',
  },
  {
    tone: 'direct',
    icon: Compass,
    title: 'Direct',
    body: 'Review and approve your AI-generated brand direction.',
  },
  {
    tone: 'build',
    icon: LayoutTemplate,
    title: 'Build',
    body: 'Lauunchroom builds the website, copy and brand marks from your brief.',
  },
  {
    tone: 'revise',
    icon: MessageSquareText,
    title: 'Revise',
    body: 'Request changes using plain English.',
  },
  {
    tone: 'export',
    icon: Download,
    title: 'Export',
    body: 'Download your complete website and brand assets.',
  },
]

export default function HomePage() {
  return (
    <>
      <section className="border-b border-line">
        <div className="wrap grid items-center gap-8 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-muted">From business idea to beautiful website.</p>
            <h1 className="mt-3 max-w-[12ch] text-[clamp(36px,5vw,64px)]">
              Your business. Your brand.{' '}
              <span className="serif italic text-persimmon">Your website.</span>
            </h1>
            <p className="mt-4 max-w-[42ch] text-[17px] text-muted">
              Describe your business and let AI create your brand identity, website copy and a complete website you can download and make your own.
            </p>
            <StartForm />
          </div>
          <div className="lg:col-span-7">
            <MaisonShowcase />
          </div>
        </div>
      </section>

      <section className="wrap py-12 lg:py-16">
        <h2 className="text-[clamp(28px,4vw,40px)]">Five steps. You decide, Lauunchroom produces.</h2>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <li key={step.title} className="step rounded-2xl border border-line bg-surface p-4" data-tone={step.tone}>
                <span className="step-icon">
                  <Icon size={18} aria-hidden />
                </span>
                <p className="mt-3 text-xs font-semibold text-muted">0{index + 1}</p>
                <h3 className="mt-1 text-xl">{step.title}</h3>
                <p className="mt-2 text-sm text-muted">{step.body}</p>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="wrap grid gap-6 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7">
            <h2 className="text-[clamp(28px,4vw,40px)]">Built by AI. Directed by you.</h2>
            <p className="mt-3 max-w-[52ch] text-muted">
              Lauunchroom draws an original symbol, wordmark, monogram, palette and type pairing from the brief. You can ask for it to be warmer, quieter, or a different mark before the website is built.
            </p>
            <Link className="btn btn-secondary mt-5" href="/features">See what is included</Link>
          </div>
          <div className="grid gap-3 lg:col-span-5">
            <div className="rounded-2xl border border-line p-4">
              <p className="text-sm font-semibold">Website</p>
              <p className="mt-2 text-sm text-muted">Home, about and contact are always included. Products or services appear only when you name them.</p>
            </div>
            <div className="rounded-2xl border border-line p-4">
              <p className="text-sm font-semibold">Revision</p>
              <p className="mt-2 text-sm text-muted">“Make prices easier to see” changes presentation. It does not invent a price.</p>
            </div>
            <div className="rounded-2xl border border-line p-4">
              <Download size={18} aria-hidden />
              <p className="mt-2 text-sm font-semibold">Export</p>
              <p className="mt-2 text-sm text-muted">An approved version is checked, then downloaded as source code and brand files. You deploy it wherever you want.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-12 lg:py-16">
        <h2 className="text-[clamp(28px,4vw,40px)]">Everything you need to establish your business online.</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ['Enquiry', 'The downloaded contact form sends only after you connect an https form service. The README shows where to set it.'],
            ['WhatsApp catalogue', 'Each product can open a message to a number you supply, with the product name in the text. The link keeps working after download.'],
            ['Booking link', 'A button can point at a booking service you already use. Lauunchroom does not run the calendar.'],
          ].map(([title, body]) => (
            <article key={title} className="rounded-2xl bg-surface-secondary p-4">
              <h3 className="text-xl">{title}</h3>
              <p className="mt-2 text-sm text-muted">{body}</p>
            </article>
          ))}
        </div>
        <p className="mt-4 max-w-[68ch] text-sm text-muted">
          Your brand. Your code. Your freedom. Product businesses, service businesses and small catalogues are in scope. Checkout, inventory, memberships, native scheduling, hosting and domain registration are not.
        </p>
      </section>

      <section className="wrap pb-12 lg:pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[clamp(28px,4vw,40px)]">Pricing</h2>
          <Link className="nav-link" href="/pricing">Compare plans</Link>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <article key={plan.id} className="rounded-2xl border border-line bg-surface p-5" data-recommended={plan.recommended ? 'true' : undefined}>
              <h3 className="text-xl">{plan.name}</h3>
              <p className="mt-2 font-[family-name:var(--font-display)] text-3xl">{planPrice(plan)}</p>
              <p className="mt-2 text-sm text-muted">{plan.blurb}</p>
              <Link className={`btn mt-4 ${plan.recommended ? 'btn-primary' : 'btn-secondary'}`} href={planHref(plan)}>{plan.cta}</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap pb-12 lg:pb-16">
        <h2 className="text-[clamp(28px,4vw,40px)]">Questions</h2>
        <div className="mt-4 border-b border-line">
          {[
            ['What do I actually receive?', 'An approved brand direction with SVG logos and a PNG symbol, plus a responsive website you can download. The zip includes the pages, styling, images used on the site, brand files and a README for running it locally and deploying it yourself.'],
            ['Who writes the facts?', 'You do. Lauunchroom will not invent products, prices, reviews, addresses or opening hours.'],
            ['Does Lauunchroom host the website?', 'No. You download the approved site and deploy it with a provider you choose. Lauunchroom does not register domains or manage DNS.'],
            ['Is the name cleared as a trademark?', 'No. You review the name and mark before you rely on them.'],
            ['What does it cost?', `${pricingSummary()} The full comparison is on the pricing page.`],
          ].map(([q, a]) => (
            <details key={q} className="faq">
              <summary>
                {q}
                <span aria-hidden>+</span>
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="wrap pb-14">
        <div className="signature grain rounded-2xl p-2">
          <div className="rounded-xl bg-surface px-5 py-8 sm:px-8">
            <h2 className="max-w-[18ch] text-[clamp(28px,4vw,44px)]">Create, customise and take ownership.</h2>
            <p className="mt-3 max-w-[48ch] text-muted">Bring the offer, the audience and the action you want. Lauunchroom will not fill the gaps with fiction.</p>
            <Link className="btn btn-primary mt-5" href="/signup">Create your website</Link>
          </div>
        </div>
      </section>
    </>
  )
}
