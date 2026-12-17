// Display 09: Console hardware endcap. Heavy deep shelves, a pallet floor stack, a demo TV station,
// a cartridge row on top, a header and angled side returns. Crops are in pixels of the source photo.
import { POOLS } from '../lab/items.js'
export const title = 'Console hardware endcap'
export const note = 'heavy deep endcap: pallet floor stack, demo TV shelf, cartridge row, side returns'

const P = '06-digital/'
// Package crops: the box face only, no table, background or people.
const C = {
  gw: [P + '38-01.webp', [8, 42, 432, 300], '#8a1e2a'],          // Game & Watch Multi Screen box front
  tc4: [P + '25-02.webp', [2, 2, 205, 155], '#a8302a'],          // Total Control 4 main box
  cart: [P + '25-02.webp', [378, 2, 140, 160], '#2c3d6a'],       // Basketball/Hockey/Soccer cartridge pack
  vb: [P + '28-04.webp', [12, 14, 180, 110], '#2a5a8a'],         // Virtual Boy box (top panel)
  kraft: [P + '27-03.webp', [14, 0, 186, 130], '#b89a6a'],       // Color TV-Game 6 shipper carton side
  tvg: [P + '27-02.webp', [14, 8, 170, 82], '#b39567'],          // Color TV-Game 6 retail box lid
  teach: [P + '26-02.webp', [2, 2, 316, 220], '#c9c2b4'],        // Talking Teacher box
  zod: [P + '24-02.webp', [80, 2, 312, 140], '#e6e2da'],         // Zodiac white box
  gift: [P + '22-01.webp', [282, 35, 250, 240], '#ece8e0'],      // G&W prize gift box
  cereal: [P + '12-01.webp', [0, 0, 273, 391], '#e07a2a'],       // Super Sugar Crisp front
  cerealB: [P + '12-02.webp', [0, 0, 267, 387], '#d9662a'],      // Super Sugar Crisp promo back
}
const WOOD = '#b59a78', STEEL = '#8d8780', DARK = '#4a443d', DECK = '#9c8a70', PALLET = '#a88a5e'

