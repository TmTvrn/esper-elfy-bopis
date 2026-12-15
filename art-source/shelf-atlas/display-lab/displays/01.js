// Display 01: Mego carded peg wall. A 16 ft (4 x 4 ft) pegboard gondola run with angled side returns,
// base deck with cased overstock, peg hooks 2-4 cards deep with scan tags, header strip per section.
import { POOLS } from '../lab/items.js'
export const title = 'Carded figure peg wall'
export const note = 'Gondola pegboard run: 4 sections of blister cards on hooks, rows deep, angled side returns, cased overstock on the base deck'

const F = '02-figures/'
// Package crops (source pixels): the card rectangle only, no captions, frames or backgrounds.
const C = {
  supA: [F + '013.webp', [219, 0, 213, 432], '#e3c62c'],   // Kresge Superman, middle card
  supB: [F + '013.webp', [437, 0, 211, 432], '#e3c62c'],   // Kresge Superman, right card
  palR: [F + '014.webp', [190, 10, 242, 350], '#1f8580'],  // Palitoy Robin
  parR: [F + '015.webp', [210, 14, 218, 334], '#2b9c8f'],  // Parkdale Robin
  joke: [F + '016.webp', [202, 0, 230, 360], '#9bb83a'],   // Grand Toys Joker
  spid: [F + '017.webp', [206, 0, 226, 360], '#e8892a'],   // Pin Pin Spider-Man
  harR: [F + '018.webp', [210, 10, 220, 340], '#2a8f80'],  // Harbert Robin
  apr:  [F + '036.webp', [25, 13, 134, 137], '#4b3b78'],   // TMNT Movie III April (top of card)
  aprB: [F + '037.webp', [22, 15, 138, 135], '#4b3b78'],   // same, card back
  raph: [F + '043.webp', [39, 20, 98, 130], '#3f7a33'],    // Mega Construx canister card
  raphB:[F + '045.webp', [36, 13, 104, 137], '#444040'],   // same, card back
  hawk: [F + '047.webp', [48, 6, 392, 584], '#151515'],    // Spacex Hawk
  hawkB:[F + '048.webp', [6, 4, 428, 586], '#e8e4da'],     // Spacex back
  prob: [F + '056.webp', [8, 8, 505, 682], '#d27a9e'],     // Golden Astronaut Space Probe
  probB:[F + '057.webp', [8, 8, 505, 682], '#c9a77c'],     // same, back
  expl: [F + '058.webp', [32, 30, 550, 668], '#2b8ad0'],   // LP Space Exploring 205
  expn: [F + '059.webp', [32, 30, 540, 738], '#c93a2a'],   // LP Space Exploration 204
}
// Adventure People single cards cut from the riser photo (019), plus its printed riser header.
const AP = [[460, 132, 47, 108], [557, 132, 47, 108], [460, 250, 47, 104], [365, 360, 45, 106]].map(c => [F + '019.webp', c, '#d8a868'])
const APHEAD = [F + '019.webp', [395, 18, 265, 92]]
const STARS = [F + '049.webp', [305, 6, 285, 300]]

const COL = { upright: '#bdb5a6', board: '#d8cfbe', kick: '#7d7366', deck: '#cdc3b2', lip: '#b3a996', peg: '#c9c9c4', header: '#3b3631', kraft: '#b8925f' }
const BOARD_Z = -0.6, SEC = 1.2, N = 4, X0 = -SEC * N / 2
const PEG_LEN = 0.26, Y_LO = 0.74, Y_HI = 2.2

let facings = 0
// One peg hook with a stack of cards hanging off it, front card at the hook tip.
function hook(api, [img, crop, side], x, yTop, w, price, depth) {
  const h = w * api.aspect(img, crop), d = 0.032
  api.box({ x, y: yTop + 0.012, z: BOARD_Z + PEG_LEN / 2, w: 0.006, h: 0.006, d: PEG_LEN, color: COL.peg })
  api.box({ x, y: yTop + 0.018, z: BOARD_Z + PEG_LEN / 2 - 0.02, w: 0.005, h: 0.005, d: PEG_LEN - 0.04, color: COL.peg })
  for (let k = depth - 1; k >= 0; k--) {
    const z = BOARD_Z + PEG_LEN - 0.03 - k * 0.048 - d / 2
    api.pack({ img, crop, side, x: x + (api.rand() - 0.5) * 0.006, y: yTop - h, z, w, d, rz: (api.rand() - 0.5) * 1.2 })
  }
  facings++
  api.label({ text: price, x, y: yTop + 0.006, z: BOARD_Z + PEG_LEN + 0.004, w: 0.05, h: 0.026, bg: '#fdfbf4', fg: '#222', bold: true })
}

