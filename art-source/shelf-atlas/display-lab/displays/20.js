// Display 20: Collector showcase of obscure international finds.
// Three tall glass-front cabinets (thin frames, glass shelves, risers, shelf-edge cards with country/year),
// carded Mini Capitan Boy figures in neat grids, framed catalogue pages, a boxed pecking chicken,
// and a low drawer plinth in front with a lit top tray.
import { POOLS } from '../lab/items.js'
export const title = 'Collector showcase, international finds'
export const note = 'museum cabinet run: glass-front cases, carded grids, framed catalogue pages, lit drawer tray'

const A = '10-archives/', W = '04-wheels/'
// Pixel crops of the actual packaging (35-01 is the 1973 Lili Ledy catalogue page of the blister cards).
const CARD = {
  280: { img: A + '35-01.webp', crop: [24, 42, 170, 236], side: '#e9c43a', name: 'Base de Lanzamiento', price: '$18.50' },
  281: { img: A + '35-01.webp', crop: [222, 46, 168, 234], side: '#e9c43a', name: 'Base de Lanzamiento', price: '$18.50' },
  284: { img: A + '35-01.webp', crop: [20, 326, 174, 242], side: '#d9782e', name: 'Exploracion Lunar', price: '$21.00' },
  285: { img: A + '35-01.webp', crop: [222, 328, 168, 240], side: '#d9782e', name: 'Exploracion Lunar', price: '$21.00' },
  286: { img: A + '35-01.webp', crop: [416, 326, 170, 238], side: '#d9782e', name: 'Exploracion Lunar', price: '$21.00' },
}
const DELUXE = { img: A + '35-01.webp', crop: [250, 603, 315, 232], side: '#6a3c8c' }
const BIGBOX = { img: A + '35-03.webp', crop: [2, 14, 298, 220], side: '#c9c2b0' }
const CHICK = { img: A + '32-01.webp', crop: [180, 60, 450, 380] }

const WOOD = '#6b4a33', WOOD_D = '#4f3524', LINEN = '#e2d8c4', BRASS = '#b8975a', GLASS = '#d6ddd6', TRAY = '#f7efdc'
const CARD_W = 0.13, PITCH = 0.155

