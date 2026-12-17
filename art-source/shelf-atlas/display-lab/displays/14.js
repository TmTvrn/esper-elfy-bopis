// Display 14: Interlocking block construction bay. Back wall gondola (3 sections x 1.6 m) of upright set boxes,
// size-graded (big boxes on the base deck, small tubes at eye level), a canister pyramid on a riser at the left,
// a tall-tube tower at the right, and a low build table in front with a sample model of plain colored bricks.
export const title = 'Interlocking block construction bay'
export const note = 'size-graded wall of set boxes, canister pyramid, build-table plinth with a generic brick model'

const P = '07-construction/'
// Crops in source pixels, package face only (see crops/14.json).
const KNEX = { img: P + '13-01.webp', crop: [55, 100, 400, 355], side: '#1c1c1e' }
const STICKLE = { img: P + '15-01.webp', crop: [912, 270, 1270, 1030], side: '#27315a' }
const PLAYPLAX = { img: P + '16-01.webp', crop: [60, 25, 640, 495], side: '#e6e2d8' }
const TSUMIKI = { img: P + '24-02.webp', crop: [440, 830, 850, 1430], side: '#cdc8be' }
const BIONICLE = { img: P + '14-01.webp', crop: [962, 640, 425, 710], side: '#7a4a2c' }
const TINKER_A = { img: P + '29-02.webp', crop: [210, 245, 130, 525], side: '#c8b088' }
const TINKER_B = { img: P + '29-01.webp', crop: [205, 215, 90, 330], side: '#c8b088' }
const AMBRICK = { img: P + '30-01.webp', crop: [385, 100, 335, 1230], side: '#7cc3d6' }

const STEEL = '#cfc8bb', UPRIGHT = '#8c857a', BACK = '#e9e2d4', DECK = '#b9b0a0', WOOD = '#c9a77c', TRIM = '#f3eee4'

