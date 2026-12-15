// Display 18: Plush stepped theater. Five curved riser tiers (angled box segments on an arc) seat window-boxed
// plush like an audience facing the aisle; a stage plinth in front holds hero boxes; a proscenium frame with
// header, valance and curtain side panels (playbill posters of the loose plush) frames the whole thing.
export const title = 'Plush stepped theater'
export const note = 'curved stepped risers of window-boxed plush under a proscenium arch, hero boxes on a stage plinth'

const P = '09-plush/'
// Package crops (pixels in the source photo): front faces only, no backgrounds.
const S = {
  furby:   { img: P + '01-1.webp', crop: [78, 102, 394, 576], w: 0.20, d: 0.18, side: '#6b2a78' },
  elmo:    { img: P + '17-1.webp', crop: [3, 16, 158, 282], w: 0.18, d: 0.12, side: '#e6e2d4' },
  hatch:   { img: P + '20-1.webp', crop: [1580, 590, 1810, 1975], w: 0.28, d: 0.20, side: '#6a4fa2' },
  teddy:   { img: P + '02-1.webp', crop: [300, 405, 945, 1840], w: 0.28, d: 0.20, side: '#efe6d0' },
  huggy:   { img: P + '03-1.webp', crop: [815, 525, 930, 1705], w: 0.26, d: 0.20, side: '#a3302a' },
  batA:    { img: P + '25-2.webp', crop: [9, 9, 174, 383], w: 0.20, d: 0.12, side: '#e0478f' },
  batB:    { img: P + '25-1.webp', crop: [11, 9, 136, 380], w: 0.17, d: 0.12, side: '#e0478f' },
  dorothy: { img: P + '26-1.webp', crop: [6, 6, 208, 450], w: 0.21, d: 0.12, side: '#7ba23a' },
  lion:    { img: P + '26-4.webp', crop: [4, 6, 218, 448], w: 0.21, d: 0.12, side: '#7ba23a' },
  tin:     { img: P + '26-5.webp', crop: [28, 22, 200, 430], w: 0.21, d: 0.12, side: '#7ba23a' },
  ozSideA: { img: P + '26-2.webp', crop: [32, 22, 155, 430], w: 0.17, d: 0.21, side: '#7ba23a' },
  ozSideB: { img: P + '26-3.webp', crop: [18, 18, 170, 440], w: 0.16, d: 0.21, side: '#7ba23a' },
  book:    { img: P + '02-7.webp', crop: [135, 225, 1800, 2070], w: 0.22, d: 0.02, side: '#efe3d2' },
  tape:    { img: P + '02-8.webp', crop: [14, 12, 472, 304], w: 0.11, d: 0.017, side: '#e8e0cc' },
}
const WOOD = '#8a6a4c', WOOD_DK = '#5e4532', CARPET = '#6f3030', VELVET = '#6a2026', VELVET_DK = '#521a1f', GOLD = '#b8975a', CREAM = '#efe6d2'

// Tiers, front to back: [skus cycled by segment, what sits there]. Prices are on the cast board (tier fascias are hidden by the row in front).
const TIERS = [
  [['furby', 'elmo', 'hatch'], 'Furby  $34.99   |   Tickle Me Elmo  $29.99   |   Hatchimals  $59.99'],
  [['batA', 'batB'], 'Mego Super Softies Batman, 19 in.  $24.99'],
  [['dorothy', 'lion', 'tin', 'ozSideA', 'ozSideB'], 'Wizard of Oz Super Softies  $24.99 each'],
  [['huggy', 'furby'], 'Huggy Bear  $19.99   |   Furby  $34.99'],
  [['teddy'], 'Teddy Ruxpin with book and tape  $69.99'],
]
const C = { x: 0, z: 1.9 }      // arc center (out in the aisle): rows curve around the shopper
const R0 = 1.9, DEPTH = 0.5, RISE = 0.27, BASE = 0.30, SPAN = 34 // degrees each side