export function build(api) {
  const { pack, card, label, shadow } = api
  // Long boxes are built from short segments so the bay bounds check (max of w,d) stays honest.
  const box = (o) => {
    const n = Math.max(1, Math.ceil(Math.max(o.w, o.d) / 0.8 - 1e-6))
    if (n === 1 || o.ry) return api.box(o)
    if (o.w >= o.d) for (let i = 0; i < n; i++) api.box({ ...o, w: o.w / n, x: o.x - o.w / 2 + (i + 0.5) * o.w / n })
    else for (let i = 0; i < n; i++) api.box({ ...o, d: o.d / n, z: o.z - o.d / 2 + (i + 0.5) * o.d / n })
  }
  const D = 0.6, H0 = 0.45, TOP = 2.2, CW = 1.7 // case depth, deck height, glass top, case width

  // One showcase: base cabinet, back panel, thin frame, glass shelves. fz = local front z.
  const showcase = (shelves) => {
    const fz = D / 2
    shadow({ x: 0, z: 0, w: CW + 0.15, d: D + 0.15, strength: 0.6 })
    box({ x: 0, y: 0, z: 0, w: CW, h: H0, d: D, color: WOOD })               // base cabinet
    box({ x: 0, y: 0, z: fz - 0.02, w: CW - 0.04, h: 0.08, d: 0.02, color: WOOD_D }) // kick plate
    box({ x: 0, y: H0, z: -fz + 0.015, w: CW, h: TOP - H0, d: 0.03, color: LINEN })  // back panel
    box({ x: 0, y: H0 - 0.005, z: 0, w: CW - 0.04, h: 0.01, d: D - 0.04, color: '#d9cdb6' }) // deck lining
    for (const sx of [-1, 1]) {
      for (let k = 0; k < 3; k++) box({ x: sx * (CW / 2 - 0.01), y: H0, z: -D / 3 + k * D / 3, w: 0.02, h: TOP - H0, d: D / 3, color: '#cdd3cc' }) // side glass edge
      box({ x: sx * (CW / 2 - 0.0125), y: H0, z: fz - 0.0125, w: 0.025, h: TOP - H0, d: 0.025, color: WOOD_D }) // front stile
      box({ x: sx * (CW / 2 - 0.0125), y: H0, z: -fz + 0.04, w: 0.025, h: TOP - H0, d: 0.025, color: WOOD_D }) // rear stile
    }
    box({ x: 0, y: H0, z: fz - 0.0125, w: CW, h: 0.025, d: 0.025, color: WOOD_D })   // bottom rail
    box({ x: 0, y: TOP, z: 0, w: CW + 0.04, h: 0.14, d: D + 0.04, color: WOOD })     // crown
    box({ x: 0, y: TOP - 0.01, z: 0, w: CW - 0.06, h: 0.01, d: D - 0.08, color: '#fbf3dc' }) // light strip
    box({ x: 0, y: TOP + 0.14, z: 0, w: CW + 0.08, h: 0.025, d: D + 0.08, color: WOOD_D })
    for (const y of shelves) {
      box({ x: 0, y, z: 0.0, w: CW - 0.05, h: 0.008, d: D - 0.06, color: GLASS })     // glass shelf
      box({ x: 0, y: y - 0.004, z: fz - 0.035, w: CW - 0.05, h: 0.012, d: 0.006, color: '#bfc9c1' }) // glass edge
      for (const sx of [-1, 1]) box({ x: sx * (CW / 2 - 0.05), y: y - 0.02, z: 0, w: 0.012, h: 0.02, d: D - 0.1, color: BRASS }) // brackets
    }
  }

  // One shelf level of carded figures: optional back row on a riser, front row, shelf-edge cards per block.
  const cardRow = (y, models, backRow, fz) => {
    const n = models.length, x0 = -((n - 1) * PITCH) / 2
    if (backRow) {
      box({ x: 0, y, z: -0.12, w: n * PITCH + 0.04, h: 0.09, d: 0.16, color: '#efe6d2' }) // riser
      shadow({ x: 0, y: y + 0.092, z: -0.12, w: n * PITCH, d: 0.08, strength: 0.35 })
      models.forEach((m, i) => { const c = CARD[m]; pack({ ...c, x: x0 + i * PITCH, y: y + 0.09, z: -0.14, w: CARD_W, d: 0.025, rx: -4 }) })
    }
    shadow({ x: 0, y: y + 0.01, z: 0.08, w: n * PITCH, d: 0.07, strength: 0.4 })
    models.forEach((m, i) => {
      const c = CARD[m]
      box({ x: x0 + i * PITCH, y: y + 0.008, z: 0.075, w: 0.08, h: 0.02, d: 0.06, color: '#f3ecdc' }) // small riser block
      pack({ ...c, x: x0 + i * PITCH, y: y + 0.028, z: 0.08, w: CARD_W, d: 0.025, rx: -4 })
    })
    // shelf-edge cards, one per run of the same model
    let s = 0
    for (let i = 1; i <= n; i++) if (i === n || models[i] !== models[s]) {
      const m = models[s], c = CARD[m], cx = x0 + ((s + i - 1) / 2) * PITCH
      label({ text: `${c.name} Mod. ${m} | Mexico 1973 | ${c.price}`, x: cx, y: y - 0.034, z: y === 0.45 ? fz + 0.003 : fz - 0.028, w: Math.min(0.62, (i - s) * PITCH - 0.02), h: 0.03, bg: '#f6f1e4', fg: '#3a2e24' })
      s = i
    }
  }

  const framed = (img, crop, x, y, z, w) => {
    const h = w * api.aspect(img, crop)
    box({ x, y: y - 0.025, z, w: w + 0.05, h: h + 0.05, d: 0.02, color: WOOD_D })
    box({ x, y: y - 0.012, z: z + 0.011, w: w + 0.024, h: h + 0.024, d: 0.004, color: '#f4eddd' }) // mat
    card({ img, crop, x, y, z: z + 0.016, w })
    return h
  }

  const CZ = -1.3, FZ = D / 2
  // Left case: Base de Lanzamiento cards
  const left = [0.85, 1.25, 1.65]
  api.at({ x: -1.95, z: CZ }, () => {
    showcase(left)
    const row = [280, 280, 280, 280, 280, 281, 281, 281, 281, 281]
    cardRow(H0, row, true, FZ); cardRow(0.85, row, true, FZ); cardRow(1.25, [...row].reverse(), true, FZ); cardRow(1.65, row, false, FZ)
    framed(W + '25-2.webp', [0, 0, 520, 765], -0.5, 1.93, -FZ + 0.03, 0.17)
    framed(A + '36-01.webp', null, 0, 1.93, -FZ + 0.03, 0.3)
    framed(A + '36-08.webp', null, 0.5, 1.93, -FZ + 0.03, 0.29)
    label({ text: 'CARDED SPACE FIGURES  |  LILI LEDY, MEXICO', x: 0, y: TOP + 0.04, z: FZ + 0.025, w: 1.3, h: 0.06, bg: '#3b2a1e', fg: '#f1e4c4', bold: true })
  })
  // Right case: Exploracion Lunar cards
  api.at({ x: 1.95, z: CZ }, () => {
    showcase(left)
    const row = [284, 284, 284, 285, 285, 285, 285, 286, 286, 286]
    cardRow(H0, row, true, FZ); cardRow(0.85, row, true, FZ); cardRow(1.25, [...row].reverse(), true, FZ); cardRow(1.65, row, false, FZ)
    framed(W + '25-3.webp', [0, 0, 498, 715], -0.5, 1.93, -FZ + 0.03, 0.17)
    framed(A + '36-09.webp', null, 0, 1.93, -FZ + 0.03, 0.29)
    framed(A + '35-04.webp', null, 0.5, 1.93, -FZ + 0.03, 0.3)
    label({ text: 'EXPLORACION LUNAR  |  MOD. 284-286, 1973', x: 0, y: TOP + 0.04, z: FZ + 0.025, w: 1.3, h: 0.06, bg: '#3b2a1e', fg: '#f1e4c4', bold: true })
  })
  // Center case: boxed sets, the pecking chicken, framed catalogue spreads
  api.at({ x: 0, z: CZ }, () => {
    showcase([0.95])
    // deck: Super Capitan Boy de Luxe box flanked by Mini deluxe sets
    shadow({ x: 0, y: H0 + 0.006, z: -0.02, w: 0.56, d: 0.34, strength: 0.5 })
    pack({ ...BIGBOX, x: 0, y: H0 + 0.005, z: -0.02, w: 0.52, d: 0.3 })
    label({ text: 'Super Capitan Boy de Luxe | Mexico c.1972 | $64.00', x: 0, y: H0 - 0.034, z: FZ + 0.003, w: 0.5, h: 0.03, bg: '#f6f1e4', fg: '#3a2e24' })
    for (const sx of [-1, 1]) {
      box({ x: sx * 0.58, y: H0 + 0.005, z: 0.07, w: 0.36, h: 0.05, d: 0.14, color: '#efe6d2' }) // low riser
      box({ x: sx * 0.58, y: H0 + 0.005, z: -0.13, w: 0.36, h: 0.2, d: 0.18, color: '#e8dec8' })  // tall riser
      shadow({ x: sx * 0.58, y: H0 + 0.056, z: 0.07, w: 0.32, d: 0.08, strength: 0.4 })
      shadow({ x: sx * 0.58, y: H0 + 0.206, z: -0.13, w: 0.32, d: 0.08, strength: 0.4 })
      pack({ ...DELUXE, x: sx * 0.58, y: H0 + 0.055, z: 0.07, w: 0.3, d: 0.06, rx: -3 })
      pack({ ...DELUXE, x: sx * 0.58, y: H0 + 0.205, z: -0.13, w: 0.3, d: 0.06, rx: -3 })
      label({ text: 'Mini Capitan Boy de Luxe Mod. 289 | Mexico 1973 | $34.00', x: sx * 0.58, y: H0 - 0.034, z: FZ + 0.003, w: 0.5, h: 0.03, bg: '#f6f1e4', fg: '#3a2e24' })
    }
    // glass shelf 0.95: chicken in its own small window box on a tall riser, deluxe sets lying on stands
    const y = 0.95
    box({ x: 0, y, z: 0.04, w: 0.22, h: 0.1, d: 0.2, color: '#efe6d2' })
    shadow({ x: 0, y: y + 0.102, z: 0.05, w: 0.18, d: 0.14, strength: 0.5 })
    const cw = 0.15, ch = cw * api.aspect(CHICK.img, CHICK.crop), by = y + 0.1, bz = 0.05
    box({ x: 0, y: by, z: bz - 0.02, w: cw + 0.04, h: ch + 0.06, d: 0.1, color: '#e8c74a' })      // box body
    card({ ...CHICK, x: 0, y: by + 0.02, z: bz + 0.031, w: cw })                                 // toy seen through window
    box({ x: 0, y: by, z: bz + 0.035, w: cw + 0.04, h: 0.02, d: 0.006, color: '#c3361f' })       // window frame
    box({ x: 0, y: by + ch + 0.02, z: bz + 0.035, w: cw + 0.04, h: 0.04, d: 0.006, color: '#c3361f' })
    for (const sx of [-1, 1]) box({ x: sx * (cw / 2 + 0.01), y: by, z: bz + 0.035, w: 0.02, h: ch + 0.06, d: 0.006, color: '#c3361f' })
    label({ text: 'WIND-UP', x: 0, y: by + ch + 0.027, z: bz + 0.04, w: 0.1, h: 0.025, bg: '#c3361f', fg: '#fff4d8', bold: true })
    label({ text: 'Pecking chicken | China 1970s | $12.00', x: 0, y: y - 0.034, z: FZ - 0.028, w: 0.4, h: 0.03, bg: '#f6f1e4', fg: '#3a2e24' })
    for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) {
      const x = sx * (0.33 + k * 0.33)
      shadow({ x, y: y + 0.01, z: 0.02, w: 0.28, d: 0.1, strength: 0.4 })
      pack({ ...DELUXE, x, y: y + 0.008, z: 0.02, w: 0.27, d: 0.05, rx: -6 })
    }
    label({ text: 'Mini Capitan Boy de Luxe Mod. 289 | Mexico 1973 | $34.00', x: -0.5, y: y - 0.034, z: FZ - 0.028, w: 0.5, h: 0.03, bg: '#f6f1e4', fg: '#3a2e24' })
    label({ text: 'Mini Capitan Boy de Luxe Mod. 289 | Mexico 1973 | $34.00', x: 0.5, y: y - 0.034, z: FZ - 0.028, w: 0.5, h: 0.03, bg: '#f6f1e4', fg: '#3a2e24' })
    // framed catalogue spreads, 1977 Lili Ledy Catalogo General pages 44-56
    const spreads = ['36-02', '36-03', '36-04', '36-05', '36-06', '36-07']
    spreads.forEach((s, i) => framed(A + s + '.webp', null, -0.48 + (i % 3) * 0.48, i < 3 ? 1.79 : 1.35, -FZ + 0.03, 0.4))
    label({ text: 'CATALOGO GENERAL 1977  |  MEXICO', x: 0, y: TOP + 0.04, z: FZ + 0.025, w: 1.3, h: 0.06, bg: '#3b2a1e', fg: '#f1e4c4', bold: true })
    // header banner above the center case
    box({ x: 0, y: TOP + 0.165, z: -0.05, w: 0.05, h: 0.08, d: 0.05, color: BRASS })
    framed(W + '25-1.webp', null, 0, TOP + 0.26, -0.04, 0.72)
  })
  label({ text: 'OBSCURE INTERNATIONAL FINDS', x: -1.95, y: 2.365, z: CZ + 0.22, w: 1.4, h: 0.12, bg: '#efe4c8', fg: '#3b2a1e', bold: true })
  label({ text: 'COLLECTOR SHOWCASE', x: 1.95, y: 2.365, z: CZ + 0.22, w: 1.4, h: 0.12, bg: '#efe4c8', fg: '#3b2a1e', bold: true })

  // Free-standing turning product cards on brass floor stems beside the plinth (museum standees).
  const standee = (x, z, art, w, y, text) => {
    const h = w * api.aspect(art.img, art.crop)
    shadow({ x, z, w: 0.36, d: 0.36, strength: 0.55 })
    box({ x, y: 0, z, w: 0.32, h: 0.025, d: 0.32, color: WOOD_D })            // weighted base
    box({ x, y: 0.025, z, w: 0.025, h: y - 0.025 + h * 0.3, d: 0.025, color: BRASS }) // stem up behind the card
    card({ ...art, x, y, z: z + 0.02, w, bill: 22 })
    label({ text, x, y: y - 0.06, z: z + 0.02, w: w, h: 0.05, bg: '#3b2a1e', fg: '#f1e4c4', bold: true })
  }
  standee(-1.7, 0.95, CARD[280], 0.34, 1.0, 'Mod. 280 | Mexico 1973')
  standee(1.7, 0.95, DELUXE, 0.44, 1.05, 'de Luxe Mod. 289 | 1973')
  // Low drawer plinth in front with a lit top tray
  const PZ = 0.65, PW = 2.4, PD = 0.8, PH = 0.56
  api.at({ x: 0, z: PZ }, () => {
    for (const sx of [-1, 0, 1]) shadow({ x: sx * 0.8, z: 0, w: 0.86, d: PD + 0.16, strength: 0.6 })
    box({ x: 0, y: 0, z: 0, w: PW, h: 0.06, d: PD - 0.04, color: WOOD_D })      // plinth toe
    box({ x: 0, y: 0.06, z: 0, w: PW, h: PH - 0.06, d: PD, color: WOOD })
    for (let c = 0; c < 4; c++) for (let r = 0; r < 2; r++) {
      const dx = -0.9 + c * 0.6, dy = 0.09 + r * 0.225
      box({ x: dx, y: dy, z: PD / 2 + 0.008, w: 0.56, h: 0.2, d: 0.016, color: '#7a5639' })
      box({ x: dx, y: dy + 0.12, z: PD / 2 + 0.02, w: 0.1, h: 0.018, d: 0.02, color: BRASS }) // pull
      label({ text: ['MX 1973', 'MX 1975', 'MX 1977', 'CN 1970s'][c], x: dx, y: dy + 0.155, z: PD / 2 + 0.018, w: 0.12, h: 0.03, bg: '#d9c08a', fg: '#3b2a1e' })
    }
    // tray: rim and lit floor
    const ty = PH
    box({ x: 0, y: ty, z: 0, w: PW - 0.08, h: 0.006, d: PD - 0.08, color: TRAY })
    box({ x: 0, y: ty, z: PD / 2 - 0.02, w: PW, h: 0.07, d: 0.04, color: WOOD_D })
    box({ x: 0, y: ty, z: -PD / 2 + 0.02, w: PW, h: 0.07, d: 0.04, color: WOOD_D })
    for (const sx of [-1, 1]) box({ x: sx * (PW / 2 - 0.02), y: ty, z: 0, w: 0.04, h: 0.07, d: PD, color: WOOD_D })
    box({ x: 0, y: ty + 0.07, z: PD / 2 - 0.02, w: PW, h: 0.006, d: 0.04, color: '#cfd6cf' }) // glass lid edge
    const fy = ty + 0.006
    // flat items in the tray: prints, cards, deluxe sets
    const flat = (o) => pack({ hh: 0.006, face: 'top', side: '#f2ece0', ...o, y: fy })
    flat({ img: A + '35-07.webp', x: -0.9, z: -0.12, w: 0.36 })
    flat({ img: A + '35-08.webp', x: -0.9, z: 0.18, w: 0.3 })
    flat({ img: A + '35-09.webp', x: -0.5, z: 0.16, w: 0.3 })
    flat({ img: A + '35-06.webp', x: 0.55, z: -0.1, w: 0.34 })
    flat({ img: A + '35-02.webp', x: 0.95, z: -0.1, w: 0.34 })
    flat({ img: A + '35-05.webp', x: 0.75, z: 0.22, w: 0.66 })
    pack({ ...DELUXE, face: 'top', hh: 0.04, x: -0.12, y: fy, z: -0.08, w: 0.3 })
    shadow({ x: -0.12, y: fy + 0.001, z: -0.08, w: 0.32, d: 0.24, strength: 0.4 })
    ;[280, 284, 285, 286].forEach((m, i) => {
      const c = CARD[m]
      pack({ ...c, face: 'top', hh: 0.02, x: -0.2 + i * 0.15, y: fy, z: 0.2, w: CARD_W })
    })
    ;[281, 286].forEach((m, i) => pack({ ...CARD[m], face: 'top', hh: 0.02, x: -0.5 + i * 0.15, z: -0.14, y: fy, w: CARD_W }))
    // small turning museum card on a stand in the tray: a carded Capitan Boy
    box({ x: 0.2, y: fy, z: -0.22, w: 0.12, h: 0.012, d: 0.08, color: BRASS })
    box({ x: 0.2, y: fy + 0.012, z: -0.24, w: 0.012, h: 0.1, d: 0.012, color: BRASS })
    card({ ...CARD[285], x: 0.2, y: fy + 0.05, z: -0.225, w: 0.13, bill: 25 })
    label({ text: 'Loose figures, film stills, catalogue proofs | Mexico 1972-77', x: 0, y: ty + 0.012, z: PD / 2 + 0.002, w: 1.0, h: 0.04, bg: '#3b2a1e', fg: '#f1e4c4' })
  })
}
