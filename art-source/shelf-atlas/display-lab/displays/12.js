// Display 12: Electronics jewel-case island. A freestanding stepped island gondola (2.4 x 1.2 m) of landscape
// tabletop LSI / VFD game boxes on back-tilted tiers, each facing held in a thin locked-case frame with a lock bar
// per row; a canopy shelf on the spine, a header on posts, and low end caps (feature box on a riser; flat stacks).
export const title = 'Electronics jewel-case island'
export const note = 'Stepped two-sided island of tilted landscape game boxes in locked frames; end caps and a header'

const D = '06-digital/'
// Crops are the package rectangle only (no studio background, no lid edge). Sizes in meters, as real boxes.
const P = {
  sk:   { img: D + '01-02.webp', crop: [28, 28, 394, 273], w: 0.34, side: '#3fa6c4', name: 'Space King', price: '$34.99' },
  skB:  { img: D + '01-04.webp', crop: [22, 47, 384, 150], w: 0.34, side: '#3fa6c4', name: 'Space King', price: '$34.99' },
  hk:   { img: D + '02-02.webp', crop: [22, 34, 405, 228], w: 0.36, side: '#e9e4da', name: 'Hokuto vs Nanto', price: '$44.99' },
  ub:   { img: D + '03-02.webp', crop: [20, 32, 410, 246], w: 0.34, side: '#3b9db0', name: 'U-Boat', price: '$39.99' },
  sh:   { img: D + '04-02.webp', crop: [4, 6, 521, 268], w: 0.40, side: '#24384c', name: 'Space Hurricane 3-D', price: '$49.99' },
  shP:  { img: D + '04-05.webp', crop: [17, 78, 416, 205], w: 0.40, side: '#24384c', name: 'Space Hurricane 3-D', price: '$49.99' },
  shB:  { img: D + '04-03.webp', crop: [3, 3, 522, 276], w: 0.40, side: '#24384c', name: 'Space Hurricane 3-D', price: '$49.99' },
  bsS:  { img: D + '06-03.webp', crop: [22, 27, 386, 152], w: 0.40, side: '#b9b6ae', name: 'Battaglia Sottomarina', price: '$59.99' },
  bs:   { img: D + '06-02.webp', crop: [58, 22, 314, 384], w: 0.36, side: '#b9b6ae', name: 'Battaglia Sottomarina', price: '$59.99' },
  dr:   { img: D + '05-02.webp', crop: [38, 62, 315, 354], w: 0.20, side: '#1c1616', name: 'Dracula', price: '$29.99' },
}
const CAT1 = { img: D + '29-01.webp', crop: [0, 0, 180, 233] }
const CAT2 = { img: D + '30-01.webp', crop: [0, 0, 180, 245] }

const C = {
  body: '#cdbfa6', fascia: '#bba98c', toe: '#4a423a', spine: '#d8ccb6', lip: '#6b6157', frame: '#463f38',
  bar: '#8d8780', brass: '#b49556', post: '#5a524a', header: '#efe6d3', ink: '#3a2e26', ticket: '#fbf7ec',
}
const Z0 = -0.5            // island center z: front face at z 0.1, back face at z -1.1
const L = 3.0, IN = 2.92   // island length, stocked length
const TILT = 12            // degrees back
const TIERS = [            // front edge (from spine) and top height of each step
  { f: 0.60, y: 0.32 }, { f: 0.46, y: 0.60 }, { f: 0.32, y: 0.88 }, { f: 0.18, y: 1.16 },
]

// One row of locked facings on a tier. Local frame: +Z is the shopper's side.
function row(api, t, p, n) {
  const h = p.w * api.aspect(p.img, p.crop), gap = (IN - n * p.w) / n
  const z = t.f - 0.072, y = t.y + 0.006, rx = -TILT
  for (let k = 0; k < n; k++) {
    const x = -IN / 2 + gap / 2 + p.w / 2 + k * (p.w + gap)
    api.pack({ img: p.img, crop: p.crop, x, y, z, w: p.w, h, d: 0.08, rx, side: p.side })
    // locked-case frame: two side rails sharing the box's tilt and pivot, so they stay on its edges
    for (const s of [-1, 1]) api.box({ x: x + s * (p.w / 2 + 0.006), y, z, w: 0.008, h, d: 0.092, rx, color: C.frame })
    api.label({ text: `${p.name}  ${p.price}`, x, y: t.y - 0.042, z: t.f + 0.017, w: Math.min(0.3, p.w - 0.04), h: 0.032, bg: C.ticket, fg: C.ink })
  }
  // lip, lock bar with end brackets and lock cylinder, shadow under the row
  api.box({ x: 0, y: t.y - 0.05, z: t.f + 0.007, w: L, h: 0.062, d: 0.016, color: C.lip })
  const by = t.y + Math.min(0.12, h * 0.6)
  api.box({ x: 0, y: by, z: t.f - 0.004, w: IN + 0.04, h: 0.012, d: 0.012, color: C.bar })
  for (const s of [-1, 1]) api.box({ x: s * (IN / 2 + 0.03), y: t.y, z: t.f - 0.02, w: 0.02, h: by - t.y + 0.03, d: 0.03, color: C.post })
  api.box({ x: IN / 2 + 0.03, y: by - 0.01, z: t.f + 0.0, w: 0.026, h: 0.032, d: 0.02, color: C.brass })
  api.shadow({ x: 0, y: t.y + 0.002, z: t.f - 0.07, w: IN, d: 0.13, strength: 0.45 })
}

