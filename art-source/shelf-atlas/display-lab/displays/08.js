// Display 08: Fashion accessories carousel. An octagonal floor spinner: 8 pegboard faces round a center pole,
// 4 peg rows x 3 per face, on a round wood plinth with a fascia ring and a crown topper sign.
export const title = 'Fashion accessories carousel'
export const note = 'octagonal 8-face peg spinner built with yawed units: blister cards, outfit cards and window trays'

const D = '05-dolls/'
// Package specs: crop in source pixels (package rectangle only), width in meters, depth, edge color, price.
const P = {
  sweet:   { img: D + '28-1.webp', crop: [4, 4, 246, 396],   w: 0.20, d: 0.035, side: '#e0338a', price: '$3.49' },
  dangles: { img: D + '28-2.webp', crop: [8, 10, 200, 385],  w: 0.17, d: 0.035, side: '#5b2a86', price: '$2.99' },
  magic:   { img: D + '29-1.webp', crop: [12, 4, 204, 380],  w: 0.18, d: 0.035, side: '#e04a8c', price: '$3.49' },
  lilA:    { img: D + '30-1.webp', crop: [0, 0, 304, 400],   w: 0.24, d: 0.04,  side: '#22b8c0', price: '$4.99' },
  lilB:    { img: D + '30-2.webp', crop: [0, 0, 299, 400],   w: 0.24, d: 0.04,  side: '#e2348c', price: '$4.99' },
  wig:     { img: D + '19-1.webp', crop: [158, 120, 490, 845], w: 0.20, d: 0.05, side: '#b9c45a', price: '$3.00' },
  matchbox:{ img: D + '21-1.webp', crop: [150, 165, 505, 965], w: 0.18, d: 0.04, side: '#7a2a7c', price: '$1.75' },
  dawn:    { img: D + '23-1.webp', crop: [22, 8, 272, 390],  w: 0.24, d: 0.045, side: '#3b6b2a', price: '$2.50' },
  petra:   { img: D + '34-1.webp', crop: [0, 0, 1920, 2166], w: 0.27, d: 0.045, side: '#f2d74a', price: '$2.25' },
  sindy:   { img: D + '02-1.webp', crop: [0, 0, 1922, 2245], w: 0.27, d: 0.012, side: '#efc6c8', price: '$1.99' },
  daisy:   { img: D + '12-1.webp', crop: [0, 0, 522, 768],   w: 0.23, d: 0.012, side: '#141414', price: '$1.50' },
}
// Faces by yaw (0 = front, +45 = right-front). Each face: 4 rows top to bottom, plus its fascia text.
const FACES = [
  { ry: 0,    rows: ['sweet', 'magic', 'sweet', 'magic'],   head: 'Sweet Secrets  Jewelry Dolls' },
  { ry: 45,   rows: ['lilA', 'lilB', 'lilA', 'lilB'],        head: "Li'l Secrets  Charm Hair" },
  { ry: 90,   rows: ['petra', 'petra', 'dawn', 'dawn'],      strip: true },
  { ry: 135,  rows: ['dangles', 'dangles', 'matchbox', 'matchbox'], head: 'Dangles  Mini Dolls' },
  { ry: 180,  rows: ['daisy', 'daisy', 'sindy', 'sindy'],    head: 'Outfit Cards' },
  { ry: -135, rows: ['petra', 'dawn', 'lilA', 'lilB'],       head: 'Window Trays' },
  { ry: -90,  rows: ['sindy', 'daisy', 'sindy', 'daisy'],    head: 'Doll Outfits  from $1.50' },
  { ry: -45,  rows: ['wig', 'wig', 'matchbox', 'matchbox'],  head: 'Wigs & Mini Dolls' },
]
const A = 1.11                 // apothem of the octagon (face distance from pole), face width 0.92
const FW = 0.92, BASE = 0.22, TOPB = 1.95
const ROW_TOP = [1.9, 1.48, 1.06, 0.64], COLS = [-0.29, 0, 0.29]
const WOOD = '#8a6a4e', CAP = '#d9ccb4', BOARD = '#cdb994', METAL = '#b8b2a6', TRIM = '#6b5a48', GOLD = '#c9a04a'

