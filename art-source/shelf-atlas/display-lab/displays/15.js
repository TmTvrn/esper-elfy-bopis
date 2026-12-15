// Display 15: Craft kits in tilted bins. A 5.7 m craft-aisle run: four 1.425 m sections on a pegboard back.
// Two tiers of stepped wooden bins (kit boxes lean back in a file, each one a riser higher so the ones behind peek),
// a peg strip of header-card bags and blister cards, a sloped top shelf of shallow lid boxes, and a header.
export const title = 'Craft kits in tilted bins'
export const note = 'stepped bins with kit boxes leaning back in a file, peg strip of bags, sloped lid shelf'

const D = '07-construction/'
// Kit boxes for the bins: crop = the box front, w in meters, side = sampled edge color.
const KITS = {
  jb: { img: D + '18-01.webp', crop: [425, 585, 1035, 655], w: 0.26, side: '#2c3550', name: 'John Bull Printing Outfit', price: '$12.99' },
  hoot: { img: D + '31-01.webp', crop: [214, 130, 756, 510], w: 0.25, side: '#b8362c', name: 'Hoot-Nanny Magic Designer', price: '$9.49' },
  pitts: { img: D + '32-01.webp', crop: [238, 76, 708, 372], w: 0.29, side: '#d4c086', name: 'Pitts Leather-Kraft Shop', price: '$14.99' },
  magic: { img: D + '20-01.webp', crop: [95, 46, 292, 475], w: 0.19, side: '#2a4a9a', name: 'Marvin\'s Magic Man', price: '$19.99' },
  plast: { img: D + '22-01.webp', crop: [452, 177, 162, 272], w: 0.14, side: '#c9a85a', name: 'Harbutt\'s Plasticine', price: '$4.99' },
}
// Lids for the sloped top shelf (art on the top face).
const LIDS = [
  { img: D + '17-05.webp', crop: [310, 230, 1820, 900], w: 0.40, side: '#c79a2e', name: 'Fuzzy Felt', price: '$7.99' },
  { img: D + '19-02.webp', crop: [362, 232, 1710, 1268], w: 0.28, side: '#8a5a3a', name: 'Cabinet of Magic', price: '$24.00' },
  { img: D + '23-01.webp', crop: [215, 105, 470, 168], w: 0.42, side: '#c4213a', name: 'Spirograph', price: '$11.99' },
]
const BAG = { img: D + '35-01.webp', crop: [36, 60, 726, 1086], w: 0.2, side: '#e4ecef' }
const BAG_BACK = { img: D + '35-02.webp', crop: [36, 60, 726, 1086], w: 0.2, side: '#e4ecef' }
const CARD = { img: D + '25-01.webp', crop: [46, 132, 522, 504], w: 0.21, side: '#8bb43c' }

const WOOD = '#b0916a', WOOD_DK = '#93744f', PLY = '#c9b28c', PEG = '#d3c5aa', STEEL = '#77726a', PLINTH = '#5f554b'
const COLS = [-2.025, -0.675, 0.675, 2.025], COL_W = 1.35, UPR = [-2.7, -1.35, 0, 1.35, 2.7]
const BACK_Z = -0.6, FRONT_Z = 0.03
// Bin products per tier, per column: [left bin, right bin].
const TIER_B = [['jb', 'plast'], ['hoot', 'pitts'], ['magic', 'magic'], ['pitts', 'hoot']]
const TIER_A = [['plast', 'jb'], ['pitts', 'hoot'], ['jb', 'hoot'], ['plast', 'pitts']]

const rad = Math.PI / 180
// Rotate a local (u up, v toward +z) offset about the x axis by t degrees (positive tips the top toward the shopper).
const rot = (u, v, t) => ({ y: u * Math.cos(t * rad) - v * Math.sin(t * rad), z: u * Math.sin(t * rad) + v * Math.cos(t * rad) })

