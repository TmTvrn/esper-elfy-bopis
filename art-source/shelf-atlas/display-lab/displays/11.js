// Display 11: Handheld try-me counter.
// A 4.8 m showcase sales counter (0.95 m top) with a sloped glass front, tethered demo units on angled
// stands, boxed handhelds on a two-step back riser, stock behind the kick plate, and a back wall with a
// base cabinet, two peg rows of small boxes, posters and a header. Front faces +Z.
import { POOLS } from '../lab/items.js'
export const title = 'Handheld try-me counter'
export const note = 'Showcase counter: tethered demo units, boxed games on a riser, peg wall behind the clerk'

// Package crops (source pixels) and real-world sizes (meters). Crops are the package rectangle only.
const P = {
  machine: { img: '06-digital/07-02.webp', crop: [10, 10, 432, 322], w: 0.36, d: 0.2, side: '#1d2230' },   // Bandai LSI cockpit box
  missileA: { img: '06-digital/10-01.webp', crop: [304, 2, 336, 492], w: 0.14, d: 0.05, side: '#c8442c' },  // Mattel box, flat scan
  spaceAlert: { img: '06-digital/10-02.webp', crop: [101, 30, 250, 354], w: 0.14, d: 0.05, side: '#28408c' },
  missileB: { img: '06-digital/10-02.webp', crop: [367, 28, 244, 356], w: 0.14, d: 0.05, side: '#c23a2a' },
  tronUS: { img: '06-digital/08-02.webp', crop: [184, 16, 175, 230], w: 0.2, d: 0.15, side: '#3a3c44' },
  tronJP: { img: '06-digital/09-02.webp', crop: [356, 6, 242, 322], w: 0.2, d: 0.13, side: '#15171c' },
  burger: { img: '06-digital/23-01.webp', crop: [4, 4, 592, 270], w: 0.3, d: 0.06, side: '#17161a' },
  burgerBack: { img: '06-digital/23-02.webp', crop: [2, 2, 575, 241], w: 0.3, d: 0.06, side: '#17161a' },
  connect4: { img: '06-digital/35-01.webp', crop: [12, 12, 286, 132], w: 0.222, d: 0.038, side: '#18161a' },
}
// Loose units used as tethered demo units (thin slabs, photo of the unit on the front).
const U = {
  tron: { img: '06-digital/08-01.webp', crop: [36, 12, 338, 394], w: 0.17, d: 0.12, side: '#121316' },
  missile: { img: '06-digital/10-01.webp', crop: [6, 2, 286, 496], w: 0.09, d: 0.03, side: '#3d7f86' },
  cardAction: { img: '06-digital/23-03.webp', crop: [8, 196, 386, 154], w: 0.24, d: 0.025, side: '#e8e4da' },
  cockpit: { img: '06-digital/07-01.webp', crop: [14, 72, 428, 286], w: 0.32, d: 0.16, side: '#2a5cb4' },
}

const WOOD = '#a5876a', LAM = '#e2d9c8', TRIM = '#5a4e42', KICK = '#3c352f', STEEL = '#b9b4aa', GLASS = '#c9d8d6'
const X0 = -2.4, X1 = 2.4, ZF = 0.42, ZB = -0.4, TOP = 0.95

