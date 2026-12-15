import { phraseInBrief, shiftBrand, swatch } from './brand'
import type { BrandDirection, Brief, Conversion, SiteDocument, SitePage, SiteSection } from './domain'
import { ensurePeriod } from './text'
import { normalizeHttpsUrl, normalizeWhatsapp } from './validate'

export type RevisionCommand =
  | { type: 'warmer' }
  | { type: 'cooler' }
  | { type: 'bolder' }
  | { type: 'quieter' }
  | { type: 'new_mark' }
  | { type: 'price' }
  | { type: 'shorter_about' }
  | { type: 'move'; productName: string }
  | { type: 'headline'; text: string }
  | { type: 'emphasise'; phrase: string }

export type ParsedRevision =
  | { kind: 'command'; command: RevisionCommand }
  | { kind: 'clarify'; question: string }
  | { kind: 'unknown'; question: string }

const UNKNOWN =
  'Ask for one change. I can warm, cool, strengthen or quiet the palette, draw a different symbol, emphasise a fact already in the brief, move a named product to the top, make prices easier to see, shorten the about text, or set a headline you put in quotes.'

function aboutParagraphs(brief: Brief): string[] {
  const paragraphs: string[] = []
  if (brief.offer.trim()) paragraphs.push(ensurePeriod(brief.offer))
  if (brief.audience.trim()) paragraphs.push(`For ${brief.audience.trim().replace(/[.]+$/, '')}.`)
  if (brief.differentiators.trim()) paragraphs.push(ensurePeriod(brief.differentiators))
  if (brief.location.trim()) paragraphs.push(`${brief.businessName} is based in ${brief.location.trim()}.`)
  if (brief.toneNotes.trim()) paragraphs.push(ensurePeriod(brief.toneNotes))
  return paragraphs
}

function detailRows(brief: Brief): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = []
  if (brief.location.trim()) rows.push({ label: 'Location', value: brief.location.trim() })
  if (brief.address.trim()) rows.push({ label: 'Address', value: brief.address.trim() })
  if (brief.hours.trim()) rows.push({ label: 'Hours', value: brief.hours.trim() })
  if (brief.contactEmail.trim()) rows.push({ label: 'Email', value: brief.contactEmail.trim() })
  if (brief.contactPhone.trim()) rows.push({ label: 'Phone', value: brief.contactPhone.trim() })
  if (brief.conversion === 'whatsapp' && brief.whatsappNumber.trim()) {
    rows.push({ label: 'WhatsApp', value: brief.whatsappNumber.trim() })
  }
  return rows
}

function ctaFor(brief: Brief): SiteDocument['cta'] {
  if (brief.conversion === 'whatsapp') {
    return {
      kind: 'whatsapp',
      label: brief.products.length ? 'Order on WhatsApp' : 'Message on WhatsApp',
      whatsappNumber: normalizeWhatsapp(brief.whatsappNumber) ?? '',
    }
  }
  if (brief.conversion === 'booking') {
    return {
      kind: 'booking',
      label: brief.bookingLabel.trim() || 'Book',
      bookingUrl: normalizeHttpsUrl(brief.bookingUrl) ?? '',
    }
  }
  return { kind: 'enquiry', label: 'Send an enquiry' }
}

function layoutFor(brief: Brief): SiteDocument['style']['layout'] {
  if (brief.products.length > 0) return 'catalogue'
  if (brief.services.length > 0) return 'service'
  return 'editorial'
}

