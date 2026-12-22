/**
 * Writes a tiny blank font whose letters are all five times wider than normal. The checker puts it
 * after a page's own fonts and measures: five times wider means none of them has that letter.
 *
 *   node tools/make-probe-font.mjs     prints the font as base64, for PROBE_FONT in core/checker.js
 */
const UNITS = 1000
const ADVANCE = 5000
const ranges = [[0x41, 0x5a], [0x61, 0x7a], [0x621, 0x63a], [0x641, 0x64a], [0x66e, 0x6d3]]

const u16 = (...n) => n.flatMap((v) => [(v >> 8) & 255, v & 255])
const u32 = (...n) => n.flatMap((v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255])
const letters = ranges.reduce((sum, [a, b]) => sum + b - a + 1, 0)
const glyphs = letters + 1

const groups = []
let next = 1
for (const [a, b] of ranges) {
  groups.push(...u32(a, b, next))
  next += b - a + 1
}
const name = [...'CheckProbe'].flatMap((c) => u16(c.charCodeAt(0)))
const nameIds = [1, 2, 3, 4, 6]

const tables = {
  'OS/2': [
    ...u16(4, ADVANCE, 400, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 300, 0),
    ...Array(10).fill(0), ...u32(0, 0, 0, 0), ...[78, 65, 70, 68],
    ...u16(0x40, 0x41, 0x6d3, 800, -200 & 0xffff, 0, 800, 200), ...u32(1, 0), ...u16(500, 700, 0, 0x20, 1),
  ],
  cmap: [...u16(0, 1, 3, 10), ...u32(12), ...u16(12, 0), ...u32(16 + groups.length, 0, groups.length / 12), ...groups],
  glyf: [0, 0],
  head: [
    ...u32(0x10000, 0x10000, 0, 0x5f0f3cf5), ...u16(3, UNITS), ...u32(0, 0, 0, 0), ...u16(0, 0, 0, 0, 0, 8, 2, 0, 0),
  ],
  hhea: [...u32(0x10000), ...u16(800, -200 & 0xffff, 0, ADVANCE, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1)],
  hmtx: [...u16(ADVANCE, 0), ...Array(letters).fill(0).flatMap(() => [0, 0])],
  loca: Array((glyphs + 1) * 2).fill(0),
  maxp: [...u32(0x10000), ...u16(glyphs, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0)],
  name: [
    ...u16(0, nameIds.length, 6 + nameIds.length * 12),
    ...nameIds.flatMap((id) => u16(3, 1, 0x409, id, name.length, 0)), ...name,
  ],
  post: [...u32(0x30000, 0), ...u16(0, 0), ...u32(0, 0, 0, 0, 0)],
}

const sum = (bytes) => {
  let total = 0
  for (let i = 0; i < bytes.length; i += 4) {
    total = (total + (((bytes[i] ?? 0) << 24) | ((bytes[i + 1] ?? 0) << 16) | ((bytes[i + 2] ?? 0) << 8) | (bytes[i + 3] ?? 0))) >>> 0
  }
  return total
}
const pad = (bytes) => [...bytes, ...Array((4 - (bytes.length % 4)) % 4).fill(0)]

const tags = Object.keys(tables)
let offset = 12 + tags.length * 16
const directory = []
const bodies = []
for (const tag of tags) {
  const data = tables[tag]
  directory.push(...[...tag].map((c) => c.charCodeAt(0)), ...u32(sum(data), offset, data.length))
  const padded = pad(data)
  bodies.push(...padded)
  offset += padded.length
}
const power = Math.floor(Math.log2(tags.length))
const search = 16 * 2 ** power
const font = [...u32(0x10000), ...u16(tags.length, search, power, tags.length * 16 - search), ...directory, ...bodies]

const headStart = 12 + tags.length * 16 + tags.slice(0, tags.indexOf('head')).reduce((n, t) => n + pad(tables[t]).length, 0)
font.splice(headStart + 8, 4, ...u32((0xb1b0afba - sum(font)) >>> 0))
console.log(Buffer.from(font).toString('base64'))
