import { readFileSync } from 'node:fs'
import path from 'node:path'
import { swatch } from './brand'
import type { BrandDirection, Brief, SiteDocument, SiteSection } from './domain'
import { TRADEMARK_NOTE } from './domain'
import { brandKitEntries } from './kit'
import { escapeXml, slugify } from './text'
import { zipFiles, type ZipEntry } from './zip'

export type ExportAsset = { id: string; mime: string; data: Buffer }

function extension(mime: string): string {
  if (mime === 'image/png') return 'png'
  if (mime === 'image/webp') return 'webp'
  return 'jpg'
}

function googleFontsHref(brand: BrandDirection): string {
  const names = [...new Set([brand.typography.displayFamily, brand.typography.bodyFamily])]
  const query = names.map((name) => `family=${name.trim().replace(/\s+/g, '+')}:wght@400;500;600`).join('&')
  return `https://fonts.googleapis.com/css2?${query}&display=swap`
}

function pageHref(from: string, to: string): string {
  const target = to === 'home' ? 'index.html' : `${to}/index.html`
  if (from === 'home') return target
  if (from === to) return 'index.html'
  return `../${target}`
}

function rootHref(from: string, file: string): string {
  return from === 'home' ? file : `../${file}`
}

function actionLink(
  site: SiteDocument,
  brief: Brief,
  from: string,
  label: string,
  className: string,
  productName?: string,
): string {
  const text = escapeXml(label)
  if (site.cta.kind === 'whatsapp' && site.cta.whatsappNumber) {
    const message = productName
      ? `Hello ${brief.businessName}, I would like to order ${productName}.`
      : `Hello ${brief.businessName}, I would like to enquire.`
    const href = `https://wa.me/${site.cta.whatsappNumber}?text=${encodeURIComponent(message)}`
    return `<a class="${className}" href="${escapeXml(href)}">${text}</a>`
  }
  if (site.cta.kind === 'booking' && site.cta.bookingUrl) {
    return `<a class="${className}" href="${escapeXml(site.cta.bookingUrl)}">${text}</a>`
  }
  return `<a class="${className}" href="${pageHref(from, 'contact')}#message">${text}</a>`
}

function sectionHtml(
  section: SiteSection,
  site: SiteDocument,
  brief: Brief,
  from: string,
  images: Map<string, string>,
): string {
  if (section.type === 'hero') {
    const kicker = brief.location ? `<p class="cs-kicker">${escapeXml(brief.location)}</p>` : ''
    return `<section class="cs-hero">${kicker}<h1 class="cs-display">${escapeXml(section.headline)}</h1><p>${escapeXml(section.subhead)}</p><div class="cs-actions">${actionLink(site, brief, from, site.cta.label, 'cs-button')}</div></section>`
  }
  if (section.type === 'prose') {
    const paragraphs = section.paragraphs.map((paragraph) => `<p>${escapeXml(paragraph)}</p>`).join('')
    return `<section class="cs-section"><h2 class="cs-display">${escapeXml(section.heading)}</h2><div class="cs-prose">${paragraphs}</div></section>`
  }
  if (section.type === 'points') {
    const items = section.items
      .map(
        (item) =>
          `<article><h3 class="cs-display">${escapeXml(item.title)}</h3><p>${escapeXml(item.body)}</p></article>`,
      )
      .join('')
    return `<section class="cs-section"><h2 class="cs-display">${escapeXml(section.heading)}</h2><div class="cs-points">${items}</div></section>`
  }
  if (section.type === 'catalogue') {
    const products = section.products
      .map((product) => {
        const image = images.get(product.imageAssetId)
        const photo = image
          ? `<img src="${rootHref(from, image)}" alt="${escapeXml(product.name)}" width="120" height="120"/>`
          : ''
        const description = product.description ? `<p>${escapeXml(product.description)}</p>` : ''
        const price = product.price ? `<p class="cs-price">${escapeXml(product.price)}</p>` : ''
        const order =
          site.cta.kind === 'whatsapp'
            ? actionLink(site, brief, from, `Order ${product.name}`, 'cs-button', product.name)
            : ''
        return `<article class="cs-product${photo ? '' : ' no-photo'}">${photo}<div><h3 class="cs-display">${escapeXml(product.name)}</h3>${description}${price}${order}</div></article>`
      })
      .join('')
    return `<section class="cs-section"><h2 class="cs-display">${escapeXml(section.heading)}</h2><p class="cs-prose">${escapeXml(section.intro)}</p><div class="cs-products">${products}</div></section>`
  }
  if (section.type === 'details') {
    const rows = section.rows
      .map(
        (row) =>
          `<div><dt>${escapeXml(row.label)}</dt><dd>${escapeXml(row.value)}</dd></div>`,
      )
      .join('')
    return `<section class="cs-section"><h2 class="cs-display">${escapeXml(section.heading)}</h2><dl class="cs-details">${rows}</dl></section>`
  }
  return `<section class="cs-section" id="message"><h2 class="cs-display">${escapeXml(section.heading)}</h2><p class="cs-prose">${escapeXml(section.intro)}</p><div class="cs-actions">${actionLink(site, brief, from, site.cta.label, 'cs-button')}</div><form class="cs-form" data-contact-form><label>Name<input name="name" autocomplete="name" required/></label><label>Email<input name="email" type="email" autocomplete="email" required/></label><label>Phone, if you want a call back<input name="phone" autocomplete="tel"/></label><label>Message<textarea name="message" required minlength="10"></textarea></label><button class="cs-button" type="submit">Send message</button><p data-contact-status role="status"></p></form></section>`
}

