import { contrast, hslToHex, moveHue, onColor, withMinContrast } from './color'
import type { BrandDirection, Brief, Mark, Pairing, Swatch, Tone } from './domain'
import { TRADEMARK_NOTE } from './domain'
import { briefCorpus } from './brief'
import { clamp, ensurePeriod, escapeXml, hashString, monogram } from './text'

const TONE_HUE: Record<Tone, number> = {
  Warm: 18,
  Calm: 198,
  Bold: 354,
  Plain: 28,
  Formal: 222,
  Luxury: 38,
}

const PAIRS: Record<
  Tone,
  BrandDirection['typography']
> = {
  Warm: {
    pairId: 'literata',
    displayFamily: 'Literata',
    displayFallback: 'Georgia, serif',
    bodyFamily: 'Nunito Sans',
    bodyFallback: 'sans-serif',
    license: 'SIL Open Font License 1.1',
    source: 'Self-hosted through the site renderer. Font files are not included in the brand kit.',
  },
  Calm: {
    pairId: 'newsreader',
    displayFamily: 'Newsreader',
    displayFallback: 'Georgia, serif',
    bodyFamily: 'Outfit',
    bodyFallback: 'sans-serif',
    license: 'SIL Open Font License 1.1',
    source: 'Self-hosted through the site renderer. Font files are not included in the brand kit.',
  },
  Bold: {
    pairId: 'syne',
    displayFamily: 'Syne',
    displayFallback: 'Futura, Trebuchet MS, sans-serif',
    bodyFamily: 'DM Sans',
    bodyFallback: 'sans-serif',
    license: 'SIL Open Font License 1.1',
    source: 'Self-hosted through the site renderer. Font files are not included in the brand kit.',
  },
  Plain: {
    pairId: 'newsreader',
    displayFamily: 'Newsreader',
    displayFallback: 'Georgia, serif',
    bodyFamily: 'Outfit',
    bodyFallback: 'sans-serif',
    license: 'SIL Open Font License 1.1',
    source: 'Self-hosted through the site renderer. Font files are not included in the brand kit.',
  },
  Formal: {
    pairId: 'baskerville',
    displayFamily: 'Libre Baskerville',
    displayFallback: 'Georgia, serif',
    bodyFamily: 'Karla',
    bodyFallback: 'sans-serif',
    license: 'SIL Open Font License 1.1',
    source: 'Self-hosted through the site renderer. Font files are not included in the brand kit.',
  },
  Luxury: {
    pairId: 'fraunces',
    displayFamily: 'Fraunces',
    displayFallback: 'Georgia, serif',
    bodyFamily: 'Source Sans 3',
    bodyFallback: 'sans-serif',
    license: 'SIL Open Font License 1.1',
    source: 'Self-hosted through the site renderer. Font files are not included in the brand kit.',
  },
}

export function pagePlanFor(brief: Brief): BrandDirection['pagePlan'] {
  const plan: BrandDirection['pagePlan'] = [
    { slug: 'home', title: 'Home', purpose: 'State the offer and the action you chose.' },
  ]
  if (brief.products.length > 0) {
    plan.push({ slug: 'products', title: 'Products', purpose: 'List only the products, prices and photos you supplied.' })
  }
  if (brief.services.length > 0) {
    plan.push({ slug: 'services', title: 'Services', purpose: 'List only the services you named.' })
  }
  plan.push(
    { slug: 'about', title: 'About', purpose: 'Repeat the facts you approved, without added claims.' },
    { slug: 'contact', title: 'Contact', purpose: 'Give visitors the contact path you supplied.' },
  )
  return plan
}

function saturationFor(tone: Tone): number {
  if (tone === 'Plain') return 0.18
  if (tone === 'Luxury') return 0.38
  if (tone === 'Formal') return 0.34
  if (tone === 'Bold') return 0.68
  return 0.58
}

function lightnessFor(tone: Tone): number {
  if (tone === 'Bold') return 0.38
  if (tone === 'Luxury') return 0.4
  return 0.42
}