// One stocked side of the island: stepped body, four tiers of rows.
function side(api, rows) {
  TIERS.forEach((t, i) => {
    api.box({ x: 0, y: 0, z: t.f - 0.07, w: L, h: t.y - 0.05, d: 0.14, color: i % 2 ? C.body : C.fascia })
    row(api, t, rows[i][0], rows[i][1])
  })
  api.box({ x: 0, y: 0, z: TIERS[0].f - 0.004, w: L - 0.02, h: 0.08, d: 0.01, color: C.toe })
}

// Unit photos used as die-cut demo standees (tight crop around the game unit).
const U = {
  sk: { img: D + '01-01.webp', crop: [25, 90, 415, 250] },
  sh: { img: D + '04-04.webp', crop: [62, 38, 320, 395] },
}

// Floor stack of upright cartons, art out, on a low pallet base; standee on a stem on top.
function floorStack(api, x, z, p, cols, rows, d) {
  const h = p.w * api.aspect(p.img, p.crop), W = cols * (p.w + 0.01) + 0.06
  api.shadow({ x, y: 0.002, z, w: W + 0.2, d: d + 0.25, strength: 0.6 })
  api.box({ x, y: 0, z, w: W, h: 0.1, d: d + 0.06, color: C.fascia })
  api.box({ x, y: 0, z: z + d / 2 + 0.026, w: W - 0.02, h: 0.06, d: 0.01, color: C.toe })
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const px = x - (cols - 1) * (p.w + 0.01) / 2 + c * (p.w + 0.01)
    api.pack({ img: p.img, crop: p.crop, x: px + (api.rand() - 0.5) * 0.008, y: 0.1 + r * h, z, w: p.w, h, d, ry: (api.rand() - 0.5) * 2, side: p.side })
  }
  api.label({ text: `${p.name}  ${p.price}`, x, y: 0.035, z: z + d / 2 + 0.032, w: Math.min(0.5, W - 0.06), h: 0.04, bg: C.ticket, fg: C.ink, bold: true })
  return 0.1 + rows * h
}
// Die-cut photo standee on a stem with a small foot, turning toward the viewer.
function standee(api, u, x, y, z, w, bill) {
  const h = w * api.aspect(u.img, u.crop)
  api.box({ x, y, z, w: 0.14, h: 0.012, d: 0.1, color: C.post })
  api.box({ x, y, z, w: 0.018, h: 0.2, d: 0.018, color: C.post })
  api.card({ ...u, x, y: y + 0.19, z: z + 0.012, w, h, bill })
}

