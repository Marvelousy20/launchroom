import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { generateBrand, swatch } from './brand'
import { extractBrief } from './brief'
import { checksBlock, runChecks } from './checks'
import { hexToHsl } from './color'
import { missingFields } from './domain'
import { websiteZip } from './export-site'
import { brandKitZip } from './kit'
import { hashPassword, readSessionToken, signSession, verifyPassword } from './password'
import { applyCommand, generateSite, parseRevision, siteHasInventedPrice } from './site'

const SAMPLE =
  "My business is Ada's Clay in Abeokuta. We sell handmade bowls and cups. Customers are people setting up their kitchens. They should order on WhatsApp at +2348012345678. A bowl is ₦8000 and a cup is ₦4500. Tone should be warm. We are slower and handmade, not factory."

test('extracts a brief without inventing a price', () => {
  const brief = extractBrief(SAMPLE)
  assert.equal(brief.businessName, "Ada's Clay")
  assert.equal(brief.location, 'Abeokuta')
  assert.equal(brief.offer, 'handmade bowls and cups')
  assert.equal(brief.audience, 'people setting up their kitchens')
  assert.equal(brief.conversion, 'whatsapp')
  assert.equal(brief.whatsappNumber, '2348012345678')
  assert.equal(brief.tone, 'Warm')
  assert.match(brief.differentiators, /not factory/)
  assert.deepEqual(
    brief.products.map((product) => [product.name, product.price]),
    [
      ['Bowl', '₦8000'],
      ['Cup', '₦4500'],
    ],
  )
  assert.deepEqual(missingFields(brief), [])
})

test('brand and site stay inside the supplied facts', () => {
  const brief = extractBrief(SAMPLE)
  const brand = generateBrand(brief)
  const site = generateSite(brief, brand)
  assert.equal(brand.headline, "Ada's Clay")
  assert.equal(siteHasInventedPrice(brief, site), false)
  assert.ok(brand.logos.symbol.includes('<svg'))
  assert.ok(brand.pairings.every((pairing) => pairing.pass))
  assert.ok(site.pages.some((page) => page.slug === 'about'))
  assert.ok(site.pages.some((page) => page.slug === 'contact'))
  const home = JSON.stringify(site)
  assert.equal(home.includes('award'), false)
  assert.equal(home.includes('550'), false)
})

test('warmer shifts the accent and an unknown product asks a question', () => {
  const brief = extractBrief(SAMPLE)
  const brand = generateBrand(brief)
  const site = generateSite(brief, brand)
  const before = hexToHsl(swatch(brand, 'accent')).h
  const warmer = applyCommand({ type: 'warmer' }, brief, brand, site)
  assert.equal(warmer.ok, true)
  if (!warmer.ok) return
  const after = hexToHsl(swatch(warmer.brand, 'accent')).h
  assert.notEqual(swatch(brand, 'accent'), swatch(warmer.brand, 'accent'))
  const distance = (hue: number) => Math.abs(((hue - 22 + 540) % 360) - 180)
  assert.ok(distance(after) <= distance(before) + 0.01)
  const parsed = parseRevision('Move my bestsellers to the top', brief)
  assert.equal(parsed.kind, 'command')
  if (parsed.kind !== 'command') return
  const moved = applyCommand(parsed.command, brief, brand, site)
  assert.equal(moved.ok, false)
  if (moved.ok) return
  assert.match(moved.question, /Which product/)
})

test('a named product can move and prices can be emphasised', () => {
  const brief = extractBrief(SAMPLE)
  const brand = generateBrand(brief)
  const site = generateSite(brief, brand)
  const parsed = parseRevision('Move bowls to the top', brief)
  assert.equal(parsed.kind, 'command')
  if (parsed.kind !== 'command') return
  const moved = applyCommand(parsed.command, brief, brand, site)
  assert.equal(moved.ok, true)
  if (!moved.ok || !moved.site) return
  const catalogue = moved.site.pages
    .flatMap((page) => page.sections)
    .find((section) => section.type === 'catalogue')
  assert.ok(catalogue && catalogue.type === 'catalogue')
  if (!catalogue || catalogue.type !== 'catalogue') return
  assert.equal(catalogue.products[0].name, 'Bowl')
  const priced = applyCommand({ type: 'price' }, brief, brand, moved.site)
  assert.equal(priced.ok, true)
  if (!priced.ok || !priced.site) return
  assert.equal(priced.site.style.priceEmphasis, true)
})

