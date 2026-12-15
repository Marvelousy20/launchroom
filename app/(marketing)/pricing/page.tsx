import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { Check } from 'lucide-react'
import { PlanEnquiry } from '@/components/marketing/plan-enquiry'
import { publicMetadata } from '@/lib/branding'
import { COMPARISON, PLANS, PRICING_FAQ, planHref, planPrice } from '@/lib/plans'

export const metadata: Metadata = publicMetadata(
  '/pricing',
  'Pricing',
  'Starter is free. Professional is $29 a month. Business is $79 a month.',
)

export default function PricingPage() {
  return (
    <article className="wrap py-14 lg:py-20">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold text-muted">Pricing</p>
        <h1 className="mt-3 max-w-[14ch] text-[clamp(40px,6vw,64px)]">
          A plan for the brand you are ready to own.
        </h1>
        <p className="mt-4 max-w-[58ch] text-[17px] text-muted">
          Start free. Choose Professional when you want the full brand, the website and the files. Choose Business when the work spans more than one project.
        </p>
      </header>

      <div className="mt-12 grid items-stretch gap-5 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <section key={plan.id} className="plan-card" data-recommended={plan.recommended ? 'true' : 'false'}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl">{plan.name}</h2>
              {plan.recommended ? <span className="plan-badge">Recommended</span> : null}
            </div>
            <p className="flex items-end gap-1">
              <span className="font-[family-name:var(--font-display)] text-5xl tracking-tight">{plan.priceLabel}</span>
              {plan.cadence ? <span className="mb-1 text-muted">{plan.cadence}</span> : null}
            </p>
            <p className="text-sm text-muted">{plan.blurb}</p>
            <ul className="grid gap-2 text-sm">
              {plan.features.map((item) => (
                <li key={item} className="flex gap-2">
                  <Check aria-hidden size={16} className="mt-1 shrink-0 text-persimmon" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link className={`btn mt-auto ${plan.recommended ? 'btn-primary' : 'btn-secondary'}`} href={planHref(plan)}>
              {plan.cta}
            </Link>
          </section>
        ))}
      </div>

      <section className="mt-16 lg:mt-20">
        <h2 className="text-[clamp(28px,4vw,40px)]">Compare plans</h2>
        <div className="mt-6 grid gap-3 md:hidden">
          {COMPARISON.map((row) => (
            <section key={row[0]} className="rounded-2xl border border-line bg-surface p-4">
              <h3 className="text-base">{row[0]}</h3>
              <dl className="mt-3 grid gap-2 text-sm">
                {PLANS.map((plan, index) => (
                  <div key={plan.id} className="flex items-baseline justify-between gap-4">
                    <dt className={plan.recommended ? 'font-semibold' : 'text-muted'}>{plan.name}</dt>
                    <dd className="text-right">{row[index + 1]}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
        <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-line bg-surface md:block">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="px-4 py-4 font-semibold" scope="col">Feature</th>
                {PLANS.map((plan) => (
                  <th key={plan.id} className="px-4 py-4 font-semibold" scope="col">
                    {plan.name}
                    <span className="mt-1 block font-normal text-muted">{planPrice(plan)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row) => (
                <tr key={row[0]} className="border-b border-line last:border-0">
                  <th className="px-4 py-3.5 font-medium" scope="row">{row[0]}</th>
                  <td className="px-4 py-3.5 text-muted">{row[1]}</td>
                  <td className="bg-[color-mix(in_srgb,var(--action)_6%,transparent)] px-4 py-3.5">{row[2]}</td>
                  <td className="px-4 py-3.5 text-muted">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-16 max-w-3xl lg:mt-20">
        <h2 className="text-[clamp(28px,4vw,40px)]">Pricing questions</h2>
        <div className="mt-4 border-b border-line">
          {PRICING_FAQ.map(([question, answer]) => (
            <details key={question} className="faq">
              <summary>
                {question}
                <span aria-hidden>+</span>
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="mt-16 lg:mt-20">
        <Suspense fallback={<p className="text-muted">Loading the plan form…</p>}>
          <PlanEnquiry />
        </Suspense>
      </div>
    </article>
  )
}