export function build(api) {
  const CZ = -0.5
  api.shadow({ x: 0, z: CZ, w: 2.9, d: 2.9, strength: 0.6 })
  api.at({ x: 0, y: 0, z: CZ, ry: 0 }, () => {
    // Octagonal plinth: four strips (side length x full width) at 0/45/90/135 degrees union to an exact octagon.
    const T = Math.tan(22.5 * Math.PI / 180), oct = (a, y, h, color) => {
      for (const ry of [0, 45, 90, 135]) api.box({ x: 0, y, z: 0, w: 2 * a * T + 0.002, d: 2 * a, h, ry, color })
    }
    oct(A + 0.17, 0, 0.05, '#3d342c')
    oct(A + 0.2, 0.05, 0.15, WOOD)
    oct(A + 0.21, 0.2, 0.02, CAP)
    oct(A + 0.03, TOPB + 0.2, 0.025, CAP)
    api.box({ x: 0, y: BASE, z: 0, w: 0.07, d: 0.07, h: 2.12, color: TRIM })            // center pole
    for (const f of FACES) api.at({ x: 0, z: 0, ry: f.ry }, () => face(api, f))
    // Corner posts at the octagon vertices.
    const R = A / Math.cos(22.5 * Math.PI / 180)
    for (let k = 0; k < 8; k++) {
      const t = (22.5 + 45 * k) * Math.PI / 180
      api.box({ x: R * Math.sin(t), y: BASE, z: R * Math.cos(t), w: 0.035, d: 0.035, h: TOPB + 0.2 - BASE, ry: 22.5 + 45 * k, color: TRIM })
    }
    // Crown topper: two-sided sign board over the pole, gold band and points.
    api.box({ x: 0, y: 2.18, z: 0, w: 0.05, d: 0.05, h: 0.12, color: TRIM })
    api.box({ x: 0, y: 2.3, z: 0, w: 1.3, d: 0.04, h: 0.32, color: '#5a2340' })
    for (const ry of [0, 180]) api.at({ x: 0, z: 0, ry }, () => {
      api.label({ text: 'Fashion Accessories', x: 0, y: 2.42, z: 0.025, w: 1.2, h: 0.16, bg: '#5a2340', fg: '#f6e7c8', bold: true })
      api.label({ text: 'Outfits  Wigs  Jewelry Dolls', x: 0, y: 2.32, z: 0.025, w: 1.0, h: 0.08, bg: '#5a2340', fg: '#e9c98a' })
    })
    api.box({ x: 0, y: 2.62, z: 0, w: 0.9, d: 0.05, h: 0.07, color: GOLD })
    for (let i = 0; i < 5; i++) {
      const x = -0.36 + i * 0.18, big = i === 2
      api.box({ x, y: 2.665, z: 0, w: big ? 0.11 : 0.08, h: big ? 0.11 : 0.08, d: 0.04, rz: 45, color: GOLD })
      api.box({ x, y: big ? 2.79 : 2.74, z: 0, w: 0.03, h: 0.03, d: 0.05, rz: 45, color: i % 2 ? '#c23a5a' : '#3a6ec2' })
    }
  })
  // Die-cut topper: a Sweet Secrets card on a thin stem behind the crown, turning toward the shopper.
  api.box({ x: 0, y: 2.69, z: CZ - 0.06, w: 0.012, d: 0.012, h: 0.04, color: GOLD })
  api.card({ img: P.sweet.img, crop: P.sweet.crop, x: 0, y: 2.72, z: CZ - 0.06, w: 0.165, bill: 25 })
  // Floor standee on the left: oversized Barbie Wig Wardrobe card cut-out on a stem and weighted base.
  api.at({ x: -2.05, z: 0.75, ry: 15 }, () => {
    api.shadow({ x: 0, z: 0, w: 0.45, d: 0.45, strength: 0.5 })
    api.box({ x: 0, y: 0, z: 0, w: 0.36, d: 0.36, h: 0.03, color: TRIM })
    api.box({ x: 0, y: 0.03, z: 0, w: 0.025, d: 0.025, h: 0.95, color: METAL })
    api.card({ img: P.wig.img, crop: P.wig.crop, x: 0, y: 0.98, z: 0.02, w: 0.4, bill: 20 })
    api.label({ text: 'Wig Wardrobe  $3.00', x: 0, y: 0.88, z: 0.02, w: 0.34, h: 0.06, bold: true })
  })
  // Free-standing sign stand beside the carousel: Daisy trade poster and the Sindy heart-token card.
  api.at({ x: 2.05, z: 0.75, ry: -15 }, () => {
    api.shadow({ x: 0, z: 0, w: 0.5, d: 0.5, strength: 0.5 })
    api.box({ x: 0, y: 0, z: 0, w: 0.42, d: 0.42, h: 0.03, color: TRIM })
    api.box({ x: 0, y: 0.03, z: 0, w: 0.03, d: 0.03, h: 1.1, color: METAL })
    api.box({ x: 0, y: 1.1, z: -0.02, w: 0.5, d: 0.015, h: 0.66, color: '#3d342c' })
    api.card({ img: D + '11-1.webp', crop: [0, 0, 576, 768], x: 0, y: 1.115, z: -0.01, w: 0.47 })
    api.label({ text: 'New Fashion Packs', x: 0, y: 1.02, z: 0.03, w: 0.5, h: 0.07, bold: true })
    api.card({ img: D + '03-2.webp', crop: [0, 0, 378, 595], x: 0, y: 0.45, z: 0.025, w: 0.2, bill: 20 })
    api.label({ text: 'Collect heart tokens', x: 0, y: 0.38, z: 0.03, w: 0.26, h: 0.05 })
  })
}

