import { z } from 'zod'
import { isEmail, normalizeHttpsUrl, normalizeWhatsapp } from './validate'

export const TONES = ['Warm', 'Calm', 'Bold', 'Plain', 'Formal', 'Luxury'] as const
export type Tone = (typeof TONES)[number]

export const CONVERSIONS = ['enquiry', 'whatsapp', 'booking'] as const
export type Conversion = (typeof CONVERSIONS)[number]

export const STAGES = [
  'draft_brief',
  'awaiting_answers',
  'generating_direction',
  'direction_review',
  'building',
  'site_review',
  'revising',
  'checking',
  'publishing',
  'live',
  'failed',
] as const
export type Stage = (typeof STAGES)[number]

export const STAGE_LABEL: Record<Stage, string> = {
  draft_brief: 'Draft brief',
  awaiting_answers: 'Needs answers',
  generating_direction: 'Generating direction',
  direction_review: 'Direction review',
  building: 'Building',
  site_review: 'Site review',
  revising: 'Revising',
  checking: 'Checking',
  publishing: 'Ready to export',
  live: 'Exported',
  failed: 'Failed',
}

export type ProductDraft = {
  id: string
  name: string
  description: string
  price: string
  imageAssetId: string
}

export type ServiceDraft = {
  id: string
  name: string
  description: string
}

export type Brief = {
  narrative: string
  businessName: string
  offer: string
  audience: string
  differentiators: string
  location: string
  language: string
  tone: Tone | ''
  toneNotes: string
  conversion: Conversion | ''
  contactEmail: string
  contactPhone: string
  whatsappNumber: string
  bookingUrl: string
  bookingLabel: string
  address: string
  hours: string
  inspirationLinks: string[]
  services: ServiceDraft[]
  products: ProductDraft[]
  allowProductsWithoutPhotos: boolean
  useSuppliedLogo: boolean
  logoAssetId: string
}

export type Mark =
  | { kind: 'rect'; x: number; y: number; w: number; h: number; rx: number; fill: string }
  | { kind: 'circle'; cx: number; cy: number; r: number; fill: string }
  | { kind: 'ring'; cx: number; cy: number; r: number; stroke: string; sw: number }

export type Swatch = { name: string; hex: string; role: string }
export type Pairing = { background: string; foreground: string; contrast: number; pass: boolean }

export type BrandDirection = {
  name: string
  rationale: string
  headline: string
  subhead: string
  tone: Tone
  toneNotes: string
  accent: { h: number; s: number; l: number }
  markEdition: number
  palette: Swatch[]
  pairings: Pairing[]
  typography: {
    pairId: string
    displayFamily: string
    displayFallback: string
    bodyFamily: string
    bodyFallback: string
    license: string
    source: string
  }
  logos: { primary: string; reversed: string; symbol: string; monogram: string }
  marks: Mark[]
  pagePlan: { slug: string; title: string; purpose: string }[]
  trademarkNote: string
}

export type SiteSection =
  | { type: 'hero'; headline: string; subhead: string }
  | { type: 'prose'; heading: string; paragraphs: string[] }
  | { type: 'points'; heading: string; items: { title: string; body: string }[] }
  | {
      type: 'catalogue'
      heading: string
      intro: string
      products: { id: string; name: string; description: string; price: string; imageAssetId: string }[]
    }
  | { type: 'contact'; heading: string; intro: string }
  | { type: 'details'; heading: string; rows: { label: string; value: string }[] }

export type SitePage = {
  slug: string
  title: string
  description: string
  sections: SiteSection[]
}

export type SiteDocument = {
  pages: SitePage[]
  navigation: { label: string; slug: string }[]
  style: { layout: 'editorial' | 'service' | 'catalogue'; priceEmphasis: boolean }
  cta: {
    kind: Conversion
    label: string
    whatsappNumber?: string
    bookingUrl?: string
  }
}

export type User = {
  id: string
  email: string
  name: string
  passwordHash: string
  createdAt: string
}

export type Workspace = {
  id: string
  ownerId: string
  name: string
  createdAt: string
}

export type Project = {
  id: string
  workspaceId: string
  name: string
  stage: Stage
  narrative: string
  brief: Brief | null
  briefRevision: number
  createdAt: string
  updatedAt: string
  currentBrandVersionId: string | null
  currentSiteVersionId: string | null
  approvedBrandVersionId: string | null
  approvedSiteVersionId: string | null
  publishedSlug: string | null
  lastError: string | null
}

export type Asset = {
  id: string
  projectId: string
  workspaceId: string
  fileName: string
  mime: string
  bytes: number
  kind: 'photo' | 'logo'
  createdAt: string
}