test('launch checks block a whatsapp site without a number', () => {
  const brief = extractBrief(SAMPLE)
  brief.whatsappNumber = ''
  brief.products = brief.products.map((product) => ({ ...product, imageAssetId: '' }))
  const brand = generateBrand(brief)
  const site = generateSite({ ...brief, whatsappNumber: '' }, brand)
  site.cta.whatsappNumber = ''
  const items = runChecks({
    brief,
    brand,
    site,
    siteVersionId: 'v1',
    approvedSiteVersionId: 'v1',
    publishingOpen: true,
    knownAssetIds: [],
  })
  assert.equal(checksBlock(items), true)
  assert.ok(items.some((item) => item.id === 'whatsapp' && item.status === 'fail'))
  assert.ok(items.some((item) => item.id === 'photos' && item.status === 'fail'))
})

test('brand kit zip contains svg and png', () => {
  const brief = extractBrief(SAMPLE)
  const brand = generateBrand(brief)
  const zip = brandKitZip(brand, brief)
  assert.equal(zip.subarray(0, 2).toString(), 'PK')
  const dir = mkdtempSync(join(tmpdir(), 'lr-kit-'))
  const file = join(dir, 'kit.zip')
  writeFileSync(file, zip)
  const listing = execFileSync('unzip', ['-l', file], { encoding: 'utf8' })
  assert.match(listing, /logos\/symbol\.svg/)
  assert.match(listing, /logos\/symbol\.png/)
  execFileSync('unzip', ['-t', file])
  const png = execFileSync('unzip', ['-p', file, 'logos/symbol.png'])
  assert.equal(png.subarray(0, 4).toString('hex'), '89504e47')
  const svg = execFileSync('unzip', ['-p', file, 'logos/symbol.svg'], { encoding: 'utf8' })
  assert.match(svg, /<svg/)
})

test('website export is static and does not include secrets', () => {
  const brief = extractBrief(SAMPLE)
  brief.allowProductsWithoutPhotos = true
  const brand = generateBrand(brief)
  const site = generateSite(brief, brand)
  const zip = websiteZip({ brand, brief, site, versionId: 'v1', versionLabel: '1', assets: [] })
  const dir = mkdtempSync(join(tmpdir(), 'lr-site-'))
  const file = join(dir, 'site.zip')
  writeFileSync(file, zip)
  execFileSync('unzip', ['-t', file])
  const listing = execFileSync('unzip', ['-l', file], { encoding: 'utf8' })
  assert.match(listing, /index\.html/)
  assert.match(listing, /README\.md/)
  assert.match(listing, /site\.config\.js/)
  assert.match(listing, /contact\.js/)
  assert.match(listing, /package\.json/)
  assert.match(listing, /brand\/logos\/symbol\.svg/)
  const html = execFileSync('unzip', ['-p', file, 'index.html'], { encoding: 'utf8' })
  assert.match(html, /wa\.me\/2348012345678/)
  const products = execFileSync('unzip', ['-p', file, 'products/index.html'], { encoding: 'utf8' })
  assert.match(products, /8000/)
  assert.doesNotMatch(html, /SESSION_SECRET|sk-/)
  const script = execFileSync('unzip', ['-p', file, 'contact.js'], { encoding: 'utf8' })
  assert.match(script, /Nothing was sent/)
  const config = execFileSync('unzip', ['-p', file, 'site.config.js'], { encoding: 'utf8' })
  assert.match(config, /formEndpoint: ""/)
})

test('password and session round-trip', async () => {
  const hash = await hashPassword('correct-horse')
  assert.equal(await verifyPassword('correct-horse', hash), true)
  assert.equal(await verifyPassword('wrong-horse', hash), false)
  const secret = 'x'.repeat(32)
  const token = signSession('user_1', secret, 1_000)
  assert.deepEqual(readSessionToken(token, secret, 1_000), { userId: 'user_1' })
  assert.equal(readSessionToken(token, 'y'.repeat(32), 1_000), null)
  assert.equal(readSessionToken(token, secret, 1_000 + 1000 * 60 * 60 * 24 * 40), null)
})
