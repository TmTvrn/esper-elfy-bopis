// Display 05: Die-cast Japanese robot windows.
// A three-bay glass-fronted collector cabinet: framed panes (thin mullions + faint glass edges, no opaque "glass"),
// glass shelves with back-row risers, a lit valance header, catalog booklets as small tickets,
// and a closed base with sliding doors and a center overstock niche of long cartons.
export const title = 'Die-cast robot windows'
export const note = 'glass-fronted cabinet wall: tall boxed robots on glass shelves with risers, lit valance, overstock base'

const S = '03-sofubi/'
// Package crops: front-face rectangles picked by eye from the archive photos (pixels in the source image).
const P = {
  tet: { img: S + '001.webp', crop: [112, 46, 222, 356], w: 0.22, d: 0.12, side: '#1d2238' },       // Tetsujin 28 carton, front face only
  gord: { img: S + '002.webp', crop: [78, 110, 318, 272], w: 0.38, d: 0.11, side: '#1a1a22' },      // Gordian wide carton
  shog: { img: S + '008.webp', crop: [250, 30, 140, 336], w: 0.16, d: 0.11, side: '#2a2018' },      // Shogun Goldorak tall box
  shog2: { img: S + '009.webp', crop: [115, 25, 228, 381], w: 0.2, d: 0.12, side: '#2a2018' },     // same, closer photo (bottom cut)
  aqua: { img: S + '011.webp', crop: [38, 0, 262, 406], w: 0.22, d: 0.12, side: '#6f8fb0' },        // Jugarama Aquamax portrait carton
  ultra: { img: S + '011.webp', crop: [305, 0, 278, 406], w: 0.22, d: 0.12, side: '#2b3f86' },      // Jugarama Ultraman portrait carton
  sky: { img: S + '017.webp', crop: [222, 118, 178, 172], w: 0.24, d: 0.12, side: '#c8c2b8' },      // Sky Charger box in acrylic case
  sunv: { img: S + '017.webp', crop: [378, 32, 162, 228], w: 0.2, d: 0.12, side: '#1b1b1f' },       // Godaikin Sun Vulcan black carton
  redw: { img: S + '017.webp', crop: [2, 115, 128, 170], w: 0.18, d: 0.1, side: '#b8262a' },        // red jet-robot box
  gatt: { img: S + '015.webp', crop: [430, 140, 148, 195], w: 0.2, d: 0.12, side: '#d8d4cc' },      // red/white sentai robot box
  grn: { img: S + '015.webp', crop: [258, 80, 105, 280], w: 0.13, d: 0.11, side: '#2c4a22' },       // tall green Lioger box
  zoid: { img: S + '025.webp', crop: [20, 20, 3467, 2440], w: 0.42, d: 0.13, side: '#1a1830' },     // Zoids Shield Liger scan
  scope: { img: S + '014.webp', crop: [113, 225, 152, 181], w: 0.22, d: 0.12, side: '#e8e6e0' },    // Scopedog white box
  beast: { img: S + '014.webp', crop: [288, 42, 95, 150], w: 0.15, d: 0.09, side: '#6a2a2a' },      // Beast Wars box in acrylic
  laser: { img: S + '014.webp', crop: [462, 55, 172, 110], w: 0.3, d: 0.12, side: '#1c1c24' },      // wide black gattai carton
  pinkw: { img: S + '014.webp', crop: [258, 262, 172, 144], w: 0.26, d: 0.11, side: '#c03a3a' },    // wide jet carton
  pink: { img: S + '014.webp', crop: [462, 225, 112, 130], w: 0.2, d: 0.11, side: '#d27a8a' },      // pink robot box in acrylic
  blk: { img: S + '016.webp', crop: [272, 0, 198, 130], w: 0.3, d: 0.12, side: '#18181c' },         // wide black carton, top shelf
  red: { img: S + '016.webp', crop: [295, 232, 170, 174], w: 0.24, d: 0.12, side: '#c8302c' },      // red box in acrylic
  dark: { img: S + '016.webp', crop: [465, 150, 148, 240], w: 0.18, d: 0.12, side: '#22222a' },     // dark tall Daimos-like carton
  jet: { img: S + '016.webp', crop: [0, 230, 210, 160], w: 0.26, d: 0.11, side: '#b83030' },        // red/blue jet carton
}
const PRICE = { tet: 'Tetsujin 28  $64', gord: 'Gordian  $58', shog: 'Shogun  $79', shog2: 'Shogun  $79', aqua: 'Aquamax  $72',
  ultra: 'Ultraman  $72', sky: 'Sky Charger  $38', sunv: 'Sun Vulcan  $96', redw: 'Jet Robo  $24', gatt: 'Gattai  $44',
  grn: 'Lioger  $36', zoid: 'Shield Liger  $42', scope: 'Scopedog  $48', beast: 'Beast  $28', laser: 'Gattai set  $88',
  pinkw: 'Jet base  $52', pink: 'Robo  $26', blk: 'DX set  $110', red: 'Sentai  $46', dark: 'Daimos  $68', jet: 'Jet set  $40' }