export type BrandVersion = BrandDirection & {
  id: string
  projectId: string
  version: number
  briefRevision: number
  createdAt: string
  summary: string
}

export type SiteVersion = {
  id: string
  projectId: string
  version: number
  brandVersionId: string
  briefRevision: number
  createdAt: string
  summary: string
  document: SiteDocument
}

export type Approval = {
  id: string
  projectId: string
  userId: string
  target: 'brand' | 'site'
  versionId: string
  createdAt: string
}

export type Job = {
  id: string
  projectId: string
  kind: 'brand' | 'site' | 'revision' | 'publish'
  status: 'succeeded' | 'failed'
  stages: string[]
  error: string | null
  createdAt: string
}

export type CheckItem = {
  id: string
  label: string
  status: 'pass' | 'warn' | 'fail'
  detail: string
}

export type CheckRun = {
  id: string
  projectId: string
  siteVersionId: string
  createdAt: string
  items: CheckItem[]
}

export type Deployment = {
  id: string
  projectId: string
  siteVersionId: string
  slug: string
  status: 'live' | 'replaced' | 'failed'
  createdAt: string
  error: string | null
}

export type RevisionRequest = {
  id: string
  projectId: string
  userId: string
  instruction: string
  outcome: 'applied' | 'clarify' | 'failed'
  summary: string
  createdAt: string
}

export type SupportMessage = {
  id: string
  name: string
  email: string
  phone: string
  category: 'general' | 'project' | 'privacy' | 'billing' | 'access'
  message: string
  createdAt: string
  ip: string
}

export type Enquiry = {
  id: string
  projectId: string
  name: string
  email: string
  phone: string
  message: string
  createdAt: string
}

export type ResetToken = {
  id: string
  userId: string
  tokenHash: string
  expiresAt: string
  usedAt: string | null
}

export type AuditEvent = {
  id: string
  actorId: string | null
  action: string
  projectId: string | null
  createdAt: string
}

export type UsageEvent = {
  id: string
  workspaceId: string
  projectId: string
  kind: 'brand_generation' | 'site_generation' | 'revision'
  createdAt: string
}

export type Database = {
  users: User[]
  workspaces: Workspace[]
  projects: Project[]
  assets: Asset[]
  brandVersions: BrandVersion[]
  siteVersions: SiteVersion[]
  approvals: Approval[]
  jobs: Job[]
  checkRuns: CheckRun[]
  deployments: Deployment[]
  revisionRequests: RevisionRequest[]
  supportMessages: SupportMessage[]
  enquiries: Enquiry[]
  resetTokens: ResetToken[]
  rateLimits: { key: string; hits: number[] }[]
  audit: AuditEvent[]
  usage: UsageEvent[]
}

export const QUOTA = {
  projects: 15,
  brandGenerations: 20,
  siteGenerations: 20,
  revisions: 40,
} as const

export const TRADEMARK_NOTE =
  'This direction is an original concept for review. Lauunchroom does not search trademarks or clear a name, slogan or logo. Have the owner review it before you treat it as exclusive.'

export function emptyBrief(narrative = ''): Brief {
  return {
    narrative,
    businessName: '',
    offer: '',
    audience: '',
    differentiators: '',
    location: '',
    language: 'English',
    tone: '',
    toneNotes: '',
    conversion: '',
    contactEmail: '',
    contactPhone: '',
    whatsappNumber: '',
    bookingUrl: '',
    bookingLabel: '',
    address: '',
    hours: '',
    inspirationLinks: [],
    services: [],
    products: [],
    allowProductsWithoutPhotos: false,
    useSuppliedLogo: false,
    logoAssetId: '',
  }
}

export function emptyDb(): Database {
  return {
    users: [],
    workspaces: [],
    projects: [],
    assets: [],
    brandVersions: [],
    siteVersions: [],
    approvals: [],
    jobs: [],
    checkRuns: [],
    deployments: [],
    revisionRequests: [],
    supportMessages: [],
    enquiries: [],
    resetTokens: [],
    rateLimits: [],
    audit: [],
    usage: [],
  }
}

const productSchema = z.object({
  id: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(400),
  price: z.string().trim().max(40),
  imageAssetId: z.string().trim().max(40),
})

const serviceSchema = z.object({
  id: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(400),
})

