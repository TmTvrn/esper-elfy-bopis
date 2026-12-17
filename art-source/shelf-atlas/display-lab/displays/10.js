// Display 10: Game spines plus face-outs. A PC software wall: narrow shelves of big-box games standing
// spine-out in runs, broken by face-outs every few spines, a featured face-out column in the middle,
// a lower bin of slim boxes and folios, and a header. Box sizes come from the catalog (mm).
import { ITEMS } from '../lab/items.js'
export const title = 'Game spines plus face-outs'
export const note = 'software wall: spine-out runs, face-out breaks, featured column, slim-box bin'

const P = '06-digital/'
// front scan, back scan, box mm [width, height, thickness], side color, price
const T = {
  syn:   { name: 'Syndicate', f: '14-02', b: '14-03', mm: [214, 257, 68], side: '#2b2c31', price: '$49.99' },
  synde: { name: 'Syndicate (DE)', f: '15-02', b: '15-03', mm: [188, 240, 46], side: '#5a9e3c', price: '$44.99' },
  g7:    { name: 'The 7th Guest', f: '16-05', b: '16-06', mm: [195, 254, 57], side: '#2a2638', price: '$59.99' },
  dia:   { name: 'Diablo II', f: '18-01', b: '18-02', mm: [200, 240, 45], side: '#3c1710', price: '$54.99' },
  flash: { name: 'Flashback', f: '19-02', b: '19-03', mm: [180, 227, 40], side: '#1f3a78', price: '$39.99' },
  lov:   { name: 'Legends of Valour', f: '20-02', b: '20-03', mm: [180, 230, 40], side: '#6a2a18', price: '$44.99' },
  ring:  { name: 'Ringworld', f: '21-02', b: '21-03', mm: [180, 225, 55], side: '#22336e', price: '$49.99' },
  mw:    { name: 'Morrowind CE', f: '33-02', b: '33-03', mm: [204, 240, 58], side: '#1b1813', price: '$79.99' },
  dark:  { name: 'Darksiders Hellbook', f: '31-05', b: '31-06', mm: [144, 200, 32], side: '#3a1214', price: '$29.99' },
  isaac: { name: 'Binding of Isaac', f: '32-02', b: '32-03', mm: [137, 191, 18], side: '#1c1a1a', price: '$14.99' },
  blood: { name: 'Captain Blood', f: '17-02', b: '17-03', mm: [225, 225, 4], side: '#121216', price: '$19.99' },
}
const IN = 20 // px trimmed off each scan edge (scanner border)
const front = (t) => { const it = ITEMS[P + t.f + '.webp']; return [IN, IN, it.w - 2 * IN, it.h - 2 * IN] }
// Spine stand-in: no photo shows a real spine, so take a strip at the edge of the back scan that the
// spine would wrap from, sized to the spine's own aspect (thickness / height) so nothing stretches.
const spineCrop = (t) => {
  const it = ITEMS[P + t.b + '.webp'], ch = it.h - 2 * IN, cw = Math.round(ch * t.mm[2] / t.mm[1])
  return [it.w - IN - cw, IN, cw, ch]
}

const WOOD = '#b89c78', WOOD_DK = '#8f7556', PANEL = '#d8cdb8', FEAT = '#efe6d2', METAL = '#9b958b', LIP = '#e9e1cf'
const X0 = -2.55, X1 = 2.55, ZB = -0.47, ZF = -0.03          // gondola run and shelf depth
const SHELVES = [0.6, 0.93, 1.26, 1.59]                    // shelf tops; product stays under 1.9 m
const SPANS = [[-2.53, -1.42], [-1.38, -0.37], [0.37, 1.38], [1.42, 2.53]]
const FEATURE = [-0.33, 0.33]
const SHELF_T = 0.025

