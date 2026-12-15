'use client'

import { useActionState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { submitPlanEnquiry } from '@/app/actions/plan-enquiry'
import type { ActionState } from '@/lib/action-state'
import { PLANS, planPrice, type PlanId } from '@/lib/plans'

function selectedPlan(value: string | null): Exclude<PlanId, 'starter'> {
  return value === 'business' ? 'business' : 'professional'
}

export function PlanEnquiry() {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const plan = selectedPlan(params.get('plan'))
  const [state, action, pending] = useActionState(submitPlanEnquiry, {} as ActionState)
  const chosen = PLANS.find((item) => item.id === plan) ?? PLANS[1]
  return (
    <section id="enquire" className="scroll-mt-24 rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow)] sm:p-8 lg:p-10">
      <p className="text-sm font-semibold text-muted">Plan request</p>
      <h2 className="mt-2 max-w-[18ch] text-[clamp(28px,4vw,40px)]">{`Start ${chosen.name}.`}</h2>
      <p className="mt-3 max-w-[58ch] text-muted">
        Tell Lauunchroom which paid plan you want. We confirm {chosen.name} at {planPrice(chosen)} with you by email before the subscription begins.
      </p>
      <form className="mt-6 grid gap-4 sm:grid-cols-2" action={action} noValidate>
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label>
            Company
            <input name="company" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <label className="field">
          Name
          <input name="name" autoComplete="name" required />
        </label>
        <label className="field">
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label className="field sm:col-span-2">
          Plan
          <select
            key={plan}
            name="plan"
            defaultValue={plan}
            onChange={(event) => {
              const next = selectedPlan(event.target.value)
              router.replace(`${pathname}?plan=${next}#enquire`, { scroll: false })
            }}
          >
            <option value="professional">Professional · $29/month</option>
            <option value="business">Business · $79/month</option>
          </select>
        </label>
        <label className="field sm:col-span-2">
          Anything we should know
          <textarea name="note" placeholder="Your business, and when you would like the plan to start." />
        </label>
        {state.fieldErrors?.name ? <p className="field-error sm:col-span-2">{state.fieldErrors.name}</p> : null}
        {state.fieldErrors?.email ? <p className="field-error sm:col-span-2">{state.fieldErrors.email}</p> : null}
        {state.error ? <p className="note-bad sm:col-span-2" role="alert">{state.error}</p> : null}
        {state.message ? <p className="note-ok sm:col-span-2" role="status">{state.message}</p> : null}
        <div className="sm:col-span-2">
          <button className="btn btn-primary" type="submit" disabled={pending}>
            {pending ? 'Sending request…' : `Request ${chosen.name}`}
          </button>
        </div>
      </form>
    </section>
  )
}
