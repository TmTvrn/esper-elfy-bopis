// Display 06: Fashion doll boutique. A shop-in-shop alcove: back wall of tall window boxes in
// color-blocked columns (red, orange, lilac-blue, pink), angled side returns, a low center plinth with
// fanned and stacked boxes, a projecting canopy header, shelf lips with tickets. Crops: crops/06.json.
export const title = 'Fashion doll boutique'
export const note = 'shop-in-shop alcove: color-blocked window-box columns, angled returns, fanned center plinth'

const D = '05-dolls/'
// Package crops (source pixels), front face only, no photo background.
const C = {
  tiffany: [D + '22-1.webp', [6, 50, 400, 945], '#b8261e'],
  fq: [D + '35-1.webp', [2, 2, 220, 396], '#c8321e'],
  skipper: [D + '20-1.webp', [140, 100, 630, 790], '#e08a1c'],
  swan: [D + '32-1.webp', [310, 300, 1400, 1945], '#6c7fb4'],
  llA: [D + '07-1.webp', [3, 4, 183, 276], '#d9a6c8'],
  llB: [D + '07-2.webp', [4, 8, 198, 274], '#d9a6c8'],
  llC: [D + '07-3.webp', [4, 48, 179, 250], '#e2b4cc'],
  licca: [D + '10-1.webp', [300, 270, 1045, 2040], '#e07aa8'],
  walking: [D + '27-1.webp', [30, 30, 1570, 3620], '#d8487a'],
  exFront: [D + '24-4.webp', [20, 30, 1095, 2160], '#e88aa0'],
  exSideA: [D + '24-2.webp', [5, 5, 570, 2368], '#e88aa0'],
  exSideB: [D + '24-3.webp', [5, 5, 559, 2350], '#e88aa0'],
  exTop: [D + '24-1.webp', [12, 12, 1475, 705], '#e8d24a'],
  exEnd: [D + '24-5.webp', [5, 5, 751, 370], '#e88aa0'],
  exLid: [D + '24-6.webp', [20, 20, 1940, 1450], '#e86a78'],
  sindy63: [D + '01-4.webp', [190, 0, 168, 470], '#e3e0d6'],
  pippa: [D + '39-1.webp', [64, 106, 390, 612], '#e6d8b8'],
  dolly: [D + '09-1.webp', [40, 0, 168, 232], '#2aa8c8'],
  indian: [D + '33-1.webp', [825, 300, 830, 1240], '#b8202a'],
  fqLid: [D + '35-2.webp', [4, 4, 272, 509], '#e8ddd0'],
}

const WOOD = '#c9b8a0', WOOD_D = '#a8957c', CREAM = '#efe6d8', LIP = '#e8dccb', BRASS = '#b89a68'

