import {
  emptyBrief,
  type Brief,
  type ProductDraft,
  type ServiceDraft,
  type Tone,
  TONES,
} from './domain'
import { titleCaseWord } from './text'
import { normalizeWhatsapp } from './validate'

const TONE_LOOKUP: Record<string, Tone> = {
  warm: 'Warm',
  calm: 'Calm',
  bold: 'Bold',
  plain: 'Plain',
  formal: 'Formal',
  luxury: 'Luxury',
  luxurious: 'Luxury',
  quiet: 'Calm',
  simple: 'Plain',
}

function firstMatch(text: string, pattern: RegExp): string {
  const match = pattern.exec(text)
  return match?.[1]?.trim().replace(/\s+/g, ' ') ?? ''
}

function captureLocation(text: string): string {
  const match = text.match(/\b(?:based in|serving|from|in)\s+([A-Z][\p{L}'’-]+(?:\s+[A-Z][\p{L}'’-]+){0,2})/u)
  return match?.[1]?.trim() ?? ''
}

function extractProducts(text: string): ProductDraft[] {
  const products: ProductDraft[] = []
  const pattern =
    /\b(?:a|an|the)\s+([A-Za-z][\p{L}\s'-]{1,40}?)\s+is\s+(₦|NGN|\$|£|€)\s?([\d][\d,]*)/giu
  for (const match of text.matchAll(pattern)) {
    const name = titleCaseWord(match[1].replace(/^(a|an|the)\s+/i, ''))
    if (!name || products.some((product) => product.name.toLowerCase() === name.toLowerCase())) continue
    const symbol = match[2].toUpperCase() === 'NGN' ? 'NGN' : match[2]
    products.push({
      id: `p${products.length + 1}`,
      name,
      description: '',
      price: `${symbol} ${match[3]}`.replace('₦ ', '₦'),
      imageAssetId: '',
    })
  }
  return products
}

function extractServices(text: string): ServiceDraft[] {
  const offer = firstMatch(text, /\bwe offer\s+([^.]+)/i)
  if (!offer) return []
  return offer
    .split(/,| and /i)
    .map((part) => titleCaseWord(part))
    .filter((name) => name.length > 1 && name.length < 80)
    .slice(0, 8)
    .map((name, index) => ({ id: `s${index + 1}`, name, description: '' }))
}

export function extractBrief(narrative: string): Brief {
  const brief = emptyBrief(narrative.trim())
  const text = brief.narrative

  const named = firstMatch(
    text,
    /\b(?:my business is|the business is|business is called|it is called|called|named)\s+(.+?)(?=\s+\b(?:in|based)\b|[.,]|$)/i,
  )
  brief.businessName = named.replace(/\s+in\s+.+$/i, '').trim()
  brief.location = captureLocation(text)
  brief.offer = firstMatch(text, /\bwe sell\s+([^.]+)/i) || firstMatch(text, /\bi sell\s+([^.]+)/i)
  if (!brief.offer) {
    const offerLine = firstMatch(text, /\bwe (?:make|provide|design|bake|sew)\s+([^.]+)/i)
    brief.offer = offerLine
  }
  brief.audience =
    firstMatch(text, /\bcustomers are\s+([^.]+)/i) ||
    firstMatch(text, /\bfor\s+([^.]+?)(?:\s+who\b|[.]|$)/i)
  brief.differentiators = text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .find((sentence) => /\bnot\b/i.test(sentence) && sentence.length < 400) ?? ''

  const toneWord = firstMatch(text, /\btone (?:should be|is)\s+([a-z]+)/i).toLowerCase()
  brief.tone = TONE_LOOKUP[toneWord] ?? ''
  if (!brief.tone) {
    const found = TONES.find((tone) => new RegExp(`\\b${tone}\\b`, 'i').test(text))
    if (found) brief.tone = found
  }

  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? ''
  brief.contactEmail = email
  const wa = text.match(/whatsapp(?:\s+number)?(?:\s+at)?\s+(\+?\d[\d\s()-]{8,})/i)
  if (wa) brief.whatsappNumber = normalizeWhatsapp(wa[1]) ?? ''
  const phone = text.match(/(?:phone|call|tel)(?:\s+at)?\s+(\+?\d[\d\s()-]{8,})/i)
  if (phone) brief.contactPhone = phone[1].replace(/\s+/g, ' ').trim()

  if (/whatsapp/i.test(text) || brief.whatsappNumber) brief.conversion = 'whatsapp'
  else if (/\b(calendly|booking link|book a|book an appointment)\b/i.test(text)) brief.conversion = 'booking'
  else if (/\b(enquir|contact form|get in touch)\b/i.test(text)) brief.conversion = 'enquiry'

  const booking = text.match(/https:\/\/[^\s)]+/i)?.[0]
  if (brief.conversion === 'booking' && booking) brief.bookingUrl = booking.replace(/[.,]$/, '')

  brief.products = extractProducts(text)
  if (brief.products.length === 0) brief.services = extractServices(text)

  const links = text.match(/https?:\/\/[^\s)]+/gi) ?? []
  brief.inspirationLinks = [...new Set(links.map((link) => link.replace(/[.,]$/, '')))].slice(0, 8)
  if (brief.conversion === 'booking' && brief.bookingUrl) {
    brief.inspirationLinks = brief.inspirationLinks.filter((link) => link !== brief.bookingUrl)
  }
  return brief
}

export function briefCorpus(brief: Brief): string {
  return [
    brief.narrative,
    brief.businessName,
    brief.offer,
    brief.audience,
    brief.differentiators,
    brief.location,
    brief.toneNotes,
    ...brief.products.flatMap((product) => [product.name, product.description]),
    ...brief.services.flatMap((service) => [service.name, service.description]),
  ]
    .join('\n')
    .toLowerCase()
}