export function build(api) {
  frame(api)
  COLS.forEach((cx, c) => {
    if (c === 1) lidBin(api, cx - 0.335, 0.12, LIDS[0]); else bin(api, cx - 0.335, 0.12, KITS[TIER_A[c][0]], 5)
    if (c === 3) heroBin(api, cx + 0.335, 0.12, KITS.hoot); else bin(api, cx + 0.335, 0.12, KITS[TIER_A[c][1]], c === 2 ? 3 : 5)
    samples(api, cx, c)
    bin(api, cx - 0.335, 0.70, KITS[TIER_B[c][0]], TIER_B[c][0] === 'magic' ? 4 : 5)
    bin(api, cx + 0.335, 0.70, KITS[TIER_B[c][1]], TIER_B[c][1] === 'magic' ? 4 : 5)
    pegStrip(api, cx, c)
    lidShelf(api, cx, c)
  })
  // Free-standing turning standee at the aisle end: Hamley's lid on a post.
  api.shadow({ x: 2.72, z: 0.75, w: 0.4, d: 0.4, strength: 0.5 })
  api.box({ x: 2.72, y: 0, z: 0.75, w: 0.34, h: 0.02, d: 0.34, color: STEEL })
  api.box({ x: 2.72, y: 0.02, z: 0.75, w: 0.025, h: 0.98, d: 0.025, color: STEEL })
  api.card({ img: LIDS[1].img, crop: LIDS[1].crop, x: 2.72, y: 0.98, z: 0.765, w: 0.4, bill: 20 })
  api.label({ text: 'Magic sets  Aisle 15', x: 2.72, y: 0.9, z: 0.765, w: 0.3, h: 0.05, bg: '#6b4f36', fg: '#f3e8d0', bill: 20 })
  // Header.
  api.label({ text: 'CRAFT KITS & ACTIVITY SETS', x: 0, y: 2.38, z: BACK_Z + 0.015, w: 3.6, h: 0.24, bg: '#efe4cc', fg: '#5a2e1e', bold: true })
  api.label({ text: 'Printing  ·  Leather  ·  Clay  ·  Magic  ·  Design', x: 0, y: 2.64, z: BACK_Z + 0.015, w: 3.0, h: 0.1, bg: '#6b4f36', fg: '#f3e8d0' })
}

function frame(api) {
  for (const cx of COLS) {                                                                     // per section: wide pieces split
    api.shadow({ x: cx, z: -0.26, w: COL_W + 0.05, d: 0.9, strength: 0.55 })
    api.box({ x: cx, y: 0, z: -0.3, w: COL_W, h: 0.1, d: 0.56, color: PLINTH })                  // kick plinth
    api.box({ x: cx, y: 0, z: BACK_Z - 0.02, w: COL_W, h: 2.3, d: 0.03, color: PEG })             // pegboard back
    api.box({ x: cx, y: 2.3, z: BACK_Z - 0.01, w: COL_W, h: 0.46, d: 0.04, color: '#6b4f36' })   // header backer
  }
  for (const x of UPR) api.box({ x, y: 0, z: (BACK_Z + FRONT_Z) / 2, w: 0.05, h: 2.28, d: FRONT_Z - BACK_Z, color: WOOD_DK })
}

// A stepped bin: floor at y0, n kit boxes leaning back 12 degrees in a file, each on a riser 5 cm higher.
function bin(api, x, y0, kit, n) {
  const W = 0.62, depth = FRONT_Z - BACK_Z, zc = (FRONT_Z + BACK_Z) / 2, step = 0.05, pitch = 0.1, lean = 12
  api.box({ x, y: y0, z: zc, w: W, h: 0.02, d: depth, color: WOOD })                                   // floor
  api.box({ x, y: y0 + 0.02, z: FRONT_Z - 0.01, w: W, h: 0.065, d: 0.02, color: WOOD })                  // front lip
  for (const s of [-1, 1]) {                                                                           // sides: low front, tall back
    api.box({ x: x + s * (W / 2 - 0.008), y: y0 + 0.02, z: zc, w: 0.016, h: 0.12, d: depth, color: WOOD_DK })
    api.box({ x: x + s * (W / 2 - 0.008), y: y0 + 0.14, z: BACK_Z + 0.16, w: 0.016, h: 0.22, d: 0.32, color: WOOD_DK })
  }
  for (let i = 1; i < n; i++) {                                                                        // risers, back of the bin
    const zf = FRONT_Z - 0.04 - i * pitch + 0.03
    api.box({ x, y: y0 + 0.02 + (i - 1) * step, z: (zf + BACK_Z) / 2, w: W - 0.04, h: step, d: zf - BACK_Z, color: PLY })
  }
  api.shadow({ x, y: y0 + 0.021, z: FRONT_Z - 0.08, w: W - 0.05, d: 0.12, strength: 0.45 })
  const h = kit.w * api.aspect(kit.img, kit.crop), d = 0.055
  const files = Math.max(1, Math.floor((W - 0.04) / (kit.w + 0.025)))
  const gap = (W - 0.04 - files * kit.w) / (files + 1)
  for (let f = 0; f < files; f++) {
    const fx = x - W / 2 + 0.02 + gap * (f + 1) + kit.w * (f + 0.5)
    for (let i = n - 1; i >= 0; i--) {
      const zEdge = FRONT_Z - 0.03 - i * pitch, yEdge = y0 + 0.02 + i * step
      const c = rot(h / 2, -d / 2, -lean)                                                                // center from the front-bottom edge
      const jx = (api.rand() - 0.5) * 0.012
      api.pack({ img: kit.img, crop: kit.crop, x: fx + jx, y: yEdge + c.y - h / 2, z: zEdge + c.z, w: kit.w, h, d, side: kit.side, rx: -lean })
    }
  }
  api.label({ text: `${kit.name}  ${kit.price}`, x, y: y0 + 0.032, z: FRONT_Z + 0.002, w: 0.46, h: 0.045, bg: '#fbf7ec', fg: '#2a2724' })
}

