import Link from 'next/link'
import { requireUser } from '@/lib/auth'
import { workspaceOf } from '@/lib/records'
import { PLANS, planHref, planPrice } from '@/lib/plans'
import { readDb } from '@/lib/store'

export default async function BillingPage() {
  const user = await requireUser()
  const db = await readDb()
  const workspace = workspaceOf(db, user.id)
  const projectIds = new Set(db.projects.filter((project) => project.workspaceId === workspace?.id).map((project) => project.id))
  const usage = db.usage.filter((item) => projectIds.has(item.projectId))
  const count = (kind: 'brand_generation' | 'site_generation' | 'revision') => usage.filter((item) => item.kind === kind).length
  return (
    <div className="max-w-5xl">
      <h1 className="text-3xl">Billing</h1>
      <p className="mt-2 max-w-[62ch] text-sm text-muted">
        This workspace is on Starter. {planPrice(PLANS[0])} includes limited AI generations, a basic brand identity and one project. Professional is {planPrice(PLANS[1])}. Business is {planPrice(PLANS[2])}.
      </p>
      <div className="mt-6 grid gap-3 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <section key={plan.id} className="rounded-2xl border border-line p-4" data-recommended={plan.recommended ? 'true' : undefined}>
            <h2 className="text-lg">{plan.name}</h2>
            <p className="mt-1 font-[family-name:var(--font-display)] text-2xl">{planPrice(plan)}</p>
            <p className="mt-2 text-sm text-muted">{plan.blurb}</p>
            {plan.paid ? (
              <Link className={`btn mt-4 ${plan.recommended ? 'btn-primary' : 'btn-secondary'}`} href={planHref(plan)}>
                {plan.cta}
              </Link>
            ) : (
              <p className="mt-4 text-sm font-semibold">Current plan</p>
            )}
          </section>
        ))}
      </div>
      <dl className="mt-6 grid gap-2 text-sm">
        <div>Projects in this workspace: {projectIds.size}</div>
        <div>Brand generations used: {count('brand_generation')}</div>
        <div>Site generations used: {count('site_generation')}</div>
        <div>Revisions used: {count('revision')}</div>
      </dl>
    </div>
  )
}