export function build(api) {
  api.shadow({ x: 0, y: 0.002, z: Z0, w: L + 1.1, d: 1.5, strength: 0.6 })
  api.at({ x: 0, z: Z0 }, () => {
    // hero side (+Z): warm reds low, blues above, the big 3-D box at the top tier
    side(api, [[P.hk, 7], [P.sk, 7], [P.ub, 7], [P.sh, 6]])
    // spine, canopy shelf, header on posts
    api.box({ x: 0, y: 0, z: 0, w: L, h: 1.52, d: 0.08, color: C.spine })
    api.box({ x: 0, y: 1.52, z: 0, w: L + 0.04, h: 0.03, d: 0.34, color: C.body })
    for (const s of [-1, 1]) api.box({ x: 0, y: 1.5, z: s * 0.17, w: L + 0.04, h: 0.075, d: 0.014, color: C.lip })
    api.shadow({ x: 0, y: 1.552, z: 0, w: L - 0.1, d: 0.3, strength: 0.4 })
    for (const s of [-1, 1]) {
      api.box({ x: s * 1.15, y: 1.55, z: 0, w: 0.035, h: 0.72, d: 0.035, color: C.post })
    }
    api.box({ x: 0, y: 2.24, z: 0, w: 2.6, h: 0.38, d: 0.04, color: C.header })
    api.box({ x: 0, y: 2.24, z: 0, w: 2.64, h: 0.02, d: 0.05, color: C.post })
    api.box({ x: 0, y: 2.6, z: 0, w: 2.64, h: 0.02, d: 0.05, color: C.post })
    for (const ry of [0, 180]) api.at({ ry }, () => {
      api.label({ text: 'ELECTRONIC GAMES', x: 0, y: 2.38, z: 0.022, w: 2.0, h: 0.17, bg: C.header, fg: C.ink, bold: true })
      api.label({ text: 'Tabletop LSI and VFD games  |  Locked case: ask a team member', x: 0, y: 2.28, z: 0.022, w: 1.9, h: 0.07, bg: C.header, fg: '#6a5a4a' })
      // canopy shelf: upright Dracula boxes back to back
      const n = 10, gap = (IN - n * P.dr.w) / n
      for (let k = 0; k < n; k++) {
        const x = -IN / 2 + gap / 2 + P.dr.w / 2 + k * (P.dr.w + gap)
        api.pack({ img: P.dr.img, crop: P.dr.crop, x, y: 1.552, z: 0.085, w: P.dr.w, d: 0.12, side: P.dr.side })
      }
      api.label({ text: 'Dracula  $29.99', x: -0.8, y: 1.506, z: 0.178, w: 0.26, h: 0.04, bg: C.ticket, fg: C.ink })
      api.label({ text: 'Dracula  $29.99', x: 0.8, y: 1.506, z: 0.178, w: 0.26, h: 0.04, bg: C.ticket, fg: C.ink })
    })
    // back side (-Z): side and back panels, the boxes turned to show their game screens
    api.at({ ry: 180 }, () => side(api, [[P.shP, 6], [P.skB, 7], [P.bsS, 6], [P.shB, 6]]))
  })

  // +X end cap: low plinth, riser, feature box, catalogs as small signs
  api.at({ x: 1.72, z: Z0, ry: 90 }, () => {
    api.shadow({ x: 0, y: 0.002, z: 0.02, w: 1.1, d: 0.5, strength: 0.5 })
    api.box({ x: 0, y: 0, z: 0, w: 1.0, h: 0.12, d: 0.36, color: C.fascia })
    api.box({ x: 0, y: 0, z: 0.176, w: 0.98, h: 0.06, d: 0.01, color: C.toe })
    api.box({ x: 0.06, y: 0.12, z: -0.02, w: 0.40, h: 0.25, d: 0.28, ry: -70, color: C.body })
    api.shadow({ x: 0.06, y: 0.372, z: -0.02, w: 0.3, d: 0.3, strength: 0.5 })
    api.pack({ img: P.bs.img, crop: P.bs.crop, x: 0.06, y: 0.372, z: -0.02, w: P.bs.w, d: 0.09, rx: -6, ry: -70, side: P.bs.side })
    api.label({ text: 'FEATURE  Battaglia Sottomarina  $59.99', x: 0, y: 0.2, z: 0.102, w: 0.4, h: 0.07, bg: C.ticket, fg: C.ink, bold: true })
    for (const s of [-1, 1]) {
      api.pack({ img: P.dr.img, crop: P.dr.crop, x: s * 0.36, y: 0.122, z: 0.0, w: P.dr.w, d: 0.12, ry: -s * 12, side: P.dr.side })
      api.shadow({ x: s * 0.36, y: 0.122, z: 0, w: 0.22, d: 0.14, strength: 0.5 })
    }
  })

  // floor stacks at the front corners, with turning unit standees and the trade catalogs on easels
  const tl = floorStack(api, -2.42, 0.55, P.sh, 2, 3, 0.3)
  standee(api, U.sh, -2.42, tl, 0.5, 0.34, 20)
  for (const [c, cx] of [[CAT1, -2.7], [CAT2, -2.14]]) {
    api.box({ x: cx, y: tl, z: 0.6, w: 0.16, h: 0.015, d: 0.08, color: C.post })
    api.card({ ...c, x: cx, y: tl + 0.012, z: 0.62, w: 0.19, rx: -14, bill: 15 })
  }
  api.label({ text: 'From the 1980-81 trade catalogs', x: -2.42, y: tl - 0.05, z: 0.72, w: 0.6, h: 0.035, bg: C.ticket, fg: C.ink })
  const tr = floorStack(api, 2.42, 0.55, P.sk, 2, 3, 0.26)
  standee(api, U.sk, 2.42, tr, 0.5, 0.44, 22)

  // -X end cap: low plinth with flat stacks (art on the lids)
  api.at({ x: -1.72, z: Z0, ry: -90 }, () => {
    api.shadow({ x: 0, y: 0.002, z: 0.02, w: 1.1, d: 0.5, strength: 0.5 })
    api.box({ x: 0, y: 0, z: 0, w: 1.0, h: 0.12, d: 0.36, color: C.fascia })
    api.box({ x: 0, y: 0, z: 0.176, w: 0.98, h: 0.06, d: 0.01, color: C.toe })
    const stacks = [[P.ub, -0.32, 4], [P.sk, 0.0, 3], [P.hk, 0.34, 4]]
    for (const [p, x, n] of stacks) {
      api.shadow({ x, y: 0.122, z: 0, w: p.w * 0.9, d: 0.26, strength: 0.55 })
      for (let k = 0; k < n; k++) {
        api.pack({ img: p.img, crop: p.crop, face: 'top', x: x + (api.rand() - 0.5) * 0.01, y: 0.12 + k * 0.09, z: 0, w: p.w * 0.85, hh: 0.088, ry: (api.rand() - 0.5) * 3, side: p.side })
      }
    }
    api.label({ text: 'Two-player and 3-D games from $34.99', x: 0, y: 0.04, z: 0.182, w: 0.6, h: 0.05, bg: C.ticket, fg: C.ink, bold: true })
  })
}
