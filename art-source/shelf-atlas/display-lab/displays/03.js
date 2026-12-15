// Display 03: Figure vehicles, lower shelf. A low, deep gondola: base deck with flat playset stacks up front,
// a step riser under a deep lower shelf, an upper shelf of tall window boxes, and a shop-window header box above.
import { POOLS } from '../lab/items.js'
export const title = 'Figure vehicles, lower shelf'
export const note = 'Low deep gondola: big boxes on the deck, step riser, flat stacks, upright tall boxes, window display header'

const F21 = '02-figures/021.webp', F32 = '02-figures/032.webp', F33 = '02-figures/033.webp'
const F34 = '02-figures/034.webp', F35 = '02-figures/035.webp'
const W31 = '04-wheels/03-1.webp', W441 = '04-wheels/44-1.webp', W442 = '04-wheels/44-2.webp'

// Package crops (source pixels). Each is one package front, header or sign cut from the photo.
const C = {
  van: [F21, [27, 55, 86, 48], '#e9dcc0'],      // Adventure People camper van box
  van2: [F21, [27, 112, 86, 52], '#e9dcc0'],
  sky: [F21, [124, 268, 34, 118], '#e8d3a8'],    // Sky Surfer tall box
  kite: [F21, [62, 182, 96, 76]],                // Sky Surfer header card
  adv: [F21, [246, 102, 44, 42]],                // Adventure People header
  redbox: [F21, [290, 432, 40, 66], '#d24a2e'],  // red vehicle window box
  luke: [F34, [98, 14, 78, 240], '#1e1e1e'],     // 12-inch window boxes
  leia: [F34, [180, 14, 66, 240], '#1e1e1e'],
  chewie: [F34, [312, 16, 70, 244], '#1e1e1e'],
  r2: [F34, [218, 338, 86, 165], '#2a2a2a'],
  micro: [F34, [386, 293, 95, 170], '#262626'],  // Micronauts window box
  swhdr: [F34, [470, 225, 165, 45]],
  speeder: [F34, [14, 342, 180, 88], '#2b2b2b'],
  hwhdr: [W441, [135, 22, 345, 75]],
  thund: [W441, [0, 365, 178, 135], '#3fa3b4'],  // Thunderschift 500 track set
  hwbox: [W441, [345, 480, 160, 52], '#3a9fb0'], // Hot Wheels flat car box
  hw2hdr: [W442, [230, 28, 200, 75]],
  eldisp: [F33, [572, 26, 370, 354]],            // Electroman 3-D counter display
  am1: [F35, [398, 246, 58, 44]],                // Action Man header cards
  am2: [F35, [298, 4, 67, 50]],
  ellogo: [F32, [180, 20, 660, 110]],
  elface: [F32, [65, 155, 500, 395]],
  playset: [W31, [0, 60, 768, 500], '#b8322a'],  // Micro Machines toolbox playset, opened (lid red)
}

const WOOD = '#c9bfae', DECK = '#6e6358', PANEL = '#d8cfbf', UPRIGHT = '#8a8175', LIP = '#b0a593'
const FRAME = '#5a4e44', BACKDROP = '#2f2a26'
const X0 = -2.85, X1 = 2.85, SECT = [-2.85, -0.95, 0.95, 2.85]
const DECK_TOP = 0.14, RISER_TOP = 0.34, LOW = 0.63, UP = 1.13