// Peg strip: 5 pegs per section, alternating header-card bags and blister cards, 3 deep.
function pegStrip(api, cx, c) {
  const yPeg = 1.6
  api.box({ x: cx, y: yPeg + 0.05, z: BACK_Z + 0.01, w: COL_W - 0.02, h: 0.04, d: 0.02, color: STEEL })   // rail
  for (let p = 0; p < 5; p++) {
    const px = cx + (p - 2) * 0.255
    api.box({ x: px, y: yPeg - 0.004, z: BACK_Z + 0.22, w: 0.008, h: 0.008, d: 0.42, color: STEEL })      // peg wire
    api.box({ x: px, y: yPeg + 0.01, z: BACK_Z + 0.43, w: 0.07, h: 0.035, d: 0.004, color: '#f4f0e6' })   // peg-end tag holder
    const isBag = (p + c) % 2 === 0, it = isBag ? BAG : CARD
    const h = it.w * api.aspect(it.img, it.crop), hole = isBag ? 0.035 : 0.03
    for (let k = 2; k >= 0; k--) {
      const art = isBag && c === 2 && p === 2 && k === 0 ? BAG_BACK : it                                    // one bag hung back to front
      api.pack({ img: art.img, crop: art.crop, x: px + (api.rand() - 0.5) * 0.01, y: yPeg + hole - h - k * 0.004, z: BACK_Z + 0.36 - k * 0.07,
        w: it.w, h, d: isBag ? 0.02 : 0.03, side: art.side, rx: 3 + k })
    }
    api.label({ text: isBag ? 'Dreidel Kit $3.99' : 'Magnet Letters $5.49', x: px, y: yPeg + 0.012, z: BACK_Z + 0.433, w: 0.065, h: 0.03, bg: '#f4f0e6', fg: '#2a2724' })
  }
}

// Sloped top shelf (back 28 degrees higher), two rows of lid boxes stacked two high, art on the lid.
function lidShelf(api, cx, c) {
  const t = 28, y0 = 1.70, depth = 0.52, hh = 0.05
  const at = (u, v) => { const r = rot(u, v, t); return { y: y0 + r.y, z: FRONT_Z + r.z } }
  const b = at(-0.01, -depth / 2)
  api.box({ x: cx, y: b.y - 0.01, z: b.z, w: COL_W - 0.02, h: 0.02, d: depth, color: PLY, rx: t })
  const lip = at(0.02, 0.005)
  api.box({ x: cx, y: lip.y - 0.03, z: lip.z, w: COL_W - 0.02, h: 0.06, d: 0.012, color: WOOD, rx: t })
  for (let row = 0; row < 2; row++) {
    let x = cx - COL_W / 2 + 0.02, k = (c + row) % LIDS.length
    for (;;) {
      const L = LIDS[k], dd = L.w * api.aspect(L.img, L.crop)
      if (x + L.w > cx + COL_W / 2 - 0.02) break
      const v = row === 0 ? -0.02 - dd / 2 : -0.26 - dd / 2
      for (let s = 0; s < 2; s++) {
        const p = at(hh * (s + 0.5), v)
        api.pack({ img: L.img, crop: L.crop, face: 'top', x: x + L.w / 2 + (api.rand() - 0.5) * 0.01, y: p.y - hh / 2, z: p.z, w: L.w, hh, side: L.side, rx: t })
      }
      if (row === 0) {
        const tk = at(0.02, 0.012)
        api.label({ text: `${L.name} ${L.price}`, x: x + L.w / 2, y: tk.y - 0.022, z: tk.z + 0.002, w: Math.min(0.26, L.w - 0.02), h: 0.04, bg: '#fbf7ec', fg: '#2a2724', rx: t })
      }
      x += L.w + 0.025; k = (k + 1) % LIDS.length
    }
  }
}

