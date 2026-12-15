// Display 02: Figure multipack endcap. A 2.8 m gondola endcap with two angled wing returns.
// Rhythm, bottom to top: shipper cases on a deep base deck, flat-stacked boxed sets and closed
// collector boxes, tall window boxes, 8 in. figure window boxes, then pre-pack counter trays with
// die-cut headers on a stepped-back top deck. Crops are package rectangles; notes in crops/02.json.
export const title = 'Figure multipack endcap'
export const note = 'Stepped endcap of shippers, boxed sets, window boxes and pre-pack counter trays with wing returns'

const P = (n) => `02-figures/${n}.webp`
const C = {
  // shippers and mailers
  ship9: [P('009'), [15, 20, 435, 290], '#b98a52'],
  ship10: [P('010'), [150, 30, 240, 220], '#b07c45'],
  ship11: [P('011'), [40, 50, 470, 200], '#c08a3e'],
  mail29: [P('029'), [20, 20, 410, 230], '#c9a35c'],
  mail30: [P('030'), [5, 85, 400, 400], '#b89468'],
  // boxed sets
  spxLid: [P('050'), [15, 15, 540, 380], '#20243a'],
  spxEdge: [P('052'), [18, 228, 565, 52], '#20243a'],
  spxTray: [P('051'), [10, 10, 575, 360], '#5f9bb8'],
  tmnt: [P('039'), [22, 6, 136, 142], '#1c2320'],
  tmntBack: [P('040'), [20, 5, 145, 143], '#1c2320'],
  aquaSolid: [P('012'), [265, 195, 195, 185], '#7b3f8c'],
  // Fighting Furies window boxes
  ff22: [P('022'), [168, 25, 186, 560], '#8a4a26'],
  ff24: [P('024'), [78, 35, 188, 555], '#7d4a2a'],
  ff25: [P('025'), [102, 30, 268, 555], '#d9a92e'],
  ff27: [P('027'), [80, 32, 310, 560], '#d9a92e'],
  ff26: [P('026'), [70, 40, 205, 545], '#e0b632'],
  ff28: [P('028'), [58, 40, 300, 545], '#e0b632'],
  // Mego 8 in. window boxes (cut from the counter tray photos)
  batman: [P('002'), [122, 205, 88, 190], '#b0399a'],
  robin: [P('002'), [215, 205, 98, 195], '#2f8a8c'],
  aquaman: [P('002'), [320, 200, 100, 200], '#a04fb0'],
  joker: [P('005'), [92, 248, 73, 178], '#7bb33c'],
  riddler: [P('005'), [168, 248, 77, 178], '#d8c53a'],
  mxy: [P('005'), [248, 248, 80, 168], '#d8462e'],
  penguin: [P('005'), [332, 248, 78, 168], '#e07a2a'],
}
const WOOD = '#8a6e4e', WOOD_D = '#6f573c', PANEL = '#d8cfbd', METAL = '#9c968c', LIP = '#c9bfa9', CARD = '#ece6d8'