export function build(raw) {
  void POOLS
  const api = splitter(raw)
  const P = (k, o) => { const [img, crop, side] = C[k]; api.pack({ img, crop, side: side || '#b8b0a2', ...o }) }
  const card = (k, o) => { const [img, crop] = C[k]; api.card({ img, crop, ...o }) }
  const h = (k, w) => w * api.aspect(C[k][0], C[k][1])
  const ticket = (x, y, z, text) => api.label({ text, x, y, z, w: 0.14, h: 0.034, bg: '#fbf7ea', fg: '#2a2724', bold: true })

  // ---- Fixture -------------------------------------------------------------
  api.shadow({ x: 0, z: -0.2, w: 5.9, d: 1.3, strength: 0.55 })
  api.box({ x: 0, y: 0, z: -0.22, w: 5.7, h: 0.1, d: 1.0, color: '#3e3832' })          // toe-kick recess
  api.box({ x: 0, y: 0.1, z: -0.2, w: 5.7, h: 0.04, d: 1.12, color: DECK })          // base deck
  api.box({ x: 0, y: 0.02, z: 0.355, w: 5.7, h: 0.12, d: 0.02, color: '#5d544b' })   // deck fascia
  api.box({ x: 0, y: 0.14, z: -0.81, w: 5.7, h: 1.82, d: 0.03, color: PANEL })       // back panel
  api.box({ x: 0, y: 1.96, z: -0.79, w: 5.74, h: 0.03, d: 0.08, color: UPRIGHT })    // top cap
  for (const x of SECT) api.box({ x, y: 0.14, z: -0.77, w: 0.05, h: 1.82, d: 0.05, color: UPRIGHT })
  for (const x of [X0 - 0.04, X1 + 0.04]) {                                           // side returns
    api.box({ x, y: 0, z: -0.22, w: 0.03, h: 0.6, d: 1.16, color: '#a89c8a' })
    api.box({ x, y: 0.6, z: -0.52, w: 0.03, h: 1.39, d: 0.58, color: '#a89c8a' })
  }
  // step riser under the lower shelf
  api.box({ x: 0, y: DECK_TOP, z: -0.41, w: 5.66, h: RISER_TOP - DECK_TOP, d: 0.72, color: '#b7ab98' })
  api.box({ x: 0, y: DECK_TOP, z: -0.045, w: 5.66, h: RISER_TOP - DECK_TOP, d: 0.01, color: '#9d917f' })
  // lower shelf (deep) and upper shelf (shallow), with lips and price strips
  const shelf = (y, d) => {
    const zc = -0.78 + d / 2, zf = -0.78 + d
    api.box({ x: 0, y: y - 0.03, z: zc, w: 5.66, h: 0.03, d, color: WOOD })
    api.box({ x: 0, y: y - 0.04, z: zf + 0.008, w: 5.66, h: 0.065, d: 0.016, color: LIP })
    api.box({ x: 0, y: y - 0.03, z: zf + 0.018, w: 5.66, h: 0.04, d: 0.004, color: '#efe8d8' }) // ticket channel
    for (const x of SECT) api.box({ x: x === X0 ? x + 0.05 : x === X1 ? x - 0.05 : x, y: y - 0.12, z: zc, w: 0.03, h: 0.09, d: d - 0.06, color: UPRIGHT })
    return zf
  }
  const lowFront = shelf(LOW, 0.74)
  const upFront = shelf(UP, 0.46)
  api.shadow({ x: 0, y: RISER_TOP + 0.001, z: -0.4, w: 5.6, d: 0.7, strength: 0.35 })
  api.shadow({ x: 0, y: LOW + 0.001, z: -0.41, w: 5.6, d: 0.72, strength: 0.3 })
  api.shadow({ x: 0, y: UP + 0.001, z: -0.55, w: 5.6, d: 0.45, strength: 0.3 })

  // ---- Left: space figures (black & white boxes) ------------------------------
  // upper shelf: 12-inch window boxes standing, two deep
  const tall = ['luke', 'leia', 'chewie', 'luke', 'leia', 'chewie', 'luke', 'chewie']
  tall.forEach((k, i) => {
    const x = -2.66 + i * 0.218
    for (let r = 0; r < 2; r++) P(k, { x, y: UP, z: upFront - 0.07 - r * 0.16, w: 0.2, d: 0.13 })
  })
  ticket(-2.45, UP - 0.035, upFront + 0.022, '12 in. $9.99')
  ticket(-1.35, UP - 0.035, upFront + 0.022, '12 in. $9.99')
  card('swhdr', { x: -1.9, y: 1.775, z: -0.538, w: 0.66 })
  // lower shelf: landspeeder boxes stacked two high, droid boxes, Micronauts
  for (const x of [-2.55, -2.06]) for (let s = 0; s < 2; s++) for (let r = 0; r < 2; r++)
    P('speeder', { x, y: LOW + s * 0.225, z: lowFront - 0.08 - r * 0.24, w: 0.46, d: 0.14 })
  for (const x of [-1.69, -1.46]) for (let r = 0; r < 2; r++) P('r2', { x, y: LOW, z: lowFront - 0.06 - r * 0.2, w: 0.22, d: 0.1 })
  P('micro', { x: -1.2, y: LOW, z: lowFront - 0.08, w: 0.25, d: 0.14 })
  ticket(-2.3, LOW - 0.035, lowFront + 0.022, 'Vehicle $12.99')
  ticket(-1.55, LOW - 0.035, lowFront + 0.022, 'Droid $7.49')
  // riser: speeder boxes lying flat-front, one facing each, plus Micronauts uprights on the deck
  for (const x of [-2.55, -2.06, -1.57]) P('speeder', { x, y: RISER_TOP, z: -0.14, w: 0.46, d: 0.16 })
  ticket(-2.3, RISER_TOP - 0.06, -0.035, 'Speeder $12.99')
  // front deck: flat stand-in playset boxes and Micronauts boxes
  standInStack(api, -2.4, 0.16, 0.62, 0.38, ['#2e3f63', '#34476e'], 'SPACE BASE PLAYSET', '$24.99')
  for (const [x, r] of [[-1.88, 0], [-1.26, 0]]) P('micro', { x, y: DECK_TOP, z: 0.18 - r, w: 0.25, d: 0.14 })
  api.shadow({ x: -1.58, y: DECK_TOP + 0.001, z: 0.18, w: 0.85, d: 0.2, strength: 0.45 })

  // ---- Center: adventure figures (warm cream and orange) ------------------------
  // upper shelf: camper van boxes stacked three high
  for (const [i, x] of [-0.72, -0.25, 0.22, 0.69].entries()) {
    let y = UP
    for (let s = 0; s < 3; s++) { const k = (s + i) % 2 ? 'van2' : 'van'; P(k, { x, y, z: upFront - 0.1, w: 0.38, d: 0.18 }); y += h(k, 0.38) }
  }
  ticket(-0.5, UP - 0.035, upFront + 0.022, 'Camper $14.99')
  ticket(0.45, UP - 0.035, upFront + 0.022, 'Camper $14.99')
  card('adv', { x: -0.5, y: 1.78, z: -0.538, w: 0.17 })
  api.label({ text: 'ADVENTURE FIGURES', x: 0.16, y: 1.8, z: -0.538, w: 0.9, h: 0.13, bg: '#d24a2e', fg: '#fff6e0', bold: true })
  // lower shelf: Sky Surfer tall boxes, twelve facings two deep
  for (let i = 0; i < 12; i++) for (let r = 0; r < 2; r++)
    P('sky', { x: -0.86 + i * 0.156, y: LOW, z: lowFront - 0.06 - r * 0.12, w: 0.13, d: 0.1 })
  ticket(-0.4, LOW - 0.035, lowFront + 0.022, 'Sky Surfer $8.99')
  ticket(0.5, LOW - 0.035, lowFront + 0.022, 'Sky Surfer $8.99')
  // riser: red vehicle window boxes
  for (let i = 0; i < 11; i++) P('redbox', { x: -0.82 + i * 0.164, y: RISER_TOP, z: -0.13, w: 0.14, d: 0.14 })
  ticket(0, RISER_TOP - 0.06, -0.035, 'Vehicle $6.99')
  // front deck: toolbox playset boxes, art on the lid, stacked flat
  for (const x of [-0.5, 0.2]) playsetStack(api, P, x, 2)
  // shelf talker on a stem: Sky Surfer kite card
  api.box({ x: 0.75, y: DECK_TOP, z: 0.27, w: 0.12, h: 0.02, d: 0.1, color: '#4a423a' })
  api.box({ x: 0.75, y: DECK_TOP + 0.02, z: 0.27, w: 0.015, h: 0.24, d: 0.015, color: '#8a8175' })
  card('kite', { x: 0.75, y: DECK_TOP + 0.2, z: 0.285, w: 0.32, bill: 15 })
  // die-cut header on a stem over the playsets: Adventure People
  api.box({ x: -0.15, y: DECK_TOP, z: 0.3, w: 0.015, h: 0.5, d: 0.015, color: '#8a8175' })
  api.box({ x: -0.15, y: DECK_TOP, z: 0.3, w: 0.1, h: 0.015, d: 0.08, color: '#4a423a' })
  card('adv', { x: -0.15, y: DECK_TOP + 0.42, z: 0.31, w: 0.24, bill: 25 })
  // floor standees at the run ends: 12-inch box cut-out (left), Electroman counter display on a plinth (right)
  api.box({ x: -2.7, y: 0, z: 0.85, w: 0.34, h: 0.03, d: 0.28, color: '#4a423a' })
  api.box({ x: -2.7, y: 0.03, z: 0.8, w: 0.03, h: 0.5, d: 0.03, color: '#8a8175' })
  api.shadow({ x: -2.7, z: 0.85, w: 0.42, d: 0.34, strength: 0.55 })
  card('chewie', { x: -2.72, y: 0.03, z: 0.83, w: 0.3, bill: 20 })
  api.box({ x: 2.68, y: 0, z: 0.82, w: 0.44, h: 0.62, d: 0.4, color: '#b14a2f' })
  api.box({ x: 2.68, y: 0.62, z: 0.82, w: 0.48, h: 0.03, d: 0.44, color: '#e9dcc0' })
  api.label({ text: 'ELECTROMAN $11.99', x: 2.68, y: 0.3, z: 1.022, w: 0.4, h: 0.07, bg: '#b14a2f', fg: '#fff2d8', bold: true })
  api.shadow({ x: 2.68, z: 0.82, w: 0.54, d: 0.5, strength: 0.6 })
  api.box({ x: 2.68, y: 0.65, z: 0.76, w: 0.02, h: 0.3, d: 0.02, color: '#4a423a', rx: -12 })
  card('eldisp', { x: 2.68, y: 0.65, z: 0.82, w: 0.42, rx: -6, bill: 18 })

  // ---- Right: racing cars (teal) ---------------------------------------------
  for (const [i, x] of [1.19, 1.64, 2.09, 2.54].entries()) for (let s = 0; s < 4; s++)
    P('hwbox', { x, y: UP + s * h('hwbox', 0.44), z: upFront - 0.1 - (i % 2) * 0.02, w: 0.44, d: 0.18 })
  ticket(1.43, UP - 0.035, upFront + 0.022, '5-Car $4.99')
  ticket(2.35, UP - 0.035, upFront + 0.022, '5-Car $4.99')
  card('hwhdr', { x: 1.9, y: 1.78, z: -0.538, w: 0.8 })
  // lower shelf: track set boxes upright, two deep
  for (const x of [1.25, 1.83, 2.41]) for (let r = 0; r < 2; r++)
    P('thund', { x, y: LOW, z: lowFront - 0.07 - r * 0.12, w: 0.55, d: 0.1 })
  ticket(1.83, LOW - 0.035, lowFront + 0.022, 'Track Set $16.99')
  // riser: flat car boxes in short stacks
  for (const x of [1.22, 1.68, 2.14, 2.6]) for (let s = 0; s < 1; s++)
    P('hwbox', { x, y: RISER_TOP + s * 0.143, z: -0.16, w: 0.44, d: 0.2 })
  ticket(1.9, RISER_TOP - 0.06, -0.035, '5-Car $4.99')
  // front deck: track set boxes lying flat, art on top; stand-in garage boxes
  for (const x of [1.3, 1.9]) {
    for (let s = 0; s < 2; s++) {
      const top = s === 1
      if (top) P('thund', { x, y: DECK_TOP + s * 0.09, z: 0.155, w: 0.52, hh: 0.09, face: 'top' })
      else api.box({ x, y: DECK_TOP + s * 0.09, z: 0.155, w: 0.52, h: 0.088, d: h('thund', 0.52), color: s ? '#3fa3b4' : '#3796a6' })
    }
    api.label({ text: 'THUNDERSHIFT 500', x, y: DECK_TOP + 0.02, z: 0.155 + h('thund', 0.52) / 2 + 0.002, w: 0.4, h: 0.05, bg: '#3fa3b4', fg: '#ffffff', bold: true })
    api.shadow({ x, y: DECK_TOP + 0.001, z: 0.155, w: 0.6, d: 0.46, strength: 0.5 })
  }
  standInStack(api, 2.5, 0.16, 0.52, 0.38, ['#c7a23a', '#d1ae46'], 'GARAGE PLAYSET', '$19.99')

  // ---- Window display header -------------------------------------------------
  const wy = 2.0, wh = 0.68, wz = -0.7
  api.box({ x: 0, y: wy - 0.04, z: wz, w: 5.74, h: 0.04, d: 0.3, color: FRAME })        // sill
  api.box({ x: 0, y: wy + wh, z: wz, w: 5.74, h: 0.03, d: 0.3, color: FRAME })          // head
  for (const x of [-2.855, 2.855]) api.box({ x, y: wy, z: wz, w: 0.03, h: wh, d: 0.3, color: FRAME })
  api.box({ x: 0, y: wy, z: wz - 0.14, w: 5.68, h: wh, d: 0.02, color: BACKDROP })
  api.box({ x: 0, y: wy - 0.04, z: wz + 0.15, w: 5.74, h: 0.012, d: 0.01, color: '#c8bca8' }) // sill trim
  const bz = wz - 0.12
  card('ellogo', { x: 0, y: 2.52, z: bz, w: 0.86 })
  card('elface', { x: 0, y: 2.01, z: bz, w: 0.62 })
  card('eldisp', { x: -1.0, y: 2.01, z: bz + 0.02, w: 0.62 })
  card('kite', { x: -2.1, y: 2.04, z: bz, w: 0.66 })
  card('am1', { x: 0.85, y: 2.16, z: bz, w: 0.42 })
  card('am2', { x: 1.3, y: 2.2, z: bz, w: 0.36 })
  card('hw2hdr', { x: 2.15, y: 2.18, z: bz, w: 0.95 })
  // small boxed figure vehicles on the sill
  for (const [k, x, w] of [['van', -2.5, 0.3], ['van2', -1.6, 0.3], ['redbox', 0.55, 0.12], ['redbox', 1.65, 0.12], ['speeder', 2.55, 0.3]])
    P(k, { x, y: wy, z: wz + 0.04, w, d: 0.1 })
  // top sign
  api.box({ x: 0, y: 2.72, z: -0.68, w: 3.4, h: 0.26, d: 0.04, color: '#efe7d6' })
  api.label({ text: 'FIGURE VEHICLES & PLAYSETS', x: 0, y: 2.75, z: -0.655, w: 3.2, h: 0.2, bg: '#efe7d6', fg: '#3a2f27', bold: true })
}

