export type PlanId = 'starter' | 'professional' | 'business'

export type Plan = {
  id: PlanId
  name: string
  priceLabel: string
  cadence: string
  blurb: string
  features: string[]
  cta: string
  paid: boolean
  recommended: boolean
}

export const PLANS: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    priceLabel: 'Free',
    cadence: '',
    blurb: 'Limited AI generations, basic brand identity and one project.',
    features: ['1 project', 'Basic brand identity', 'Limited AI generations'],
    cta: 'Start free',
    paid: false,
    recommended: false,
  },
  {
    id: 'professional',
    name: 'Professional',
    priceLabel: '$29',
    cadence: '/month',
    blurb: 'Complete AI-powered brand identity, website generation, AI imagery, revisions and downloadable source code.',
    features: ['Complete AI brand identity', 'Website generation', 'AI imagery', 'Revisions', 'Downloadable source code'],
    cta: 'Get Professional',
    paid: true,
    recommended: true,
  },
  {
    id: 'business',
    name: 'Business',
    priceLabel: '$79',
    cadence: '/month',
    blurb: 'Multiple projects, higher generation limits, advanced brand assets and priority support.',
    features: ['Multiple projects', 'Higher generation limits', 'Advanced brand assets', 'Priority support', 'Everything in Professional'],
    cta: 'Get Business',
    paid: true,
    recommended: false,
  },
]

export const COMPARISON = [
  ['Projects', '1', '1', 'Multiple'],
  ['Brand identity', 'Basic', 'Complete', 'Complete'],
  ['AI generations', 'Limited', 'Included', 'Higher limits'],
  ['Website generation', '—', 'Included', 'Included'],
  ['AI imagery', '—', 'Included', 'Included'],
  ['Revisions', '—', 'Included', 'Included'],
  ['Downloadable source code', '—', 'Included', 'Included'],
  ['Advanced brand assets', '—', '—', 'Included'],
  ['Priority support', '—', '—', 'Included'],
] as const

export const PRICING_FAQ: [string, string][] = [
  ['Can I start without a subscription?', 'Yes. Starter is free and includes limited AI generations, a basic brand identity and one project.'],
  ['What does Professional include?', 'Professional is $29 a month. It includes a complete AI-powered brand identity, website generation, AI imagery, revisions and downloadable source code.'],
  ['What does Business include?', 'Business is $79 a month. It adds multiple projects, higher generation limits, advanced brand assets and priority support.'],
  ['How do I start a paid plan?', 'Request Professional or Business on this page. Lauunchroom confirms the plan with you by email before the subscription begins.'],
  ['Can I change plans later?', 'Yes. Write to support@lauunchroom.com and name the plan you want. Downloaded files stay with you.'],
]

export function planById(id: string | null | undefined): Plan {
  return PLANS.find((plan) => plan.id === id) ?? PLANS[1]
}

export function planHref(plan: Plan): string {
  return plan.paid ? `/pricing?plan=${plan.id}#enquire` : '/signup'
}

export function planPrice(plan: Plan): string {
  return `${plan.priceLabel}${plan.cadence}`
}

export function pricingSummary(): string {
  return PLANS.map((plan) => `${plan.name} is ${planPrice(plan)}`).join('. ') + '.'
}