const WOOD = '#6e5642', WOOD_D = '#4e3d2f', BACK = '#cdbda4', GLASS = '#cfdcd8', EDGE = '#b6c9c4', BRASS = '#a88a5a'
const X0 = -2.8, X1 = 2.8, ZB = -0.95, ZF = 0.06
const BAYS = [-1.865, 0, 1.865], BW = 1.79
const LEVELS = [0.6, 1.11, 1.61], TOP = 2.25 // shelf tops; case ceiling

export function build(api) {
  let facings = 0
  // long fixture parts are built from <=1 m segments (keeps the bay-bounds check exact; looks identical)
  const split = (fn) => (o) => {
    const n = Math.max(1, Math.ceil((o.w || 0) / 1.0)), m = Math.max(1, Math.ceil((o.d || 0) / 0.4))
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++)
      fn({ ...o, x: (o.x || 0) - o.w / 2 + (i + 0.5) * o.w / n, w: o.w / n, z: (o.z || 0) - (o.d || 0) / 2 + (j + 0.5) * (o.d || 0) / m, d: (o.d || 0) / m })
  }
  const box = split(api.box), shadow = split(api.shadow)
  const H = (k) => P[k].w * api.aspect(P[k].img, P[k].crop)
  const put = (k, x, y, z, extra = {}) => { const p = P[k]; api.pack({ ...p, x, y, z, ...extra }); facings++; return H(k) }

  // ---------- base: closed cabinet with sliding doors, center overstock niche ----------
  shadow({ x: 0, z: -0.42, w: 5.9, d: 1.4, strength: 0.55 })
  box({ x: 0, y: 0, z: -0.47, w: 5.56, h: 0.08, d: 0.9, color: '#2e2620' }) // recessed toe kick
  for (const s of [-1, 1]) box({ x: s * 1.85, y: 0.08, z: -0.45, w: 1.94, h: 0.5, d: 1.0, color: WOOD }) // side base blocks
  box({ x: 0, y: 0.58, z: -0.44, w: 5.68, h: 0.02, d: 1.04, color: WOOD_D }) // base top edge
  for (const bx of [BAYS[0], BAYS[2]]) {
    for (const s of [-1, 1]) { // two sliding doors per side bay
      box({ x: bx + s * 0.44, y: 0.11, z: 0.06 + (s > 0 ? 0.012 : 0), w: 0.86, h: 0.44, d: 0.02, color: '#7d6550' })
      box({ x: bx + s * 0.44 - s * 0.33, y: 0.3, z: 0.085, w: 0.02, h: 0.1, d: 0.01, color: BRASS })
    }
  }
  // center niche: overstock cartons behind sliding glass (frame only)
  box({ x: 0, y: 0.08, z: -0.93, w: 1.76, h: 0.5, d: 0.04, color: '#3a2f26' }) // niche back
  box({ x: 0, y: 0.08, z: -0.45, w: 1.76, h: 0.032, d: 0.96, color: '#5c4a3a' }) // niche floor
  box({ x: 0, y: 0.1, z: -0.06, w: 1.74, h: 0.012, d: 0.24, color: '#5c4a3a' })
  const lg13 = { img: S + '013.webp', crop: [0, 95, 720, 250], w: 0.62, d: 0.38, side: '#c23524' }
  const lg12 = { img: S + '012.webp', crop: [60, 95, 560, 190], w: 0.62, d: 0.36, side: '#2b7a86' }
  const h13 = 0.62 * api.aspect(lg13.img, lg13.crop)
  api.pack({ ...lg13, x: -0.5, y: 0.112, z: -0.28 }); facings++
  api.pack({ ...lg12, x: -0.48, y: 0.112 + h13, z: -0.29 }); facings++
  put('zoid', 0.2, 0.112, -0.25, { d: 0.3 })
  put('gord', 0.62, 0.112, -0.24, { w: 0.3, d: 0.26 })
  shadow({ x: 0, y: 0.113, z: -0.25, w: 1.6, d: 0.45, strength: 0.6 })
  // niche glass frame: rails and faint glass edges
  box({ x: 0, y: 0.56, z: 0.07, w: 1.76, h: 0.025, d: 0.03, color: BRASS })
  box({ x: 0, y: 0.09, z: 0.07, w: 1.76, h: 0.025, d: 0.03, color: BRASS })
  for (const ex of [-0.87, 0, 0.87]) box({ x: ex, y: 0.1, z: 0.075, w: 0.012, h: 0.46, d: 0.012, color: EDGE })
  api.label({ text: 'OVERSTOCK  ask staff', x: 0, y: 0.03, z: 0.04, w: 0.5, h: 0.04, bg: '#2e2620', fg: '#e8dcc4' })

  // ---------- upper case: back, side returns, top ----------
  box({ x: 0, y: 0.6, z: ZB - 0.02, w: 5.6, h: 1.66, d: 0.04, color: BACK })
  for (const s of [-1, 1]) {
    box({ x: s * 2.83, y: 0.6, z: -0.44, w: 0.06, h: 1.66, d: 1.04, color: WOOD })
    box({ x: s * 2.83, y: 0.08, z: -0.44, w: 0.07, h: 0.52, d: 1.06, color: WOOD_D })
  }
  box({ x: 0, y: TOP, z: -0.44, w: 5.72, h: 0.05, d: 1.04, color: WOOD })
  // inner back dividers behind mullions
  for (const dx of [-0.93, 0.93]) box({ x: dx, y: 0.6, z: -0.5, w: 0.03, h: 1.65, d: 0.88, color: '#bba98e' })

  // ---------- lit valance header ----------
  box({ x: 0, y: 2.3, z: -0.05, w: 5.76, h: 0.34, d: 0.16, color: '#f2e6cc' })
  box({ x: 0, y: 2.3, z: 0.03, w: 5.76, h: 0.02, d: 0.02, color: BRASS })
  box({ x: 0, y: 2.62, z: 0.03, w: 5.76, h: 0.02, d: 0.02, color: BRASS })
  box({ x: 0, y: 2.245, z: -0.15, w: 5.5, h: 0.008, d: 0.05, color: '#fff6dc' }) // light strip under top
  api.label({ text: 'DIE-CAST JAPANESE ROBOTS', x: 0, y: 2.37, z: 0.035, w: 2.4, h: 0.2, bg: '#f2e6cc', fg: '#3a2a1c', bold: true })
  api.label({ text: 'Super alloy  |  Jumbo  |  Gattai', x: -1.85, y: 2.41, z: 0.035, w: 1.0, h: 0.11, bg: '#f2e6cc', fg: '#6a4c30' })
  api.label({ text: 'Collector cases  1974-2001', x: 1.85, y: 2.41, z: 0.035, w: 1.0, h: 0.11, bg: '#f2e6cc', fg: '#6a4c30' })
  // TV spot stills as small framed screens on the valance ends
  for (const [img, x] of [[S + '032.webp', -2.62], [S + '033.webp', 2.62]]) {
    box({ x, y: 2.33, z: 0.03, w: 0.4, h: 0.28, d: 0.02, color: '#2a2420' })
    api.card({ img, x, y: 2.35, z: 0.042, w: 0.32 })
  }

  // ---------- glass shelves and front frame ----------
  for (const bx of BAYS) {
    for (const y of LEVELS.slice(1)) {
      box({ x: bx, y: y - 0.01, z: -0.44, w: BW - 0.04, h: 0.01, d: 0.9, color: GLASS })
      box({ x: bx, y: y - 0.01, z: 0.005, w: BW - 0.04, h: 0.01, d: 0.008, color: EDGE }) // green glass edge
      for (const s of [-1, 1]) box({ x: bx + s * (BW / 2 - 0.05), y: y - 0.025, z: -0.05, w: 0.02, h: 0.015, d: 0.03, color: BRASS }) // pins
    }
  }
  // mullions (thin frames only; the glass itself is implied)
  for (const mx of [X0, -0.93, 0.93, X1]) box({ x: mx, y: 0.6, z: ZF, w: 0.045, h: 1.65, d: 0.04, color: BRASS })
  box({ x: 0, y: 0.6, z: ZF, w: 5.65, h: 0.03, d: 0.04, color: BRASS })
  box({ x: 0, y: 2.22, z: ZF, w: 5.65, h: 0.03, d: 0.04, color: BRASS })
  for (const bx of BAYS) for (const s of [-1, 1]) box({ x: bx + s * (BW / 2 - 0.04), y: 0.63, z: ZF + 0.01, w: 0.006, h: 1.59, d: 0.006, color: '#e4efec' })
  // lock + hinge details
  for (const bx of BAYS) box({ x: bx, y: 0.635, z: ZF + 0.02, w: 0.05, h: 0.03, d: 0.01, color: '#d6c089' })

  // ---------- stock: three bays grouped by color ----------
  // each tier: back row raised on a riser, front row on the glass; rows centered in the bay
  const row = (bx, y, z, keys, maxW = 1.68, sc = 1) => {
    const items = keys.map((k) => (Array.isArray(k) ? k : [k]))
    const widths = items.map((st) => Math.max(...st.map((k) => P[k].w * sc)))
    const sum = widths.reduce((a, b) => a + b, 0)
    const gap = Math.max(0.015, (maxW - sum) / (items.length + 1))
    let x = bx - (sum + gap * (items.length - 1)) / 2
    items.forEach((st, i) => {
      const cx = x + widths[i] / 2
      let yy = y
      st.forEach((k) => { yy += sc * put(k, cx + (api.rand() - 0.5) * 0.01, yy, z + (api.rand() - 0.5) * 0.01, { w: P[k].w * sc }) })
      shadow({ x: cx, y: y + 0.001, z, w: widths[i] + 0.04, d: 0.16, strength: 0.45 })
      x += widths[i] + gap
    })
    return items.map((st) => st[0])
  }
  const riser = (bx, y) => {
    box({ x: bx, y, z: -0.62, w: BW - 0.1, h: 0.06, d: 0.42, color: '#e6dccb' })
    box({ x: bx, y, z: -0.41, w: BW - 0.1, h: 0.06, d: 0.005, color: '#cdbfa8' })
    return y + 0.06
  }
  const tickets = (bx, y, keys) => { // shelf-edge price tickets, one per product group
    const uniq = [...new Set(keys)]
    uniq.forEach((k, i) => {
      const x = bx - 0.4 + i * (0.8 / Math.max(1, uniq.length - 1))
      api.label({ text: PRICE[k], x, y: y + 0.002, z: 0.02, w: 0.2, h: 0.03, bg: '#fbf7ec', fg: '#2a2724', rx: -20 })
    })
  }
  const TIERS = [
    // bay L: blues and darks
    [[['zoid'], ['zoid'], ['zoid']], ['scope', 'beast', 'beast', 'scope', 'scope']],
    [[['gord'], ['gord'], ['gord']], ['scope', 'sunv', 'beast', 'sunv', 'scope']],
    [[['tet'], ['tet'], ['tet'], ['tet'], ['tet']], ['sunv', 'dark', 'sunv', 'dark', 'sunv']],
    // bay C: reds and yellows, the tall Jumbo cartons
    [[['shog2'], ['shog2'], ['shog2'], ['shog2']], ['sky', 'redw', 'gatt', 'redw', 'sky']],
    [[['aqua'], ['ultra'], ['aqua'], ['ultra'], ['ultra']], ['gatt', 'gatt', 'red', 'gatt', 'red']],
    [[['shog'], ['shog'], ['shog'], ['shog'], ['shog'], ['shog']], ['aqua', 'ultra', 'shog2', 'aqua', 'ultra']],
    // bay R: wide gattai cartons, stacked
    [[['jet', 'pinkw'], ['gord'], ['jet', 'pinkw']], ['pink', 'beast', 'red', 'pink', 'beast']],
    [[['blk', 'laser'], ['grn'], ['grn'], ['blk', 'laser']], ['jet', 'pinkw', 'jet']],
    [[['zoid'], ['grn'], ['grn'], ['grn'], ['zoid']], ['pink', 'red', 'pinkw', 'pink']],
  ]
  BAYS.forEach((bx, b) => LEVELS.forEach((lv, t) => {
    const [back, front] = TIERS[b * 3 + t]
    const top = t === 2, sc = top ? 0.88 : 1 // top tier: smaller boxes, lower riser, so tops stay under ~1.95 m
    const ry = top ? (box({ x: bx, y: lv, z: -0.62, w: BW - 0.1, h: 0.025, d: 0.42, color: '#e6dccb' }), lv + 0.025) : riser(bx, lv)
    row(bx, ry, -0.6, back, 1.68, sc)
    row(bx, lv, -0.2, front, 1.68, sc)
    tickets(bx, lv, front.concat(back.map((s) => s[0])).slice(0, 4))
  }))

  // catalog booklets as small leaning tickets on the base ledge, in front of the bottom row
  const books = ['021', '022', '023', '024']
  const BOOKCROP = { '022': [57, 2, 100, 136] }
  BAYS.forEach((bx) => books.forEach((n, i) => {
    const x = bx - 0.78 + i * 0.07 + (i > 1 ? 1.36 : 0)
    api.card({ img: S + n + '.webp', crop: BOOKCROP[n], x, y: 0.6, z: -0.04, w: 0.06, rx: -14 })
    facings++
  }))
  api.label({ text: 'Free catalogs', x: BAYS[1] - 0.68, y: 0.6, z: 0.035, w: 0.18, h: 0.026, bg: '#3a2a1c', fg: '#f2e6cc', rx: -20 })
  // ---------- free-standing turning cards at shopper height ----------
  const standee = (img, crop, x, z, w, bill, plinthH = 0.05) => {
    const h = w * api.aspect(img, crop)
    shadow({ x, z, w: w + 0.2, d: 0.5, strength: 0.6 })
    box({ x, y: 0, z, w: w * 0.7, h: plinthH, d: 0.36, color: WOOD_D }) // weighted floor base
    box({ x, y: plinthH, z: z - 0.06, w: 0.03, h: h * 0.85, d: 0.03, color: BRASS }) // stem behind the cut-out
    api.card({ img, crop, x, y: plinthH + 0.01, z, w, bill }); facings++
  }
  standee(S + '008.webp', [250, 30, 140, 336], -2.45, 1.05, 0.56, 22)   // life-size Shogun Goldorak carton standee
  standee(S + '001.webp', [112, 46, 222, 356], 2.5, 1.0, 0.44, 18, 0.42) // Tetsujin 28 carton on a riser plinth
  // catalog easel on a small lectern beside the Tetsujin standee
  box({ x: 1.95, y: 0, z: 1.15, w: 0.3, h: 0.9, d: 0.26, color: WOOD })
  box({ x: 1.95, y: 0.9, z: 1.15, w: 0.34, h: 0.03, d: 0.3, color: WOOD_D })
  shadow({ x: 1.95, z: 1.15, w: 0.45, d: 0.4, strength: 0.55 })
  box({ x: 1.95, y: 0.93, z: 1.1, w: 0.02, h: 0.18, d: 0.02, color: BRASS })
  api.card({ img: S + '023.webp', x: 1.95, y: 0.93, z: 1.12, w: 0.2, bill: 25 }); facings++
  api.label({ text: '1999 Big Toy Catalog  free', x: 1.95, y: 0.76, z: 1.285, w: 0.28, h: 0.04, bg: '#f4f0e6', fg: '#3a2a1c' })
  api.facings = facings
}