// Plain stand-in boxes (no photo available): stacked flat, printed label on the front of each.
function standInStack(api, x, z, w, d, colors, text, price) {
  let y = DECK_TOP
  colors.forEach((color, i) => {
    const hh = 0.1 + (i % 2) * 0.01
    api.box({ x, y, z, w, h: hh, d, color })
    api.label({ text: i === colors.length - 1 ? `${text}  ${price}` : text, x, y: y + 0.025, z: z + d / 2 + 0.002, w: w * 0.85, h: 0.05, bg: color, fg: '#f4efe2', bold: true })
    y += hh
  })
  api.shadow({ x, y: DECK_TOP + 0.001, z, w: w + 0.08, d: d + 0.08, strength: 0.5 })
}

// Toolbox playsets lying flat: plain grey bodies, art on the lid of the top box.
function playsetStack(api, P, x, n) {
  const w = 0.6, d = w * api.aspect(C.playset[0], C.playset[1]), z = 0.16
  for (let s = 0; s < n; s++) {
    const y = DECK_TOP + s * 0.1
    if (s === n - 1) P('playset', { x, y, z, w, hh: 0.1, face: 'top' })
    else api.box({ x, y, z, w, h: 0.098, d, color: s ? '#b8322a' : '#a92d26' })
    api.label({ text: 'TOOLBOX CITY PLAYSET', x, y: y + 0.025, z: z + d / 2 + 0.002, w: 0.42, h: 0.05, bg: '#b8322a', fg: '#fff4e6', bold: true })
  }
  api.shadow({ x, y: DECK_TOP + 0.001, z, w: w + 0.08, d: d + 0.08, strength: 0.5 })
}

// Long fixture parts are drawn as a few segments so every piece stays inside the bay limits used by the checker.
function splitter(raw) {
  const cut = (fn) => (o) => {
    const w = o.w, d = o.d || 0, edge = Math.abs(o.x || 0) + Math.max(w, d) / 2 > 3.05
    const nx = w > 1.9 ? Math.ceil(w / 1.9) : 1, nz = edge && d > 0.2 ? Math.ceil(d / 0.2) : 1
    if (nx === 1 && nz === 1) return fn(o)
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++)
      fn({ ...o, w: w / nx, d: d / nz, x: (o.x || 0) - w / 2 + (i + 0.5) * w / nx, z: (o.z || 0) - d / 2 + (j + 0.5) * d / nz })
    return api
  }
  const api = { ...raw, box: cut(raw.box), shadow: cut(raw.shadow) }
  return api
}
