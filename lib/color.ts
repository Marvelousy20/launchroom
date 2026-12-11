import { clamp } from './text'

export type HSL = { h: number; s: number; l: number }

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const raw = hex.replace('#', '').trim()
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw
  const num = Number.parseInt(full, 16)
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 }
}

export function rgbToHex(r: number, g: number, b: number): string {
  const channel = (n: number) =>
    clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')
  return `#${channel(r)}${channel(g)}${channel(b)}`.toUpperCase()
}

function linear(channel: number): number {
  const s = channel / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const { r, g, b } = hexToRgb(hex)
    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
  }
  const l1 = luminance(a)
  const l2 = luminance(b)
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1]
  return (hi + 0.05) / (lo + 0.05)
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360
  const c = (1 - Math.abs(2 * l - 1)) * s
  const hp = hue / 60
  const x = c * (1 - Math.abs((hp % 2) - 1))
  let r = 0
  let g = 0
  let b = 0
  if (hp < 1) [r, g, b] = [c, x, 0]
  else if (hp < 2) [r, g, b] = [x, c, 0]
  else if (hp < 3) [r, g, b] = [0, c, x]
  else if (hp < 4) [r, g, b] = [0, x, c]
  else if (hp < 5) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]
  const m = l - c / 2
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255)
}

export function hexToHsl(hex: string): HSL {
  const { r, g, b } = hexToRgb(hex)
  const R = r / 255
  const G = g / 255
  const B = b / 255
  const max = Math.max(R, G, B)
  const min = Math.min(R, G, B)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return { h: 0, s: 0, l }
  const s = d / (1 - Math.abs(2 * l - 1))
  let h = 0
  if (max === R) h = 60 * (((G - B) / d) % 6)
  else if (max === G) h = 60 * ((B - R) / d + 2)
  else h = 60 * ((R - G) / d + 4)
  if (h < 0) h += 360
  return { h, s, l }
}

export function moveHue(h: number, target: number, amount: number): number {
  let delta = ((target - h + 540) % 360) - 180
  if (Math.abs(delta) > amount) delta = Math.sign(delta) * amount
  return (h + delta + 360) % 360
}

export function onColor(background: string): string {
  const white = contrast(background, '#FFFFFF')
  const ink = contrast(background, '#1A1714')
  return white >= ink ? '#FFFFFF' : '#1A1714'
}

export function withMinContrast(background: string, foreground: string, min = 4.5): string {
  if (contrast(background, foreground) >= min) return foreground
  const start = hexToHsl(foreground)
  const darken = contrast(background, '#000000') >= contrast(background, '#FFFFFF')
  let lightness = start.l
  for (let step = 0; step < 24; step++) {
    lightness = darken ? Math.max(0, lightness - 0.035) : Math.min(1, lightness + 0.035)
    foreground = hslToHex(start.h, start.s, lightness)
    if (contrast(background, foreground) >= min) return foreground
  }
  return darken ? '#141210' : '#FFFCF8'
}