export function generateSite(brief: Brief, brand: BrandDirection): SiteDocument {
  const cta = ctaFor(brief)
  const paragraphs = aboutParagraphs(brief)
  const rows = detailRows(brief)
  const products = brief.products.map((product) => ({
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price.trim(),
    imageAssetId: product.imageAssetId,
  }))
  const homeSections: SiteSection[] = [
    { type: 'hero', headline: brand.headline, subhead: brand.subhead },
  ]
  if (brief.differentiators.trim() || brief.audience.trim()) {
    homeSections.push({
      type: 'prose',
      heading: 'The offer',
      paragraphs: paragraphs.slice(0, 3),
    })
  }
  if (products.length > 0) {
    homeSections.push({
      type: 'catalogue',
      heading: 'Products',
      intro: 'Prices and descriptions are the ones supplied for this business.',
      products,
    })
  } else if (brief.services.length > 0) {
    homeSections.push({
      type: 'points',
      heading: 'Services',
      items: brief.services.map((service) => ({
        title: service.name,
        body: service.description.trim() || 'Details beyond the name were not supplied.',
      })),
    })
  }
  if (rows.length > 0) {
    homeSections.push({ type: 'details', heading: 'Visit or contact', rows })
  }

  const pages: SitePage[] = [
    {
      slug: 'home',
      title: 'Home',
      description: brand.subhead,
      sections: homeSections,
    },
  ]
  if (products.length > 0) {
    pages.push({
      slug: 'products',
      title: 'Products',
      description: `Products from ${brief.businessName}.`,
      sections: [
        {
          type: 'catalogue',
          heading: 'Products',
          intro: 'Only items, prices and photos supplied in the brief are shown.',
          products,
        },
      ],
    })
  }
  if (brief.services.length > 0) {
    pages.push({
      slug: 'services',
      title: 'Services',
      description: `Services from ${brief.businessName}.`,
      sections: [
        {
          type: 'points',
          heading: 'Services',
          items: brief.services.map((service) => ({
            title: service.name,
            body: service.description.trim() || 'Details beyond the name were not supplied.',
          })),
        },
      ],
    })
  }
  pages.push(
    {
      slug: 'about',
      title: 'About',
      description: `About ${brief.businessName}.`,
      sections: [{ type: 'prose', heading: `About ${brief.businessName}`, paragraphs }],
    },
    {
      slug: 'contact',
      title: 'Contact',
      description: `Contact ${brief.businessName}.`,
      sections: [
        {
          type: 'contact',
          heading: 'Contact',
          intro:
            cta.kind === 'enquiry'
              ? 'The form delivers to this business’s Lauunchroom inbox.'
              : 'Use the action below, or send a message to the Lauunchroom inbox for this business.',
        },
        ...(rows.length ? [{ type: 'details' as const, heading: 'Details you supplied', rows }] : []),
      ],
    },
  )

  return {
    pages,
    navigation: pages.map((page) => ({ label: page.title, slug: page.slug })),
    style: { layout: layoutFor(brief), priceEmphasis: false },
    cta,
  }
}

function productNames(site: SiteDocument): { id: string; name: string }[] {
  const page = site.pages.find((item) => item.sections.some((section) => section.type === 'catalogue'))
  const section = page?.sections.find((item) => item.type === 'catalogue')
  if (!section || section.type !== 'catalogue') return []
  return section.products.map((product) => ({ id: product.id, name: product.name }))
}