export function buildMarks(name: string, edition: number, accent: string, paper: string, ink: string): Mark[] {
  const variant = (hashString(`${name}:${edition}`) + edition) % 4
  if (variant === 0) {
    return [
      { kind: 'rect', x: 8, y: 8, w: 84, h: 84, rx: 24, fill: accent },
      { kind: 'rect', x: 46, y: 22, w: 8, h: 56, rx: 4, fill: paper },
      { kind: 'circle', cx: 38, cy: 50, r: 10, fill: paper },
    ]
  }
  if (variant === 1) {
    return [
      { kind: 'circle', cx: 50, cy: 50, r: 42, fill: accent },
      { kind: 'circle', cx: 62, cy: 40, r: 16, fill: paper },
      { kind: 'rect', x: 30, y: 58, w: 22, h: 8, rx: 4, fill: ink },
    ]
  }
  if (variant === 2) {
    return [
      { kind: 'rect', x: 14, y: 14, w: 72, h: 72, rx: 8, fill: ink },
      { kind: 'circle', cx: 50, cy: 50, r: 22, fill: accent },
      { kind: 'circle', cx: 50, cy: 50, r: 8, fill: paper },
    ]
  }
  return [
    { kind: 'rect', x: 10, y: 18, w: 80, h: 64, rx: 32, fill: accent },
    { kind: 'ring', cx: 50, cy: 50, r: 16, stroke: paper, sw: 6 },
    { kind: 'rect', x: 44, y: 30, w: 12, h: 12, rx: 2, fill: paper },
  ]
}

function markSvg(mark: Mark): string {
  if (mark.kind === 'rect') {
    return `<rect x="${mark.x}" y="${mark.y}" width="${mark.w}" height="${mark.h}" rx="${mark.rx}" fill="${mark.fill}"/>`
  }
  if (mark.kind === 'circle') {
    return `<circle cx="${mark.cx}" cy="${mark.cy}" r="${mark.r}" fill="${mark.fill}"/>`
  }
  return `<circle cx="${mark.cx}" cy="${mark.cy}" r="${mark.r}" fill="none" stroke="${mark.stroke}" stroke-width="${mark.sw}"/>`
}

export function symbolSvg(marks: Mark[]): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img">${marks.map(markSvg).join('')}</svg>`
}

function wordmarkSvg(name: string, marks: Mark[], ink: string, paper: string, reversed: boolean): string {
  const size = name.length > 22 ? 28 : name.length > 16 ? 36 : name.length > 11 ? 46 : 58
  const width = Math.round(Math.max(460, 168 + name.length * size * 0.62))
  const background = reversed
    ? `<rect width="${width}" height="160" fill="${ink}"/>`
    : `<rect width="${width}" height="160" fill="${paper}"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 160" role="img">${background}<g transform="translate(24 30) scale(1)">${symbolSvg(marks).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g><text x="148" y="98" fill="${reversed ? paper : ink}" font-family="Georgia, 'Times New Roman', serif" font-size="${size}">${escapeXml(name)}</text></svg>`
}

function monogramSvg(name: string, accent: string, paper: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img"><rect width="100" height="100" rx="24" fill="${accent}"/><text x="50" y="62" text-anchor="middle" fill="${paper}" font-family="Georgia, 'Times New Roman', serif" font-size="36">${escapeXml(monogram(name))}</text></svg>`
}

function pairingsFor(ink: string, paper: string, muted: string, accent: string, onAccent: string, soft: string): Pairing[] {
  const make = (background: string, foreground: string): Pairing => {
    const ratio = Math.round(contrast(background, foreground) * 100) / 100
    return { background, foreground, contrast: ratio, pass: ratio >= 4.5 }
  }
  return [
    make(paper, ink),
    make(paper, muted),
    make(accent, onAccent),
    make(soft, ink),
  ]
}

export function paintBrand(brand: BrandDirection, h: number, s: number, l: number): BrandDirection {
  const accent = hslToHex(h, clamp(s, 0.12, 0.78), clamp(l, 0.32, 0.52))
  const paper = hslToHex(h, Math.min(0.35, s * 0.45), 0.97)
  let ink = hslToHex(h, Math.min(0.2, s), 0.14)
  let muted = hslToHex(h, Math.min(0.12, s), 0.36)
  ink = withMinContrast(paper, ink, 7)
  muted = withMinContrast(paper, muted, 4.5)
  const onAccent = withMinContrast(accent, onColor(accent), 4.5)
  let softLight = 0.86
  while (contrast(hslToHex(h, Math.min(0.42, s * 0.7), softLight), ink) < 4.5 && softLight < 0.96) {
    softLight += 0.02
  }
  const safeSoft = hslToHex(h, Math.min(0.42, s * 0.7), softLight)
  const marks = buildMarks(brand.name, brand.markEdition, accent, paper, ink)
  const palette: Swatch[] = [
    { name: 'Ink', hex: ink, role: 'ink' },
    { name: 'Paper', hex: paper, role: 'paper' },
    { name: 'Accent', hex: accent, role: 'accent' },
    { name: 'On accent', hex: onAccent, role: 'onAccent' },
    { name: 'Muted', hex: muted, role: 'muted' },
    { name: 'Soft', hex: safeSoft, role: 'soft' },
  ]
  const inkHex = palette.find((swatch) => swatch.role === 'ink')!.hex
  return {
    ...brand,
    accent: { h, s: clamp(s, 0.12, 0.78), l: clamp(l, 0.32, 0.52) },
    palette,
    pairings: pairingsFor(inkHex, paper, muted, accent, onAccent, safeSoft),
    marks,
    logos: {
      symbol: symbolSvg(marks),
      primary: wordmarkSvg(brand.name, marks, inkHex, paper, false),
      reversed: wordmarkSvg(brand.name, marks, inkHex, paper, true),
      monogram: monogramSvg(brand.name, accent, onAccent),
    },
  }
}