export function build(api) {
  const facing = (k, o) => { const s = S[k]; api.pack({ img: s.img, crop: s.crop, w: s.w, d: s.d, side: s.side, ...o }) }
  const H = (k) => S[k].w * api.aspect(S[k].img, S[k].crop)

  // Floor shadow under the whole riser footprint
  for (let t = 0; t < 7; t++) for (let u = 0; u < 4; u++) api.shadow({ x: -2.4 + t * 0.8, z: -2.05 + u * 0.7, w: 0.8, d: 0.75, strength: 0.3 })

  TIERS.forEach(([skus], i) => {
    const r = R0 + i * DEPTH, top = BASE + i * RISE
    const n = Math.max(3, Math.round((2 * SPAN * api.deg * (r + DEPTH / 2)) / 0.7))
    const step = (2 * SPAN) / n
    const chordOut = 2 * (r + DEPTH) * Math.sin(step / 2 * api.deg) + 0.01
    const chordIn = 2 * r * Math.sin(step / 2 * api.deg)
    for (let k = 0; k < n; k++) {
      const th = -SPAN + step * (k + 0.5)
      const x = C.x + r * Math.sin(th * api.deg), z = C.z - r * Math.cos(th * api.deg)
      api.at({ x, z, ry: -th }, () => {
        // riser body, wood fascia band, carpet top, brass nosing
        api.box({ x: 0, y: 0, z: -DEPTH / 2, w: chordOut, h: top - 0.02, d: DEPTH, color: WOOD_DK })
        api.box({ x: 0, y: 0.03, z: 0.005, w: chordIn + 0.01, h: top - 0.06, d: 0.012, color: WOOD })
        api.box({ x: 0, y: top - 0.02, z: -DEPTH / 2, w: chordOut, h: 0.02, d: DEPTH, color: CARPET })
        api.box({ x: 0, y: top - 0.03, z: 0.012, w: chordIn + 0.01, h: 0.025, d: 0.02, color: GOLD })
        api.box({ x: 0, y: 0, z: 0.01, w: chordIn + 0.01, h: 0.03, d: 0.02, color: '#3a2c22' })  // toe kick
        // one SKU per segment, a row of facings across the chord
        const key = skus[(k + i) % skus.length], s = S[key], gap = 0.025
        const cnt = Math.max(1, Math.floor((chordIn - 0.04) / (s.w + gap)))
        const row = cnt * s.w + (cnt - 1) * gap, zc = -0.07 - s.d / 2
        api.shadow({ x: 0, y: top + 0.002, z: zc - s.d / 2, w: row + 0.06, d: 2 * s.d + 0.08, strength: 0.55 })
        for (let j = 0; j < cnt; j++) {
          const jit = (api.rand() - 0.5) * 4
          facing(key, { x: -row / 2 + s.w / 2 + j * (s.w + gap), y: top, z: zc, ry: jit })
          // second facing behind (visible over the front row from the back tiers' height)
          if (s.d <= 0.2) facing(key, { x: -row / 2 + s.w / 2 + j * (s.w + gap), y: top, z: zc - s.d - 0.02, ry: jit * 0.5 })
        }
      })
    }
  })

  // Stage plinth with hero boxes
  // (built from narrow pieces so the bay check, which uses the widest extent, stays inside the bay)
  for (let t = 0; t < 4; t++) {
    const px = -0.7125 + t * 0.475
    api.shadow({ x: px, z: 0.85, w: 0.6, d: 1.1, strength: 0.6 })
    api.box({ x: px, y: 0, z: 0.9, w: 0.476, h: 0.2, d: 1.0, color: WOOD })
    api.box({ x: px, y: 0.2, z: 0.9, w: 0.48, h: 0.025, d: 1.02, color: '#a7865f' })
    api.box({ x: px, y: 0.02, z: 1.405, w: 0.476, h: 0.02, d: 0.01, color: GOLD })
  }
  api.label({ text: 'NOW PLAYING', x: -0.32, y: 0.07, z: 1.415, w: 0.42, h: 0.08, bg: CREAM, fg: '#5a1a1e', bold: true })
  api.label({ text: 'Teddy Ruxpin $69.99', x: 0.2, y: 0.07, z: 1.415, w: 0.44, h: 0.08, bg: CREAM, fg: '#5a1a1e', bold: true })
  const stageY = 0.225
  api.shadow({ x: 0, y: stageY + 0.002, z: 0.75, w: 0.5, d: 0.35, strength: 0.6 })
  facing('teddy', { x: -0.06, y: stageY, z: 0.72, w: 0.32, d: 0.22, ry: 8 })
  facing('teddy', { x: 0.2, y: stageY, z: 0.62, w: 0.32, d: 0.22, ry: -10 })
  api.shadow({ x: -0.62, y: stageY + 0.002, z: 0.85, w: 0.42, d: 0.32, strength: 0.6 })
  facing('huggy', { x: -0.62, y: stageY, z: 0.85, w: 0.3, d: 0.22, ry: 14 })
  api.shadow({ x: 0.64, y: stageY + 0.002, z: 0.85, w: 0.42, d: 0.32, strength: 0.6 })
  facing('hatch', { x: 0.64, y: stageY, z: 0.85, w: 0.3, d: 0.22, ry: -14 })
  facing('hatch', { x: 0.64, y: stageY + H('hatch') * (0.3 / 0.28), z: 0.85, w: 0.24, d: 0.18, ry: -10 })
  // Storybook on a small wire easel, tapes leaning in front
  api.box({ x: -0.25, y: stageY, z: 1.18, w: 0.18, h: 0.02, d: 0.08, color: '#6b6258' })
  api.box({ x: -0.25, y: stageY, z: 1.14, w: 0.012, h: 0.24, d: 0.012, color: '#6b6258', rx: -14 })
  api.card({ img: S.book.img, crop: S.book.crop, x: -0.25, y: stageY + 0.02, z: 1.19, w: 0.22, rx: -10, bill: 15 })
  for (let t = 0; t < 3; t++) facing('tape', { x: 0.08 + t * 0.13, y: stageY, z: 1.2, ry: -6 + t * 6, rx: -10 })
  facing('furby', { x: 0.62, y: stageY, z: 1.2, w: 0.18, d: 0.16, ry: -18 })
  facing('elmo', { x: -0.62, y: stageY, z: 1.22, w: 0.16, d: 0.11, ry: 18 })
  // Free-standing showcard (Super Softies header) on a stem standing on the stage
  api.box({ x: 0.84, y: stageY, z: 1.3, w: 0.16, h: 0.012, d: 0.16, color: '#4a3e34' })
  api.box({ x: 0.84, y: stageY, z: 1.3, w: 0.016, h: 0.62, d: 0.016, color: '#4a3e34' })
  api.card({ img: P + '25-3.webp', crop: [0, 0, 400, 171], x: 0.84, y: stageY + 0.62, z: 1.31, w: 0.34, bill: 20 })
  // Cast list price board on a floor stand, front left
  api.at({ x: -1.6, z: 1.05, ry: 18 }, () => {
    api.shadow({ x: 0, z: 0, w: 0.4, d: 0.3, strength: 0.5 })
    api.box({ x: 0, y: 0, z: 0, w: 0.34, h: 0.02, d: 0.26, color: '#3a2c22' })
    api.box({ x: 0, y: 0, z: -0.02, w: 0.03, h: 1.0, d: 0.03, color: '#3a2c22' })
    api.box({ x: 0, y: 1.0, z: -0.02, w: 0.6, h: 0.5, d: 0.025, color: GOLD })
    api.box({ x: 0, y: 1.015, z: -0.005, w: 0.57, h: 0.47, d: 0.01, color: '#3e2a22' })
    api.label({ text: "TONIGHT'S CAST", x: 0, y: 1.41, z: 0.002, w: 0.5, h: 0.06, bg: '#3e2a22', fg: '#efd9a8', bold: true })
    const cast = ['Teddy Ruxpin  $69.99', 'Hatchimals  $59.99', 'Furby  $34.99', 'Tickle Me Elmo  $29.99', 'Super Softies 19 in.  $24.99', 'Huggy Bear  $19.99']
    cast.forEach((t, j) => api.label({ text: t, x: 0, y: 1.34 - j * 0.055, z: 0.002, w: 0.5, h: 0.045, bg: CREAM, fg: '#2a2420' }))
  })
  // "Cast member" standee: out-of-box Teddy Ruxpin photo on a framed floor stand, front right
  api.at({ x: 1.6, z: 1.1, ry: -18 }, () => {
    api.shadow({ x: 0, z: 0, w: 0.42, d: 0.3, strength: 0.5 })
    api.box({ x: 0, y: 0, z: 0, w: 0.34, h: 0.02, d: 0.26, color: '#3a2c22' })
    api.box({ x: 0, y: 0, z: -0.02, w: 0.03, h: 0.86, d: 0.03, color: '#3a2c22' })
    api.box({ x: 0, y: 0.84, z: -0.035, w: 0.5, h: 0.64, d: 0.02, color: GOLD })
  })
  api.card({ img: P + '02-3.webp', crop: [290, 390, 1450, 1830], x: 1.6, y: 0.86, z: 1.115, w: 0.46, bill: 20 })
  api.label({ text: 'Starring Teddy Ruxpin', x: 1.6, y: 0.78, z: 1.12, w: 0.44, h: 0.055, bg: '#3e2a22', fg: '#efd9a8', bold: true, ry: -18 })
  // Proscenium: columns, header beam, valance, curtains
  for (const sx of [-1, 1]) {
    api.box({ x: sx * 2.84, y: 0, z: 0.25, w: 0.22, h: 2.45, d: 0.32, color: WOOD })
    api.box({ x: sx * 2.84, y: 0, z: 0.25, w: 0.26, h: 0.12, d: 0.36, color: WOOD_DK })
    api.box({ x: sx * 2.84, y: 2.33, z: 0.25, w: 0.26, h: 0.08, d: 0.36, color: GOLD })
    // pleated curtain panel (a few slats staggered in depth)
    for (let p = 0; p < 4; p++) api.box({ x: sx * (2.71 - p * 0.085), y: 0.02, z: 0.22 + (p % 2) * 0.04, w: 0.095, h: 2.2, d: 0.05, color: p % 2 ? VELVET : VELVET_DK })
    api.box({ x: sx * 2.6, y: 0.95, z: 0.3, w: 0.36, h: 0.04, d: 0.06, color: GOLD })  // tie-back
    api.shadow({ x: sx * 2.75, z: 0.25, w: 0.6, d: 0.5, strength: 0.45 })
  }
  for (let t = 0; t < 10; t++) {
    api.box({ x: -2.7 + t * 0.6, y: 2.42, z: 0.25, w: 0.601, h: 0.28, d: 0.36, color: WOOD })
    api.box({ x: -2.7 + t * 0.6, y: 2.41, z: 0.43, w: 0.601, h: 0.02, d: 0.02, color: GOLD })
  }
  for (let v = 0; v < 24; v++) api.box({ x: -2.76 + v * 0.24, y: 2.2, z: 0.2 + (v % 2) * 0.03, w: 0.25, h: 0.22 - (v % 2) * 0.04, d: 0.04, color: v % 2 ? VELVET : VELVET_DK })
  api.label({ text: 'THE PLUSH THEATER', x: 0, y: 2.47, z: 0.44, w: 2.4, h: 0.18, bg: '#3e2a22', fg: '#efd9a8', bold: true })
  api.label({ text: 'Soft toys, boxed and ready  -  pick up at Drive Up', x: 0, y: 2.72, z: 0.3, w: 2.2, h: 0.12, bg: CREAM, fg: '#4a2e24' })

  // Playbill posters on the curtains: the loose plush, framed
  const bills = [
    [-1, 1.55, P + '01-2.webp', [40, 70, 500, 620], 'Furby'],
    [-1, 0.45, P + '02-2.webp', [130, 215, 1600, 1900], 'Teddy Ruxpin'],
    [1, 1.55, P + '03-2.webp', [340, 385, 1400, 1720], 'Huggy Bear'],
    [1, 0.45, P + '20-1.webp', [3460, 1270, 1300, 1590], 'Hatchimals'],
  ]
  for (const [sx, y, img, crop, name] of bills) {
    const w = 0.3, h = w * api.aspect(img, crop)
    api.box({ x: sx * 2.58, y: y - 0.02, z: 0.3, w: w + 0.04, h: h + 0.04, d: 0.02, color: GOLD })
    api.card({ img, crop, x: sx * 2.58, y, z: 0.315, w, h })
    api.label({ text: name, x: sx * 2.58, y: y - 0.09, z: 0.315, w: 0.34, h: 0.06, bg: CREAM, fg: '#2a2420', bold: true })
  }
  // Small character playbills at the column feet
  api.box({ x: -2.58, y: 1.13, z: 0.3, w: 0.26, h: 0.26, d: 0.02, color: GOLD })
  api.card({ img: P + '08-1.webp', crop: [175, 10, 240, 240], x: -2.58, y: 1.15, z: 0.315, w: 0.22 })
  api.box({ x: 2.58, y: 1.13, z: 0.3, w: 0.26, h: 0.26, d: 0.02, color: GOLD })
  api.card({ img: P + '16-1.webp', crop: [20, 10, 260, 260], x: 2.58, y: 1.15, z: 0.315, w: 0.22 })
}