// Finished-craft samples clipped to the pegboard above the upper bins (fixed, face-out).
const SAMPLES = [
  { img: D + '17-01.webp', crop: [260, 180, 1720, 1000], w: 0.2, note: 'Made with Fuzzy Felt' },
  { img: D + '23-01.webp', crop: [77, 301, 188, 148], w: 0.16, note: 'Spirograph how-to' },
]
function samples(api, cx, c) {
  for (const s of [-1, 1]) {
    const S = SAMPLES[(c + (s > 0 ? 1 : 0)) % 2], h = S.w * api.aspect(S.img, S.crop), x = cx + s * 0.38, top = 1.33
    api.box({ x, y: top - 0.01, z: BACK_Z + 0.01, w: 0.04, h: 0.03, d: 0.02, color: STEEL })              // clip
    api.card({ img: S.img, crop: S.crop, x, y: top - h, z: BACK_Z + 0.006, w: S.w })
  }
}
// Lid-stack bin: shallow lid boxes lying flat, two stacks deep.
function lidBin(api, x, y0, L) {
  const W = 0.62, depth = FRONT_Z - BACK_Z, zc = (FRONT_Z + BACK_Z) / 2, dd = L.w * api.aspect(L.img, L.crop), hh = 0.05
  api.box({ x, y: y0, z: zc, w: W, h: 0.02, d: depth, color: WOOD })
  api.box({ x, y: y0 + 0.02, z: FRONT_Z - 0.01, w: W, h: 0.065, d: 0.02, color: WOOD })
  for (const s of [-1, 1]) api.box({ x: x + s * (W / 2 - 0.008), y: y0 + 0.02, z: zc, w: 0.016, h: 0.12, d: depth, color: WOOD_DK })
  api.shadow({ x, y: y0 + 0.021, z: zc, w: W - 0.05, d: depth - 0.05, strength: 0.4 })
  ;[[FRONT_Z - 0.03 - dd / 2, 3], [FRONT_Z - 0.06 - dd * 1.5, 5]].forEach(([z, n]) => {
    for (let k = 0; k < n; k++) api.pack({ img: L.img, crop: L.crop, face: 'top', x: x + (api.rand() - 0.5) * 0.015, y: y0 + 0.02 + k * hh, z, w: L.w, hh, side: L.side })
  })
  api.label({ text: `${L.name}  ${L.price}`, x, y: y0 + 0.032, z: FRONT_Z + 0.002, w: 0.46, h: 0.045, bg: '#fbf7ec', fg: '#2a2724' })
}
// Hero bin: one big face-out kit leaning on a back block, a short file beside it.
function heroBin(api, x, y0, kit) {
  bin(api, x, y0, kit, 0)
  const w = 0.4, h = w * api.aspect(kit.img, kit.crop), d = 0.07, lean = 18, c = rot(h / 2, -d / 2, -lean)
  api.box({ x, y: y0 + 0.02, z: (BACK_Z + FRONT_Z - 0.17) / 2, w: 0.5, h: 0.14, d: FRONT_Z - 0.17 - BACK_Z, color: PLY })
  api.pack({ img: kit.img, crop: kit.crop, x, y: y0 + 0.02 + c.y - h / 2, z: FRONT_Z - 0.05 + c.z, w, h, d, side: kit.side, rx: -lean })
}