export function build(api) {
  const pk = (k, o) => api.pack({ img: C[k][0], crop: C[k][1], side: C[k][2], ...o })
  const hOf = (k, w) => w * api.aspect(C[k][0], C[k][1])
  const BZ = -1.22, SD = 0.66, SZ = BZ + 0.02 + SD / 2, FRONT = BZ + 0.02 + SD // shelf front z

  // --- Gondola: back panel, end uprights, base deck, kick plate ---
  for (const hx of [-0.81, 0.81]) api.box({ x: hx, y: 0, z: BZ, w: 1.62, h: 2.4, d: 0.04, color: '#cbbfa9' })
  for (const sx of [-1.6, 1.6]) {
    api.box({ x: sx, y: 0, z: BZ + 0.46, w: 0.05, h: 2.4, d: 0.94, color: STEEL })
    api.box({ x: sx, y: 0, z: -0.31, w: 0.07, h: 0.14, d: 0.05, color: DARK })
  }
  api.box({ x: 0, y: 0, z: -0.76, w: 3.15, h: 0.14, d: 0.9, color: DECK })
  api.box({ x: 0, y: 0.01, z: -0.305, w: 3.15, h: 0.12, d: 0.02, color: DARK })
  api.shadow({ x: 0, z: -0.7, w: 3.5, d: 1.2, strength: 0.55 })

  const shelf = (y, tags) => {
    api.box({ x: 0, y, z: SZ, w: 3.15, h: 0.035, d: SD, color: WOOD })
    api.box({ x: 0, y: y - 0.03, z: FRONT + 0.01, w: 3.15, h: 0.065, d: 0.02, color: '#6d6258' }) // heavy lip
    api.shadow({ x: 0, y: y + 0.037, z: SZ, w: 3.1, d: SD, strength: 0.35 })
    for (const [x, text] of tags) api.label({ text, x, y: y - 0.022, z: FRONT + 0.022, w: 0.34, h: 0.045, bg: '#f6f1e4', fg: '#2a2724', bold: true })
  }

  // --- Base deck: big hardware boxes ---
  let y = 0.14
  for (let i = 0; i < 3; i++) for (let r = 0; r < 2; r++)
    pk('tc4', { x: -1.33 + i * 0.44, y, z: -0.6 - r * 0.52, w: 0.42, d: 0.5 })
  for (let i = 0; i < 4; i++) for (let s = 0; s < 2; s++) for (let r = 0; r < 2; r++)
    pk('vb', { x: 0.1 + i * 0.37, y: y + s * hOf('vb', 0.35), z: -0.55 - r * 0.42, w: 0.35, d: 0.4 })
  api.label({ text: 'TOTAL CONTROL 4  $59.99', x: -0.9, y: 0.02, z: -0.29, w: 0.9, h: 0.07, bg: '#f6f1e4', bold: true })
  api.label({ text: 'VIRTUAL BOY  $179.99', x: 0.75, y: 0.02, z: -0.29, w: 0.9, h: 0.07, bg: '#f6f1e4', bold: true })

  // --- Shelf 1 (0.62): Game & Watch boxes three high, prize gift boxes ---
  y = 0.62; shelf(y, [[-0.9, 'MULTI SCREEN $34.99'], [1.0, 'PRIZE BOX $24.99']])
  y += 0.035
  for (let i = 0; i < 10; i++) for (let s = 0; s < 3; s++) for (let r = 0; r < 2; r++)
    pk('gw', { x: -1.47 + i * 0.198, y: y + s * hOf('gw', 0.19), z: FRONT - 0.04 - r * 0.1, w: 0.19, d: 0.06 })
  for (let i = 0; i < 5; i++) for (let s = 0; s < 2; s++)
    pk('gift', { x: 0.58 + i * 0.205, y: y + s * hOf('gift', 0.195), z: FRONT - 0.06, w: 0.195, d: 0.1 })

  // --- Shelf 2 (1.10): demo station with a TV, flanked by Talking Teacher ---
  y = 1.10; shelf(y, [[-1.0, 'TALKING TEACHER $39.99'], [1.0, 'TALKING TEACHER $39.99']])
  y += 0.035
  api.box({ x: 0, y, z: -0.98, w: 0.6, h: 0.34, d: 0.4, color: '#3c3631' })          // TV cabinet
  api.box({ x: 0, y: y + 0.04, z: -0.775, w: 0.46, h: 0.26, d: 0.012, color: '#1e1c1a' }) // bezel
  api.card({ img: P + '12-04.webp', crop: [24, 22, 592, 444], x: 0, y: y + 0.055, z: -0.766, w: 0.42, h: 0.23 })
  api.box({ x: 0.24, y: y + 0.015, z: -0.774, w: 0.05, h: 0.02, d: 0.01, color: '#c84030' }) // power lamp
  api.pack({ img: P + '43-01.webp', crop: [40, 2, 118, 70], face: 'top', hh: 0.05, x: 0, y, z: -0.66, w: 0.3, side: '#d8d4cc' }) // demo console
  api.card({ img: P + '11-01.webp', crop: [6, 6, 515, 788], x: -0.44, y, z: -0.66, w: 0.15 })
  api.card({ img: P + '22-04.webp', crop: [4, 4, 342, 348], x: 0.44, y, z: -0.66, w: 0.2 })
  api.label({ text: 'PLAY IT HERE', x: 0, y: y + 0.35, z: -0.77, w: 0.4, h: 0.04, bg: '#e8d9a8', bold: true })
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) for (let r = 0; r < 2; r++)
    pk('teach', { x: side * (0.75 + i * 0.3), y, z: FRONT - 0.09 - r * 0.26, w: 0.29, d: 0.18 })

  // --- Shelf 3 (1.52): TV-Game 6 boxes and Zodiac ---
  y = 1.52; shelf(y, [[-0.8, 'COLOR TV-GAME 6 $29.99'], [0.8, 'ZODIAC $49.99']])
  y += 0.035
  for (let i = 0; i < 4; i++) for (let s = 0; s < 2; s++)
    pk('tvg', { x: -1.37 + i * 0.37, y: y + s * hOf('tvg', 0.36), z: FRONT - 0.13, w: 0.36, d: 0.24 })
  for (let i = 0; i < 5; i++) for (let s = 0; s < 2; s++)
    pk('zod', { x: 0.18 + i * 0.29, y: y + s * hOf('zod', 0.28), z: FRONT - 0.07, w: 0.28, d: 0.12 })

  // --- Top shelf (1.90): cartridge packs in a row ---
  y = 1.90; shelf(y, [[0, 'SPORTS CARTRIDGES $19.99']])
  y += 0.035
  for (let i = 0; i < 18; i++) for (let r = 0; r < 2; r++)
    pk('cart', { x: -1.47 + i * 0.173, y, z: FRONT - 0.05 - r * 0.07, w: 0.16, d: 0.05 })

  // --- Header ---
  for (const hx of [-0.81, 0.81]) api.box({ x: hx, y: 2.4, z: BZ + 0.01, w: 1.62, h: 0.52, d: 0.05, color: '#3e3832' })
  api.label({ text: 'CONSOLE HARDWARE', x: 0, y: 2.6, z: BZ + 0.04, w: 1.9, h: 0.22, bg: '#efe6cf', fg: '#7a1f22', bold: true })
  api.label({ text: 'Game systems  |  Handhelds  |  Cartridges', x: 0, y: 2.46, z: BZ + 0.04, w: 1.9, h: 0.1, bg: '#efe6cf', fg: '#3a342e' })
  api.card({ img: P + '12-03.webp', crop: [6, 6, 628, 558], x: -1.29, y: 2.44, z: BZ + 0.04, w: 0.5 })
  api.card({ img: P + '12-05.webp', crop: [6, 6, 628, 470], x: 1.29, y: 2.48, z: BZ + 0.04, w: 0.5 })

  // --- Bulk floor stack on a pallet ---
  api.shadow({ x: 0, z: 0.8, w: 1.5, d: 1.05, strength: 0.6 })
  api.box({ x: 0, y: 0, z: 0.8, w: 1.3, h: 0.02, d: 0.92, color: PALLET })
  for (const bx of [-0.55, 0, 0.55]) api.box({ x: bx, y: 0.02, z: 0.8, w: 0.12, h: 0.08, d: 0.92, color: '#8f7350' })
  api.box({ x: 0, y: 0.1, z: 0.8, w: 1.3, h: 0.025, d: 0.92, color: PALLET })
  const KW = 0.42, KH = hOf('kraft', KW), base = 0.125
  for (let c = 0; c < 3; c++) {
    const x = -0.43 + c * 0.43
    // back row: two shipper cartons, then a Virtual Boy box (3 high)
    pk('kraft', { x, y: base, z: 0.56, w: KW, d: 0.4 })
    pk('kraft', { x, y: base + KH, z: 0.56, w: KW, d: 0.4 })
    pk('vb', { x, y: base + 2 * KH, z: 0.56, w: 0.4, d: 0.38 })
    // front row: carton plus a Total Control 4 box
    pk('kraft', { x, y: base, z: 1.03, w: KW, d: 0.4 })
    pk('tc4', { x, y: base + KH, z: 1.03, w: 0.4, d: 0.38 })
  }
  api.label({ text: 'HARDWARE  TAKE ONE', x: 0, y: base + KH * 0.25, z: 1.24, w: 0.5, h: 0.07, bg: '#f2c94c', fg: '#2a2724', bold: true })

  // --- Promo standee: Game & Watch box on a floor post, turns toward the shopper ---
  api.shadow({ x: 1.15, z: 1.0, w: 0.45, d: 0.35, strength: 0.5 })
  api.box({ x: 1.15, y: 0, z: 1.0, w: 0.4, h: 0.03, d: 0.3, color: DARK })
  api.box({ x: 1.15, y: 0.03, z: 1.0, w: 0.035, h: 0.84, d: 0.035, color: STEEL })
  api.card({ img: C.gw[0], crop: C.gw[1], x: 1.15, y: 0.86, z: 1.02, w: 0.56, bill: 20 })
  api.label({ text: 'NEW  2 SCREENS  $34.99', x: 1.15, y: 0.78, z: 1.04, w: 0.42, h: 0.06, bg: '#8a1e2a', fg: '#fff', bold: true })
  // --- Demo kiosk: pedestal with a handheld on a stand and a TRY ME tag ---
  api.shadow({ x: -1.15, z: 1.0, w: 0.5, d: 0.45, strength: 0.55 })
  api.box({ x: -1.15, y: 0, z: 1.0, w: 0.4, h: 0.06, d: 0.36, color: DARK })
  api.box({ x: -1.15, y: 0.06, z: 1.0, w: 0.34, h: 0.88, d: 0.3, color: '#d9cdb6' })
  api.box({ x: -1.15, y: 0.94, z: 1.0, w: 0.4, h: 0.03, d: 0.36, color: WOOD })
  api.box({ x: -1.15, y: 0.97, z: 0.98, w: 0.04, h: 0.06, d: 0.04, color: STEEL })
  api.card({ img: P + '22-04.webp', crop: [4, 4, 342, 348], x: -1.15, y: 1.0, z: 1.0, w: 0.26, bill: 15 })
  api.label({ text: 'TRY ME', x: -1.15, y: 0.7, z: 1.152, w: 0.28, h: 0.08, bg: '#f2c94c', fg: '#2a2724', bold: true })
  api.label({ text: 'Super Mario Bros. handheld', x: -1.15, y: 0.6, z: 1.152, w: 0.3, h: 0.045, bg: '#f6f1e4' })

  // --- Side returns: small angled shelf units with smaller boxes ---
  const ret = (sx, ry, fill) => api.at({ x: sx, z: -0.55, ry }, () => {
    api.shadow({ x: 0, z: 0, w: 0.75, d: 0.5, strength: 0.5 })
    api.box({ x: 0, y: 0, z: -0.18, w: 0.66, h: 1.75, d: 0.03, color: '#cbbfa9' })
    for (const ex of [-0.33, 0.33]) api.box({ x: ex, y: 0, z: 0, w: 0.03, h: 1.75, d: 0.4, color: STEEL })
    api.box({ x: 0, y: 0, z: 0, w: 0.63, h: 0.1, d: 0.38, color: DECK })
    const ys = [0.1, 0.52, 0.94, 1.36]
    ys.slice(1).forEach(sy => {
      api.box({ x: 0, y: sy, z: 0, w: 0.63, h: 0.03, d: 0.38, color: WOOD })
      api.box({ x: 0, y: sy - 0.02, z: 0.195, w: 0.63, h: 0.05, d: 0.015, color: '#6d6258' })
    })
    fill(ys.map((v, i) => v + (i ? 0.03 : 0)))
  })
  ret(-2.38, 28, (ys) => {
    ys.forEach((sy, i) => {
      const k = i === 2 ? 'cerealB' : 'cereal'
      for (let c = 0; c < 3; c++) for (let r = 0; r < 2; r++) pk(k, { x: -0.2 + c * 0.2, y: sy, z: 0.12 - r * 0.08, w: 0.19, d: 0.07 })
    })
    api.label({ text: 'FREE MINI ARCADE INSIDE', x: 0, y: 1.78, z: 0, w: 0.6, h: 0.06, bg: '#e07a2a', fg: '#fff', bold: true })
    api.card({ img: P + '12-06.webp', crop: [4, 4, 174, 292], x: 0, y: 1.84, z: -0.05, w: 0.22 })
  })
  ret(2.38, -28, (ys) => {
    ys.forEach((sy, i) => {
      if (i % 2 === 0) for (let c = 0; c < 2; c++) for (let s = 0; s < 2; s++) pk('zod', { x: -0.15 + c * 0.3, y: sy + s * hOf('zod', 0.28), z: 0.05, w: 0.28, d: 0.12 })
      else for (let c = 0; c < 3; c++) for (let r = 0; r < 2; r++) pk('cart', { x: -0.2 + c * 0.2, y: sy, z: 0.12 - r * 0.07, w: 0.17, d: 0.05 })
    })
    api.label({ text: 'ACCESSORIES', x: 0, y: 1.78, z: 0, w: 0.6, h: 0.06, bg: '#2c3d6a', fg: '#fff', bold: true })
    api.card({ img: P + '25-01.webp', crop: [4, 4, 631, 392], x: 0, y: 1.84, z: -0.05, w: 0.4 })
  })
}
