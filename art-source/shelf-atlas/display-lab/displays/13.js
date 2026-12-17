// Display 13: Model-kit stacks. A hobby-shop wall of deep shelves with flat kit boxes stacked lid-up in staggered piles,
// a few boxes stood face-out per shelf as feature facings, wooden set boxes on the cap, two short side returns and a low floor table.
export const title = 'Model-kit stacks'
export const note = 'flat lidded kit boxes stacked lid-up on deep shelves and a floor table, with upright feature facings'

const P = '07-construction/'
// Kit stock. w = lid width, hh = box depth (thickness), lid depth comes from the crop aspect.
const SKU = {
  girder: { img: P + '11-02.webp', crop: [68, 72, 612, 516], w: 0.52, hh: 0.075, side: '#4a86c0', name: 'GIRDER & PANEL', price: '$6.99' },
  girder2: { img: P + '11-01.webp', crop: [52, 36, 622, 508], w: 0.52, hh: 0.075, side: '#4a86c0', name: 'GIRDER & PANEL', price: '$6.99' },
  meccano: { img: P + '04-01.webp', crop: [395, 190, 680, 530], w: 0.38, hh: 0.05, side: '#3c4a2c', name: 'MECCANO NO. 1', price: '$3.50' },
  erector: { img: P + '27-02.webp', crop: [315, 88, 580, 378], w: 0.36, hh: 0.045, side: '#2a2622', name: 'MYSTO ERECTOR NO. 1', price: '$1.00' },
  bayko: { img: P + '05-03.webp', crop: [520, 280, 740, 620], w: 0.40, hh: 0.07, side: '#2d3f8f', name: 'BAYKO NO. 2', price: '$4.25' },
  struct: { img: P + '03-01.webp', crop: [275, 515, 990, 730], w: 0.40, hh: 0.06, side: '#a89474', name: 'STRUCTATOR SET 3', price: '$5.75' },
  lego400: { img: P + '36-01.webp', crop: [155, 55, 960, 500], w: 0.48, hh: 0.07, side: '#ece8de', name: 'LEGO 400 UNIVERSAL', price: '$19.99' },
  lego054: { img: P + '38-01.webp', crop: [20, 22, 620, 612], w: 0.20, hh: 0.05, side: '#e8e4da', name: 'LEGO 054 BASIC BRICKS', price: '$1.49' },
  anchor: { img: P + '02-01.webp', crop: [165, 110, 810, 355], w: 0.50, hh: 0.24, side: '#8a7a55', name: 'ANCHOR STONE BOX', price: '$12.00' },
  lotts: { img: P + '01-01.webp', crop: [530, 125, 665, 625], w: 0.30, hh: 0.26, side: '#5a3a26', name: "LOTT'S BRICKS", price: '$9.50' },
  chest: { img: P + '28-01.webp', crop: [380, 170, 440, 140], w: 0.62, hh: 0.19, side: '#7a2a24', name: 'ERECTOR NO. 8 CHEST', price: '$25.00' },
  sample: { img: P + '11-03.webp', crop: [75, 30, 585, 500], w: 0.44, hh: 0.06, side: '#b89a6a' },
  lego219: { img: P + '12-01.webp', crop: [420, 580, 760, 1110], w: 0.14, hh: 0.075, side: '#c8352a', name: 'LEGO SYSTEM 219', price: '$0.98' },
  lego234: { img: P + '39-01.webp', crop: [55, 78, 272, 318], w: 0.14, hh: 0.075, side: '#d0462e', name: 'LEGO LETTER BRICKS 234', price: '$0.89' },
}

const WOOD = '#b08a5e', DARK = '#6f5e4c', BACK = '#cdbfa6', BASE = '#5a4b3c', LIP = '#8a6a46', TICKET = '#f6f0dc'
const THK = 0.03

