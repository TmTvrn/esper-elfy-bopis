// Display 17: Open-front touchable tray plinth.
// A low island of three stepped plinths (0.4 / 0.6 / 0.8 m) carrying open-front counter trays (PDQ: low front lip,
// tall printed back), a try-me tray, two dump bins, and boxed stock stacked on low risers at both ends.
// Crops are pixel rectangles in the source photos (see crops/17.json for why each was chosen).
import { POOLS } from '../lab/items.js'
export const title = 'Open-front touchable tray plinth'
export const note = 'Stepped low plinths with PDQ counter trays, try-me tray, dump bins and end stacks; every product below 1.3 m and in reach'

const P = POOLS['17']
const IMG = {
  nerf: '08-touch/001.webp', soak: '08-touch/002.webp', dino: '08-touch/003.webp',
  iggF: '09-plush/04-1.webp', iggB: '09-plush/04-2.webp', mup: '09-plush/22-1.webp',
  godz: '09-plush/23-1.webp', godzP: '09-plush/23-2.webp', moose: '09-plush/36-1.webp',
  bones: '09-plush/44-1.webp', beanz: '09-plush/45-1.webp',
}
const C = {
  nerfBall: [660, 1370, 540, 520], hornet: [1440, 1240, 1800, 640], blast: [1170, 470, 2310, 740], mine: [3560, 1130, 600, 880],
  soak50: [20, 133, 294, 165], xp65: [322, 145, 265, 145], soakCard: [178, 8, 104, 112],
  dinoWin: [352, 312, 168, 158], dinoTall: [90, 485, 108, 230],
  iggF: [212, 36, 342, 448], iggB: [178, 15, 354, 462],
  mupTray: [552, 700, 196, 145],
  godzHead: [88, 22, 160, 118], godzLip: [14, 305, 286, 30], godzPile: [80, 135, 215, 110],
  godzPhoto: [0, 20, 450, 300],
  moosePile: [30, 165, 400, 160], bonesPile: [0, 0, 500, 300],
  beanA: [20, 130, 150, 120], beanB: [165, 130, 175, 120], beanC: [338, 130, 135, 120],
}
const WOOD = '#b48e62', WOOD_D = '#8a6a48', CREAM = '#e4dac6', KICK = '#5e5248', CARD = '#d9cdb4', KRAFT = '#c2a47c'

