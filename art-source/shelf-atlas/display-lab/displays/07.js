// Display 07: Compact playset steps. A wide five-level riser (floor deck + four broad steps, like bleachers):
// big landscape playset boxes on the deck, mid cartons and window boxes in the lower steps, small blister cards
// and collector cards on the top. Price strips run along each step edge; stepped side panels close the ends.
import { POOLS } from '../lab/items.js'
export const title = 'Compact playset steps'
export const note = 'bleacher riser: large boxes on the floor deck, mid boxes on the steps, small cards on top'

const D = '05-dolls/'
// Crops (source pixels): trimmed to the package rectangle.
const P = {
  castle: { img: D + '04-1.webp', crop: [2, 0, 462, 350], side: '#e48fb6' },          // Dream Castle box front
  gymA: { img: D + '05-1.webp', crop: [0, 0, 304, 350], side: '#7fb2d9' },            // Gymkhana Set (US-style art)
  gymB: { img: D + '05-2.webp', crop: [3, 3, 299, 344], side: '#6fa6d4' },            // Gymkhana Set (UK box)
  sindy: { img: D + '25-1.webp', crop: [0, 0, 1521, 1340], side: '#e9d23a' },         // Sindy La-Z-Boy carton panel
  milky: { img: D + '36-1.webp', crop: [4, 4, 358, 344], side: '#f1c6d6' },           // Oshare na Pony window box
  locket: { img: D + '06-1.webp', crop: [4, 4, 262, 342], side: '#e46aa6' },          // Liddle Kiddles locket blister
  dome: { img: D + '08-1.webp', crop: [6, 6, 192, 340], side: '#c74c8f' },            // Krystal Princess dome blister
  cardA: { img: D + '36-2.webp', crop: [6, 6, 229, 338], side: '#f4f1f4' },           // Oshare fashion card
  cardB: { img: D + '36-3.webp', crop: [6, 6, 231, 338], side: '#f4f1f4' },
  jill: { img: D + '26-1.webp', crop: [487, 255, 841, 553], side: '#c98d3e' },        // Jill-in-a-Box star lid, on the front face
}

const WOOD = '#cdb48e', WOOD_D = '#a88f6a', FASCIA = '#e9e0cf', TRIM = '#8c7a62', BACK = '#ddd2bf', KICK = '#5e5448'
const X0 = -2.73, X1 = 2.73
// Levels: deck + 4 steps. zf = front edge, zb = back edge, top = tread height.
const LV = [{ top: 0.12, zf: 1.42, zb: 0.55 }]
for (let k = 1; k <= 4; k++) LV.push({ top: 0.12 + 0.30 * k, zf: 0.55 - 0.55 * (k - 1), zb: 0.55 - 0.55 * k })