export function swatch(brand: BrandDirection, role: string): string {
  return brand.palette.find((item) => item.role === role)?.hex ?? '#111111'
}

export function generateBrand(brief: Brief, edition = 0): BrandDirection {
  const tone = (brief.tone || 'Warm') as Tone
  const offset = (hashString(brief.businessName || brief.offer) % 19) - 9
  const hue = (TONE_HUE[tone] + offset + 360) % 360
  const base: BrandDirection = {
    name: brief.businessName,
    rationale: `${brief.businessName} uses a ${tone.toLowerCase()} palette and ${PAIRS[tone].displayFamily} with ${PAIRS[tone].bodyFamily}. The offer, audience and tone come from the brief you approved. Reference links are kept as notes and are not copied. ${TRADEMARK_NOTE}`,
    headline: brief.businessName,
    subhead: ensurePeriod(brief.offer),
    tone,
    toneNotes: brief.toneNotes,
    accent: { h: hue, s: saturationFor(tone), l: lightnessFor(tone) },
    markEdition: edition,
    palette: [],
    pairings: [],
    typography: PAIRS[tone],
    logos: { primary: '', reversed: '', symbol: '', monogram: '' },
    marks: [],
    pagePlan: pagePlanFor(brief),
    trademarkNote: TRADEMARK_NOTE,
  }
  return paintBrand(base, hue, saturationFor(tone), lightnessFor(tone))
}

export function shiftBrand(brand: BrandDirection, mode: 'warmer' | 'cooler' | 'bolder' | 'quieter' | 'new_mark'): BrandDirection {
  const next = { ...brand, markEdition: mode === 'new_mark' ? brand.markEdition + 1 : brand.markEdition }
  let { h, s, l } = brand.accent
  if (mode === 'warmer') {
    h = moveHue(h, 22, 28)
    s = clamp(s + 0.06, 0.12, 0.78)
  } else if (mode === 'cooler') {
    h = moveHue(h, 206, 28)
    s = clamp(s + 0.02, 0.12, 0.72)
  } else if (mode === 'bolder') {
    s = clamp(s + 0.12, 0.12, 0.8)
    l = clamp(l - 0.04, 0.32, 0.52)
  } else if (mode === 'quieter') {
    s = clamp(s - 0.14, 0.1, 0.78)
    l = clamp(l + 0.04, 0.32, 0.52)
  }
  const painted = paintBrand(next, h, s, l)
  const change =
    mode === 'warmer'
      ? 'The accent moves toward a warmer hue. Text colours are kept at WCAG AA contrast.'
      : mode === 'cooler'
        ? 'The accent moves toward a cooler hue. Text colours are kept at WCAG AA contrast.'
        : mode === 'bolder'
          ? 'The accent is more saturated. Text colours are kept at WCAG AA contrast.'
          : mode === 'quieter'
            ? 'The accent is quieter. Text colours are kept at WCAG AA contrast.'
            : 'The symbol is a new geometric mark from the same palette. It does not copy a reference.'
  return { ...painted, rationale: `${change} ${painted.rationale}` }
}

export function phraseInBrief(brief: Brief, phrase: string): boolean {
  const needle = phrase.trim().toLowerCase()
  if (needle.length < 2) return false
  return briefCorpus(brief).includes(needle)
}

export function readableAccent(brand: BrandDirection): boolean {
  return brand.pairings.every((pairing) => pairing.pass)
}