export function build(api) {
  const r = (a) => (api.rand() * 2 - 1) * a
  const lidD = (s) => s.w * api.aspect(s.img, s.crop)
  const shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')

  // One pile of identical lids, lid-up, slightly staggered. Returns pile height.
  function pile(s, x, z, y, n, topper) {
    let h = y
    for (let i = 0; i < n; i++) {
      api.pack({ img: s.img, crop: s.crop, face: 'top', x: x + r(0.018), y: h, z: z + r(0.012), w: s.w, hh: s.hh, side: shade(s.side, i % 2 ? 0.86 : 1), ry: r(4) })
      h += s.hh
    }
    if (topper) { const t = SKU[topper]; api.pack({ img: t.img, crop: t.crop, face: 'top', x: x + r(0.02), y: h, z, w: t.w, hh: t.hh, side: t.side, ry: r(6) }); h += t.hh }
    api.shadow({ x, y: y + 0.002, z, w: s.w + 0.06, d: lidD(s) + 0.06, strength: 0.45 })
    return h - y
  }
  // A box stood on its long edge, lid facing out.
  function upright(s, x, z, y, w = s.w) {
    api.pack({ img: s.img, crop: s.crop, x, y, z, w, d: s.hh, side: s.side, ry: r(1.5) })
    api.shadow({ x, y: y + 0.002, z, w: w + 0.04, d: s.hh + 0.05, strength: 0.5 })
  }
  function ticket(s, x, y, z) {
    api.label({ text: `${s.name}  ${s.price}`, x, y, z, w: 0.3, h: 0.035, bg: TICKET, fg: '#2a2724', bold: true })
  }

  // Fill one shelf run. items: [kind, skuKey, arg]. kind 'pile' (arg = count, 2-deep if it fits),
  // 'up' (feature facing; arg = count side by side), 'small' (rows of small upright boxes, arg = columns).
  function run(x0, x1, y, zFront, depth, clear, items) {
    const gap = 0.035; let used = 0
    const widths = items.map(([k, key, a]) => k === 'up' ? (SKU[key].w + gap) * (a || 1) : k === 'small' ? (SKU[key].w + 0.01) * a + gap : SKU[key].w + gap)
    const total = widths.reduce((a, b) => a + b, 0)
    let x = (x0 + x1) / 2 - total / 2
    items.forEach(([k, key, a, top], i) => {
      const s = SKU[key], cx = x + widths[i] / 2
      if (k === 'pile' && y >= 0.9) {
        // upper shelves: lead box propped face-out on a little easel, stock pile behind it
        const asp = api.aspect(s.img, s.crop), uw = Math.min(s.w, (clear - 0.05) / asp), zf = zFront - 0.05 - s.hh / 2
        api.box({ x: cx, y, z: zf - s.hh / 2 - 0.03, w: 0.03, h: uw * asp * 0.6, d: 0.03, color: DARK, rx: -20 })
        api.pack({ img: s.img, crop: s.crop, x: cx, y, z: zf, w: uw, d: s.hh, side: s.side, rx: -8 })
        api.shadow({ x: cx, y: y + 0.002, z: zf, w: uw + 0.04, d: s.hh + 0.06, strength: 0.5 })
        const d = lidD(s)
        if (d + s.hh + 0.16 <= depth) pile(s, cx, zFront - depth + d / 2 + 0.01, y, Math.max(1, Math.min(a, Math.floor((clear - 0.04) / s.hh))))
      } else if (k === 'pile') {
        const d = lidD(s), n = Math.max(1, Math.min(a, Math.floor((clear - 0.04 - (top ? SKU[top].hh : 0)) / s.hh)))
        if (d * 2 + 0.04 <= depth) {
          pile(s, cx, zFront - 0.03 - d / 2, y, n, top)
          pile(s, cx, zFront - 0.03 - d * 1.5 - 0.02, y, Math.max(1, n - 1 - Math.floor(api.rand() * 2)))
        } else pile(s, cx, zFront - depth / 2, y, n, top)
      } else if (k === 'up') {
        for (let j = 0; j < (a || 1); j++) upright(s, x + (s.w + gap) * (j + 0.5), zFront - 0.06 - s.hh / 2, y)
        // a short stock pile behind the facing
        if (lidD(s) + s.hh + 0.1 < depth) pile(s, cx, zFront - depth + lidD(s) / 2 + 0.02, y, 2)
      } else {
        const hh = s.w * api.aspect(s.img, s.crop), rows = Math.floor((depth - 0.06) / (s.hh + 0.01))
        for (let c = 0; c < a; c++) for (let rI = 0; rI < rows; rI++) {
          const px = x + gap / 2 + (s.w + 0.01) * (c + 0.5), pz = zFront - 0.05 - s.hh / 2 - rI * (s.hh + 0.01)
          api.pack({ img: s.img, crop: s.crop, x: px + r(0.004), y, z: pz, w: s.w, d: s.hh, side: s.side, ry: r(2) })
          if (rI === 0 && clear > hh * 2 + 0.03 && c % 2 === 0) api.pack({ img: s.img, crop: s.crop, x: px, y: y + hh, z: pz - 0.01, w: s.w, d: s.hh, side: s.side, ry: r(2) })
        }
        api.shadow({ x: cx, y: y + 0.002, z: zFront - depth / 2, w: widths[i], d: depth - 0.04, strength: 0.4 })
      }
      used++; x += widths[i]
    })
    // one ticket per distinct item on the lip
    const lx = (x0 + x1) / 2 - total / 2; let tx = lx
    items.forEach(([, key], i) => { if (i === 0 || items[i - 1][1] !== key) ticket(SKU[key], Math.max(x0 + 0.16, Math.min(x1 - 0.16, tx + widths[i] / 2)), y - 0.048, zFront + 0.013); tx += widths[i] })
    return used
  }

  // Shelf unit frame. Centered at local x=0, back at local z=zb, depth dp, shelves at levels (top surfaces).
  function unit(w, zb, dp, levels, top, posts) {
    const zf = zb + dp
    api.box({ x: 0, y: 0, z: zb + dp / 2, w, h: 0.1, d: dp - 0.04, color: BASE })               // kick plinth
    api.box({ x: 0, y: 0, z: zb + 0.01, w, h: top, d: 0.02, color: BACK })                      // back panel
    for (const px of posts) api.box({ x: px, y: 0, z: zb + dp / 2, w: 0.04, h: top, d: dp, color: DARK })
    for (const ly of levels) {
      api.box({ x: 0, y: ly - THK, z: zb + dp / 2, w: w - 0.02, h: THK, d: dp, color: WOOD })
      api.box({ x: 0, y: ly - 0.055, z: zf + 0.006, w: w - 0.02, h: 0.055, d: 0.012, color: LIP })   // lip / ticket rail
      api.box({ x: 0, y: ly, z: zf + 0.004, w: w - 0.02, h: 0.012, d: 0.008, color: LIP })         // lip ridge
      api.shadow({ x: 0, y: ly + 0.001, z: zb + dp / 2, w: w - 0.06, d: dp - 0.04, strength: 0.25 })
    }
    api.box({ x: 0, y: top, z: zb + dp / 2, w: w + 0.04, h: 0.04, d: dp + 0.03, color: DARK })   // cap
    api.shadow({ x: 0, y: 0.002, z: zb + dp / 2 + 0.05, w: w + 0.15, d: dp + 0.15, strength: 0.55 })
  }

  // ---- Back wall: three 1.8 m sections, deep shelves ----
  const W = 5.44, ZB = -2.58, DP = 0.6, ZF = ZB + DP, LV = [0.16, 0.58, 1.0, 1.42, 1.84], TOP = 2.24
  unit(W, ZB, DP, LV, TOP, [-2.7, -0.9, 0.9, 2.7])
  const secs = [[-2.68, -0.92], [-0.88, 0.88], [0.92, 2.68]], depth = DP - 0.04
  const clear = (i) => (i < LV.length - 1 ? LV[i + 1] - THK : TOP) - LV[i]
  const plan = [
    [ // left section, bottom to top
      [['pile', 'girder', 4], ['pile', 'girder2', 4], ['pile', 'girder', 3, 'lego054']],
      [['up', 'bayko'], ['pile', 'bayko', 4], ['pile', 'bayko', 3], ['pile', 'lego054', 5]],
      [['pile', 'meccano', 6], ['up', 'meccano'], ['pile', 'meccano', 5], ['pile', 'lego054', 4]],
      [['small', 'lego219', 5], ['up', 'girder'], ['small', 'lego234', 4]],
      [['up', 'struct', 2], ['pile', 'struct', 3], ['small', 'lego234', 2]],
    ],
    [ // center section
      [['pile', 'lego400', 4], ['pile', 'lego400', 3], ['pile', 'lego400', 4, 'lego054']],
      [['pile', 'girder2', 4], ['up', 'girder2'], ['pile', 'girder', 3]],
      [['pile', 'erector', 6], ['pile', 'erector', 5], ['up', 'erector'], ['pile', 'erector', 6]],
      [['up', 'girder'], ['up', 'meccano'], ['up', 'bayko'], ['pile', 'lego054', 3]],
      [['up', 'lego400'], ['pile', 'lego054', 4], ['pile', 'lego054', 3], ['up', 'erector'], ['pile', 'lego054', 5]],
    ],
    [ // right section
      [['pile', 'struct', 5], ['pile', 'struct', 4], ['pile', 'struct', 5], ['pile', 'struct', 3]],
      [['pile', 'meccano', 6], ['pile', 'meccano', 5], ['up', 'meccano'], ['pile', 'meccano', 4]],
      [['up', 'lego400'], ['pile', 'lego400', 4], ['pile', 'lego400', 3, 'lego054']],
      [['small', 'lego234', 4], ['up', 'bayko'], ['small', 'lego219', 4]],
      [['up', 'erector', 2], ['up', 'girder2'], ['pile', 'erector', 4]],
    ],
  ]
  secs.forEach(([x0, x1], s) => plan[s].forEach((items, i) => run(x0, x1, LV[i], ZF, depth, clear(i), items)))

  // Wooden and tin set boxes on the cap, lids facing out.
  const capY = TOP + 0.04, capZ = ZB + DP / 2
  const deco = [['anchor', -2.15], ['lotts', -1.35], ['chest', 0], ['lotts', 1.35], ['anchor', 2.15]]
  for (const [key, x] of deco) {
    const s = SKU[key]
    if (key === 'chest') { api.pack({ img: s.img, crop: s.crop, face: 'top', x, y: capY, z: capZ, w: s.w, hh: s.hh, side: s.side }) }
    else api.pack({ img: s.img, crop: s.crop, x, y: capY, z: capZ + 0.05, w: s.w, d: s.hh, side: s.side, ry: r(3) })
    api.shadow({ x, y: capY + 0.002, z: capZ + 0.05, w: s.w + 0.06, d: 0.3, strength: 0.5 })
  }
  // Header on two posts above the cap.
  for (const px of [-2.4, 2.4]) api.box({ x: px, y: capY, z: ZB + 0.08, w: 0.05, h: 0.62, d: 0.05, color: DARK })
  api.box({ x: 0, y: 2.6, z: ZB + 0.1, w: 5.2, h: 0.36, d: 0.05, color: '#3e342b' })
  api.label({ text: 'MODEL KITS & CONSTRUCTION SETS', x: 0, y: 2.66, z: ZB + 0.13, w: 4.6, h: 0.24, bg: '#efe6cf', fg: '#3a2a1c', bold: true })

  // ---- Side returns: short shelf wings facing inward ----
  for (const side of [-1, 1]) {
    api.at({ x: side * 2.5, z: -1.32, ry: -90 * side }, () => {
      const wl = 1.1, zb = -0.22, dp = 0.44, lv = [0.16, 0.56, 0.96], top = 1.36
      unit(wl, zb, dp, lv, top, [-0.55, 0.55])
      const cl = (i) => (i < lv.length - 1 ? lv[i + 1] - THK : top) - lv[i]
      const wing = side < 0
        ? [[['pile', 'meccano', 5], ['pile', 'lego054', 5], ['pile', 'lego054', 4]], [['small', 'lego219', 6]], [['up', 'erector'], ['pile', 'erector', 5]]]
        : [[['pile', 'bayko', 4], ['pile', 'lego054', 5], ['pile', 'lego054', 3]], [['small', 'lego234', 6]], [['up', 'struct'], ['pile', 'lego054', 5]]]
      wing.forEach((items, i) => run(-0.53, 0.53, lv[i], zb + dp, dp - 0.04, cl(i), items))
      api.label({ text: side < 0 ? 'STARTER SETS' : 'BRICKS & PARTS', x: 0, y: top + 0.05, z: zb + dp - 0.05, w: 0.9, h: 0.12, bg: '#efe6cf', fg: '#3a2a1c', bold: true })
      api.box({ x: 0, y: top + 0.04, z: zb + dp - 0.08, w: 0.95, h: 0.16, d: 0.02, color: '#3e342b' })
    })
  }

  // ---- Low floor table with staggered piles ----
  const TX = 0, TZ = 0.45, TW = 2.3, TD = 0.95, TY = 0.56
  api.box({ x: TX, y: TY - 0.04, z: TZ, w: TW, h: 0.04, d: TD, color: WOOD })
  api.box({ x: TX, y: TY - 0.14, z: TZ + TD / 2 - 0.02, w: TW - 0.08, h: 0.1, d: 0.02, color: LIP })
  api.box({ x: TX, y: TY - 0.14, z: TZ - TD / 2 + 0.02, w: TW - 0.08, h: 0.1, d: 0.02, color: LIP })
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) api.box({ x: TX + sx * (TW / 2 - 0.06), y: 0, z: TZ + sz * (TD / 2 - 0.06), w: 0.06, h: TY - 0.04, d: 0.06, color: DARK })
  api.box({ x: TX, y: 0.1, z: TZ, w: TW - 0.12, h: 0.025, d: TD - 0.12, color: WOOD })   // lower shelf
  api.shadow({ x: TX, y: 0.002, z: TZ, w: TW + 0.2, d: TD + 0.2, strength: 0.55 })
  // back row (taller piles), front row (lower), wooden/tin sets on top of a few
  const back = [['girder', -0.82, 3, 'chest'], ['lego400', -0.22, 3, 'lego054'], ['bayko', 0.32, 3], ['struct', 0.86, 2, 'lotts']]
  const front = [['meccano', -0.86, 2], ['erector', -0.42, 3], ['sample', 0.08, 1], ['meccano', 0.54, 2], ['erector', 0.94, 1]]
  for (const [key, x, n, top] of back) {
    const s = SKU[key], h = pile(s, TX + x, TZ - 0.2, TY, n, top)
    if (!top) { const d = lidD(s); api.pack({ img: s.img, crop: s.crop, face: 'top', x: TX + x, y: TY + h + Math.sin(16 * Math.PI / 180) * d / 2, z: TZ - 0.2, w: s.w, hh: s.hh, side: s.side, rx: 16 }) }
  }
  for (const [key, x, n, top] of front) pile(SKU[key], TX + x, TZ + 0.22, TY, n, top)
  // stock under the table
  for (const [key, x] of [['girder2', -0.6], ['lego400', 0.05], ['struct', 0.65]]) pile(SKU[key], TX + x, TZ, 0.125, 3)
  // Floor standee: Girder & Panel lid on a post, turns toward the shopper.
  api.box({ x: 1.75, y: 0, z: 0.75, w: 0.36, h: 0.025, d: 0.36, color: BASE })
  api.box({ x: 1.75, y: 0.025, z: 0.75, w: 0.035, h: 1.0, d: 0.035, color: DARK })
  api.shadow({ x: 1.75, y: 0.002, z: 0.75, w: 0.5, d: 0.5, strength: 0.5 })
  api.card({ img: SKU.girder.img, crop: SKU.girder.crop, x: 1.75, y: 1.02, z: 0.77, w: 0.56, bill: 20 })
  api.label({ text: 'BUILD THE WORLD  ·  GIRDER & PANEL $6.99', x: 1.75, y: 0.94, z: 0.77, w: 0.56, h: 0.06, bg: TICKET, fg: '#3a2a1c', bold: true })
  api.label({ text: 'NEW KITS IN STOCK  ·  ASK FOR PAINTS & GLUE', x: TX, y: TY - 0.13, z: TZ + TD / 2 + 0.002, w: 1.6, h: 0.07, bg: TICKET, fg: '#3a2a1c', bold: true })
}