export function build(api) {
  // Wide parts are built from segments so each stays a simple slab.
  const slab = (o, seg = 1.1) => {
    const n = Math.ceil((o.x1 - o.x0) / seg), w = (o.x1 - o.x0) / n
    for (let i = 0; i < n; i++) api.box({ ...o, x: o.x0 + w * (i + 0.5), w })
  }
  // ---- fixture ----
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) api.shadow({ x: -2.45 + i * 0.98, z: -1.25 + j * 1.05, w: 1.0, d: 1.07, strength: 0.3 })
  LV.forEach((L, k) => {
    const d = L.zf - L.zb, zc = (L.zf + L.zb) / 2, seg = k ? 1.1 : 0.4
    slab({ x0: X0, x1: X1, y: 0, z: zc, h: L.top, d, color: k ? WOOD : WOOD_D })
    // fascia on the riser front, toe kick on the deck
    if (k === 0) slab({ x0: X0, x1: X1, y: 0, z: L.zf + 0.005, h: 0.05, d: 0.01, color: KICK }, seg)
    else slab({ x0: X0, x1: X1, y: L.top - 0.3, z: L.zf + 0.004, h: 0.3, d: 0.008, color: FASCIA })
    // front lip (clear-ish edge rail) on each tread
    slab({ x0: X0, x1: X1, y: L.top, z: L.zf - 0.012, h: k ? 0.046 : 0.028, d: 0.016, color: TRIM }, seg)
    // stepped side panels
    const parts = d > 0.58 ? 2 : 1
    for (const s of [-1, 1]) for (let p = 0; p < parts; p++) api.box({ x: s * 2.76, y: 0, z: L.zb + d * (p + 0.5) / parts, w: 0.05, h: L.top + 0.1, d: d / parts, color: TRIM })
  })
  // back wall, side returns and header
  slab({ x0: X0 - 0.06, x1: X1 + 0.06, y: 0, z: -1.72, h: 2.34, d: 0.08, color: BACK }, 1.4)
  for (const s of [-1, 1]) {
    api.box({ x: s * 2.76, y: 0, z: -1.45, w: 0.05, h: 2.34, d: 0.5, color: TRIM })
    api.label({ text: s < 0 ? 'PLAYSETS' : 'DOLL HOMES', x: s * 2.79, y: 1.62, z: -1.45, w: 0.5, h: 0.08, ry: s * 90, bold: true, bg: '#f4ecdc' })
  }
  slab({ x0: X0 - 0.08, x1: X1 + 0.08, y: 2.34, z: -1.68, h: 0.32, d: 0.14, color: '#b2563f' }, 1.4)
  ;[['COMPACT PLAYSETS', -1.75], ['LOCKETS & DOMES', 0], ['DOLL FURNITURE', 1.75]].forEach(([text, x]) =>
    api.label({ text, x, y: 2.4, z: -1.605, w: 1.6, h: 0.2, bg: '#b2563f', fg: '#fbf3e4', bold: true }))
  // backboard: product posters and a range sign above the top step
  api.card({ img: D + '04-2.webp', crop: [0, 0, 285, 350], x: -2.1, y: 1.66, z: -1.675, w: 0.5 })
  api.label({ text: 'Collect every pony', x: -0.95, y: 2.0, z: -1.675, w: 0.9, h: 0.12, bg: '#e48fb6', fg: '#fff', bold: true })
  api.label({ text: 'Ponies, lockets & dolls: one step at a time', x: 0.45, y: 2.12, z: -1.675, w: 1.5, h: 0.1, bg: '#f6efe2' })
  api.label({ text: 'Large sets on the floor, small treasures up top', x: 0.45, y: 1.97, z: -1.675, w: 1.5, h: 0.08, bg: '#f6efe2', fg: '#6a5f52' })
  api.card({ img: D + '25-2.webp', crop: [112, 261, 1380, 2238], x: 1.55, y: 1.68, z: -1.675, w: 0.36 })
  api.card({ img: D + '38-2.webp', crop: [80, 60, 450, 940], x: 2.2, y: 1.68, z: -1.675, w: 0.27 })
  api.card({ img: D + '26-6.webp', crop: [0, 0, 470, 275], x: 2.2, y: 1.46, z: -1.675, w: 0.3 })

  // ---- products ----
  let facings = 0
  // One row on level L: groups [{p, n, w, d, deep, gap}] laid left to right, centered; price strip per group.
  const row = (L, groups, opt = {}) => {
    const gap = opt.gap ?? 0.04
    const total = groups.reduce((s, g) => s + g.n * g.w + (g.n - 1) * gap, 0) + (groups.length - 1) * (opt.gg ?? 0.1)
    let x = -total / 2
    const zFront = L.zf - (opt.inset ?? 0.035)
    for (const g of groups) {
      const gx0 = x
      for (let i = 0; i < g.n; i++) {
        const cx = x + g.w / 2
        for (let r = 0; r < g.deep; r++) {
          const z = zFront - g.d / 2 - r * (g.d + 0.012), j = (api.rand() - 0.5) * 0.012
          const o = { ...g.p, x: cx + j, y: L.top, z, w: g.w, d: g.d, rx: g.rx || 0 }
          if (g.h) o.h = g.h
          if (g.top) o.face = 'top'  // star lid on top; d = w un-skews the photographed lid
          api.pack(o); facings++
        }
        api.shadow({ x: cx, y: L.top + 0.003, z: zFront - (g.deep * (g.d + 0.012)) / 2, w: g.w + 0.04, d: g.deep * (g.d + 0.012) + 0.03, strength: 0.4 })
        if (g.price && L.top < 0.2) api.label({ text: g.price, x: cx, y: 0.055, z: L.zf + 0.012, w: Math.min(g.w, 0.36), h: 0.05, bg: '#fffaf0' })
        x += g.w + gap
      }
      const gw = x - gap - gx0
      if (g.price && L.top > 0.2) api.label({ text: g.price, x: gx0 + gw / 2, w: Math.min(gw, 1.2), h: 0.038, bg: '#fffaf0', y: L.top + 0.004, z: L.zf - 0.002 })
      x += (opt.gg ?? 0.1) - gap
    }
  }
  const [deck, s1, s2, s3, s4] = LV
  // Floor deck: large landscape playsets, rows deep.
  row(deck, [
    { p: P.gymB, n: 2, w: 0.34, d: 0.09, deep: 4, price: 'Gymkhana $12.99' },
    { p: P.castle, n: 4, w: 0.6, d: 0.15, deep: 3, price: 'Dream Castle $24.99' },
    { p: P.gymA, n: 2, w: 0.34, d: 0.09, deep: 4, price: 'Gymkhana $12.99' },
  ], { gap: 0.05, gg: 0.08, inset: 0.06 })
  // Step 1: furniture cartons and Japanese window boxes.
  row(s1, [
    { p: P.sindy, n: 4, w: 0.3, d: 0.13, deep: 3, price: 'Sindy La-Z-Boy chair  $6.99' },
    { p: P.milky, n: 8, w: 0.28, d: 0.1, deep: 4, price: 'Oshare na Pony "Milky"  ¥1800 / $9.99' },
    { p: P.sindy, n: 4, w: 0.3, d: 0.13, deep: 3, price: 'Sindy La-Z-Boy chair  $6.99' },
  ], { gap: 0.035, gg: 0.07 })
  // Step 2: dome blisters flanking wooden Jill-in-a-Box cubes (star lid turned to the aisle; top-face art did not render).
  row(s2, [
    { p: P.dome, n: 7, w: 0.15, d: 0.06, deep: 4, rx: -6, price: 'Krystal Princess dome  $4.99' },
    { p: P.jill, n: 7, w: 0.2, d: 0.2, h: 0.2, deep: 2, price: 'Sindy Jill-in-a-Box  $8.49' },
    { p: P.dome, n: 7, w: 0.15, d: 0.06, deep: 4, rx: -6, price: 'Krystal Princess dome  $4.99' },
  ], { gap: 0.035, gg: 0.09 })
  // Step 3: Liddle Kiddles locket blisters, a long pink run.
  row(s3, [
    { p: P.locket, n: 13, w: 0.17, d: 0.05, deep: 4, rx: -6, price: 'Liddle Kiddles Lovely Locket  $3.99' },
    { p: P.dome, n: 6, w: 0.15, d: 0.06, deep: 3, rx: -6, price: 'Krystal Princess dome  $4.99' },
    { p: P.locket, n: 6, w: 0.17, d: 0.05, deep: 4, rx: -6, price: 'Lovely Locket  $3.99' },
  ], { gap: 0.03, gg: 0.08 })
  // Step 4 (top): collector fashion cards in small stacks, smallest items highest.
  row(s4, [
    { p: P.cardA, n: 10, w: 0.13, d: 0.02, deep: 5, rx: -8, price: 'Oshare fashion card  50¢' },
    { p: P.locket, n: 5, w: 0.17, d: 0.05, deep: 3, rx: -6, price: 'Lovely Locket  $3.99' },
    { p: P.cardB, n: 10, w: 0.13, d: 0.02, deep: 5, rx: -8, price: 'Oshare fashion card  50¢' },
  ], { gap: 0.04, gg: 0.1 })
  // Turning product cards on stems at the deck ends: Dream Castle box cut-out and a die-cut Grooming Parlour talker.
  const standee = (x, z, card, yTop) => {
    api.box({ x, y: 0.12, z, w: 0.2, h: 0.03, d: 0.16, color: TRIM })
    api.box({ x, y: 0.15, z, w: 0.022, h: yTop - 0.15, d: 0.022, color: '#7a6a55' })
    api.shadow({ x, y: 0.123, z, w: 0.26, d: 0.2, strength: 0.5 })
    api.card({ ...card, x, y: yTop - 0.02, z: z + 0.015, bill: 22 })
  }
  standee(-2.42, 1.05, { img: P.castle.img, crop: P.castle.crop, w: 0.56 }, 0.62)
  standee(2.42, 1.05, { img: D + '18-1.webp', crop: [44, 110, 658, 362], w: 0.56 }, 0.7)
  // small step-edge "NEW" flags
  api.label({ text: 'NEW', x: -2.45, y: s3.top + 0.02, z: s3.zf + 0.012, w: 0.14, h: 0.05, bg: '#d2453a', fg: '#fff', bold: true })
  api.label({ text: 'NEW', x: 2.45, y: s1.top + 0.02, z: s1.zf + 0.012, w: 0.14, h: 0.05, bg: '#d2453a', fg: '#fff', bold: true })
  return facings
}