export function build(api) {
  const r = api.rand
  const pk = (p, o) => api.pack({ img: p.img, crop: p.crop, w: p.w, d: p.d, side: p.side, ...o })
  const hOf = (p) => p.w * api.aspect(p.img, p.crop)
  // long runs are built from 1.2 m modules (how the counter and wall are actually made)
  const split = (fn) => (o) => {
    const n = Math.ceil((o.w || 0) / 1.2 - 1e-6); if (n <= 1) return fn(o)
    for (let i = 0; i < n; i++) fn({ ...o, w: o.w / n, x: (o.x || 0) - o.w / 2 + (i + 0.5) * o.w / n })
  }
  const box = split(api.box), shade = split(api.shadow)

  // ---------- Counter shell ----------
  shade({ x: 0, z: 0.01, w: 5.0, d: 0.95, strength: 0.55 })
  for (const x of [X0 - 0.02, X1 + 0.02]) box({ x, y: 0, z: (ZF + ZB) / 2, w: 0.04, h: TOP, d: ZF - ZB, color: WOOD })
  box({ x: 0, y: 0, z: ZB + 0.02, w: 4.8, h: 0.92, d: 0.04, color: WOOD })          // staff-side back
  box({ x: 0, y: 0, z: ZF - 0.01, w: 4.8, h: 0.13, d: 0.02, color: KICK })            // kick plate
  box({ x: 0, y: 0.02, z: 0.01, w: 4.8, h: 0.02, d: 0.78, color: TRIM })              // stock deck
  box({ x: 0, y: 0.44, z: 0.01, w: 4.8, h: 0.03, d: 0.82, color: WOOD })              // showcase floor / stock lid
  box({ x: 0, y: 0.44, z: ZF - 0.005, w: 4.84, h: 0.03, d: 0.01, color: STEEL })      // floor nosing
  // showcase: vertical glass edges and posts, sloped glass top frame (open panes so the stock reads)
  box({ x: 0, y: 0.79, z: ZF - 0.01, w: 4.8, h: 0.02, d: 0.02, color: STEEL })        // front top rail
  for (const x of [-2.39, -1.2, 0, 1.2, 2.39]) box({ x, y: 0.47, z: ZF - 0.01, w: 0.02, h: 0.33, d: 0.02, color: STEEL })
  const sl = Math.hypot(0.27, 0.15), ang = Math.atan2(0.15, 0.27) / api.deg
  for (const x of [-2.39, -1.2, 0, 1.2, 2.39]) box({ x, y: 0.875 - 0.01, z: 0.285, w: 0.02, h: 0.02, d: sl, rx: ang, color: STEEL })
  box({ x: 0, y: 0.935, z: 0.15, w: 4.8, h: 0.02, d: 0.03, color: STEEL })             // slope top rail
  box({ x: 0, y: 0.805, z: ZF - 0.02, w: 4.8, h: 0.006, d: 0.03, color: GLASS })      // glass edge at the slope foot
  box({ x: 0, y: 0.92, z: (0.15 + ZB) / 2, w: 4.8, h: 0.03, d: 0.15 - ZB, color: LAM }) // flat top
  box({ x: 0, y: 0.47, z: 0.08, w: 4.8, h: 0.42, d: 0.02, color: '#cfc5b3' })          // showcase back wall

  // ---------- Stock behind the kick plate ----------
  let x = X0 + 0.06
  const stock = [P.machine, P.burgerBack, P.tronUS, P.burger, P.tronJP, P.machine, P.burger, P.tronUS, P.burgerBack, P.machine, P.tronJP, P.burger]
  for (let i = 0; x < X1 - 0.1; i++) {
    const p = stock[i % stock.length], h = hOf(p)
    if (x + p.w > X1 - 0.04) break
    if (p === P.burger || p === P.burgerBack) { pk(p, { x: x + p.w / 2, y: 0.04, z: 0.28 }); pk(p, { x: x + p.w / 2, y: 0.04 + h, z: 0.28 }) }
    else pk(p, { x: x + p.w / 2, y: 0.04, z: 0.38 - p.d / 2 - 0.08, ry: (r() - 0.5) * 4 })
    x += p.w + 0.02
  }
  api.label({ text: 'ASK FOR STOCK · ALL GAMES IN BOX', x: 0, y: 0.03, z: ZF + 0.002, w: 1.4, h: 0.07, bg: '#3c352f', fg: '#efe6d2', bold: true })

  // ---------- Showcase (under the sloped glass): two steps of boxed games ----------
  box({ x: 0, y: 0.47, z: 0.13, w: 4.78, h: 0.1, d: 0.08, color: '#d8cfbe' })          // inner step
  const caseRow = [P.tronUS, P.spaceAlert, P.missileB, P.tronJP, P.missileA, P.spaceAlert, P.tronUS, P.missileB, P.tronJP, P.spaceAlert, P.missileA, P.tronUS, P.tronJP, P.missileB, P.spaceAlert, P.tronUS]
  x = X0 + 0.08
  for (const p of caseRow) {
    if (x + p.w > X1 - 0.06) break
    const deep = p.d > 0.1 ? 0.1 : p.d
    pk(p, { x: x + p.w / 2, y: 0.47, z: 0.33 - deep / 2, d: deep, rx: -6 })
    shade({ x: x + p.w / 2, y: 0.472, z: 0.33 - deep / 2, w: p.w + 0.03, d: deep + 0.03, strength: 0.4 })
    x += p.w + 0.035
  }
  // back row on the inner step: small pocket boxes standing behind the front row
  x = X0 + 0.1
  for (let i = 0; ; i++) {
    const p = [P.missileA, P.spaceAlert, P.connect4, P.missileB][i % 4]; if (x + p.w > X1 - 0.08) break
    pk(p, { x: x + p.w / 2, y: 0.57, z: 0.15 - p.d / 2, rx: -4 })
    x += p.w + 0.03
  }
  // price strip along the showcase floor nosing
  for (const [i, t] of ['TRON  $34.99', 'SPACE ALERT  $24.99', 'MISSILE ATTACK  $24.99', 'TRON (JAPAN)  $39.99'].entries())
    api.label({ text: t, x: -1.8 + i * 1.2, y: 0.475, z: ZF + 0.003, w: 0.5, h: 0.035, bg: '#fbf7ea', fg: '#2a2724' })

  // ---------- Tethered demo units on angled stands ----------
  const demos = [[U.tron, 'TRON'], [U.missile, 'MISSILE ATTACK'], [U.cardAction, 'HAMBURGER'], [U.cockpit, 'MACHINE MAN'], [U.missile, 'MISSILE ATTACK'], [U.tron, 'TRON']]
  demos.forEach(([u, name], i) => {
    const cx = -2.0 + i * 0.8
    api.at({ x: cx, y: TOP, z: 0.02 }, () => {
      const sw = Math.max(0.2, u.w + 0.06)
      shade({ x: 0, y: 0.001, z: 0, w: sw + 0.04, d: 0.22, strength: 0.45 })
      box({ x: 0, y: 0, z: 0, w: sw, h: 0.03, d: 0.2, color: '#2f2b28' })              // stand base
      box({ x: 0, y: 0.04, z: -0.035, w: sw - 0.02, h: 0.14, d: 0.015, rx: -24, color: '#3a3532' }) // angled back plate
      box({ x: 0, y: 0.03, z: 0.04, w: sw - 0.02, h: 0.025, d: 0.02, color: '#3a3532' })            // front lip
      const h = u.w * api.aspect(u.img, u.crop)
      api.pack({ img: u.img, crop: u.crop, w: u.w, d: Math.min(u.d, 0.05), side: u.side, x: 0, y: 0.035, z: 0.0, rx: -22 })
      // tether: steel cable from the unit back down to a lock puck on the counter
      box({ x: sw / 2 - 0.03, y: 0.0, z: -0.09, w: 0.04, h: 0.025, d: 0.04, color: '#6f6a63' })
      box({ x: sw / 2 - 0.03, y: 0.02, z: -0.065, w: 0.006, h: Math.max(0.06, h * 0.5), d: 0.006, rx: -30, color: '#24211f' })
      api.label({ text: 'TRY ME', x: 0, y: 0.002, z: 0.115, w: 0.13, h: 0.045, rx: -70, bg: '#f2c94c', fg: '#2a1f12', bold: true })
      api.label({ text: name, x: 0, y: 0.002, z: 0.152, w: Math.min(0.26, sw), h: 0.03, rx: -80, bg: '#fbf7ea', fg: '#2a2724' })
    })
  })

  // ---------- Back riser on the counter: two steps of boxes ----------
  box({ x: 0, y: TOP, z: -0.19, w: 4.8, h: 0.1, d: 0.14, color: WOOD })
  box({ x: 0, y: TOP, z: -0.33, w: 4.8, h: 0.22, d: 0.14, color: WOOD })
  box({ x: 0, y: TOP + 0.1, z: -0.12, w: 4.8, h: 0.008, d: 0.006, color: STEEL })
  box({ x: 0, y: TOP + 0.22, z: -0.26, w: 4.8, h: 0.008, d: 0.006, color: STEEL })
  const riser = (yb, zf, list, gap) => {
    let xx = X0 + 0.07
    for (let i = 0; ; i++) {
      const p = list[i % list.length]; if (xx + p.w > X1 - 0.05) break
      const d = Math.min(p.d, 0.1)
      pk(p, { x: xx + p.w / 2, y: yb, z: zf - d / 2 - 0.01, d, ry: (r() - 0.5) * 3 })
      if (p === P.connect4) pk(p, { x: xx + p.w / 2, y: yb + hOf(p), z: zf - d / 2 - 0.01, d })    // stacked pair
      shade({ x: xx + p.w / 2, y: yb + 0.002, z: zf - d / 2 - 0.01, w: p.w + 0.03, d: d + 0.03, strength: 0.35 })
      xx += p.w + gap
    }
  }
  riser(TOP + 0.1, -0.12, [P.spaceAlert, P.missileB, P.connect4, P.missileA, P.spaceAlert, P.connect4, P.missileB], 0.025)
  riser(TOP + 0.22, -0.26, [P.tronUS, P.tronJP, P.burger, P.tronUS, P.machine, P.tronJP, P.burger], 0.03)
  for (const [i, t] of ['POCKET GAMES $24.99', 'MICROVISION CARTRIDGES $19.99', 'POCKET GAMES $24.99'].entries())
    api.label({ text: t, x: -1.6 + i * 1.6, y: TOP + 0.03, z: -0.115, w: 0.62, h: 0.04, bg: '#fbf7ea' })
  for (const [i, t] of ['TABLETOP LSI GAMES $34.99 - $59.99', 'IMPORT GAMES FROM JAPAN'].entries())
    api.label({ text: t, x: -1.2 + i * 2.4, y: TOP + 0.13, z: -0.255, w: 0.9, h: 0.045, bg: '#fbf7ea' })

  // ---------- Back wall behind the clerk ----------
  const ZW = -1.36
  box({ x: 0, y: 0, z: ZW - 0.03, w: 5.8, h: 2.5, d: 0.04, color: '#d9cdb8' })          // panel
  box({ x: 0, y: 0, z: ZW + 0.16, w: 5.6, h: 0.88, d: 0.36, color: WOOD })               // base cabinet
  box({ x: 0, y: 0.88, z: ZW + 0.165, w: 5.64, h: 0.03, d: 0.38, color: LAM })
  box({ x: 0, y: 0, z: ZW + 0.345, w: 5.6, h: 0.1, d: 0.01, color: KICK })
  shade({ x: 0, z: ZW + 0.2, w: 5.8, d: 0.5, strength: 0.5 })
  // cabinet top: big boxes and flat stacks
  x = -2.72
  const cab = [P.machine, P.burger, P.tronJP, P.machine, P.tronUS, P.burger, P.machine, P.tronJP, P.burger, P.machine, P.tronUS]
  for (let i = 0; ; i++) {
    const p = cab[i % cab.length]; if (x + p.w > 2.72) break
    const y0 = 0.91, h = hOf(p)
    pk(p, { x: x + p.w / 2, y: y0, z: ZW + 0.3 - p.d / 2, ry: (r() - 0.5) * 3 })
    if (p === P.burger) { pk(p, { x: x + p.w / 2, y: y0 + h, z: ZW + 0.3 - p.d / 2 }); pk(P.burgerBack, { x: x + p.w / 2, y: y0 + 2 * h, z: ZW + 0.3 - p.d / 2, ry: 2 }) }
    shade({ x: x + p.w / 2, y: y0 + 0.002, z: ZW + 0.3 - p.d / 2, w: p.w + 0.04, d: p.d + 0.04, strength: 0.4 })
    x += p.w + 0.05
  }
  // two peg rows of small boxes, hung two deep
  const pegRow = (yTop, list, step) => {
    box({ x: 0, y: yTop + 0.03, z: ZW, w: 3.7, h: 0.03, d: 0.02, color: STEEL })
    let xx = -1.8
    for (let i = 0; ; i++) {
      const p = list[i % list.length]; if (xx + p.w > 1.82) break
      const cx = xx + p.w / 2, h = hOf(p)
      box({ x: cx, y: yTop + 0.035, z: ZW + 0.12, w: 0.006, h: 0.006, d: 0.22, color: '#8f8a82' }) // peg
      api.label({ text: '', x: cx, y: yTop + 0.03, z: ZW + 0.235, w: 0.04, h: 0.025, bg: '#fbf7ea' })  // peg ticket
      for (let k = 1; k >= 0; k--) {
        box({ x: cx, y: yTop - 0.01, z: ZW + 0.04 + k * 0.07 + p.d / 2, w: 0.05, h: 0.035, d: 0.004, color: '#e8e2d4' }) // hang tab
        pk(p, { x: cx, y: yTop - 0.01 - h, z: ZW + 0.04 + k * 0.07 + p.d / 2 })
      }
      xx += p.w + step
    }
  }
  pegRow(1.58, [P.spaceAlert, P.missileA, P.missileB, P.spaceAlert, P.missileB, P.missileA], 0.06)
  pegRow(1.9, [P.connect4, P.connect4, P.spaceAlert, P.connect4, P.missileB], 0.07)
  // posters and header
  api.card({ img: '06-digital/13-01.webp', crop: [0, 0, 640, 889], x: -2.35, y: 1.8, z: ZW + 0.002, w: 0.46 })
  api.card({ img: '06-digital/35-02.webp', crop: [6, 6, 388, 340], x: 2.35, y: 1.9, z: ZW + 0.002, w: 0.52 })
  api.label({ text: 'POCKET & TABLETOP ELECTRONIC GAMES', x: 0, y: 2.05, z: ZW + 0.004, w: 2.5, h: 0.15, bg: '#efe6d2', fg: '#3a2f25', bold: true })
  api.label({ text: 'Every game on this counter can be played. Ask the clerk for a boxed one.', x: 0, y: 1.98, z: ZW + 0.004, w: 2.5, h: 0.06, bg: '#efe6d2', fg: '#5a4e42' })
  box({ x: 0, y: 2.5, z: ZW - 0.02, w: 5.8, h: 0.36, d: 0.06, color: TRIM })
  api.label({ text: 'HANDHELD GAMES · TRY ME COUNTER', x: 0, y: 2.54, z: ZW + 0.015, w: 2.5, h: 0.26, bg: '#2f2a25', fg: '#f2c94c', bold: true })

  // ---------- Turning product cards (standees) ----------
  const standee = (p, cx, cz, w, yb, bill) => {
    shade({ x: cx, z: cz, w: 0.4, d: 0.4, strength: 0.5 })
    box({ x: cx, y: 0, z: cz, w: 0.36, h: 0.03, d: 0.36, color: KICK })                 // weighted base
    box({ x: cx, y: 0.03, z: cz, w: 0.035, h: yb - 0.01, d: 0.035, color: STEEL })      // post
    api.card({ img: p.img, crop: p.crop, x: cx, y: yb, z: cz + 0.02, w, bill })
  }
  standee(P.missileA, 2.68, 0.75, 0.46, 0.95, 25)     // oversize Missile Attack box cut-out at the right end
  standee(P.tronUS, -2.68, 0.75, 0.5, 0.95, 25)       // oversize Tron box cut-out at the left end
  // box card on a stem, centered on the counter between demo stands
  box({ x: 0, y: TOP, z: 0.03, w: 0.12, h: 0.015, d: 0.1, color: KICK })
  box({ x: 0, y: TOP + 0.015, z: 0.03, w: 0.012, h: 0.56, d: 0.012, color: STEEL })
  api.card({ img: P.machine.img, crop: P.machine.crop, x: 0, y: TOP + 0.56, z: 0.04, w: 0.36, bill: 15 })
}
void POOLS