export function build(api) {
  const R = api.rand
  for (const f of Object.values(IMG)) if (!P.includes(f)) throw new Error('not in pool: ' + f)

  // ---- plinth: cream laminate body, oak top cap, recessed dark toe kick, floor shadow
  const plinth = (x, z, w, d, h) => {
    api.shadow({ x, z, w: w + 0.12, d: d + 0.12, strength: 0.55 })
    api.box({ x, y: 0, z: z - 0.03, w: w - 0.06, h: 0.07, d: d - 0.06, color: KICK })
    api.box({ x, y: 0.07, z, w, h: h - 0.1, d, color: CREAM })
    api.box({ x, y: h - 0.03, z, w: w + 0.02, h: 0.03, d: d + 0.02, color: WOOD })
  }
  // ---- open-front PDQ tray (local frame at tray center, y = plinth top). Returns inner info for filling.
  const tray = (o, fill) => api.at({ x: o.x, y: o.y, z: o.z }, () => {
    const { w, d, lip = 0.07, back = 0.32, color = CARD, sideH = 0.14 } = o
    api.shadow({ x: 0, y: 0.003, z: 0.01, w: w + 0.05, d: d + 0.05, strength: 0.45 })
    api.box({ x: 0, y: 0, z: 0, w, h: 0.012, d, color })
    api.box({ x: -w / 2 + 0.006, y: 0, z: 0, w: 0.012, h: sideH, d, color })
    api.box({ x: w / 2 - 0.006, y: 0, z: 0, w: 0.012, h: sideH, d, color })
    api.box({ x: 0, y: 0, z: d / 2 - 0.006, w, h: lip, d: 0.012, color })
    api.box({ x: 0, y: 0, z: -d / 2 + 0.006, w, h: back, d: 0.012, color })
    if (o.price) api.label({ text: o.price, x: 0, y: lip * 0.15, z: d / 2 + 0.002, w: Math.min(w * 0.8, 0.5), h: lip * 0.7, bg: '#fbf6ea', fg: '#7a2a1e', bold: true })
    if (o.head) api.label({ text: o.head, x: 0, y: back - 0.11, z: -d / 2 + 0.014, w: w * 0.9, h: 0.09, bg: o.headBg || '#2f4a6a', fg: '#fff8e8', bold: true })
    fill && fill({ w, d, lip })
  })
  // ---- rows of standing packs inside a tray: cols x rows, back rows raised a little (stepped riser inside)
  const rows = (img, crop, pw, pd, cols, nrows, inner, side, extra = {}) => {
    const gap = (inner.w - 0.03 - cols * pw) / Math.max(cols, 1)
    for (let r = 0; r < nrows; r++) for (let c = 0; c < cols; c++) {
      const x = -inner.w / 2 + 0.015 + gap / 2 + c * (pw + gap) + pw / 2
      const z = inner.d / 2 - 0.02 - pd / 2 - r * (pd + 0.01)
      api.pack({ img, crop, x: x + (R() - 0.5) * 0.008, y: 0.012 + r * 0.03, z, w: pw, d: pd, side, ry: (R() - 0.5) * 4, ...extra })
      if (r) api.box({ x, y: 0.012, z, w: pw, h: r * 0.03, d: pd, color: CARD })
    }
  }

  // ================= plinths =================
  const Y1 = 0.35, Y2 = 0.65, Y3 = 1.0
  const Z1 = 0.0, Z2 = -0.8, Z3 = -1.55
  plinth(0, Z1, 4.4, 0.85, Y1)   // front step, z -0.425..0.425
  plinth(0, Z2, 3.8, 0.75, Y2)   // middle step
  plinth(0, Z3, 3.0, 0.75, Y3)   // back step, z -1.925..-1.175

  // ================= back step (0.8 m): three tall-back trays =================
  // Left: Godzilla bean dolls counter box (printed lip strip + die-cut header art, pile of dolls).
  tray({ x: -1.0, y: Y3, z: Z3 + 0.05, w: 0.9, d: 0.5, lip: 0.1, back: 0.2, color: '#c9433c', price: '' }, (t) => {
    api.pack({ img: IMG.godz, crop: C.godzLip, x: 0, y: 0, z: t.d / 2 + 0.002, w: t.w, d: 0.004, side: '#c9433c' })
    api.card({ img: IMG.godz, crop: C.godzHead, x: 0.05, y: 0.16, z: -t.d / 2 + 0.02, w: 0.44 })
    api.pack({ img: IMG.godz, crop: C.godzPile, face: 'top', x: 0, y: 0.06, z: 0.01, w: 0.84, hh: 0.02, side: '#3f7a3a', rx: 8 })
    for (let i = 0; i < 7; i++) api.box({ x: -0.34 + i * 0.11 + (R() - 0.5) * 0.03, y: 0.08, z: -0.1 + (R() - 0.5) * 0.2, w: 0.09, h: 0.08 + R() * 0.04, d: 0.08, color: i % 3 ? '#4f8a3e' : '#e3c13a' })
  })
  api.label({ text: 'Godzilla bean dolls  $3.99', x: -1.0, y: Y3 - 0.12, z: Z3 + 0.387, w: 0.42, h: 0.05, bg: '#fbf6ea', fg: '#7a2a1e', bold: true })
  // Center: two Beanbag Muppets shipper trays side by side, poster card behind.
  api.shadow({ x: 0, y: Y3 + 0.003, z: Z3 + 0.1, w: 1.0, d: 0.35, strength: 0.45 })
  for (const sx of [-0.24, 0.24]) api.pack({ img: IMG.mup, crop: C.mupTray, x: sx, y: Y3, z: Z3 + 0.12, w: 0.46, d: 0.3, side: '#2b2350' })
  api.card({ img: IMG.godzP, crop: C.godzPhoto, x: 0, y: Y3 + 0.36, z: Z3 - 0.2, w: 0.62 })
  api.box({ x: 0, y: Y3, z: Z3 - 0.215, w: 0.66, h: 0.8, d: 0.02, color: WOOD_D })
  api.label({ text: 'Bean bag pals  $4.99', x: 0, y: Y3 + 0.82, z: Z3 - 0.2, w: 0.62, h: 0.08, bg: '#2f4a6a', fg: '#fff8e8', bold: true })
  // Right: Prehistoric dinosaur window boxes, two across, three deep.
  tray({ x: 1.0, y: Y3, z: Z3 + 0.05, w: 0.9, d: 0.55, lip: 0.07, back: 0.62, color: KRAFT, head: 'Dinosaur museum sets', headBg: '#4a5a2e', price: '$12.99' }, (t) =>
    rows(IMG.dino, C.dinoWin, 0.4, 0.1, 2, 3, t, '#c23a30'))

  // ================= middle step (0.6 m): four touch trays =================
  const mx = [-1.4, -0.47, 0.47, 1.4]
  // Igglepiggle try-me boxes (each box is itself an open-front try-me tray).
  tray({ x: mx[0], y: Y2, z: Z2 + 0.03, w: 0.85, d: 0.5, lip: 0.06, back: 0.62, color: CARD, head: 'Try me! Press his foot', headBg: '#3a3f7a', price: '$19.99' }, (t) =>
    rows(IMG.iggF, C.iggF, 0.3, 0.15, 2, 3, t, '#2a3f8a'))
  // Original Nerf ball cube boxes, stacked two high.
  tray({ x: mx[1], y: Y2, z: Z2 + 0.03, w: 0.85, d: 0.5, lip: 0.06, back: 0.42, color: '#f0e6d2', head: 'Nerf ball: indoor ball', headBg: '#b0452a', price: '$2.49' }, (t) => {
    rows(IMG.nerf, C.nerfBall, 0.11, 0.11, 6, 3, t, '#e9dcc4')
    api.at({ y: 0.125 }, () => rows(IMG.nerf, C.nerfBall, 0.11, 0.11, 6, 1, t, '#e9dcc4'))
  })
  // Mighty Beanz mini boxes.
  tray({ x: mx[2], y: Y2, z: Z2 + 0.03, w: 0.85, d: 0.5, lip: 0.06, back: 0.42, color: '#f3efe4', head: 'Mighty Beanz', headBg: '#c05a1e', price: '3 for $5' }, (t) => {
    const crops = [C.beanA, C.beanB, C.beanC]
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const cr = crops[(c + r) % 3], pw = 0.12
      api.pack({ img: IMG.beanz, crop: cr, x: -0.33 + c * 0.132, y: 0.012 + r * 0.045, z: t.d / 2 - 0.05 - r * 0.1, w: pw, d: 0.07, side: '#f2f2ee', ry: (R() - 0.5) * 6 })
      if (r) api.box({ x: -0.33 + c * 0.132, y: 0.012, z: t.d / 2 - 0.05 - r * 0.1, w: pw, h: r * 0.045, d: 0.07, color: CARD })
    }
  })
  // Minecraft Nerf blaster cards standing in a slotted tray.
  tray({ x: mx[3], y: Y2, z: Z2 + 0.03, w: 0.85, d: 0.5, lip: 0.06, back: 0.56, color: CARD, head: 'Nerf Minecraft blasters', headBg: '#3d6b35', price: '$14.99' }, (t) =>
    rows(IMG.nerf, C.mine, 0.22, 0.06, 3, 4, t, '#4f8fd0', { rx: -6 }))

  // ================= front step (0.4 m): dump bins, try-me tray, small cards =================
  // Dump bin of Crazy Bones packs (pile seen from above).
  const bin = (x, w, d, h, img, crop, title, price, color) => {
    api.shadow({ x, y: Y1 + 0.003, z: Z1, w: w + 0.06, d: d + 0.06, strength: 0.5 })
    api.box({ x, y: Y1, z: Z1, w, h: 0.015, d, color })
    api.box({ x, y: Y1, z: Z1 + d / 2 - 0.008, w, h, d: 0.016, color })
    api.box({ x, y: Y1, z: Z1 - d / 2 + 0.008, w, h: h + 0.05, d: 0.016, color })
    api.box({ x: x - w / 2 + 0.008, y: Y1, z: Z1, w: 0.016, h, d, color })
    api.box({ x: x + w / 2 - 0.008, y: Y1, z: Z1, w: 0.016, h, d, color })
    api.pack({ img, crop, face: 'top', x, y: Y1 + h - 0.06, z: Z1, w: w - 0.04, hh: 0.04, side: '#6a5a4a', rx: 6 })
    api.label({ text: title, x, y: Y1 + h * 0.45, z: Z1 + d / 2 + 0.002, w: w * 0.85, h: 0.07, bg: '#fbf6ea', fg: '#2a2724', bold: true })
    api.label({ text: price, x, y: Y1 + h * 0.12, z: Z1 + d / 2 + 0.002, w: w * 0.5, h: 0.06, bg: '#c8352a', fg: '#ffffff', bold: true })
  }
  bin(-1.45, 0.8, 0.5, 0.3, IMG.bones, C.bonesPile, 'Crazy Bones packs', '2 for $3', '#d6c7a8')
  bin(1.45, 0.75, 0.34, 0.26, IMG.moose, C.moosePile, 'Plush moose', '$6.99', '#ece6da')
  // Loose balls tossed beside the bones bin.
  for (let i = 0; i < 5; i++) api.box({ x: -0.95 + i * 0.07, y: Y1, z: 0.28 - (i % 2) * 0.06, w: 0.06, h: 0.06, d: 0.06, color: ['#d8452e', '#e8b12c', '#3f86c8', '#e06a2a', '#5aa04a'][i], ry: R() * 40 })
  // Try-me tray: one Igglepiggle out front on a tilted riser, with two more behind.
  tray({ x: -0.3, y: Y1, z: Z1 + 0.02, w: 0.62, d: 0.5, lip: 0.06, back: 0.28, color: '#f0e6d2', price: 'Try me' }, (t) => {
    api.pack({ img: IMG.iggF, crop: C.iggF, x: 0, y: 0.012, z: 0.1, w: 0.3, d: 0.15, side: '#2a3f8a', rx: -5 })
    api.pack({ img: IMG.iggF, crop: C.iggF, x: -0.15, y: 0.012, z: -0.1, w: 0.26, d: 0.13, side: '#2a3f8a', ry: 8 })
    api.pack({ img: IMG.iggF, crop: C.iggF, x: 0.16, y: 0.012, z: -0.1, w: 0.26, d: 0.13, side: '#2a3f8a', ry: -8 })
  })
  // Super Soaker mini blaster cards, leaning in a low tray.
  tray({ x: 0.55, y: Y1, z: Z1 + 0.02, w: 0.62, d: 0.5, lip: 0.06, back: 0.42, color: CARD, head: 'Water blasters', headBg: '#1f6a9a', price: '$6.99' }, (t) =>
    rows(IMG.soak, C.soakCard, 0.18, 0.05, 3, 4, t, '#e8e4dc', { rx: -8 }))

  // ================= end stacks on low risers =================
  const riser = (x) => { api.shadow({ x, z: -0.55, w: 0.78, d: 1.55, strength: 0.55 }); api.box({ x, y: 0, z: -0.55, w: 0.72, h: 0.12, d: 1.5, color: WOOD_D }) }
  const stack = (x, z, img, crop, w, d, n, side, ry = 0, y0 = 0.12) => {
    const h = w * api.aspect(img, crop)
    for (let i = 0; i < n; i++) api.pack({ img, crop, x: x + (R() - 0.5) * 0.02, y: y0 + i * h, z, w, d, side, ry: ry + (R() - 0.5) * 3 })
    return y0 + n * h
  }
  // Left end: Super Soaker boxes up front, dinosaur boxes behind.
  riser(-2.6)
  stack(-2.6, 0.08, IMG.soak, C.soak50, 0.6, 0.14, 3, '#c9216e')
  stack(-2.6, -0.35, IMG.soak, C.xp65, 0.62, 0.14, 3, '#1f3a8a')
  const t = stack(-2.6, -0.75, IMG.soak, C.xp65, 0.62, 0.14, 2, '#1f3a8a')
  for (const dx of [-0.17, 0.17]) stack(-2.6 + dx, -0.75, IMG.dino, C.dinoTall, 0.2, 0.07, 1, '#2a4a9a', 0, t)
  stack(-2.6, -1.15, IMG.dino, C.dinoWin, 0.4, 0.1, 3, '#c23a30')
  api.label({ text: 'Super Soaker 50  $24.99', x: -2.6, y: 0.02, z: 0.205, w: 0.5, h: 0.07, bg: '#fbf6ea', fg: '#7a2a1e', bold: true })
  // Right end: Blast-a-Ball and Hornet boxes, Igglepiggle boxes turned to the side aisle (box back art showing).
  riser(2.6)
  const tb = stack(2.6, 0.03, IMG.nerf, C.blast, 0.6, 0.3, 2, '#2a78b8')
  stack(2.6, 0.03, IMG.nerf, C.hornet, 0.5, 0.28, 2, '#1d1d1d', 0, tb)
  stack(2.6, -0.45, IMG.nerf, C.hornet, 0.5, 0.28, 4, '#1d1d1d')
  stack(2.8, -1.0, IMG.iggB, C.iggB, 0.3, 0.15, 1, '#3a2c6a', 90)
  stack(2.45, -1.15, IMG.iggF, C.iggF, 0.3, 0.15, 2, '#2a3f8a', 0)
  api.label({ text: 'Nerf Blast-a-Ball  $17.99', x: 2.6, y: 0.02, z: 0.205, w: 0.5, h: 0.07, bg: '#fbf6ea', fg: '#7a2a1e', bold: true })

  // ================= turning product cards (free-standing, bill) =================
  // Floor standee: Super Soaker 50 hero box on a steel stem with weighted base, left of the island front.
  const standee = (x, z, img, crop, w, top, bill) => {
    const h = w * api.aspect(img, crop)
    api.shadow({ x, z, w: 0.36, d: 0.36, strength: 0.5 })
    api.box({ x, y: 0, z, w: 0.32, h: 0.025, d: 0.32, color: '#4a4440' })
    api.box({ x, y: 0.025, z, w: 0.025, h: top - h * 0.5 - 0.025, d: 0.025, color: '#7c766e' })
    api.card({ img, crop, x, y: top - h, z: z + 0.02, w, bill })
  }
  standee(-2.6, 0.62, IMG.soak, C.soak50, 0.56, 1.5, 22)
  // Die-cut Igglepiggle try-me box on a stem, right of the island front.
  standee(2.6, 0.62, IMG.iggF, C.iggF, 0.4, 1.55, 25)
  // Easel card on the front step: Nerf ball box, "the world's first indoor ball".
  api.box({ x: 0.1, y: Y1, z: 0.33, w: 0.03, h: 0.2, d: 0.03, color: WOOD_D })
  api.card({ img: IMG.nerf, crop: C.nerfBall, x: 0.1, y: Y1 + 0.12, z: 0.35, w: 0.22, bill: 15 })

  // Front kick-face sign strip on the lowest step.
  api.label({ text: 'Please touch: try-me toys on every step', x: 0, y: 0.17, z: 0.427, w: 1.6, h: 0.1, bg: '#2f4a6a', fg: '#fff8e8', bold: true })

  // ================= header sign on a post behind the back step =================
  api.box({ x: 0, y: 0, z: -1.97, w: 0.06, h: 2.3, d: 0.06, color: WOOD_D })
  api.box({ x: 0, y: 2.25, z: -1.97, w: 1.28, h: 0.4, d: 0.04, color: CREAM })
  api.label({ text: 'Touch & try: small toys', x: 0, y: 2.33, z: -1.948, w: 1.2, h: 0.24, bg: '#2f4a6a', fg: '#fff8e8', bold: true })
}