export function build(api) {
  const pk = (k, o) => { const [img, crop, side] = C[k]; api.pack({ img, crop, side, ...o }) }
  const asp = (k) => C[k][1][3] / C[k][1][2]
  const ticket = (x, y, z, text, price) => {
    api.label({ text: `${text}  ${price}`, x, y, z, w: 0.3, h: 0.032, bg: '#fbf8ef', fg: '#2a2724', bold: true })
  }
  // Fill a row of facings left to right from a pattern, centered between x0 and x1, at fixed height h.
  const row = (keys, x0, x1, y, z, h, d, deep = 1, gap = 0.008) => {
    const ws = []; let tot = 0, i = 0
    while (true) { const w = h / asp(keys[i % keys.length]); if (tot + w + (ws.length ? gap : 0) > x1 - x0) break; tot += w + (ws.length ? gap : 0); ws.push([keys[i % keys.length], w]); i++ }
    let x = x0 + (x1 - x0 - tot) / 2
    for (const [k, w] of ws) {
      for (let r = 0; r < deep; r++) pk(k, { x: x + w / 2, y, z: z - d / 2 - r * (d + 0.01), w, h, d })
      x += w + gap
    }
    api.shadow({ x: (x0 + x1) / 2, y: y + 0.001, z: z - (d * deep) / 2, w: tot, d: d * deep + 0.03, strength: 0.4 })
  }

  // ---------- main endcap gondola: 2.8 m wide, back panel at z -0.78 ----------
  const W = 2.8, BZ = -0.78
  api.shadow({ x: 0, z: -0.2, w: 3.0, d: 1.3, strength: 0.55 })
  api.box({ x: 0, y: 0, z: -0.2, w: W + 0.06, h: 0.15, d: 1.16, color: WOOD_D })      // base deck plinth
  api.box({ x: 0, y: 0.15, z: -0.2, w: W + 0.06, h: 0.012, d: 1.16, color: LIP })     // deck top
  for (let k = 0; k < 4; k++) api.box({ x: -1.08 + k * 0.72, y: 0.02, z: 0.385, w: 0.72, h: 0.11, d: 0.012, color: '#4e4235' }) // kick plate
  api.box({ x: 0, y: 0.15, z: BZ - 0.02, w: W, h: 2.1, d: 0.03, color: PANEL })      // back panel
  for (const ux of [-W / 2, 0, W / 2]) api.box({ x: ux, y: 0.15, z: BZ + 0.01, w: 0.04, h: 2.1, d: 0.05, color: METAL })
  for (const sx of [-1, 1]) {                                                          // side returns (end panels)
    api.box({ x: sx * (W / 2 + 0.02), y: 0.15, z: -0.42, w: 0.03, h: 1.55, d: 0.74, color: WOOD })
    api.box({ x: sx * (W / 2 + 0.02), y: 1.7, z: -0.56, w: 0.03, h: 0.55, d: 0.46, color: WOOD })
  }
  // stepped shelves: [top surface y, front z]
  const shelves = [[0.52, -0.06], [0.92, -0.12], [1.30, -0.2], [1.66, -0.3]]
  for (const [y, fz] of shelves) {
    const d = fz - BZ
    api.box({ x: 0, y: y - 0.025, z: BZ + d / 2, w: W - 0.04, h: 0.025, d, color: WOOD })
    api.box({ x: 0, y: y - 0.04, z: fz + 0.008, w: W - 0.04, h: 0.05, d: 0.016, color: LIP }) // shelf lip / ticket rail
  }

  // L0 deck: shipper cases, front row plus a back row tucked under shelf 1
  {
    const y = 0.162, h = 0.3
    const front = [['ship9', 0.44], ['ship10', 0.33], ['mail29', 0.5], ['ship9', 0.44], ['ship10', 0.33], ['mail29', 0.5]]
    let tot = front.reduce((s, f) => s + f[1], 0) + 0.02 * 5, x = -tot / 2
    for (const [k, w] of front) { pk(k, { x: x + w / 2, y, z: 0.15, w, h, d: 0.4 }); x += w + 0.02 }
    x = -tot / 2
    for (const [k, w] of front) { pk(k, { x: x + w / 2, y, z: -0.37, w, h: 0.3, d: 0.38 }); x += w + 0.02 }
    api.shadow({ x: 0, y: 0.163, z: -0.1, w: tot, d: 0.95, strength: 0.45 })
    ticket(-0.95, 0.06, 0.393, 'CASE PACK 24 FIGURES', '$59.99')
    ticket(0.95, 0.06, 0.393, 'MONSTER 4-PACK', '$6.95')
  }

  // L1 (0.52): flat-stacked Spacex sets on the left, closed TMNT collector boxes on the right
  {
    const y = 0.52, lw = 0.4, ld = lw * asp('spxLid'), bh = 0.045
    for (const [i, cx] of [-1.17, -0.74, -0.31].entries()) {
      for (const [r, cz] of [[0, -0.06 - ld / 2 - 0.01], [1, -0.06 - ld * 1.5 - 0.03]].values()) {
        const n = r ? 4 : 3 + (i % 2)
        for (let s = 0; s < n - 1; s++) pk('spxEdge', { x: cx, y: y + s * bh, z: cz, w: lw, h: bh, d: ld })
        const top = i === 1 && r === 0 ? 'spxTray' : 'spxLid'
        pk(top, { x: cx, y: y + (n - 1) * bh, z: cz, w: lw, face: 'top', hh: bh, d: ld })
        api.shadow({ x: cx, y: y + 0.001, z: cz, w: lw + 0.03, d: ld + 0.03, strength: 0.45 })
      }
    }
    const tw = 0.18, th = tw * asp('tmnt'), td = 0.11
    for (let c = 0; c < 6; c++) for (let s = 0; s < 2; s++) for (let r = 0; r < 3; r++) {
      const key = c === 5 && s === 1 && r === 0 ? 'tmntBack' : 'tmnt'
      pk(key, { x: 0.12 + c * 0.205 + tw / 2, y: y + s * th, z: -0.06 - td / 2 - 0.01 - r * (td + 0.01), w: tw, h: th, d: td })
    }
    api.shadow({ x: 0.72, y: y + 0.001, z: -0.25, w: 1.25, d: 0.38, strength: 0.45 })
    ticket(-0.74, 0.476, -0.042, 'SPACEX SUPERSET 1', '$12.99')
    ticket(0.72, 0.476, -0.042, 'TMNT 30th RAPHAEL', '$24.99')
  }

  // L2 (0.92): Fighting Furies tall window boxes, grouped wood-chest then yellow, two deep
  row(['ff22', 'ff22', 'ff24', 'ff24', 'ff25', 'ff25', 'ff27', 'ff27', 'ff26', 'ff28', 'ff28', 'ff26'], -1.36, 1.36, 0.92, -0.13, 0.34, 0.1, 2)
  ticket(-0.9, 0.876, -0.102, 'FIGHTING FURIES', '$4.49')
  ticket(0.9, 0.876, -0.102, 'CAPT. HOOK / PEG LEG', '$4.49')

  // L3 (1.30): Mego 8 in. figure window boxes, heroes then foes, two deep
  row(['batman', 'robin', 'aquaman', 'batman', 'robin', 'aquaman', 'batman', 'robin', 'aquaman',
    'joker', 'riddler', 'mxy', 'penguin', 'joker', 'riddler', 'mxy', 'penguin', 'joker', 'riddler', 'mxy', 'penguin'],
  -1.36, 1.36, 1.30, -0.21, 0.27, 0.075, 2, 0.006)
  ticket(-0.7, 1.256, -0.182, 'MEGO 8 in. SUPER-HEROES', '$2.97')
  ticket(0.7, 1.256, -0.182, 'MEGO SUPER FOES', '$2.97')

  // L4 (1.66): pre-pack counter trays with die-cut headers
  const tray = (cx, tw, boxes, header, front) => {
    const y = 1.66, td = 0.3, fz = -0.33, cz = fz - td / 2
    api.shadow({ x: cx, y: y + 0.001, z: cz, w: tw + 0.04, d: td + 0.04, strength: 0.5 })
    api.box({ x: cx, y, z: cz, w: tw, h: 0.012, d: td, color: CARD })
    for (const sx of [-1, 1]) api.box({ x: cx + sx * (tw / 2 - 0.004), y, z: cz, w: 0.008, h: 0.12, d: td, color: CARD })
    api.box({ x: cx, y, z: fz - td + 0.004, w: tw, h: 0.26, d: 0.008, color: CARD })
    if (boxes.img) pk(boxes.img, { x: cx, y: y + 0.012, z: cz + 0.04, w: 0.26 / asp(boxes.img), h: 0.26, d: 0.16 })
    else {
      const ws = boxes.map((k) => 0.25 / asp(k)), tot = ws.reduce((a, b) => a + b, 0) + 0.004 * (ws.length - 1)
      let x = cx - tot / 2
      boxes.forEach((k, i) => { for (const r of [0, 1]) pk(k, { x: x + ws[i] / 2, y: y + 0.012, z: cz + 0.05 - r * 0.09, w: ws[i], h: 0.25, d: 0.075 }); x += ws[i] + 0.004 })
    }
    const [himg, hcrop] = header
    const hw = tw * 0.9, hh = Math.min(hw * hcrop[3] / hcrop[2], 0.42)
    api.card({ img: himg, crop: hcrop, x: cx, y: y + 0.25, z: fz - td + 0.01, w: hh / (hcrop[3] / hcrop[2]), h: hh })
    api.box({ x: cx, y, z: fz, w: tw, h: 0.1, d: 0.008, color: CARD })
    if (front) { const fa = front[1][3] / front[1][2], fw = Math.min(tw - 0.02, 0.094 / fa); api.card({ img: front[0], crop: front[1], x: cx, y: y + 0.004, z: fz + 0.006, w: fw, h: fw * fa }) }
  }
  tray(-1.0, 0.62, ['joker', 'riddler', 'mxy', 'penguin'], [P('005'), [95, 20, 310, 215]], [P('005'), [55, 470, 390, 72]])
  tray(-0.33, 0.6, ['batman', 'robin', 'aquaman', 'batman'], [P('002'), [125, 40, 320, 120]], [P('003'), [48, 376, 298, 118]])
  tray(0.33, 0.56, { img: 'boxes001' }, [P('001'), [95, 25, 210, 130]], null)
  tray(0.98, 0.6, { img: 'sky020' }, [P('020'), [25, 90, 170, 55]], null)
  ticket(-0.66, 1.616, -0.282, 'COUNTER TRAY 4 FIGURES', '$11.88')
  ticket(0.66, 1.616, -0.282, 'PRE-PACK DISPLAYER', '$14.99')

  // header
  api.box({ x: 0, y: 2.25, z: BZ + 0.02, w: W + 0.1, h: 0.42, d: 0.05, color: '#3f362c' })
  api.label({ text: 'FIGURE SETS  ·  MULTIPACKS  ·  COLLECTOR BOXES', x: -0.35, y: 2.33, z: BZ + 0.05, w: 2.0, h: 0.2, bg: '#f2ead8', fg: '#3a2e22', bold: true })
  api.card({ img: P('008'), crop: [166, 212, 262, 90], x: 1.04, y: 2.29, z: BZ + 0.05, w: 0.68 })

  // ---------- wing returns, angled 25 degrees off the endcap ----------
  const wing = (sx, fill) => api.at({ x: sx * 2.0, z: -0.25, ry: sx * 25 }, () => {
    const ww = 0.9, wd = 0.36, bz = -wd
    api.shadow({ x: 0, z: -wd / 2, w: ww + 0.1, d: wd + 0.12, strength: 0.5 })
    api.box({ x: 0, y: 0, z: -wd / 2, w: ww, h: 0.15, d: wd, color: WOOD_D })
    api.box({ x: 0, y: 0.15, z: bz - 0.015, w: ww, h: 2.15, d: 0.03, color: PANEL })
    for (const ex of [-1, 1]) api.box({ x: ex * (ww / 2 - 0.01), y: 0.15, z: -wd / 2, w: 0.02, h: 1.6, d: wd, color: WOOD })
    for (const y of [0.62, 0.98, 1.40]) {
      api.box({ x: 0, y: y - 0.025, z: -wd / 2, w: ww - 0.04, h: 0.025, d: wd, color: WOOD })
      api.box({ x: 0, y: y - 0.04, z: 0.008, w: ww - 0.04, h: 0.05, d: 0.016, color: LIP })
    }
    api.box({ x: 0, y: 1.74, z: bz + 0.03, w: ww - 0.04, h: 0.012, d: 0.06, color: METAL })
    fill(ww, wd)
  })
  wing(-1, () => {
    // base: monster mailers, one opened to show the set
    for (const x of [-0.21, 0.21]) { pk('mail29', { x, y: 0.15, z: -0.18, w: 0.4, h: 0.22, d: 0.32 }); api.shadow({ x, y: 0.151, z: -0.18, w: 0.42, d: 0.34, strength: 0.4 }) }
    pk('mail29', { x: -0.21, y: 0.37, z: -0.18, w: 0.4, h: 0.22, d: 0.32 })
    pk('mail30', { x: 0.21, y: 0.37, z: -0.18, w: 0.3, face: 'top', hh: 0.14 })
    // Aquaman solid boxes, two high
    for (let c = 0; c < 5; c++) for (let s = 0; s < 2; s++) pk('aquaSolid', { x: -0.33 + c * 0.165, y: 0.62 + s * 0.15, z: -0.07, w: 0.15, d: 0.1 })
    api.shadow({ x: 0, y: 0.621, z: -0.07, w: 0.84, d: 0.12 })
    // TMNT box backs facing out (shelf-talker side)
    for (let c = 0; c < 4; c++) for (let s = 0; s < 2; s++) pk(c % 2 ? 'tmnt' : 'tmntBack', { x: -0.3 + c * 0.2, y: 0.98 + s * 0.17, z: -0.08, w: 0.18, d: 0.11 })
    // sealed Super Foes pre-pack trays
    for (const x of [-0.21, 0.21]) pk('superfoes006', { x, y: 1.40, z: -0.12, w: 0.4, d: 0.2 })
    api.card({ img: P('008'), crop: [172, 5, 160, 195], x: 0, y: 1.78, z: -0.355, w: 0.4 })
    ticket(0, 0.576, 0.018, 'AQUAMAN SOLID BOX', '$2.97')
    ticket(0, 1.356, 0.018, 'SUPER FOES PRE-PACK', '$11.88')
  })
  wing(1, () => {
    // base: corrugated shippers, two high
    for (const x of [-0.21, 0.21]) for (let s = 0; s < 2; s++) pk('ship11', { x, y: 0.15 + s * 0.19, z: -0.17, w: 0.41, h: 0.19, d: 0.32 })
    api.shadow({ x: 0, y: 0.151, z: -0.17, w: 0.86, d: 0.34 })
    // Spacex lids standing up, two deep
    for (const x of [-0.21, 0.21]) for (let r = 0; r < 2; r++) pk('spxLid', { x, y: 0.62, z: -0.05 - r * 0.07, w: 0.39, d: 0.05 })
    // TMNT faced out
    for (let c = 0; c < 4; c++) for (let s = 0; s < 2; s++) pk('tmnt', { x: -0.3 + c * 0.2, y: 0.98 + s * 0.17, z: -0.08, w: 0.18, d: 0.11 })
    // American West long counter tray
    pk('west007', { x: 0, y: 1.40, z: -0.16, w: 0.84, d: 0.26 })
    api.card({ img: P('008'), crop: [335, 5, 160, 195], x: 0, y: 1.78, z: -0.355, w: 0.4 })
    ticket(0, 0.576, 0.018, 'SPACEX SUPERSET 1', '$12.99')
    ticket(0, 1.356, 0.018, 'AMERICAN WEST TRAY', '$17.82')
  })
  // ---------- turning product cards on floor stands ----------
  const standee = (x, z, img, crop, w, sy, bill) => {
    const h = w * crop[3] / crop[2]
    api.shadow({ x, z, w: 0.42, d: 0.32, strength: 0.5 })
    api.box({ x, y: 0, z, w: 0.38, h: 0.03, d: 0.28, color: '#4e4235' })
    api.box({ x, y: 0.03, z: z - 0.03, w: 0.035, h: sy + h * 0.5 - 0.03, d: 0.035, color: METAL })
    api.card({ img, crop, x, y: sy, z, w, h, bill })
  }
  standee(-2.55, 0.42, P('008'), [172, 5, 160, 195], 0.5, 0.95, 20)   // Marvel poster art standee
  standee(2.55, 0.42, P('008'), [335, 5, 160, 195], 0.5, 0.95, 20)    // DC poster art standee
  standee(-1.66, 0.36, P('025'), [102, 30, 268, 555], 0.24, 0.62, 25)  // Fighting Furies box cut-out on a stem
}

// extra keys used above
C.boxes001 = [P('001'), [28, 155, 205, 140], '#e8e2d4']
C.sky020 = [P('020'), [270, 185, 210, 135], '#e8e2d4']
C.superfoes006 = [P('006'), [25, 195, 415, 265], '#ece6d8']
C.west007 = [P('007'), [25, 110, 550, 190], '#ece6d8']