// A pegboard area: rows spread evenly between lo and hi. rows: [{p, w, n, price}]
function pegRows(api, x0, width, rows, lo = Y_LO, hi = Y_HI) {
  const hs = rows.map(r => r.w * api.aspect(r.p[0], r.p[1]))
  const gap = (hi - lo - hs.reduce((a, b) => a + b, 0)) / rows.length
  let y = hi
  rows.forEach((r, i) => {
    const pitch = width / r.n
    for (let c = 0; c < r.n; c++) {
      const p = Array.isArray(r.p[0]) ? r.p[c % r.p.length] : r.p
      hook(api, p, x0 + pitch * (c + 0.5), y, r.w, r.price, 2 + Math.floor(api.rand() * 3))
    }
    y -= hs[i] + gap
  })
}

function gondolaSection(api, x0, w) {
  api.box({ x: x0 + w / 2, y: 0.36, z: BOARD_Z - 0.015, w, h: 1.94, d: 0.03, color: COL.board })       // pegboard
  api.box({ x: x0 + w / 2, y: 0, z: BOARD_Z - 0.3, w, h: 0.36, d: 0.6, color: '#a99f8f' })            // back base
}

export function build(api) {
  // Floor shadow and gondola base deck.
  for (let i = 0; i < N; i++) {                                                                         // base deck, per section
    const x = X0 + SEC * (i + 0.5)
    api.shadow({ x, z: -0.3, w: SEC + 0.1, d: 1.0, strength: 0.55 })
    api.box({ x, y: 0, z: -0.31, w: SEC, h: 0.1, d: 0.56, color: COL.kick })                              // kickplate
    api.box({ x, y: 0.1, z: -0.31, w: SEC, h: 0.24, d: 0.58, color: '#bcb2a1' })
    api.box({ x, y: 0.34, z: -0.3, w: SEC, h: 0.025, d: 0.62, color: COL.deck })                          // deck top
    api.box({ x, y: 0.31, z: 0.012, w: SEC, h: 0.06, d: 0.02, color: COL.lip })                           // deck lip
    api.box({ x, y: 2.3, z: BOARD_Z - 0.02, w: SEC + 0.02, h: 0.03, d: 0.08, color: COL.upright })        // top rail
  }
  for (let i = 0; i < N; i++) gondolaSection(api, X0 + i * SEC, SEC)
  for (let i = 0; i <= N; i++) {                                                                         // uprights
    const x = X0 + i * SEC
    api.box({ x, y: 0, z: BOARD_Z - 0.04, w: 0.05, h: 2.32, d: 0.06, color: COL.upright })
    api.box({ x, y: 0, z: -0.31, w: 0.04, h: 0.36, d: 0.6, color: COL.upright })                        // base bracket
  }

  // Section header strips (plain text) above each 4 ft section.
  const heads = [['SUPER HEROES', '8 in. figures'], ['SUPER HEROES', 'imports + variants'], ['TURTLES', 'figures + canisters'], ['SPACE TOYS', 'carded rockets + sets']]
  heads.forEach(([t, s], i) => {
    const x = X0 + SEC * (i + 0.5)
    api.box({ x, y: 2.33, z: BOARD_Z, w: SEC - 0.02, h: 0.3, d: 0.03, color: COL.header })
    api.label({ text: t, x: x - (i === 3 ? 0.12 : 0), y: 2.47, z: BOARD_Z + 0.017, w: i === 3 ? 0.8 : 1.0, h: 0.13, bg: '#3b3631', fg: '#f3e9d2', bold: true })
    api.label({ text: s, x: x - (i === 3 ? 0.12 : 0), y: 2.36, z: BOARD_Z + 0.017, w: i === 3 ? 0.8 : 1.0, h: 0.08, bg: '#3b3631', fg: '#cbbf9f' })
  })
  api.card({ img: STARS[0], crop: STARS[1], x: X0 + SEC * 3.5 + 0.44, y: 2.345, z: BOARD_Z + 0.018, w: 0.27 })
  api.label({ text: 'ACTION FIGURES', x: 0, y: 2.66, z: BOARD_Z, w: 2.2, h: 0.2, bg: '#efe6d2', fg: '#3b3631', bold: true })

  // Peg rows, grouped by line and card color.
  const S = SEC - 0.06
  pegRows(api, X0 + 0.03, S, [
    { p: C.supA, w: 0.13, n: 6, price: '$3.99' }, { p: C.supB, w: 0.13, n: 6, price: '$3.99' },
    { p: C.palR, w: 0.165, n: 6, price: '$4.49' }, { p: [C.supA, C.supB], w: 0.13, n: 6, price: '$3.99' }])
  pegRows(api, X0 + SEC + 0.03, S, [
    { p: C.parR, w: 0.155, n: 6, price: '$4.49' }, { p: C.joke, w: 0.155, n: 6, price: '$4.49' },
    { p: C.spid, w: 0.155, n: 6, price: '$4.49' }, { p: C.harR, w: 0.155, n: 6, price: '$4.49' }])
  pegRows(api, X0 + 2 * SEC + 0.03, S, [
    { p: C.apr, w: 0.17, n: 6, price: '$5.99' }, { p: C.raph, w: 0.145, n: 7, price: '$6.99' },
    { p: C.apr, w: 0.17, n: 6, price: '$5.99' }, { p: C.raph, w: 0.145, n: 7, price: '$6.99' },
    { p: C.apr, w: 0.17, n: 6, price: '$5.99' }])
  pegRows(api, X0 + 3 * SEC + 0.03, S, [
    { p: C.hawk, w: 0.13, n: 8, price: '$0.79' }, { p: C.prob, w: 0.135, n: 8, price: '$0.49' },
    { p: C.expl, w: 0.17, n: 6, price: '$0.98' }, { p: C.expn, w: 0.16, n: 6, price: '$0.98' },
    { p: C.hawk, w: 0.13, n: 8, price: '$0.79' }])

  // Base deck: cased overstock (kraft shippers with printed case labels) and a flat tray of space sets.
  const cases = [
    [X0 + 0.3, 0.42, 0.3, 'MEGO 8 IN. 12 PC'], [X0 + 0.78, 0.42, 0.22, 'MEGO 8 IN. 12 PC'],
    [X0 + SEC + 0.35, 0.46, 0.26, 'ASST. 6 PC CANADA'], [X0 + SEC + 0.85, 0.36, 0.3, 'IMPORT ASST.'],
    [X0 + 2 * SEC + 0.32, 0.44, 0.24, 'TMNT MOVIE III 8 PC'], [X0 + 2 * SEC + 0.85, 0.34, 0.2, 'MEGA CONSTRUX 6 PC'],
  ]
  for (const [x, w, h, t] of cases) {
    api.shadow({ x, y: 0.366, z: -0.3, w: w + 0.06, d: 0.5, strength: 0.45 })
    api.box({ x, y: 0.365, z: -0.31, w, h, d: 0.44, color: COL.kraft })
    api.box({ x, y: 0.365 + h - 0.012, z: -0.31, w: w + 0.004, h: 0.012, d: 0.445, color: '#a5814f' })  // tape seam
    api.label({ text: t, x, y: 0.365 + h * 0.45, z: -0.088, w: w * 0.8, h: 0.05, bg: '#f2ead8', fg: '#2a2724' })
  }
  // Space sets: stepped kraft easel, cards leaning back, 3 deep per facing.
  const tx = X0 + 3 * SEC
  api.shadow({ x: tx + 0.6, y: 0.366, z: -0.3, w: 1.1, d: 0.5, strength: 0.4 })
  api.box({ x: tx + 0.6, y: 0.365, z: -0.2, w: 1.08, h: 0.04, d: 0.3, color: COL.kraft })               // front step
  api.box({ x: tx + 0.6, y: 0.365, z: -0.47, w: 1.08, h: 0.16, d: 0.24, color: '#a5814f' })             // back riser
  api.box({ x: tx + 0.6, y: 0.405, z: -0.06, w: 1.08, h: 0.03, d: 0.012, color: '#a5814f' })            // front ledge
  const easel = (row, y, z) => row.forEach(([[img, crop, side], dx, w]) => {
    for (let k = 2; k >= 0; k--) api.pack({ img, crop, side, x: tx + dx, y, z: z - k * 0.03, w, d: 0.012, rx: -14 })
  })
  easel([[C.expl, 0.16, 0.2], [C.expn, 0.42, 0.19], [C.expl, 0.68, 0.2], [C.expn, 0.94, 0.19]], 0.408, -0.1)
  easel([[C.prob, 0.22, 0.16], [C.hawk, 0.48, 0.15], [C.prob, 0.74, 0.16], [C.hawk, 0.98, 0.15]], 0.528, -0.43)

  // Turning product cards: two floor standees on stems at the run ends, one clip talker on the deck.
  const standee = ([img, crop], x, z, w, bill) => {
    const h = w * api.aspect(img, crop)
    api.shadow({ x, z, w: 0.46, d: 0.34, strength: 0.6 })
    api.box({ x, y: 0, z, w: 0.4, h: 0.02, d: 0.28, color: '#5a524a' })
    api.box({ x, y: 0.02, z: z - 0.02, w: 0.025, h: 0.88, d: 0.025, color: '#9d968c' })
    api.card({ img, crop, x, y: 0.9, z, w, h, bill })
  }
  standee(C.spid, -2.5, 0.55, 0.44, 20)
  standee(C.prob, 2.5, 0.55, 0.46, 20)
  const tlx = X0 + 2 * SEC
  api.box({ x: tlx, y: 0.365, z: -0.08, w: 0.08, h: 0.012, d: 0.06, color: '#5a524a' })
  api.box({ x: tlx, y: 0.377, z: -0.08, w: 0.008, h: 0.2, d: 0.008, color: '#9d968c' })
  api.card({ img: C.joke[0], crop: C.joke[1], x: tlx, y: 0.56, z: -0.075, w: 0.15, bill: 15 })

  // Price strip along the deck lip.
  const strip = ['MEGO SUPER HEROES  8 IN.  $3.99', 'IMPORT CARDS  $4.49', 'TMNT  $5.99   MEGA CONSTRUX  $6.99', 'SPACE CARDS  49c - 98c']
  strip.forEach((t, i) => api.label({ text: t, x: X0 + SEC * (i + 0.5), y: 0.318, z: 0.024, w: SEC - 0.1, h: 0.045, bg: '#fdfbf4', fg: '#2a2724' }))

  // Side returns: short pegboard wings angled 35 degrees toward the aisle.
  const wing = (side) => {
    const ry = side < 0 ? 35 : -35, W = 0.62
    const hx = side * (SEC * N / 2 + 0.03), r = ry * Math.PI / 180
    api.at({ x: hx + side * (W / 2) * Math.cos(r), z: BOARD_Z + (W / 2) * Math.abs(Math.sin(r)), ry }, () => {
      api.shadow({ x: 0, z: 0.1, w: W - 0.02, d: 0.36, strength: 0.5 })
      api.box({ x: 0, y: 0, z: 0.1, w: W, h: 0.34, d: 0.36, color: COL.kick })
      api.box({ x: 0, y: 0.34, z: 0.1, w: W, h: 0.025, d: 0.38, color: COL.deck })
      api.box({ x: 0, y: 0.36, z: -0.08, w: W, h: 1.94, d: 0.03, color: COL.board })
      for (const ex of [-W / 2, W / 2]) api.box({ x: ex, y: 0, z: -0.08, w: 0.04, h: 2.32, d: 0.05, color: COL.upright })
      api.box({ x: 0, y: 2.33, z: -0.07, w: W, h: 0.3, d: 0.03, color: COL.header })
      if (side < 0) {
        api.card({ img: APHEAD[0], crop: APHEAD[1], x: 0, y: 2.36, z: -0.05, w: 0.56 })
        api.at({ z: 0.52 }, () => pegRows(api, -W / 2 + 0.03, W - 0.06, [
          { p: AP, w: 0.095, n: 4, price: '$1.29' }, { p: [AP[1], AP[2], AP[3], AP[0]], w: 0.095, n: 4, price: '$1.29' },
          { p: [AP[2], AP[3], AP[0], AP[1]], w: 0.095, n: 4, price: '$1.29' }, { p: [AP[3], AP[0], AP[1], AP[2]], w: 0.095, n: 4, price: '$1.29' }]))
      } else {
        api.label({ text: 'COLLECT THEM ALL', x: 0, y: 2.44, z: -0.05, w: 0.56, h: 0.1, bg: '#3b3631', fg: '#f3e9d2', bold: true })
        api.label({ text: 'card backs list every figure', x: 0, y: 2.37, z: -0.05, w: 0.56, h: 0.06, bg: '#3b3631', fg: '#cbbf9f' })
        api.at({ z: 0.52 }, () => pegRows(api, -W / 2 + 0.03, W - 0.06, [
          { p: C.hawkB, w: 0.15, n: 3, price: 'BACK' }, { p: C.probB, w: 0.15, n: 3, price: 'BACK' },
          { p: C.aprB, w: 0.16, n: 3, price: 'BACK' }, { p: C.raphB, w: 0.15, n: 3, price: 'BACK' }]))
      }
    })
  }
  wing(-1); wing(1)
  void POOLS
}