function countCommands(lower: string): number {
  const flags = [
    /warmer|more warm/.test(lower),
    /cooler|colder|more cool/.test(lower),
    /bolder|more bold/.test(lower),
    /quieter|more subtle|softer/.test(lower),
    /another (logo|symbol|mark)|different (logo|symbol|mark)|new (logo|symbol)/.test(lower),
    /price/.test(lower) && /(see|visible|clearer|bigger|larger|easier)/.test(lower),
    /shorter about|shorten the about|about shorter/.test(lower),
    /move .+ to the top/.test(lower),
    /headline|title/.test(lower) && /["“']/.test(lower),
    /emphas/.test(lower),
  ]
  return flags.filter(Boolean).length
}

export function parseRevision(instruction: string, brief: Brief): ParsedRevision {
  const text = instruction.trim()
  if (text.length < 3) {
    return { kind: 'clarify', question: 'Describe one change you want.' }
  }
  const lower = text.toLowerCase()
  if (countCommands(lower) > 1) {
    return { kind: 'clarify', question: 'Ask for one change at a time so you can see exactly what moved.' }
  }
  if (/warmer|more warm/.test(lower)) return { kind: 'command', command: { type: 'warmer' } }
  if (/cooler|colder|more cool/.test(lower)) return { kind: 'command', command: { type: 'cooler' } }
  if (/bolder|more bold/.test(lower)) return { kind: 'command', command: { type: 'bolder' } }
  if (/quieter|more subtle|softer/.test(lower)) return { kind: 'command', command: { type: 'quieter' } }
  if (/another (logo|symbol|mark)|different (logo|symbol|mark)|new (logo|symbol)/.test(lower)) {
    return { kind: 'command', command: { type: 'new_mark' } }
  }
  if (/price/.test(lower) && /(see|visible|clearer|bigger|larger|easier)/.test(lower)) {
    return { kind: 'command', command: { type: 'price' } }
  }
  if (/shorter about|shorten the about|about shorter/.test(lower)) {
    return { kind: 'command', command: { type: 'shorter_about' } }
  }
  const headline = text.match(/(?:headline|title)\s+to\s+["“']([^"”']+)["”']/i)
  if (headline?.[1]?.trim()) {
    return { kind: 'command', command: { type: 'headline', text: headline[1].trim().slice(0, 120) } }
  }
  const emphasis = text.match(/emphas(?:ise|ize)\s+(.+?)[.?!]?$/i)
  if (emphasis?.[1]) {
    const phrase = emphasis[1].trim().replace(/^["“']|["”']$/g, '')
    if (!phraseInBrief(brief, phrase)) {
      return {
        kind: 'clarify',
        question: `"${phrase}" is not in the approved brief, so it was not added. Add it to the brief if it is true, or emphasise a phrase you already wrote.`,
      }
    }
    return { kind: 'command', command: { type: 'emphasise', phrase } }
  }
  const move = text.match(/move\s+(.+?)\s+to the top/i)
  if (move) {
    return { kind: 'command', command: { type: 'move', productName: move[1].trim() } }
  }
  return { kind: 'unknown', question: UNKNOWN }
}

function reorderProducts(site: SiteDocument, productId: string): SiteDocument {
  const pages = site.pages.map((page) => ({
    ...page,
    sections: page.sections.map((section) => {
      if (section.type !== 'catalogue') return section
      const index = section.products.findIndex((product) => product.id === productId)
      if (index <= 0) return section
      const products = [...section.products]
      const [item] = products.splice(index, 1)
      products.unshift(item)
      return { ...section, products }
    }),
  }))
  return { ...site, pages }
}

function shortenAbout(site: SiteDocument): SiteDocument {
  return {
    ...site,
    pages: site.pages.map((page) => {
      if (page.slug !== 'about') return page
      return {
        ...page,
        sections: page.sections.map((section) => {
          if (section.type !== 'prose') return section
          return { ...section, paragraphs: section.paragraphs.slice(0, 1) }
        }),
      }
    }),
  }
}

function setHeadline(site: SiteDocument, headline: string): SiteDocument {
  return {
    ...site,
    pages: site.pages.map((page) => {
      if (page.slug !== 'home') return page
      return {
        ...page,
        sections: page.sections.map((section) =>
          section.type === 'hero' ? { ...section, headline } : section,
        ),
      }
    }),
  }
}

function setSubhead(site: SiteDocument, subhead: string): SiteDocument {
  return {
    ...site,
    pages: site.pages.map((page) => {
      if (page.slug !== 'home') return page
      return {
        ...page,
        sections: page.sections.map((section) =>
          section.type === 'hero' ? { ...section, subhead: ensurePeriod(subhead) } : section,
        ),
      }
    }),
  }
}

export function applyCommand(
  command: RevisionCommand,
  brief: Brief,
  brand: BrandDirection,
  site: SiteDocument | null,
): { ok: true; summary: string[]; brand: BrandDirection; site: SiteDocument | null } | { ok: false; question: string } {
  const needsSite = command.type === 'price' || command.type === 'shorter_about' || command.type === 'move'
  if (needsSite && !site) {
    return {
      ok: false,
      question: 'That change applies to the website. Approve the direction and build the site first.',
    }
  }
  if (command.type === 'warmer' || command.type === 'cooler' || command.type === 'bolder' || command.type === 'quieter' || command.type === 'new_mark') {
    const next = shiftBrand(brand, command.type)
    const label =
      command.type === 'warmer'
        ? `Accent moved from ${swatch(brand, 'accent')} to ${swatch(next, 'accent')}.`
        : command.type === 'cooler'
          ? `Accent moved from ${swatch(brand, 'accent')} to ${swatch(next, 'accent')}.`
          : command.type === 'bolder'
            ? 'The accent is stronger and text contrast was checked again.'
            : command.type === 'quieter'
              ? 'The accent is quieter and text contrast was checked again.'
              : 'A new geometric symbol replaced the previous mark.'
    return { ok: true, summary: [label], brand: next, site }
  }
  if (!site) return { ok: false, question: 'Build the website before requesting that change.' }
  if (command.type === 'price') {
    return {
      ok: true,
      summary: ['Prices already in the catalogue are shown larger. No prices were added.'],
      brand,
      site: { ...site, style: { ...site.style, priceEmphasis: true } },
    }
  }
  if (command.type === 'shorter_about') {
    return {
      ok: true,
      summary: ['The about page now keeps the first approved paragraph and drops the later ones.'],
      brand,
      site: shortenAbout(site),
    }
  }
  if (command.type === 'headline') {
    return {
      ok: true,
      summary: [`Home headline is now “${command.text}”.`],
      brand: { ...brand, headline: command.text },
      site: setHeadline(site, command.text),
    }
  }
  if (command.type === 'emphasise') {
    if (!phraseInBrief(brief, command.phrase)) {
      return {
        ok: false,
        question: `"${command.phrase}" is not in the approved brief, so it was not added.`,
      }
    }
    const sentence = [brief.offer, brief.differentiators, brief.audience, brief.toneNotes]
      .map((part) => part.trim())
      .find((part) => part.toLowerCase().includes(command.phrase.toLowerCase()))
    const product = brief.products.find((item) => item.name.toLowerCase().includes(command.phrase.toLowerCase()) || command.phrase.toLowerCase().includes(item.name.toLowerCase()))
    let nextSite = site
    const summary = [`The home subheading now leads with “${command.phrase}”.`]
    if (sentence) nextSite = setSubhead(nextSite, sentence)
    else nextSite = setSubhead(nextSite, command.phrase)
    if (product) {
      nextSite = reorderProducts(nextSite, product.id)
      summary.push(`${product.name} is now the first product.`)
    }
    return {
      ok: true,
      summary,
      brand: { ...brand, subhead: sentence ? ensurePeriod(sentence) : brand.subhead },
      site: nextSite,
    }
  }
  const names = productNames(site)
  const needle = command.productName.toLowerCase()
  const matches = names.filter((product) => {
    const name = product.name.toLowerCase()
    if (name.length < 3) return needle === name
    return new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(needle)
  })
  if (matches.length === 0) {
    const available = names.map((product) => product.name).join(', ')
    return {
      ok: false,
      question: available
        ? `Which product should move to the top? The catalogue has: ${available}.`
        : 'There is no catalogue yet. Add the products to the brief first.',
    }
  }
  if (matches.length > 1) {
    return {
      ok: false,
      question: `More than one product matches “${command.productName}”. Use the exact product name.`,
    }
  }
  return {
    ok: true,
    summary: [`${matches[0].name} is now the first product. Other copy is unchanged.`],
    brand,
    site: reorderProducts(site, matches[0].id),
  }
}

export function siteHasInventedPrice(brief: Brief, site: SiteDocument): boolean {
  const supplied = new Set(brief.products.map((product) => product.price.trim()).filter(Boolean))
  for (const page of site.pages) {
    for (const section of page.sections) {
      if (section.type !== 'catalogue') continue
      for (const product of section.products) {
        if (product.price && !supplied.has(product.price)) return true
        if (!brief.products.some((item) => item.name === product.name)) return true
      }
    }
  }
  return false
}

export function conversionKind(kind: string): Conversion | null {
  if (kind === 'enquiry' || kind === 'whatsapp' || kind === 'booking') return kind
  return null
}