function pageDocument(input: {
  brand: BrandDirection
  brief: Brief
  site: SiteDocument
  pageSlug: string
  images: Map<string, string>
  versionId: string
}): string {
  const page = input.site.pages.find((item) => item.slug === input.pageSlug) ?? input.site.pages[0]
  const from = page.slug
  const logo =
    input.brief.useSuppliedLogo && input.images.has(input.brief.logoAssetId)
      ? `<img src="${rootHref(from, input.images.get(input.brief.logoAssetId)!)}" alt=""/>`
      : input.brand.logos.symbol
  const nav = input.site.navigation
    .map(
      (item) =>
        `<a href="${pageHref(from, item.slug)}"${item.slug === page.slug ? ' aria-current="page"' : ''}>${escapeXml(item.label)}</a>`,
    )
    .join('')
  const sections = page.sections
    .map((section) => sectionHtml(section, input.site, input.brief, from, input.images))
    .join('')
  const cssVars = [
    `--cs-ink:${swatch(input.brand, 'ink')}`,
    `--cs-paper:${swatch(input.brand, 'paper')}`,
    `--cs-accent:${swatch(input.brand, 'accent')}`,
    `--cs-on-accent:${swatch(input.brand, 'onAccent')}`,
    `--cs-muted:${swatch(input.brand, 'muted')}`,
    `--cs-soft:${swatch(input.brand, 'soft')}`,
    `--cs-display:${JSON.stringify(input.brand.typography.displayFamily)}, ${input.brand.typography.displayFallback}`,
    `--cs-body:${JSON.stringify(input.brand.typography.bodyFamily)}, ${input.brand.typography.bodyFallback}`,
  ].join(';')
  return `<!DOCTYPE html>
<html lang="en" data-site-version="${escapeXml(input.versionId)}">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${escapeXml(page.title)} · ${escapeXml(input.brief.businessName)}</title>
<meta name="description" content="${escapeXml(page.description)}"/>
<link rel="stylesheet" href="${googleFontsHref(input.brand)}"/>
<link rel="stylesheet" href="${rootHref(from, 'assets/css/site.css')}"/>
</head>
<body class="customer-site" data-layout="${input.site.style.layout}" data-prices="${input.site.style.priceEmphasis ? 'true' : 'false'}" style="${cssVars}">
<a class="skip" href="#main">Skip to content</a>
<header class="cs-header">
<a class="cs-brand" href="${pageHref(from, 'home')}">${logo}<span class="cs-display">${escapeXml(input.brief.businessName)}</span></a>
<nav class="cs-nav" aria-label="Pages">${nav}</nav>
<details class="cs-menu"><summary>Menu</summary>${nav}</details>
</header>
<main id="main" class="cs-main">${sections}</main>
<footer class="cs-footer"><p>${escapeXml(input.brief.businessName)}</p></footer>
<script src="${rootHref(from, 'site.config.js')}"></script>
<script src="${rootHref(from, 'contact.js')}"></script>
</body>
</html>`
}

const contactScript = `(function () {
  var form = document.querySelector('[data-contact-form]')
  if (!form) return
  var status = form.querySelector('[data-contact-status]')
  form.addEventListener('submit', function (event) {
    event.preventDefault()
    var endpoint = window.SITE_CONFIG && typeof window.SITE_CONFIG.formEndpoint === 'string'
      ? window.SITE_CONFIG.formEndpoint.trim()
      : ''
    if (!endpoint) {
      status.textContent = 'This form is not configured. Set formEndpoint in site.config.js to an https address you control, then try again. Nothing was sent.'
      return
    }
    if (endpoint.indexOf('https://') !== 0) {
      status.textContent = 'formEndpoint must start with https://. Nothing was sent.'
      return
    }
    status.textContent = 'Sending…'
    fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (response) {
        if (!response.ok) throw new Error('The form service responded with ' + response.status + '. The message was not accepted.')
        status.textContent = 'The form service accepted the message.'
        form.reset()
      })
      .catch(function (error) {
        status.textContent = error && error.message ? error.message : 'The message was not accepted.'
      })
  })
})()
`