function face(api, f) {
  // Pegboard with a dark frame, a fascia header and a shelf lip at the bottom.
  api.box({ x: 0, y: BASE, z: A - 0.01, w: FW, d: 0.02, h: TOPB - BASE, color: BOARD })
  api.box({ x: 0, y: TOPB, z: A - 0.01, w: FW, d: 0.035, h: 0.2, color: '#f0e6d2' })
  if (f.strip) api.card({ img: D + '34-2.webp', crop: [0, 0, 1920, 539], x: 0, y: TOPB + 0.01, z: A + 0.01, w: 0.64 })
  else api.label({ text: f.head, x: 0, y: TOPB + 0.05, z: A + 0.01, w: 0.86, h: 0.1, bg: '#f0e6d2', fg: '#5a2340', bold: true })
  api.box({ x: 0, y: BASE, z: A + 0.02, w: FW, d: 0.04, h: 0.05, color: TRIM })
  f.rows.forEach((key, r) => {
    const p = P[key], top = ROW_TOP[r], pegY = top - 0.025
    for (const cx of COLS) {
      api.box({ x: cx, y: pegY, z: A + 0.08, w: 0.008, h: 0.008, d: 0.16, color: METAL })
      // Two cards deep on each peg; the front one carries the facing.
      for (const [dz, j] of [[0.05, 0], [0.1, 1]]) {
        const jit = (api.rand() - 0.5) * 0.012
        api.pack({ img: p.img, crop: p.crop, x: cx + jit, y: top - p.w * api.aspect(p.img, p.crop), z: A + dz, w: p.w, d: p.d, side: p.side, ry: j ? (api.rand() - 0.5) * 3 : 0 })
      }
      api.label({ text: p.price, x: cx, y: pegY - 0.012, z: A + 0.165, w: 0.065, h: 0.032, bg: '#fffdf4', fg: '#2a2724', bold: true })
    }
  })
}