export function build(api) {
  const pk = (key, o) => { const [img, crop, side] = C[key]; api.pack({ img, crop, side, ...o }) }

  // Shelf column: uprights outside, shelves with lips and tickets, rows of packs 2 deep.
  // shelves: [{y, key, w, h?, d, n, ticket}] ; x0 = column center, z0 = front edge of shelves, depth sd.
  function column(x0, cw, z0, sd, panel, shelves, topY) {
    api.box({ x: x0, y: 0.12, z: z0 - sd - 0.01, w: cw, h: topY - 0.12, d: 0.02, color: panel }) // color-blocked back panel
    for (const s of shelves) {
      api.box({ x: x0, y: s.y - 0.025, z: z0 - sd / 2, w: cw, h: 0.025, d: sd, color: CREAM })
      api.box({ x: x0, y: s.y - 0.04, z: z0 + 0.008, w: cw, h: 0.055, d: 0.016, color: LIP })
      api.shadow({ x: x0, y: s.y + 0.001, z: z0 - sd / 2, w: cw * 0.95, d: sd * 0.9, strength: 0.35 })
      const keys = Array.isArray(s.key) ? s.key : [s.key]
      const gap = (cw - 0.04 - s.n * s.w) / s.n
      for (let i = 0; i < s.n; i++) {
        const x = x0 - cw / 2 + 0.02 + gap / 2 + s.w / 2 + i * (s.w + gap)
        for (let k = 0; k < (s.deep || 2); k++) {
          const z = z0 - 0.03 - s.d / 2 - k * (s.d + 0.015)
          pk(keys[(i + k) % keys.length], { x, y: s.y, z, w: s.w, h: s.h, d: s.d })
        }
      }
      api.label({ text: s.ticket, x: x0 - cw / 2 + 0.12, y: s.y - 0.035, z: z0 + 0.018, w: 0.2, h: 0.045, bg: '#fffaf0', fg: '#5a2a3a' })
    }
  }

  // Shop-in-shop floor deck and base.
  api.box({ x: 0, y: 0, z: -0.55, w: 5.9, h: 0.02, d: 4.0, color: '#ddd0bf' })

  // ---- Back wall: 6 color-blocked columns, x -2.2..2.2, shelf front z -2.13, depth 0.4.
  const CW = 0.73, Z0 = -2.13, SD = 0.4, TOP = 2.42
  api.box({ x: 0, y: 0.02, z: Z0 - SD / 2, w: 6 * CW + 0.04, h: 0.1, d: SD, color: WOOD_D }) // kick base
  api.box({ x: 0, y: 0, z: Z0 - SD - 0.04, w: 6 * CW + 0.04, h: TOP + 0.03, d: 0.05, color: WOOD }) // wall back
  for (let i = 0; i <= 6; i++) api.box({ x: -3 * CW + i * CW, y: 0.02, z: Z0 - SD / 2, w: 0.04, h: TOP, d: SD + 0.02, color: WOOD })
  const cx = (i) => -3 * CW + CW / 2 + i * CW
  column(cx(0), CW, Z0, SD, '#e8b0a4', [
    { y: 0.14, key: 'tiffany', w: 0.21, d: 0.08, n: 3, ticket: 'Tiffany Taylor $11.97' },
    { y: 0.74, key: 'tiffany', w: 0.21, d: 0.08, n: 3, ticket: 'Tiffany Taylor $11.97' },
    { y: 1.34, key: 'tiffany', w: 0.21, d: 0.08, n: 3, ticket: '19 in. color hair' },
  ], TOP)
  column(cx(1), CW, Z0, SD, '#eebca8', [
    { y: 0.14, key: 'fq', w: 0.2, d: 0.08, n: 3, ticket: 'Fashion Queen $3.00' },
    { y: 0.56, key: 'fq', w: 0.2, d: 0.08, n: 3, ticket: 'Fashion Queen $3.00' },
    { y: 0.98, key: 'fq', w: 0.2, d: 0.08, n: 3, ticket: '3 wigs + stand' },
    { y: 1.40, key: 'fq', w: 0.2, d: 0.08, n: 3, ticket: 'Fashion Queen $3.00' },
  ], TOP)
  column(cx(2), CW, Z0, SD, '#f2cda0', [
    { y: 0.14, key: 'skipper', w: 0.3, d: 0.08, n: 2, ticket: 'Skipper $8.00' },
    { y: 0.58, key: 'skipper', w: 0.3, d: 0.08, n: 2, ticket: 'Growing Up Skipper' },
    { y: 1.02, key: 'skipper', w: 0.3, d: 0.08, n: 2, ticket: 'Skipper $8.00' },
    { y: 1.46, key: 'skipper', w: 0.3, d: 0.08, n: 2, ticket: '2 dolls in 1' },
  ], TOP)
  column(cx(3), CW, Z0, SD, '#c8c4dc', [
    { y: 0.14, key: 'swan', w: 0.3, d: 0.085, n: 2, ticket: 'Swan Lake $24.99' },
    { y: 0.62, key: 'swan', w: 0.3, d: 0.085, n: 2, ticket: 'Swan Lake $24.99' },
    { y: 1.10, key: 'swan', w: 0.3, d: 0.085, n: 2, ticket: 'Odette' },
    { y: 1.58, key: ['llA', 'llB', 'llC'], w: 0.21, d: 0.08, n: 3, ticket: 'LovelyLocks $14.99' },
  ], TOP)
  column(cx(4), CW, Z0, SD, '#f0c0d0', [
    { y: 0.14, key: 'licca', w: 0.16, d: 0.065, n: 4, ticket: 'Licca-chan $19.99' },
    { y: 0.54, key: 'licca', w: 0.16, d: 0.065, n: 4, ticket: 'Licca-chan $19.99' },
    { y: 0.94, key: 'licca', w: 0.16, d: 0.065, n: 4, ticket: 'Takara Licca' },
    { y: 1.34, key: 'licca', w: 0.16, d: 0.065, n: 4, ticket: 'Licca-chan $19.99' },
  ], TOP)
  column(cx(5), CW, Z0, SD, '#eaa8c0', [
    { y: 0.14, key: 'walking', w: 0.155, d: 0.07, n: 4, ticket: 'Walking Sindy $6.49' },
    { y: 0.58, key: 'walking', w: 0.155, d: 0.07, n: 4, ticket: 'Walking Sindy $6.49' },
    { y: 1.02, key: 'walking', w: 0.155, d: 0.07, n: 4, ticket: 'Walks step by step' },
    { y: 1.46, key: 'walking', w: 0.155, d: 0.07, n: 4, ticket: 'Walking Sindy $6.49' },
  ], TOP)
  // Column name strips above the stock.
  const names = ['TIFFANY', 'FASHION QUEEN', 'SKIPPER', 'SWAN LAKE', 'LICCA', 'SINDY']
  names.forEach((t, i) => api.label({ text: t, x: cx(i), y: 2.28, z: Z0 + 0.005, w: 0.6, h: 0.09, bg: '#fbf4ea', fg: '#7a2a48', bold: true }))
  // Framed lookbook posters (doll photos from the same archive) in the top band, above reach.
  const posters = [[0, D + '13-1.webp', [40, 20, 440, 740]], [1, D + '01-3.webp', [60, 40, 2380, 1590]], [4, D + '01-1.webp', [0, 0, 1589, 2062]], [5, D + '01-2.webp', [0, 0, 1509, 2500]]]
  for (const [i, img, crop] of posters) {
    const h = 0.32, w = Math.min(0.62, h / api.aspect(img, crop))
    api.box({ x: cx(i), y: 1.93, z: Z0 - 0.005, w: w + 0.04, h: h + 0.04, d: 0.02, color: BRASS })
    api.card({ img, crop, x: cx(i), y: 1.95, z: Z0 + 0.008, w, h })
  }
  ;[2, 3].forEach((i) => api.label({ text: i === 2 ? 'Mix and match outfits' : 'Princess collection', x: cx(i), y: 2.02, z: Z0 + 0.005, w: 0.6, h: 0.14, bg: i === 2 ? '#f6dcc0' : '#dcd6ec', fg: '#6a3a4a' }))
  api.shadow({ x: 0, z: Z0 - SD / 2 + 0.1, w: 6 * CW + 0.3, d: SD + 0.35, strength: 0.45 })

  // ---- Canopy header: fascia with a shallow stepped arch, projecting canopy, brass trim.
  api.box({ x: 0, y: TOP, z: Z0 - SD / 2, w: 6 * CW + 0.3, h: 0.08, d: SD + 0.2, color: WOOD })
  api.box({ x: 0, y: 2.5, z: Z0 + 0.12, w: 6 * CW + 0.3, h: 0.24, d: 0.06, color: '#f2dfe2' })
  api.box({ x: 0, y: 2.74, z: Z0 + 0.12, w: 2.6, h: 0.12, d: 0.06, color: '#f2dfe2' }) // arch crown step
  api.box({ x: 0, y: 2.86, z: Z0 + 0.12, w: 1.4, h: 0.08, d: 0.06, color: '#f2dfe2' })
  api.box({ x: 0, y: 2.5, z: Z0 + 0.155, w: 6 * CW + 0.3, h: 0.02, d: 0.01, color: BRASS })
  api.box({ x: 0, y: 2.38, z: Z0 - 0.08, w: 6 * CW + 0.2, h: 0.03, d: 0.5, rx: -8, color: '#e6c8cc' }) // canopy lip
  api.label({ text: 'FASHION DOLL BOUTIQUE', x: 0, y: 2.6, z: Z0 + 0.155, w: 2.2, h: 0.22, bg: '#f2dfe2', fg: '#8a2a52', bold: true })
  api.label({ text: 'Dress them, style them, collect them', x: 0, y: 2.53, z: Z0 + 0.155, w: 1.6, h: 0.06, bg: '#f2dfe2', fg: '#6a4a52' })

  // ---- Angled side returns (pink Sindy on the right, 1963 Sindy + spine-out panels on the left).
  const RL = 0.9, RD = 0.32
  function ret(side) {
    const ry = side > 0 ? -58 : 58, ox = side * 2.22
    const ux = side > 0 ? 0 : -RL // local x span 0..RL (right) or -RL..0 (left), built from the back corner
    api.at({ x: ox, y: 0, z: -2.2, ry }, () => {
      const c = ux + RL / 2
      api.box({ x: c, y: 0.02, z: -RD / 2, w: RL, h: 0.1, d: RD, color: WOOD_D })
      api.box({ x: c, y: 0, z: -RD - 0.025, w: RL + 0.04, h: 2.2, d: 0.05, color: WOOD })
      api.box({ x: ux + (side > 0 ? RL : 0), y: 0.02, z: -RD / 2, w: 0.04, h: 2.2, d: RD + 0.02, color: WOOD })
      api.box({ x: c, y: 2.2, z: -RD / 2, w: RL + 0.04, h: 0.1, d: RD + 0.04, color: WOOD })
      const shelves = side > 0 ? [
        { y: 0.14, key: 'exFront', w: 0.18, d: 0.09, n: 4, ticket: 'Sindy del mundo' },
        { y: 0.56, key: 'exFront', w: 0.18, d: 0.09, n: 4, ticket: 'Sindy $5.50' },
        { y: 0.98, key: 'exFront', w: 0.18, d: 0.09, n: 4, ticket: 'Sindy $5.50' },
        { y: 1.40, key: 'exFront', w: 0.18, d: 0.09, n: 4, ticket: 'Exinmex Sindy' },
      ] : [
        { y: 0.14, key: ['exSideA', 'exSideB'], w: 0.087, h: 0.356, d: 0.17, n: 8, deep: 1, ticket: 'Sindy color $5.50' },
        { y: 0.56, key: 'sindy63', w: 0.115, d: 0.06, n: 6, ticket: 'Sindy 1963 $2.99' },
        { y: 0.98, key: 'sindy63', w: 0.115, d: 0.06, n: 6, ticket: 'Weekenders' },
        { y: 1.40, key: 'sindy63', w: 0.115, d: 0.06, n: 6, ticket: 'Sindy 1963 $2.99' },
      ]
      column(c, RL - 0.04, 0, RD, side > 0 ? '#eaa8b8' : '#f0d8d4', shelves, 2.2)
      api.label({ text: side > 0 ? 'SINDY AROUND THE WORLD' : 'SINDY CLASSICS', x: c, y: 1.88, z: 0.005, w: 0.7, h: 0.09, bg: '#fbf4ea', fg: '#7a2a48', bold: true })
      api.shadow({ x: c, z: -RD / 2 + 0.04, w: RL + 0.02, d: RD + 0.1, strength: 0.4 })
    })
  }
  ret(1); ret(-1)

  // ---- Center plinth: low two-tier table, hero box on the riser, fans and stacks around it.
  const PZ = -0.55
  api.shadow({ x: 0, z: PZ, w: 2.0, d: 1.1, strength: 0.55 })
  api.box({ x: 0, y: 0.02, z: PZ, w: 1.8, h: 0.04, d: 0.9, color: WOOD_D }) // toe recess
  api.box({ x: 0, y: 0.06, z: PZ, w: 1.86, h: 0.42, d: 0.96, color: '#e9dccb' })
  api.box({ x: 0, y: 0.48, z: PZ, w: 1.9, h: 0.03, d: 1.0, color: WOOD })
  api.box({ x: 0, y: 0.36, z: PZ + 0.485, w: 1.86, h: 0.02, d: 0.01, color: BRASS })
  api.box({ x: 0, y: 0.51, z: PZ - 0.15, w: 0.62, h: 0.26, d: 0.5, color: '#f2e6dc' }) // riser
  api.box({ x: 0, y: 0.77, z: PZ - 0.15, w: 0.66, h: 0.02, d: 0.54, color: WOOD })
  api.shadow({ x: 0, y: 0.512, z: PZ - 0.12, w: 0.8, d: 0.62, strength: 0.4 })
  pk('indian', { x: 0, y: 0.79, z: PZ - 0.2, w: 0.3, d: 0.16 })
  api.shadow({ x: 0, y: 0.792, z: PZ - 0.2, w: 0.36, d: 0.22, strength: 0.5 })
  api.label({ text: 'Barbie & Ken Special Edition $39.99', x: 0, y: 0.6, z: PZ + 0.102, w: 0.56, h: 0.06, bg: '#fffaf0', fg: '#7a1a2a', bold: true })
  // Fashion Queen lid on an easel on the riser.
  // Turning easel on the riser: Fashion Queen lid art on a brass stem.
  api.box({ x: 0.24, y: 0.79, z: PZ - 0.04, w: 0.1, h: 0.012, d: 0.08, color: BRASS })
  api.box({ x: 0.24, y: 0.8, z: PZ - 0.04, w: 0.012, h: 0.1, d: 0.012, color: BRASS })
  api.card({ img: C.fqLid[0], crop: C.fqLid[1], x: 0.24, y: 0.88, z: PZ - 0.035, w: 0.16, bill: 20 })

  // Fan of Pippa boxes (left) and Dolly Surprise (right) standing on the table top.
  const fan = (key, x0, w, d, n, spread) => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) - 0.5, a = t * spread
      api.at({ x: x0 + t * n * w * 0.62, y: 0.51, z: PZ + 0.28 - Math.abs(t) * 0.12, ry: -a }, () => pk(key, { x: 0, y: 0, z: 0, w, d }))
    }
    api.shadow({ x: x0, y: 0.512, z: PZ + 0.24, w: n * w * 0.75, d: 0.26, strength: 0.45 })
  }
  fan('pippa', -0.6, 0.14, 0.055, 5, 50)
  fan('dolly', 0.6, 0.17, 0.1, 4, 40)
  // Second row behind the fans: Pippa and Dolly stood upright, 3 each.
  for (let i = 0; i < 3; i++) {
    pk('pippa', { x: -0.78 + i * 0.16, y: 0.51, z: PZ + 0.02, w: 0.14, d: 0.055 })
    pk('dolly', { x: 0.42 + i * 0.19, y: 0.51, z: PZ + 0.0, w: 0.17, d: 0.1 })
  }
  // Stacks: Exinmex boxes lying on their backs (front art up), heart lids, and end-out stacks.
  for (let k = 0; k < 4; k++) pk('exFront', { face: 'top', x: -0.72, y: 0.51 + k * 0.09, z: PZ - 0.3, w: 0.18, hh: 0.09, ry: (k % 2 ? 4 : -3) })
  for (let k = 0; k < 5; k++) pk('exLid', { face: 'top', x: 0.66, y: 0.51 + k * 0.06, z: PZ - 0.3, w: 0.3, hh: 0.06, ry: k * 3 - 6 })
  for (let k = 0; k < 6; k++) {
    pk('exEnd', { x: -0.42, y: 0.51 + k * 0.087, z: PZ - 0.3, w: 0.18, h: 0.086, d: 0.32 })
  }
  for (let k = 0; k < 6; k++) pk('exTop', { x: 0.37, y: 0.51 + k * 0.087, z: PZ - 0.3, w: 0.18, h: 0.086, d: 0.32 })
  api.label({ text: 'Pippa $1.99', x: -0.6, y: 0.4, z: PZ + 0.49, w: 0.22, h: 0.05, bg: '#fffaf0', fg: '#5a2a3a' })
  api.label({ text: 'Dolly Surprise $17.99', x: 0.6, y: 0.4, z: PZ + 0.49, w: 0.3, h: 0.05, bg: '#fffaf0', fg: '#5a2a3a' })

  // Free-standing hero-box standees at the alcove mouth (cut-outs on a brass stem and weighted base).
  const standee = (key, x, z, w, title, price) => {
    const [img, crop] = C[key], h = w * api.aspect(img, crop)
    api.shadow({ x, z, w: 0.42, d: 0.42, strength: 0.45 })
    api.box({ x, y: 0, z, w: 0.34, h: 0.025, d: 0.34, color: BRASS })
    api.box({ x, y: 0.025, z, w: 0.03, h: 0.5, d: 0.03, color: BRASS })
    api.label({ text: title, x, y: 0.36, z: z + 0.02, w: 0.36, h: 0.07, bg: '#f2dfe2', fg: '#8a2a52', bold: true })
    api.label({ text: price, x, y: 0.3, z: z + 0.02, w: 0.36, h: 0.055, bg: '#fbf4ea', fg: '#5a2a3a' })
    api.card({ img, crop, x, y: 0.52, z, w, h, bill: 22 })
  }
  standee('swan', 1.55, 0.7, 0.5, 'NEW: Swan Lake Barbie', '$24.99, wall 4')
  standee('licca', -1.55, 0.7, 0.36, 'Licca-chan from Japan', '$19.99, wall 5')
}
