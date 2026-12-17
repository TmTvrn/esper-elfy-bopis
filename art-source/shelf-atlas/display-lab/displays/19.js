// Display 19: Pocket collectible countertop. A 5 m checkout counter run loaded with small countertop units,
// a capsule-machine pair at the left end, a register-height back shelf behind the cashier lane and a header.
import { POOLS } from '../lab/items.js'
export const title = 'Pocket collectible countertop'
export const note = 'Checkout counter run: acrylic steps, mini-plush spinner, compartment trays, clip strips, capsule machines, back shelf'

const P = '09-plush/'
// Crops in source pixels, chosen to land on the package itself (no photo backgrounds where avoidable).
const A = {
  taggies: [P + '21-1.webp', [100, 500, 400, 430]],          // printed card sleeve band
  rr1: [P + '30-1.webp', [25, 1068, 120, 240]],              // Romper Room carded outfits
  rr2: [P + '30-1.webp', [150, 1068, 105, 240]],
  rr3: [P + '30-1.webp', [258, 1068, 118, 240]],
  pin1: [P + '30-1.webp', [425, 1065, 140, 135]],            // Cabbage Patch Pin-Ups pillow frames
  pin2: [P + '30-1.webp', [565, 1065, 140, 135]],
  pin3: [P + '30-1.webp', [425, 1200, 140, 135]],
  pin4: [P + '30-1.webp', [565, 1200, 140, 135]],
  mlp: [P + '30-1.webp', [1218, 448, 180, 165]],             // My Little Pony carry case box
  cwLogo: [P + '30-1.webp', [1245, 122, 158, 62]],
  theater: [P + '27-1.webp', [40, 262, 218, 380]],           // Dakin Cartoon Theater counter display box
  machL: [P + '34-1.webp', [130, 118, 107, 267]],            // globe capsule machines
  machR: [P + '34-1.webp', [244, 118, 106, 267]],
  low1: [P + '34-1.webp', [102, 415, 90, 185]],
  low2: [P + '34-1.webp', [190, 415, 85, 185]],
  low3: [P + '34-1.webp', [273, 415, 87, 185]],
  coolMini: [P + '34-1.webp', [208, 452, 60, 78]],
  sqTag: [P + '19-1.webp', [2215, 960, 260, 460]],           // Squishmallows oval hang tag
  sqFace: [P + '19-1.webp', [600, 900, 1600, 1500]],         // avocado face as a mini plush front
  steiffFace: [P + '06-1.webp', [190, 180, 130, 125]],
  steiffTag: [P + '06-1.webp', [250, 452, 85, 85]],
  tyTag: [P + '31-1.webp', [135, 578, 55, 77]],
  tyBear: [P + '31-1.webp', [65, 205, 120, 120]],
  cham: [P + '05-1.webp', [60, 165, 200, 180]],
  rilBags: [P + '35-1.webp', [150, 485, 320, 115]],          // cello-bagged Rilakkuma plush
  rilBag: [P + '35-1.webp', [150, 495, 85, 105]],
  rilBox: [P + '35-1.webp', [55, 445, 85, 155]],
  pop1: [P + '33-1.webp', [33, 78, 60, 47]],                 // handwritten capsule POP cards
  pop2: [P + '33-1.webp', [33, 197, 62, 38]],
  cousins: [P + '30-2.webp', [418, 1040, 300, 215]],
  smurf: [P + '28-1.webp', [148, 160, 100, 70]],             // boxed Smurf goods
  cpk: [P + '18-1.webp', [465, 0, 370, 300]],                // Cabbage Patch Kids launch photo
}
const C = { laminate: '#c8b79b', top: '#a57f58', kick: '#4a4038', acrylic: '#d9e2e1', tray: '#e8e0d0', chrome: '#b9b6ae', black: '#2e2b28', wall: '#d8cdb9', shelf: '#b89a74' }

