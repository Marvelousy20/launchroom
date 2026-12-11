import { deflateSync } from 'zlib'
import type { Mark } from './domain'
import { hexToRgb } from './color'

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff
  for (let i = 0; i < buffer.length; i++) {
    crc ^= buffer[i]
    for (let bit = 0; bit < 8; bit++) {
      const mask = -(crc & 1)
      crc = (crc >>> 1) ^ (0xedb88320 & mask)
    }
  }
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const name = Buffer.from(type)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])))
  return Buffer.concat([length, name, data, crc])
}

function hit(mark: Mark, x: number, y: number): boolean {
  if (mark.kind === 'circle') {
    const dx = x - mark.cx
    const dy = y - mark.cy
    return dx * dx + dy * dy <= mark.r * mark.r
  }
  if (mark.kind === 'ring') {
    const dx = x - mark.cx
    const dy = y - mark.cy
    const distance = Math.sqrt(dx * dx + dy * dy)
    return Math.abs(distance - mark.r) <= mark.sw / 2
  }
  const radius = Math.min(mark.rx, mark.w / 2, mark.h / 2)
  const left = mark.x
  const top = mark.y
  const right = mark.x + mark.w
  const bottom = mark.y + mark.h
  if (x < left || y < top || x > right || y > bottom) return false
  const corners: [number, number][] = [
    [left + radius, top + radius],
    [right - radius, top + radius],
    [left + radius, bottom - radius],
    [right - radius, bottom - radius],
  ]
  const inCornerZone =
    (x < left + radius && y < top + radius) ||
    (x > right - radius && y < top + radius) ||
    (x < left + radius && y > bottom - radius) ||
    (x > right - radius && y > bottom - radius)
  if (!inCornerZone) return true
  return corners.some(([cx, cy]) => {
    const dx = x - cx
    const dy = y - cy
    return dx * dx + dy * dy <= radius * radius
  })
}

export function renderMarkPng(marks: Mark[], size = 512): Buffer {
  const pixels = Buffer.alloc((size * size) * 4, 0)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const unitX = (x / size) * 100
      const unitY = (y / size) * 100
      let color = ''
      for (const mark of marks) {
        if (hit(mark, unitX, unitY)) color = mark.kind === 'ring' ? mark.stroke : mark.fill
      }
      if (!color) continue
      const { r, g, b } = hexToRgb(color)
      const offset = (y * size + x) * 4
      pixels[offset] = r
      pixels[offset + 1] = g
      pixels[offset + 2] = b
      pixels[offset + 3] = 255
    }
  }
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1)
    raw[row] = 0
    pixels.copy(raw, row + 1, y * size * 4, (y + 1) * size * 4)
  }
  const compressed = deflateSync(raw)
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  return Buffer.concat([signature, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))])
}