export const briefSchema = z
  .object({
    narrative: z.string().trim().min(20, 'Describe the business in at least a sentence.').max(5000),
    businessName: z.string().trim().min(2, 'Enter the business name.').max(80),
    offer: z.string().trim().min(10, 'Say what the business sells or provides.').max(600),
    audience: z.string().trim().min(3, 'Say who it is for.').max(300),
    differentiators: z.string().trim().max(600),
    location: z.string().trim().max(120),
    language: z.string().trim().min(2).max(40),
    tone: z.enum(TONES),
    toneNotes: z.string().trim().max(300),
    conversion: z.enum(CONVERSIONS),
    contactEmail: z.string().trim().max(120),
    contactPhone: z.string().trim().max(40),
    whatsappNumber: z.string().trim().max(24),
    bookingUrl: z.string().trim().max(400),
    bookingLabel: z.string().trim().max(40),
    address: z.string().trim().max(200),
    hours: z.string().trim().max(160),
    inspirationLinks: z.array(z.string().trim().max(300)).max(8),
    services: z.array(serviceSchema).max(12),
    products: z.array(productSchema).max(24),
    allowProductsWithoutPhotos: z.boolean(),
    useSuppliedLogo: z.boolean(),
    logoAssetId: z.string().trim().max(40),
  })
  .superRefine((data, ctx) => {
    if (data.conversion === 'whatsapp' && !normalizeWhatsapp(data.whatsappNumber)) {
      ctx.addIssue({
        code: 'custom',
        path: ['whatsappNumber'],
        message: 'Enter a WhatsApp number with 10 to 15 digits.',
      })
    }
    if (data.conversion === 'booking' && !normalizeHttpsUrl(data.bookingUrl)) {
      ctx.addIssue({
        code: 'custom',
        path: ['bookingUrl'],
        message: 'Enter the https link of a booking service you already use.',
      })
    }
    if (data.contactEmail && !isEmail(data.contactEmail)) {
      ctx.addIssue({
        code: 'custom',
        path: ['contactEmail'],
        message: 'Enter a valid email, or leave it blank.',
      })
    }
    data.inspirationLinks.forEach((link, index) => {
      if (link && !/^https?:\/\//i.test(link)) {
        ctx.addIssue({
          code: 'custom',
          path: ['inspirationLinks', index],
          message: 'Links must start with http:// or https://. They are stored as notes and are not copied.',
        })
      }
    })
  })

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your name.').max(80),
    email: z.email('Enter a valid email.'),
    password: z.string().min(8, 'Use at least 8 characters.').max(72),
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, {
    path: ['confirm'],
    message: 'Passwords do not match.',
  })

export const loginSchema = z.object({
  email: z.email('Enter the email on the account.'),
  password: z.string().min(1, 'Enter your password.').max(72),
})

export const planEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(80),
  email: z.email('Enter a valid email.'),
  plan: z.enum(['professional', 'business']),
  note: z.string().trim().max(2000).optional(),
  company: z.string().max(0).optional(),
})

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(80),
  email: z.email('Enter a valid email so a reply can be sent if email delivery is configured.'),
  phone: z.string().trim().max(40),
  category: z.enum(['general', 'project', 'privacy', 'billing', 'access']),
  message: z.string().trim().min(10, 'Write a short message.').max(4000),
  company: z.string().max(0).optional(),
})

export type MissingField = { id: string; label: string; detail: string }

export function missingFields(brief: Brief): MissingField[] {
  const missing: MissingField[] = []
  if (brief.businessName.trim().length < 2) {
    missing.push({ id: 'businessName', label: 'Business name', detail: 'The name visitors should see.' })
  }
  if (brief.offer.trim().length < 10) {
    missing.push({ id: 'offer', label: 'Offer', detail: 'What the business sells or provides, in your words.' })
  }
  if (brief.audience.trim().length < 3) {
    missing.push({ id: 'audience', label: 'Audience', detail: 'Who it is for.' })
  }
  if (!brief.tone) {
    missing.push({ id: 'tone', label: 'Tone', detail: 'How the brand should feel.' })
  }
  if (!brief.conversion) {
    missing.push({
      id: 'conversion',
      label: 'Visitor action',
      detail: 'Enquiry, WhatsApp order, or a link to a booking service you already use.',
    })
  }
  if (brief.conversion === 'whatsapp' && !normalizeWhatsapp(brief.whatsappNumber)) {
    missing.push({
      id: 'whatsappNumber',
      label: 'WhatsApp number',
      detail: 'The number that should open when someone orders.',
    })
  }
  if (brief.conversion === 'booking' && !normalizeHttpsUrl(brief.bookingUrl)) {
    missing.push({
      id: 'bookingUrl',
      label: 'Booking link',
      detail: 'An https link to a booking service you already use.',
    })
  }
  return missing
}