export function build(api) {
  void POOLS
  // Long runs are built from short abutting segments so every piece sits inside the bay footprint.
  const run = (o) => {
    const room = Math.max(0.1, 2 * Math.min(o.z - (-2.6) + 0.04, 1.6 - o.z + 0.04)), n = Math.ceil(o.w / Math.min(1.0, room)), sw = o.w / n
    for (let i = 0; i < n; i++) api.box({ ...o, x: o.x - o.w / 2 + sw * (i + 0.5), w: sw })
  }
  const shadeRun = (o) => { const n = Math.ceil(o.w / 0.9), sw = o.w / n; for (let i = 0; i < n; i++) api.shadow({ ...o, x: o.x - o.w / 2 + sw * (i + 0.5), w: sw }) }
  const pk = (k, o) => api.pack({ img: A[k][0], crop: A[k][1], ...o })
  const cd = (k, o) => api.card({ img: A[k][0], crop: A[k][1], ...o })
  const price = (t, x, y, z, w = 0.09) => api.label({ text: t, x, y, z, w, h: 0.03, bg: '#fffdf4', fg: '#7a1e14', bold: true })

  // ---- Counter run: x -2.2..2.8, z -0.5..0.3, 0.9 m high
  const CX0 = -2.2, CX1 = 2.8, CW = CX1 - CX0, CXm = (CX0 + CX1) / 2, TOP = 0.9
  shadeRun({ x: CXm, z: -0.1, w: CW + 0.2, d: 1.0, strength: 0.55 })
  run({ x: CXm, y: 0, z: -0.12, w: CW - 0.04, h: 0.1, d: 0.72, color: C.kick })
  run({ x: CXm, y: 0.1, z: -0.1, w: CW, h: 0.76, d: 0.8, color: C.laminate })
  run({ x: CXm, y: 0.86, z: -0.1, w: CW + 0.04, h: 0.04, d: 0.84, color: C.top })
  for (let x = CX0 + 0.5; x < CX1; x += 1.0) api.box({ x, y: 0.12, z: 0.305, w: 0.012, h: 0.72, d: 0.01, color: '#b3a284' })

  // ---- Impulse clip strips hanging off the counter front (5 strips x 6 packs)
  const stripKinds = [['taggies', 'steiffTag'], ['tyTag', 'sqTag'], ['steiffTag', 'tyTag'], ['sqTag', 'taggies'], ['tyTag', 'steiffTag']]
  stripKinds.forEach((ks, i) => {
    const sx = CX0 + 0.45 + i * 1.05
    api.box({ x: sx, y: 0.2, z: 0.315, w: 0.035, h: 0.68, d: 0.006, color: '#e9e4d8' })
    api.box({ x: sx, y: 0.86, z: 0.31, w: 0.05, h: 0.035, d: 0.03, color: C.chrome })
    for (let j = 0; j < 6; j++) {
      const k = ks[j % 2], w = k === 'sqTag' ? 0.06 : k === 'taggies' ? 0.085 : 0.075
      const y = 0.78 - (j + 1) * 0.1
      pk(k, { x: sx + (api.rand() - 0.5) * 0.008, y, z: 0.33, w, d: 0.012, side: '#efe8da', rx: -4 })
    }
    price(['2.99', '1.49', '3.49', '4.99', '1.99'][i], sx, 0.165, 0.33, 0.07)
  })

  // ---- Capsule-machine pair on a black rack at the left end (x -2.95..-2.3)
  const MX = -2.62
  api.shadow({ x: MX, z: 0.0, w: 0.75, d: 0.55, strength: 0.6 })
  for (const dx of [-0.31, 0.31]) for (const dz of [-0.2, 0.2]) api.box({ x: MX + dx, y: 0, z: dz, w: 0.025, h: 0.8, d: 0.025, color: C.black })
  api.box({ x: MX, y: 0.28, z: 0, w: 0.64, h: 0.025, d: 0.42, color: C.black })
  api.box({ x: MX, y: 0.78, z: 0, w: 0.66, h: 0.03, d: 0.44, color: C.black })
  ;['low1', 'low2', 'low3'].forEach((k, i) => pk(k, { x: MX - 0.2 + i * 0.2, y: 0.305, z: 0.0, w: 0.19, d: 0.2, side: '#b8402e' }))
  ;['machL', 'machR'].forEach((k, i) => pk(k, { x: MX - 0.15 + i * 0.3, y: 0.81, z: 0.0, w: 0.28, d: 0.26, side: '#b8402e' }))
  api.label({ text: 'CAPSULES 25c / 50c', x: MX, y: 1.56, z: 0.02, w: 0.6, h: 0.07, bg: '#7a1e14', fg: '#fff6e0', bold: true })
  cd('pop1', { x: MX - 0.15, y: 1.64, z: 0.0, w: 0.2 })
  cd('pop2', { x: MX + 0.15, y: 1.64, z: 0.0, w: 0.2 })
  cd('coolMini', { x: MX + 0.24, y: 0.36, z: 0.115, w: 0.08 })

  // ---- Unit A: tiered clear acrylic steps of tiny packs (x -2.1..-1.2)
  const AX = -1.65, steps = 4
  const tinyRow = [['taggies', 0.07], ['rr1', 0.055], ['pin1', 0.07], ['rr2', 0.055], ['pin2', 0.07], ['rr3', 0.055], ['pin3', 0.07], ['taggies', 0.07], ['pin4', 0.07], ['rr1', 0.055]]
  api.shadow({ x: AX, y: TOP + 0.002, z: -0.2, w: 0.95, d: 0.55, strength: 0.4 })
  for (let s = 0; s < steps; s++) {
    const z = 0.15 - s * 0.12, y = TOP + s * 0.075
    api.box({ x: AX, y, z, w: 0.9, h: 0.075, d: 0.12, color: C.acrylic })
    let x = AX - 0.43
    for (let i = 0; i < tinyRow.length; i++) {
      const [k, w] = tinyRow[(i + s * 3) % tinyRow.length]
      if (x + w > AX + 0.44) break
      pk(k, { x: x + w / 2, y: y + 0.075, z: z + 0.01, w, d: 0.018, side: '#efe6d4', rx: -8 })
      x += w + 0.012
    }
  }
  api.label({ text: 'POCKET PACKS 99c-2.99', x: AX, y: TOP, z: 0.215, w: 0.5, h: 0.035, bg: '#fffdf4', fg: '#7a1e14', bold: true })

  // ---- Unit B: mini-plush spinner (x -0.75), 3 tiers x 6 arms
  const SX = -0.75, SZ = -0.15
  api.shadow({ x: SX, y: TOP + 0.002, z: SZ, w: 0.62, d: 0.62, strength: 0.55 })
  api.box({ x: SX, y: TOP, z: SZ, w: 0.3, h: 0.025, d: 0.3, color: C.black })
  api.box({ x: SX, y: TOP, z: SZ, w: 0.026, h: 1.0, d: 0.022, color: C.chrome })
  const minis = ['sqFace', 'steiffFace', 'tyBear', 'cham', 'rilBag', 'sqFace']
  for (let t = 0; t < 3; t++) {
    const y = TOP + 0.95 - t * 0.3
    for (let a = 0; a < 6; a++) {
      api.at({ x: SX, y: 0, z: SZ, ry: a * 60 + t * 30 }, () => {
        api.box({ x: 0, y: y, z: 0.11, w: 0.008, h: 0.008, d: 0.22, color: C.chrome })
        const k = minis[(a + t) % minis.length], w = 0.15
        pk(k, { x: 0, y: y - 0.16, z: 0.19, w, h: 0.15, d: 0.08, side: '#d8cbb4', back: true })
        pk('tyTag', { x: 0.055, y: y - 0.07, z: 0.232, w: 0.03, d: 0.004, side: '#c33', rx: -6 })
      })
    }
  }
  api.label({ text: 'MINI PLUSH 3.99', x: SX, y: TOP + 1.0, z: SZ, w: 0.3, h: 0.05, bg: '#2f5d50', fg: '#fff', bold: true })

  // ---- Register (plain stand-in) and compartment tray in front of it (x 0.0..0.9)
  api.box({ x: 0.5, y: TOP, z: -0.33, w: 0.38, h: 0.14, d: 0.3, color: '#3a3632' })
  api.box({ x: 0.5, y: TOP + 0.14, z: -0.38, w: 0.3, h: 0.2, d: 0.04, color: '#3a3632', rx: -15 })
  api.label({ text: 'REGISTER 2', x: 0.5, y: TOP + 0.38, z: -0.38, w: 0.22, h: 0.04, bg: '#1f1d1b', fg: '#9fe0a0' })
  const TX = 0.35, TZ = 0.08, cols = 5, rows = 2, cw = 0.13, ch = 0.12
  api.shadow({ x: TX, y: TOP + 0.002, z: TZ, w: cols * cw + 0.08, d: rows * ch + 0.08, strength: 0.4 })
  api.box({ x: TX, y: TOP, z: TZ, w: cols * cw + 0.02, h: 0.012, d: rows * ch + 0.02, color: C.tray })
  for (let i = 0; i <= cols; i++) api.box({ x: TX - cols * cw / 2 + i * cw, y: TOP, z: TZ, w: 0.008, h: 0.05, d: rows * ch + 0.02, color: C.tray })
  for (let j = 0; j <= rows; j++) api.box({ x: TX, y: TOP, z: TZ - rows * ch / 2 + j * ch, w: cols * cw + 0.02, h: 0.05, d: 0.008, color: C.tray })
  const trayKinds = ['tyTag', 'sqTag', 'steiffTag', 'taggies', 'pin2', 'pin3', 'rr2', 'tyTag', 'steiffTag', 'sqTag']
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const k = trayKinds[j * cols + i], cx = TX - cols * cw / 2 + (i + 0.5) * cw, cz = TZ - rows * ch / 2 + (j + 0.5) * ch
    for (let n = 0; n < 3; n++) {
      const w = k === 'sqTag' ? 0.05 : 0.08
      pk(k, { x: cx + (api.rand() - 0.5) * 0.02, y: TOP + 0.012 + n * 0.012, z: cz + 0.025 - n * 0.022, w, face: 'top', hh: 0.01, side: '#efe6d4', ry: (api.rand() - 0.5) * 16 })
    }
  }
  api.label({ text: 'TAGS & PINS 1.49', x: TX, y: TOP + 0.05, z: TZ + rows * ch / 2 + 0.012, w: 0.4, h: 0.03, bg: '#fffdf4', fg: '#7a1e14', bold: true })

  // ---- Unit C: Cartoon Theater counter display box + small step riser of carded packs (x 1.0..1.8)
  api.shadow({ x: 1.2, y: TOP + 0.002, z: -0.15, w: 0.4, d: 0.3, strength: 0.5 })
  pk('theater', { x: 1.2, y: TOP, z: -0.15, w: 0.26, d: 0.2, side: '#d9d4c8' })
  price('1.50 ea', 1.2, TOP + 0.03, 0.06, 0.12)
  api.shadow({ x: 1.6, y: TOP + 0.002, z: 0.0, w: 0.4, d: 0.5, strength: 0.4 })
  for (let s = 0; s < 3; s++) {
    const z = 0.12 - s * 0.13, y = TOP + s * 0.09
    api.box({ x: 1.6, y, z, w: 0.36, h: 0.09, d: 0.13, color: C.acrylic })
    ;['rr3', 'rr1', 'rr2', 'rr3', 'rr1'].forEach((k, i) => i < 5 && pk(k, { x: 1.46 + i * 0.07, y: y + 0.09, z: z + 0.01, w: 0.06, d: 0.015, side: '#3a6ea8', rx: -8 }))
  }
  price('6.97', 1.6, TOP + 0.02, 0.19, 0.09)

  // ---- Unit D: bin of cello-bagged plush + boxed minis (x 2.0..2.7)
  const BX = 2.32, BZ = -0.05
  api.shadow({ x: BX, y: TOP + 0.002, z: BZ, w: 0.66, d: 0.5, strength: 0.5 })
  api.box({ x: BX, y: TOP, z: BZ, w: 0.6, h: 0.012, d: 0.44, color: C.tray })
  api.box({ x: BX - 0.3, y: TOP, z: BZ, w: 0.01, h: 0.2, d: 0.44, color: C.tray })
  api.box({ x: BX + 0.3, y: TOP, z: BZ, w: 0.01, h: 0.2, d: 0.44, color: C.tray })
  api.box({ x: BX, y: TOP, z: BZ - 0.22, w: 0.6, h: 0.2, d: 0.01, color: C.tray })
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) {
    pk('rilBag', { x: BX - 0.19 + i * 0.19, y: TOP + 0.012, z: BZ - 0.13 + r * 0.13, w: 0.16, d: 0.1, side: '#efe3cc', rx: -10 + api.rand() * 4 })
  }
  pk('rilBags', { x: BX, y: TOP, z: BZ + 0.225, w: 0.6, h: 0.2, d: 0.008, side: '#efe3cc' })
  api.label({ text: 'BAGGED MINI BEARS 5.00', x: BX, y: TOP + 0.21, z: BZ + 0.23, w: 0.46, h: 0.035, bg: '#fffdf4', fg: '#7a1e14', bold: true })

  // ---- Back shelf behind the cashier lane: register-height base + two shelves (z -2.45..-2.05)
  const BKZ = -2.25, BKX0 = -2.2, BKX1 = 2.8, BKW = BKX1 - BKX0, BKm = (BKX0 + BKX1) / 2
  run({ x: BKm, y: 0, z: -2.54, w: BKW + 0.1, h: 2.3, d: 0.04, color: C.wall })
  shadeRun({ x: BKm, z: BKZ, w: BKW, d: 0.55, strength: 0.55 })
  run({ x: BKm, y: 0, z: BKZ, w: BKW, h: 1.0, d: 0.45, color: C.laminate })
  run({ x: BKm, y: 1.0, z: BKZ, w: BKW + 0.02, h: 0.03, d: 0.47, color: C.top })
  for (const x of [BKX0, BKm - BKW / 4, BKm, BKm + BKW / 4, BKX1]) api.box({ x, y: 1.0, z: -2.42, w: 0.03, h: 1.3, d: 0.25, color: C.shelf })
  for (const y of [1.38, 1.76]) run({ x: BKm, y, z: -2.33, w: BKW, h: 0.025, d: 0.32, color: C.shelf })
  // Row on the counter-height top: MLP cases and Rilakkuma gift boxes, two deep
  for (let i = 0; i < 16; i++) {
    const x = BKX0 + 0.18 + i * 0.3
    if (i % 2 === 0) { pk('mlp', { x, y: 1.03, z: -2.15, w: 0.24, d: 0.12, side: '#3f5ea6' }); pk('mlp', { x, y: 1.03, z: -2.3, w: 0.24, d: 0.12, side: '#3f5ea6' }) }
    else { pk('rilBox', { x: x - 0.06, y: 1.03, z: -2.15, w: 0.1, d: 0.08, side: '#e9a3b0' }); pk('rilBox', { x: x + 0.06, y: 1.03, z: -2.15, w: 0.1, d: 0.08, side: '#e9a3b0' }) }
  }
  // Middle shelf: Romper Room carded outfits
  for (let i = 0; i < 26; i++) pk(['rr1', 'rr2', 'rr3'][i % 3], { x: BKX0 + 0.12 + i * 0.19, y: 1.405, z: -2.25, w: 0.15, d: 0.03, side: '#3a6ea8', rx: -6 })
  // Top shelf: Pin-Up pillow frames and Squishmallow-faced cubes
  for (let i = 0; i < 18; i++) {
    const x = BKX0 + 0.16 + i * 0.27
    if (i % 6 === 5) pk('smurf', { x, y: 1.785, z: -2.25, w: 0.24, d: 0.16, side: '#e0c890' })
    else if (i % 3 === 2) pk('sqFace', { x, y: 1.785, z: -2.25, w: 0.2, h: 0.19, d: 0.16, side: '#2f7a4a' })
    else pk(['pin1', 'pin2', 'pin3', 'pin4'][i % 4], { x, y: 1.785, z: -2.25, w: 0.2, d: 0.06, side: '#e8b8c0' })
  }
  for (let i = 0; i < 10; i++) price(['4.97', '3.97', '6.97', '9.97', '4.97'][i % 5], BKX0 + 0.25 + i * 0.5, 1.405, -2.08, 0.08)

  // ---- Header and posters above the back shelf
  run({ x: BKm, y: 2.3, z: -2.5, w: 3.2, h: 0.5, d: 0.04, color: '#7a1e14' })
  api.label({ text: 'POCKET COLLECTIBLES', x: BKm - 0.25, y: 2.4, z: -2.47, w: 2.4, h: 0.28, bg: '#7a1e14', fg: '#fff6e0', bold: true })
  cd('cwLogo', { x: BKm + 1.25, y: 2.38, z: -2.47, w: 0.6 })
  cd('cousins', { x: BKX0 + 0.3, y: 2.05, z: -2.51, w: 0.5 })
  cd('cpk', { x: BKX1 - 0.3, y: 2.05, z: -2.51, w: 0.5 })
  // Small free-standing counter card
  cd('sqTag', { x: -0.2, y: TOP, z: 0.12, w: 0.09, bill: 20 })
  api.label({ text: 'CHECKOUT - PAY HERE', x: 0.5, y: 1.9, z: -0.3, w: 0.9, h: 0.12, bg: '#2f5d50', fg: '#fff', bold: true })
  api.box({ x: 0.5, y: 2.02, z: -0.3, w: 0.01, h: 0.68, d: 0.01, color: C.chrome })

  // ---- Eye-level interest: die-cut Squishmallow standee on a stem (turns to the viewer)
  api.box({ x: -0.15, y: TOP, z: -0.38, w: 0.16, h: 0.02, d: 0.16, color: C.black })
  api.box({ x: -0.15, y: TOP + 0.02, z: -0.38, w: 0.014, h: 0.6, d: 0.014, color: C.chrome })
  cd('sqFace', { x: -0.15, y: TOP + 0.6, z: -0.37, w: 0.36, bill: 20 })
  api.label({ text: 'NEW SQUAD 7.99', x: -0.15, y: TOP + 0.55, z: -0.36, w: 0.3, h: 0.045, bg: '#2f5d50', fg: '#fff', bold: true })
  // Countertop tower of Taggies sleeves behind the riser
  api.shadow({ x: 1.6, y: TOP + 0.002, z: -0.38, w: 0.34, d: 0.26, strength: 0.5 })
  for (let t = 0; t < 4; t++) {
    const y = TOP + t * 0.17
    api.box({ x: 1.6, y, z: -0.38, w: 0.3, h: 0.012, d: 0.2, color: C.acrylic })
    for (let i = 0; i < 3; i++) pk('taggies', { x: 1.5 + i * 0.1, y: y + 0.012, z: -0.33, w: 0.09, d: 0.05, side: '#f2b443' })
  }
  for (const dx of [-0.145, 0.145]) api.box({ x: 1.6 + dx, y: TOP, z: -0.38, w: 0.012, h: 0.69, d: 0.2, color: C.acrylic })
  api.label({ text: 'TAGGIES 6.99', x: 1.6, y: TOP + 0.69, z: -0.28, w: 0.3, h: 0.05, bg: '#f2b443', fg: '#2a2724', bold: true })
  // Turning promo card on a stem above the capsule rack
  api.box({ x: MX, y: 1.8, z: -0.05, w: 0.012, h: 0.12, d: 0.012, color: C.black })
  cd('coolMini', { x: MX, y: 1.9, z: -0.04, w: 0.2, bill: 20 })
}