export function build(api) {
  const R = api.rand
  const m = (v) => v / 1000
  // long parts are built in two halves (keeps each part's footprint inside the bay checks)
  const longShadow = (o) => { const w = o.w / 2; api.shadow({ ...o, x: o.x - w / 2, w }); api.shadow({ ...o, x: o.x + w / 2, w }) }
  const long = (o) => { const w = o.w / 2; api.box({ ...o, x: o.x - w / 2, w }); api.box({ ...o, x: o.x + w / 2, w }) }

  // ---- structure: base deck, back panel, uprights, side returns
  long({ x: 0, y: 0, z: (ZB + 0.36) / 2, w: X1 - X0 + 0.06, h: 0.1, d: 0.36 - ZB, color: WOOD_DK })   // base deck plinth
  long({ x: 0, y: 0.1, z: (ZB + ZF) / 2, w: X1 - X0, h: 0.5, d: ZF - ZB, color: WOOD })              // closed base under bottom shelf
  long({ x: 0, y: 0.1, z: ZB - 0.01, w: X1 - X0, h: 1.95, d: 0.02, color: PANEL })                   // back panel
  api.box({ x: 0, y: 0.6, z: ZB + 0.003, w: FEATURE[1] - FEATURE[0] + 0.06, h: 1.42, d: 0.01, color: FEAT }) // feature backing
  for (const x of [-1.4, -0.35, 0.35, 1.4]) api.box({ x, y: 0.1, z: ZB + 0.02, w: 0.03, h: 1.95, d: 0.04, color: METAL })
  for (const s of [-1, 1]) {
    api.box({ x: s * (X1 + 0.015), y: 0, z: (ZB + 0.36) / 2 - 0.01, w: 0.03, h: 0.62, d: 0.36 - ZB + 0.02, color: WOOD_DK }) // bin end
    api.box({ x: s * (X1 + 0.015), y: 0.62, z: (ZB + ZF) / 2, w: 0.03, h: 1.43, d: ZF - ZB + 0.02, color: WOOD })           // side return
  }
  long({ x: 0, y: 2.05, z: (ZB + ZF) / 2, w: X1 - X0 + 0.06, h: 0.03, d: ZF - ZB + 0.02, color: WOOD_DK }) // top cap
  longShadow({ x: 0, y: 0.002, z: 0.34, w: 5.2, d: 0.2, strength: 0.45 })

  // ---- header
  long({ x: 0, y: 2.08, z: ZB + 0.03, w: 4.9, h: 0.5, d: 0.04, color: '#3d3833' })
  api.label({ text: 'PC GAMES', x: -0.9, y: 2.2, z: ZB + 0.055, w: 2.4, h: 0.3, bg: '#3d3833', fg: '#f3ead6', bold: true })
  api.label({ text: 'Big box software  -  new and classic', x: 1.3, y: 2.24, z: ZB + 0.055, w: 2.0, h: 0.12, bg: '#3d3833', fg: '#d9c9a6' })
  api.label({ text: 'STAFF PICKS', x: 0, y: 1.92, z: ZF + 0.005, w: 0.64, h: 0.09, bg: '#b8432f', fg: '#fff6e8', bold: true })

  // ---- shelves with lips
  for (const y of SHELVES) {
    long({ x: 0, y: y - SHELF_T, z: (ZB + ZF) / 2, w: X1 - X0, h: SHELF_T, d: ZF - ZB, color: LIP })
    long({ x: 0, y: y - SHELF_T - 0.012, z: ZF + 0.006, w: X1 - X0, h: 0.045, d: 0.012, color: '#cfc5b2' }) // ticket rail
    longShadow({ x: 0, y: y + 0.001, z: -0.2, w: X1 - X0, d: 0.36, strength: 0.35 })
  }

  // ---- spine runs broken by face-outs
  const runTitles = ['syn', 'synde', 'g7', 'dia', 'flash', 'lov', 'ring', 'mw', 'dark', 'isaac']
  let ti = 0
  SHELVES.forEach((y, si) => SPANS.forEach(([a, b], pi) => {
    let x = a + 0.01, group = 0
    ti = (si * 3 + pi * 2) % runTitles.length
    while (true) {
      const t = T[runTitles[ti % runTitles.length]]; ti++
      const [bw, bh, bt] = t.mm.map(m)
      const n = 3 + Math.floor(R() * 4)
      const faceOut = group % 2 === 1
      const need = n * (bt + 0.003) + (faceOut ? bw + 0.012 : 0)
      if (x + need > b - 0.005) {
        // fill the tail with as many spines of this title as fit
        const k = Math.floor((b - 0.005 - x) / (bt + 0.003))
        for (let i = 0; i < k; i++) { spine(t, x + bt / 2, y); x += bt + 0.003 }
        break
      }
      for (let i = 0; i < n; i++) { spine(t, x + bt / 2, y); x += bt + 0.003 }
      if (faceOut) { x += 0.006; faceout(t, x + bw / 2, y); x += bw + 0.006 }
      group++
    }
  }))

  // ---- featured face-out column: three facings per shelf, two deep
  const feat = ['g7', 'mw', 'dia', 'syn']
  SHELVES.forEach((y, si) => {
    const t = T[feat[si]], bw = m(t.mm[0])
    const gap = (FEATURE[1] - FEATURE[0] - 3 * bw) / 4
    for (let i = 0; i < 3; i++) faceout(t, FEATURE[0] + gap + bw / 2 + i * (bw + gap), y, i === 1)
  })

  // ---- lower bin of slim boxes and folios, filed face-forward and leaning back
  long({ x: 0, y: 0.1, z: 0.335, w: X1 - X0, h: 0.13, d: 0.03, color: WOOD })                       // bin front wall
  long({ x: 0, y: 0.1, z: (ZF + 0.32) / 2, w: X1 - X0, h: 0.075, d: 0.32 - ZF, color: '#a68a66' })  // bin floor
  for (let r = 1; r < 4; r++) long({ x: 0, y: 0.1, z: 0.29 - r * 0.06 - 0.05, w: X1 - X0, h: 0.075 + r * 0.05, d: 0.1, color: '#a68a66' }) // stepped risers
  api.label({ text: 'SLIM BOXES AND FOLIOS  $14.99 - $29.99', x: -1.4, y: 0.135, z: 0.352, w: 1.9, h: 0.065, bold: true })
  api.label({ text: 'Binding of Isaac $14.99   Darksiders $29.99   Captain Blood $19.99', x: 1.4, y: 0.14, z: 0.352, w: 2.2, h: 0.055 })
  const binSeq = ['isaac', 'dark', 'isaac', 'blood', 'dark', 'isaac', 'dark', 'blood', 'isaac', 'dark', 'isaac', 'blood', 'dark', 'isaac', 'dark', 'blood', 'isaac', 'dark', 'isaac', 'dark', 'blood', 'isaac', 'dark', 'isaac', 'dark', 'isaac']
  let bx = X0 + 0.04
  for (const k of binSeq) {
    const t = T[k], [bw, , bt] = t.mm.map(m), th = Math.max(bt, 0.006)
    if (bx + bw > X1 - 0.03) break
    const cx = bx + bw / 2
    for (let r = 0; r < 4; r++) {
      const z = 0.29 - r * 0.06
      api.pack({ img: P + t.f + '.webp', crop: front(t), x: cx, y: 0.176 + r * 0.05, z, w: bw, d: th, side: t.side, rx: -12 })
    }
    if (bx > X0 + 0.1) api.box({ x: bx - 0.012, y: 0.175, z: 0.2, w: 0.006, h: 0.09, d: 0.26, color: '#c9b893' }) // divider
    bx += bw + 0.024
  }
  longShadow({ x: 0, y: 0.177, z: 0.28, w: X1 - X0, d: 0.08, strength: 0.4 })

  // ---- promo: floor standee of The 7th Guest on a post (turns toward the shopper), and a new-release plinth
  {
    const t = T.g7, sx = -2.62, sz = 1.0
    api.box({ x: sx, y: 0, z: sz, w: 0.42, h: 0.02, d: 0.32, color: '#4a443d' })        // weighted base plate
    api.box({ x: sx, y: 0.02, z: sz, w: 0.035, h: 0.5, d: 0.035, color: METAL })        // post
    api.card({ img: P + t.f + '.webp', crop: front(t), x: sx, y: 0.5, z: sz + 0.02, w: 0.62, bill: 22 })
    api.label({ text: 'DEMO TODAY  The 7th Guest  $59.99', x: sx, y: 0.36, z: sz + 0.02, w: 0.4, h: 0.06, bg: '#b8432f', fg: '#fff6e8', bold: true })
    api.shadow({ x: sx, y: 0.002, z: sz, w: 0.55, d: 0.4, strength: 0.5 })
  }
  {
    const t = T.mw, px = 2.05, pz = 0.95, top = 0.55, [bw, bh, bt] = t.mm.map(m)
    api.box({ x: px, y: 0, z: pz, w: 0.6, h: top, d: 0.5, color: WOOD_DK })
    api.label({ text: 'NEW RELEASE  Morrowind CE  $79.99', x: px, y: 0.4, z: pz + 0.252, w: 0.56, h: 0.08, bg: '#3d3833', fg: '#f3ead6', bold: true })
    for (const dx of [-0.14, 0.14]) {
      for (let k = 0; k < 3; k++)
        api.pack({ img: P + t.f + '.webp', crop: front(t), face: 'top', x: px + dx, y: top + k * bt, z: pz + 0.02, w: bw, hh: bt, side: t.side })
      api.pack({ img: P + t.f + '.webp', crop: front(t), x: px + dx, y: top + 3 * bt, z: pz - 0.06, w: bw, h: bh, d: bt, side: t.side }) // one standing face-out per pile
    }
    api.shadow({ x: px, y: 0.002, z: pz, w: 0.7, d: 0.6, strength: 0.5 })
    api.shadow({ x: px, y: top + 0.001, z: pz - 0.02, w: 0.55, d: 0.3, strength: 0.4 })
  }

  function spine(t, x, y) {
    const [bw, bh, bt] = t.mm.map(m)
    api.pack({ img: P + t.b + '.webp', crop: spineCrop(t), x, y, z: ZF - 0.012 - bw / 2, w: bt, h: bh, d: bw, side: t.side })
  }
  function faceout(t, x, y, noTicket) {
    const [bw, bh, bt] = t.mm.map(m)
    for (let r = 0; r < 3; r++)
      api.pack({ img: P + t.f + '.webp', crop: front(t), x, y, z: ZF - 0.012 - bt / 2 - r * (bt + 0.004), w: bw, h: bh, d: bt, side: t.side })
    if (!noTicket) api.label({ text: `${t.name}  ${t.price}`, x, y: y - SHELF_T - 0.008, z: ZF + 0.013, w: Math.max(0.17, bw), h: 0.034 })
  }
}
