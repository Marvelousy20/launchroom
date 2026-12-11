import type { Metadata } from 'next'
import Link from 'next/link'
import { Globe, LayoutTemplate, MessageSquare, Palette, Rocket } from 'lucide-react'
import { StartForm } from '@/components/marketing/start-form'

export const metadata: Metadata = {
  title: 'Your business idea. Ready for the world.',
  description:
    'Describe your business and let Launchroom create your brand, write your website and build a live online presence. You make the creative decisions.',
}

const steps = [
  { icon: MessageSquare, title: 'Describe', you: 'You explain the business', ai: 'Launchroom turns that into a brief' },
  { icon: Palette, title: 'Direct', you: 'You approve the look', ai: 'A logo, palette and type are drawn' },
  { icon: LayoutTemplate, title: 'Build', you: 'You supply real facts', ai: 'Pages, copy and actions are composed' },
  { icon: MessageSquare, title: 'Revise', you: 'You ask in plain language', ai: 'One change is applied and shown' },
  { icon: Rocket, title: 'Publish', you: 'You approve that version', ai: 'Checks run, then the page goes live' },
]

export default function HomePage() {
  return (
    <>
      <section className="border-b border-line">
        <div className="wrap grid items-center gap-8 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-muted">Brand identity and a live website</p>
            <h1 className="mt-3 max-w-[12ch] text-[clamp(36px,5vw,64px)]">
              Your business idea. <span className="serif italic text-persimmon">Ready for the world.</span>
            </h1>
            <p className="mt-4 max-w-[42ch] text-[17px] text-muted">
              Describe your business and let Launchroom create your brand, write your website and build a live online presence. You make the creative decisions.
            </p>
            <StartForm />
          </div>
          <div className="lg:col-span-7">
            <div className="signature grain overflow-hidden rounded-2xl p-3 sm:p-4">
              <div className="rounded-xl bg-surface p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Product illustration</p>
                <div className="mt-4 grid gap-3">
                  <article className="rounded-xl border border-line bg-background p-3">
                    <p className="text-sm font-semibold">1 · Brief</p>
                    <div className="mt-2 grid gap-2 text-sm text-muted">
                      <p>Offer</p>
                      <p>Audience</p>
                      <p>Visitor action</p>
                    </div>
                  </article>
                  <article className="grid gap-3 rounded-xl border border-line bg-background p-3 sm:grid-cols-[88px_1fr]">
                    <svg viewBox="0 0 100 100" className="h-[72px] w-[72px]" aria-hidden>
                      <rect width="100" height="100" rx="24" fill="#E85D3A" />
                      <rect x="46" y="22" width="8" height="56" rx="4" fill="#F8F6F1" />
                      <circle cx="38" cy="50" r="10" fill="#F8F6F1" />
                    </svg>
                    <div>
                      <p className="text-sm font-semibold">2 · Brand direction</p>
                      <div className="mt-2 flex gap-2" aria-hidden>
                        <span className="h-8 w-8 rounded-md" style={{ background: '#E85D3A' }} />
                        <span className="h-8 w-8 rounded-md" style={{ background: '#F4C9A8' }} />
                        <span className="h-8 w-8 rounded-md" style={{ background: '#C7B9F2' }} />
                        <span className="h-8 w-8 rounded-md border border-line" style={{ background: '#191919' }} />
                      </div>
                      <p className="mt-2 font-[family-name:var(--font-serif)] text-2xl">Aa</p>
                    </div>
                  </article>
                  <article className="rounded-xl border border-line bg-background p-3">
                    <p className="text-sm font-semibold">3 · Responsive website</p>
                    <div className="mt-3 grid grid-cols-[1fr_92px] gap-3">
                      <div className="rounded-lg border border-line p-3">
                        <div className="h-3 w-2/3 rounded bg-surface-secondary" />
                        <div className="mt-2 h-2 w-full rounded bg-surface-secondary" />
                        <div className="mt-3 h-8 w-24 rounded-full bg-action" />
                      </div>
                      <div className="rounded-lg border border-line p-2">
                        <div className="h-2 w-10 rounded bg-surface-secondary" />
                        <div className="mt-2 h-16 rounded bg-surface-secondary" />
                      </div>
                    </div>
                  </article>
                </div>
                <p className="mt-3 text-sm text-muted">
                  A picture of the workflow. A real project uses your words, your files and your approval. It is not a customer result.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-12 lg:py-16">
        <h2 className="text-[clamp(28px,4vw,40px)]">Five steps. You decide, Launchroom produces.</h2>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <li key={step.title} className="rounded-2xl border border-line bg-surface p-4">
                <Icon size={18} aria-hidden />
                <p className="mt-3 text-xs font-semibold text-muted">0{index + 1}</p>
                <h3 className="mt-1 text-xl">{step.title}</h3>
                <p className="mt-2 text-sm">{step.you}</p>
                <p className="mt-1 text-sm text-muted">{step.ai}</p>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="wrap grid gap-6 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7">
            <h2 className="text-[clamp(28px,4vw,40px)]">A brand board you can approve</h2>
            <p className="mt-3 max-w-[52ch] text-muted">
              Launchroom draws an original symbol, wordmark, monogram, palette and type pairing from the brief. You can ask for it to be warmer, quieter, or a different mark before anything is published.
            </p>
            <Link className="btn btn-secondary mt-5" href="/features">
              See what is included
            </Link>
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
              <Globe size={18} aria-hidden />
              <p className="mt-2 text-sm font-semibold">Publish</p>
              <p className="mt-2 text-sm text-muted">An approved version is checked, then served at a live address on this server. The brand kit downloads as real files.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-12 lg:py-16">
        <h2 className="text-[clamp(28px,4vw,40px)]">Built for a first public presence</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ['Enquiry', 'A contact form delivers into your project inbox.'],
            ['WhatsApp catalogue', 'Each product can open a message to a number you supply, with the product name in the text.'],
            ['Booking link', 'A button can point at a booking service you already use. Launchroom does not run the calendar.'],
          ].map(([title, body]) => (
            <article key={title} className="rounded-2xl bg-surface-secondary p-4">
              <h3 className="text-xl">{title}</h3>
              <p className="mt-2 text-sm text-muted">{body}</p>
            </article>
          ))}
        </div>
        <p className="mt-4 max-w-[62ch] text-sm text-muted">
          Product businesses, service businesses and small catalogues are in scope. Checkout, inventory, memberships and native scheduling are not.
        </p>
      </section>

      <section className="wrap pb-12 lg:pb-16">
        <h2 className="text-[clamp(28px,4vw,40px)]">Questions</h2>
        <div className="mt-4 border-b border-line">
          {[
            ['What do I actually receive?', 'An approved brand direction with SVG logos and a PNG symbol, a responsive website, and, after you publish, a live URL plus a downloadable brand kit.'],
            ['Who writes the facts?', 'You do. Launchroom will not invent products, prices, reviews, addresses or opening hours.'],
            ['Is the name cleared as a trademark?', 'No. You review the name and mark before you rely on them.'],
            ['When do I pay?', 'Checkout is not open. Launchroom does not charge until approved prices and a payment provider are in place.'],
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
            <h2 className="max-w-[16ch] text-[clamp(28px,4vw,44px)]">Start from the business, not a template gallery.</h2>
            <p className="mt-3 max-w-[48ch] text-muted">Bring the offer, the audience and the action you want. Launchroom will not fill the gaps with fiction.</p>
            <Link className="btn btn-primary mt-5" href="/signup">Launch your business</Link>
          </div>
        </div>
      </section>
    </>
  )
}