export function build(api) {
  // The bay check measures each part by its largest side, so long rails and panels are laid in short segments.
  const split = (fn) => (o) => {
    const n = o.ry ? 1 : Math.max(1, Math.ceil(o.w / 0.4)), w = o.w / n
    for (let i = 0; i < n; i++) fn({ ...o, x: (o.x || 0) - o.w / 2 + w / 2 + i * w, w })
  }
  const box = split(api.box), shadow = split(api.shadow)
  const pack = (P, o) => api.pack({ img: P.img, crop: P.crop, side: P.side, ...o })
  const backZ = -2.3, shelfD = 0.46, frontZ = backZ + 0.02 + shelfD // shelf front edge ~ -1.82
  const secW = 1.6, secX = [-1.6, 0, 1.6]

  // ---------- back wall gondola ----------
  box({ x: 0, y: 0, z: backZ, w: 4.86, h: 2.4, d: 0.04, color: BACK }) // pegboard back panel
  box({ x: 0, y: 0, z: backZ - 0.1, w: 4.86, h: 2.4, d: 0.16, color: '#a39b8e' }) // spine behind
  for (const ux of [-2.4, -0.8, 0.8, 2.4]) box({ x: ux, y: 0, z: backZ + 0.04, w: 0.05, h: 2.42, d: 0.06, color: UPRIGHT })
  // base deck + kick plate
  box({ x: 0, y: 0, z: backZ + 0.02 + shelfD / 2, w: 4.8, h: 0.14, d: shelfD, color: DECK })
  box({ x: 0, y: 0, z: frontZ + 0.005, w: 4.8, h: 0.14, d: 0.01, color: '#6f685e' })
  // side returns (end panels) with a light top cap
  for (const sx of [-1, 1]) {
    box({ x: sx * 2.45, y: 0, z: -1.95, w: 0.05, h: 2.42, d: 0.75, color: '#d8d0c2' })
    box({ x: sx * 2.45, y: 2.42, z: -1.95, w: 0.07, h: 0.03, d: 0.77, color: TRIM })
  }
  shadow({ x: 0, z: -2.05, w: 5.1, d: 0.8, strength: 0.55 })

  const shelfTops = [0.6, 1.0, 1.4]
  for (const t of shelfTops) {
    box({ x: 0, y: t - 0.03, z: backZ + 0.02 + shelfD / 2, w: 4.8, h: 0.03, d: shelfD, color: STEEL })
    box({ x: 0, y: t - 0.035, z: frontZ + 0.012, w: 4.8, h: 0.045, d: 0.022, color: TRIM }) // ticket channel / lip
  }

  // shelf row helper: fills one section with a repeating list of packs, 2 deep, with price strips
  const row = (y, items, gap, deep = 2, d = 0.08) => {
    for (const sx of secX) {
      const ws = items.map(it => it.w); let n = 0, used = 0
      while (used + ws[n % ws.length] <= secW - 0.08) { used += ws[n % ws.length] + gap; n++ }
      let x = sx - (used - gap) / 2
      for (let i = 0; i < n; i++) {
        const it = items[i % items.length]
        for (let k = 0; k < deep; k++) pack(it.P, { x: x + it.w / 2 + (api.rand() - 0.5) * 0.004, y, z: frontZ - 0.035 - d / 2 - k * (d + 0.03), w: it.w, d })
        x += it.w + gap
      }
      shadow({ x: sx, y: y + 0.001, z: frontZ - 0.12, w: secW - 0.1, d: 0.3, strength: 0.35 })
    }
  }
  // base deck: big sets (about 0.37 m tall)
  row(0.14, [{ P: STICKLE, w: 0.46 }, { P: PLAYPLAX, w: 0.48 }, { P: STICKLE, w: 0.46 }], 0.04, 3, 0.1)
  // shelf 1: mid boxes
  row(0.6, [{ P: KNEX, w: 0.36 }], 0.025, 3, 0.11)
  // shelf 2: small boxes and tubs
  row(1.0, [{ P: TSUMIKI, w: 0.19 }, { P: BIONICLE, w: 0.16 }], 0.02, 2, 0.15)
  // shelf 3 (eye level): small tubes
  row(1.4, [{ P: TINKER_A, w: 0.085 }, { P: AMBRICK, w: 0.09 }, { P: TINKER_B, w: 0.09 }], 0.022, 2, 0.085)

  // price strips on the lips
  const tickets = [
    [0.14, ['STICKLE BRICKS STANDARD SET  $18.99', 'PLAYPLAX PLAYBOX 72 PCS  $22.49', 'STICKLE BRICKS STANDARD SET  $18.99']],
    [0.6, ["K'NEX 325 PCS  $24.99", "K'NEX 325 PCS  $24.99", "K'NEX 325 PCS  $24.99"]],
    [1.0, ['TSUMIKI 7 PCS  $34.00', 'BIONICLE CANISTER  $9.99', 'TSUMIKI 7 PCS  $34.00']],
    [1.4, ['TINKERTOY TUBE  $6.49', 'AMERICAN PLASTIC BRICKS  $7.99', 'TINKERTOY TUBE  $6.49']],
  ]
  for (const [t, texts] of tickets) texts.forEach((text, i) => api.label({ text, x: secX[i], y: t - 0.034, z: frontZ + 0.025, w: 0.62, h: 0.04, bg: '#fffdf6', fg: '#2a2724', bold: true }))

  // ---------- poster band above the top row ----------
  box({ x: 0, y: 1.86, z: backZ + 0.025, w: 4.76, h: 0.52, d: 0.01, color: '#f6f1e6' })
  api.card({ img: P + '15-02.webp', x: -2.0, y: 1.9, z: backZ + 0.035, w: 0.33 })
  api.label({ text: 'BUILD BIG TOYS', x: -1.15, y: 2.08, z: backZ + 0.035, w: 0.6, h: 0.1, bg: '#f6f1e6', fg: '#b3412e', bold: true })
  api.card({ img: P + '24-01.webp', x: 0, y: 1.92, z: backZ + 0.035, w: 0.58 })
  api.label({ text: 'STACK  CLICK  SNAP', x: 1.15, y: 2.08, z: backZ + 0.035, w: 0.6, h: 0.1, bg: '#f6f1e6', fg: '#2f5a8f', bold: true })
  api.card({ img: P + '16-02.webp', x: 2.0, y: 1.9, z: backZ + 0.035, w: 0.33 })

  // ---------- header fascia ----------
  box({ x: 0, y: 2.4, z: -2.05, w: 4.96, h: 0.3, d: 0.5, color: '#e7dfcf' })
  box({ x: 0, y: 2.4, z: -1.795, w: 4.96, h: 0.025, d: 0.012, color: '#c0473a' })
  ;['BUILDING SETS', 'BRICKS & BLOCKS', 'CONSTRUCTION'].forEach((text, i) =>
    api.label({ text, x: secX[i], y: 2.45, z: -1.79, w: 1.3, h: 0.2, bg: '#e7dfcf', fg: '#2a2724', bold: true }))
  for (const [bx, c] of [[-0.8, '#c0473a'], [0.8, '#3c6fb0']]) {
    box({ x: bx, y: 2.47, z: -1.78, w: 0.16, h: 0.1, d: 0.03, color: c })
    for (const k of [-1, 1]) box({ x: bx + k * 0.04, y: 2.57, z: -1.78, w: 0.05, h: 0.025, d: 0.03, color: c })
  }

  // ---------- canister pyramid (left riser) ----------
  const pyrX = -2.05, pyrZ = 0.55
  box({ x: pyrX, y: 0, z: pyrZ, w: 1.15, h: 0.15, d: 0.5, color: WOOD })
  box({ x: pyrX, y: 0.15, z: pyrZ, w: 1.17, h: 0.012, d: 0.52, color: '#b38f63' })
  shadow({ x: pyrX, z: pyrZ, w: 1.35, d: 0.7, strength: 0.6 })
  const tw = 0.17, th = tw * api.aspect(BIONICLE.img, BIONICLE.crop)
  for (let r = 0; r < 4; r++) {
    const n = 6 - r, y = 0.162 + r * (th + 0.008)
    for (let i = 0; i < n; i++) {
      const x = pyrX + (i - (n - 1) / 2) * (tw + 0.008)
      for (let k = 0; k < 2; k++) pack(BIONICLE, { x, y, z: pyrZ + 0.08 - k * 0.18, w: tw, d: tw })
    }
    if (r < 3) box({ x: pyrX, y: y + th, z: pyrZ - 0.01, w: (n - 1) * (tw + 0.008), h: 0.008, d: 0.36, color: '#e9e4da' }) // clear divider board
  }
  api.label({ text: 'CANISTERS  $9.99 EACH', x: pyrX, y: 0.03, z: pyrZ + 0.252, w: 0.7, h: 0.07, bg: '#fffdf6', fg: '#2a2724', bold: true })

  // ---------- tube tower (right riser) ----------
  const towX = 2.15, towZ = 0.55
  box({ x: towX, y: 0, z: towZ, w: 0.9, h: 0.15, d: 0.45, color: WOOD })
  box({ x: towX, y: 0.15, z: towZ, w: 0.92, h: 0.012, d: 0.47, color: '#b38f63' })
  shadow({ x: towX, z: towZ, w: 1.1, d: 0.65, strength: 0.6 })
  const cw = 0.12, chh = cw * api.aspect(AMBRICK.img, AMBRICK.crop)
  for (let r = 0; r < 3; r++) {
    const n = 5 - r, y = 0.162 + r * (chh + 0.01)
    for (let i = 0; i < n; i++) {
      const x = towX + (i - (n - 1) / 2) * (cw + 0.012)
      for (let k = 0; k < 2; k++) pack(AMBRICK, { x, y, z: towZ + 0.08 - k * 0.15, w: cw, d: cw })
    }
    if (r < 2) box({ x: towX, y: y + chh, z: towZ, w: (n - 1) * (cw + 0.012), h: 0.01, d: 0.3, color: '#e9e4da' })
  }
  // tinkertoy tubes standing in front of the tower
  for (let i = 0; i < 6; i++) pack(i % 2 ? TINKER_B : TINKER_A, { x: towX - 0.32 + i * 0.128, y: 0.162, z: towZ + 0.21, w: 0.09, d: 0.06 })
  api.label({ text: 'BRICK TUBES  $7.99', x: towX, y: 0.03, z: towZ + 0.227, w: 0.6, h: 0.07, bg: '#fffdf6', fg: '#2a2724', bold: true })

  // ---------- build table plinth ----------
  const tX = 0, tZ = 0.5, tW = 2.1, tD = 0.95, tH = 0.4
  box({ x: tX, y: 0, z: tZ, w: tW - 0.1, h: 0.06, d: tD - 0.1, color: '#6f685e' }) // recessed toe
  box({ x: tX, y: 0.06, z: tZ, w: tW, h: tH - 0.06, d: tD, color: WOOD })
  box({ x: tX, y: tH, z: tZ, w: tW + 0.04, h: 0.03, d: tD + 0.04, color: '#f1ebdf' }) // top
  shadow({ x: tX, z: tZ, w: tW + 0.3, d: tD + 0.3, strength: 0.65 })
  api.label({ text: 'BUILD TABLE  -  TRY A SET', x: tX, y: 0.17, z: tZ + tD / 2 + 0.002, w: 1.1, h: 0.1, bg: WOOD, fg: '#2a2724', bold: true })
  const top = tH + 0.03
  // baseplate
  box({ x: 0.25, y: top, z: tZ + 0.05, w: 0.8, h: 0.012, d: 0.6, color: '#6f9c62' })
  const bp = top + 0.012
  // sample model: a small generic brick house, plain colored boxes (8 cm module bricks)
  const B = 0.08, BH = 0.048, cols = ['#c0473a', '#e0b13a', '#3c6fb0', '#f2efe8']
  const brick = (x, y, z, w, d, c) => {
    box({ x, y, z, w, h: BH, d, color: c })
    const nx = Math.round(w / (B / 2)), nz = Math.round(d / (B / 2))
    if (nx * nz <= 8) for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++)
      box({ x: x - w / 2 + B / 4 + i * B / 2, y: y + BH, z: z - d / 2 + B / 4 + j * B / 2, w: 0.022, h: 0.01, d: 0.022, color: c })
  }
  const hx = 0.25, hz = tZ + 0.05
  for (let l = 0; l < 5; l++) {
    const y = bp + l * BH, c = l % 2 ? cols[0] : cols[3], off = l % 2 ? B / 2 : 0
    brick(hx - 0.2 + off, y, hz + 0.16, B * 2, B / 2, c)
    brick(hx + 0.2 - off, y, hz + 0.16, B * 2, B / 2, c)
    if (l < 2 || l === 4) brick(hx, y, hz + 0.16, B * 1, B / 2, l === 4 ? c : cols[1]) // door gap at levels 2-3
    brick(hx, y, hz - 0.16, B * 5, B / 2, c)
    brick(hx - 0.22, y, hz, B / 2, B * 3, c)
    brick(hx + 0.22, y, hz, B / 2, B * 3, c)
  }
  for (let l = 0; l < 3; l++) brick(hx, bp + (5 + l) * BH, hz, B * (5 - l * 1.5), B * 4.4 - l * B * 1.4, cols[2]) // stepped roof
  brick(hx + 0.12, bp + 8 * BH, hz, B / 2, B / 2, cols[1]) // chimney
  // loose bricks
  for (let i = 0; i < 6; i++) brick(-0.25 + api.rand() * 0.15, bp, tZ + 0.25 - i * 0.07, B * (1 + (i % 2)), B / 2, cols[i % 3])
  // sets on the table
  pack(KNEX, { x: -0.75, y: top, z: tZ - 0.25, w: 0.36, d: 0.11, ry: 12 })
  // Stickle Bricks lid standee on a stem with a weighted foot (turns toward the shopper)
  box({ x: -0.6, y: top, z: tZ + 0.18, w: 0.16, h: 0.012, d: 0.12, color: '#5b554c' })
  box({ x: -0.6, y: top + 0.012, z: tZ + 0.18, w: 0.012, h: 0.12, d: 0.012, color: '#8c857a' })
  api.card({ img: STICKLE.img, crop: STICKLE.crop, x: -0.6, y: top + 0.13, z: tZ + 0.185, w: 0.36, bill: 25 })
  pack(PLAYPLAX, { x: 0.85, y: top, z: tZ + 0.2, w: 0.36, face: 'top', hh: 0.06, ry: -15 })
  pack(TSUMIKI, { x: 0.85, y: top, z: tZ - 0.25, w: 0.17, d: 0.1, ry: -18 })
  api.card({ img: P + '40-01.webp', x: -0.25, y: top, z: tZ - 0.33, w: 0.16, rx: -10 })
  // free-standing price tent
  api.label({ text: 'SETS FROM $6.49', x: 0.85, y: top, z: tZ + 0.43, w: 0.3, h: 0.08, bg: '#fffdf6', fg: '#b3412e', bold: true, rx: -15 })

  // floor stand with a K'Nex hero-box cut-out, between the table and the tube tower
  const fsX = 1.36, fsZ = 1.12
  box({ x: fsX, y: 0, z: fsZ, w: 0.32, h: 0.02, d: 0.28, color: '#5b554c' })
  shadow({ x: fsX, z: fsZ, w: 0.42, d: 0.36, strength: 0.5 })
  box({ x: fsX, y: 0.02, z: fsZ, w: 0.025, h: 0.92, d: 0.025, color: '#8c857a' })
  api.card({ img: KNEX.img, crop: KNEX.crop, x: fsX, y: 0.94, z: fsZ + 0.02, w: 0.46, bill: 20 })
  // die-cut Bionicle tub header on a stem rising from the pyramid's top row
  const pyrTop = 0.162 + 4 * (th + 0.008) - 0.008
  box({ x: pyrX, y: pyrTop, z: pyrZ - 0.1, w: 0.02, h: 0.26, d: 0.02, color: '#8c857a' })
  api.card({ img: BIONICLE.img, crop: BIONICLE.crop, x: pyrX, y: pyrTop + 0.24, z: pyrZ - 0.08, w: 0.26, bill: 15 })
  // side-return posters (outer faces)
  api.card({ img: P + '09-01.webp', crop: [0, 30, 768, 330], x: -2.48, y: 1.25, z: -1.95, w: 0.62, ry: -90 })
  api.label({ text: 'BRICKS & MORTAR SETS', x: -2.48, y: 1.05, z: -1.95, w: 0.62, h: 0.08, ry: -90, bold: true })
  api.label({ text: 'AGES 3 TO 12', x: 2.48, y: 1.25, z: -1.95, w: 0.6, h: 0.1, ry: 90, bold: true, fg: '#2f5a8f' })
}
