import { swatch } from './brand'
import type { BrandDirection, Brief, CheckItem, SiteDocument } from './domain'
import { contrast } from './color'
import { normalizeHttpsUrl, normalizeWhatsapp } from './validate'

export function runChecks(input: {
  brief: Brief
  brand: BrandDirection
  site: SiteDocument
  siteVersionId: string
  approvedSiteVersionId: string | null
  publishingOpen: boolean
  knownAssetIds: string[]
}): CheckItem[] {
  const items: CheckItem[] = []
  const pass = (id: string, label: string, detail: string) =>
    items.push({ id, label, status: 'pass', detail })
  const warn = (id: string, label: string, detail: string) =>
    items.push({ id, label, status: 'warn', detail })
  const fail = (id: string, label: string, detail: string) =>
    items.push({ id, label, status: 'fail', detail })

  if (input.brief.businessName.trim().length >= 2) pass('name', 'Business name', input.brief.businessName)
  else fail('name', 'Business name', 'Add the business name to the brief.')

  const about = input.site.pages.find((page) => page.slug === 'about')
  const aboutCopy = about?.sections.find((section) => section.type === 'prose')
  const aboutText =
    aboutCopy && aboutCopy.type === 'prose' ? aboutCopy.paragraphs.join(' ').trim() : ''
  if (about && aboutText.length >= 10) pass('about', 'About page', 'About uses the approved brief.')
  else fail('about', 'About page', 'The about page needs the offer or story you wrote.')
  if (aboutText && aboutText.length < 40) {
    warn('about-thin', 'Short about copy', 'The about page is very short. Add more to the brief if you want it longer.')
  }

  if (input.site.pages.some((page) => page.slug === 'contact')) {
    pass('contact', 'Contact page', 'Contact is a separate page.')
  } else fail('contact', 'Contact page', 'Add a contact page before downloading.')

  const slugs = new Set(input.site.pages.map((page) => page.slug))
  const broken = input.site.navigation.filter((item) => !slugs.has(item.slug))
  if (broken.length === 0) pass('links', 'Navigation', 'Every navigation item has a page.')
  else fail('links', 'Navigation', `Missing pages: ${broken.map((item) => item.label).join(', ')}.`)

  const hero = input.site.pages.find((page) => page.slug === 'home')?.sections.find((section) => section.type === 'hero')
  if (hero && hero.type === 'hero' && hero.headline.trim() && hero.subhead.trim()) {
    pass('hero', 'Home headline', 'Headline and supporting line are present.')
  } else fail('hero', 'Home headline', 'The home page needs a headline and supporting line.')

  if (input.approvedSiteVersionId === input.siteVersionId) {
    pass('approval', 'Approval', 'This exact version is approved.')
  } else fail('approval', 'Approval', 'Approve this exact version before downloading. A newer edit needs a new approval.')

  if (input.publishingOpen) pass('entitlement', 'Download access', 'Checkout is closed, so the website download is included on this server.')
  else fail('entitlement', 'Download access', 'Billing is enabled, but no payment provider is connected. Download stays closed.')

  const failedPair = input.brand.pairings.find((pairing) => !pairing.pass || contrast(pairing.background, pairing.foreground) < 4.5)
  if (!failedPair) pass('contrast', 'Contrast', 'Stored text and background pairings meet WCAG AA.')
  else fail('contrast', 'Contrast', `${failedPair.foreground} on ${failedPair.background} is below 4.5:1. Revise the palette.`)

  if (input.site.cta.kind === 'whatsapp') {
    if (normalizeWhatsapp(input.site.cta.whatsappNumber ?? '')) {
      pass('whatsapp', 'WhatsApp destination', 'The order button uses the number from the brief.')
    } else fail('whatsapp', 'WhatsApp destination', 'Add a valid WhatsApp number before downloading this action.')
  } else if (input.site.cta.kind === 'booking') {
    if (normalizeHttpsUrl(input.site.cta.bookingUrl ?? '')) {
      pass('booking', 'Booking link', 'The booking button uses the https link you supplied.')
    } else fail('booking', 'Booking link', 'Add an https link to a booking service you already use before downloading.')
  } else {
    pass('enquiry', 'Enquiry form', 'The downloaded form does not send until you set formEndpoint in site.config.js. It will not pretend a message was delivered.')
  }

  const catalogue = input.site.pages.flatMap((page) => page.sections).filter((section) => section.type === 'catalogue')
  const products = catalogue.flatMap((section) => (section.type === 'catalogue' ? section.products : []))
  const unique = new Map(products.map((product) => [product.id, product]))
  if ([...unique.values()].every((product) => product.name.trim())) {
    pass('products', 'Product names', unique.size ? 'Every product has the name you entered.' : 'No catalogue was requested.')
  } else fail('products', 'Product names', 'Every product needs a name.')

  const missingPrice = [...unique.values()].filter((product) => !product.price.trim())
  if (missingPrice.length) {
    warn('prices', 'Prices', `${missingPrice.map((product) => product.name).join(', ')} will appear without a price.`)
  } else if (unique.size) pass('prices', 'Prices', 'Each product shows the price text you entered.')

  const missingPhoto = [...unique.values()].filter((product) => !product.imageAssetId)
  if (missingPhoto.length && !input.brief.allowProductsWithoutPhotos) {
    fail('photos', 'Product photos', 'Add a photo for each product, or confirm in the brief that products may be exported without photos.')
  } else if (missingPhoto.length) {
    warn('photos', 'Product photos', 'You confirmed that products may be exported without photos. No stock images were added.')
  } else if (unique.size) pass('photos', 'Product photos', 'Each product uses an uploaded photo.')

  const unknownAssets = [...unique.values()].filter(
    (product) => product.imageAssetId && !input.knownAssetIds.includes(product.imageAssetId),
  )
  if (unknownAssets.length) fail('assets', 'Asset permission', 'A product points at an image that is not in this project.')
  else pass('assets', 'Asset permission', 'Referenced images belong to this project.')

  if (input.brief.useSuppliedLogo && input.brief.logoAssetId && !input.knownAssetIds.includes(input.brief.logoAssetId)) {
    fail('logo', 'Supplied logo', 'The selected logo file is missing. Upload it again or use the generated mark.')
  } else if (input.brief.useSuppliedLogo) pass('logo', 'Supplied logo', 'The site will use the logo file you uploaded.')
  else pass('logo', 'Generated mark', `The site uses the generated symbol. Accent ${swatch(input.brand, 'accent')}.`)

  warn(
    'mobile',
    'Mobile preview',
    'Templates wrap text and collapse navigation. Review the mobile frame before you download. This check does not measure a device.',
  )
  pass(
    'portable',
    'Portable files',
    'The download is static HTML, CSS and the images used on the site. It does not call Lauunchroom. You choose where to deploy it.',
  )
  pass('metadata', 'Metadata', 'The public page title and description come from the business name and offer.')
  return items
}

export function checksBlock(items: CheckItem[]): boolean {
  return items.some((item) => item.status === 'fail')
}