function stylesheet(): string {
  const base = readFileSync(path.join(process.cwd(), 'components/renderer/customer.css'), 'utf8')
  return `${base}
body { margin: 0; font-family: var(--cs-body); background: var(--cs-paper); color: var(--cs-ink); }
.cs-display { font-family: var(--cs-display); }
.skip { position: absolute; left: 8px; top: 8px; transform: translateY(-140%); background: var(--cs-paper); color: var(--cs-ink); padding: 8px 12px; }
.skip:focus { transform: none; }
`
}

function readme(brief: Brief, brand: BrandDirection, versionLabel: string): string {
  return `Website export for ${brief.businessName}
Version: ${versionLabel}

This folder is a static website. The public pages do not call lauunchroom, and they do not include API keys or account credentials.

What's inside
- index.html and one folder per additional page
- assets/css/site.css
- assets/images/ for photographs and a supplied logo, when the site uses them
- brand/ for the logo files, palette and brand guide
- site.config.js for the contact form
- contact.js, which sends the form only after you configure it
- package.json with no runtime dependencies

Local preview
Open index.html in a browser, or from this folder run:

    npm start

That serves the folder at http://localhost:4173. Subpages use relative links, so a local server is the reliable way to click through.

Deploy it yourself
lauunchroom does not host this website, register a domain, or manage DNS. Upload this folder to any static host you choose, such as Netlify, Cloudflare Pages, GitHub Pages, or an S3-compatible bucket. There is no build step. Point your domain at that host using the host's own instructions.

Contact form
The form does not send until you edit site.config.js:

    window.SITE_CONFIG = { formEndpoint: "https://your-form-service.example/submit" }

Use an https endpoint you control. Until that value is set, the page tells the visitor that nothing was sent. Do not put a secret or API key in this file if the file will be public on the website. WhatsApp and booking buttons already use the destinations saved in the brief and keep working after download.

Fonts
Display: ${brand.typography.displayFamily}
Body: ${brand.typography.bodyFamily}
License: ${brand.typography.license}
The pages load these families from Google Fonts when the visitor is online. ${brand.typography.displayFallback} and ${brand.typography.bodyFallback} are the offline fallbacks. Font files are not included.

${TRADEMARK_NOTE}
`
}

export function websiteEntries(input: {
  brand: BrandDirection
  brief: Brief
  site: SiteDocument
  versionId: string
  versionLabel: string
  assets: ExportAsset[]
}): ZipEntry[] {
  const images = new Map(input.assets.map((asset) => [asset.id, `assets/images/${asset.id}.${extension(asset.mime)}`]))
  const entries: ZipEntry[] = [
    { name: 'README.md', data: Buffer.from(readme(input.brief, input.brand, input.versionLabel)) },
    { name: 'package.json', data: Buffer.from(`${JSON.stringify({
      name: slugify(input.brief.businessName),
      private: true,
      description: 'Static website exported from lauunchroom. Public pages do not call lauunchroom.',
      scripts: { start: 'python3 -m http.server 4173' },
      dependencies: {},
    }, null, 2)}\n`) },
    {
      name: 'site.config.js',
      data: Buffer.from(
        'window.SITE_CONFIG = { formEndpoint: "" }\n// Set formEndpoint to an https URL you control. Leave it empty and the contact form will not send.\n',
      ),
    },
    { name: 'contact.js', data: Buffer.from(contactScript) },
    { name: 'assets/css/site.css', data: Buffer.from(stylesheet()) },
  ]
  for (const page of input.site.pages) {
    const name = page.slug === 'home' ? 'index.html' : `${page.slug}/index.html`
    entries.push({
      name,
      data: Buffer.from(
        pageDocument({
          brand: input.brand,
          brief: input.brief,
          site: input.site,
          pageSlug: page.slug,
          images,
          versionId: input.versionId,
        }),
      ),
    })
  }
  for (const asset of input.assets) {
    entries.push({ name: images.get(asset.id)!, data: asset.data })
  }
  for (const entry of brandKitEntries(input.brand, input.brief)) {
    entries.push({ name: `brand/${entry.name}`, data: entry.data })
  }
  return entries
}

export function websiteZip(input: Parameters<typeof websiteEntries>[0]): Buffer {
  return zipFiles(websiteEntries(input))
}
