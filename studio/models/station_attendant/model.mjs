// Set 14 · Station attendant (station_attendant) — three-eyed blue attendant in peaked gold cap, long double-breasted burgundy coat with belt, coat tails & back key ring, raised white-gloved hand, and glowing signal lantern.
import {limb, eye, hand, shoe, cuff} from 'parts'
import {sunlit, shaded} from 'kit'

const {PI} = Math

const SKIN = '#4c66d8'
const SKIN_LIGHT = '#6882ec'
const COAT = '#842848'
const COAT_DARK = '#5a1832'
const CAP_GOLD = '#f09c2c'
const CAP_VISOR = '#262034'
const BELT = '#2a2234'
const BRASS = '#f0c848'
const GLOVE = '#f6f4ec'
const LANTERN_GLOW = '#b8ff5c'
const BOOT = '#2a2236'

export default b => {
  // 1. Sturdy dark boots resting on y = 0..0.22
  for (const s of [-1, 1]) {
    shoe(b, s * 0.12, 0, -0.02, {s: 0.95, c: BOOT, sole: '#181222', cuff: BRASS, turn: -s * 0.15})
    b.cyl(0.068, 0.16, s * 0.12, 0.16, 0, {n: 8, c: BOOT})
  }

  // 2. Long burgundy-plum uniform coat (y = 0.22..0.78) with belt, two rows of brass buttons & flared coat tails!
  b.lathe([
    [0.24, 0.22],
    [0.2, 0.44],
    [0.22, 0.68],
    [0.18, 0.78],
    [0, 0.8],
  ], 0, 0, 0, {n: 12, s: [1.06, 1.0, 0.92], c: [COAT_DARK, COAT]})
  // Dark belt with shiny brass buckle
  b.ring(0.205, 0.028, 0, 0.46, 0, {n: 12, m: 4, rx: PI / 2, s: [1.06, 0.92, 1.0], c: BELT})
  b.box(0.08, 0.065, 0.032, 0, 0.46, -0.195, {c: BRASS})
  // Two neat rows of brass uniform buttons down the chest
  for (const bx of [-0.065, 0.065]) {
    for (const by of [0.54, 0.62, 0.7]) {
      b.ball(0.018, bx, by, -0.2, {c: BRASS, detail: 0})
    }
  }
  // Split coat tails flaring gracefully at the back (+z)
  for (const s of [-1, 1]) {
    b.chamfer(0.14, 0.26, 0.045, s * 0.095, 0.3, 0.19, {r: 0.014, rx: 0.18, ry: s * 0.15, c: [COAT_DARK, COAT]})
  }
  // Bunch of brass station keys hanging from the back belt!
  b.ring(0.035, 0.008, 0.12, 0.42, 0.19, {n: 8, m: 3, c: BRASS})
  for (const [dx, rz] of [[-0.02, 0.22], [0, 0], [0.02, -0.22]]) {
    b.box(0.014, 0.085, 0.01, 0.12 + dx, 0.36, 0.2, {rz, c: BRASS})
  }

  // 3. Round friendly periwinkle-blue head with THREE expressive eyes & peaked gold station cap!
  b.lathe([
    [0.0, 0.76],
    [0.15, 0.8],
    [0.2, 0.92],
    [0.18, 1.04],
    [0, 1.08],
  ], 0, 0, 0, {n: 12, s: [1.04, 1.0, 0.96], c: [SKIN, SKIN_LIGHT]})
  // THREE eyes: two lower + one centered higher!
  eye(b, -0.095, 0.93, -0.175, 0.044, {iris: '#1e2448', turn: -0.22})
  eye(b, 0.095, 0.93, -0.175, 0.044, {iris: '#1e2448', turn: 0.22})
  eye(b, 0.0, 0.99, -0.182, 0.044, {iris: '#1e2448', turn: 0})
  b.box(0.06, 0.018, 0.018, 0, 0.845, -0.185, {c: CAP_VISOR})

  // Peaked golden-orange station cap with dark brim visor & brass badge (top at ~1.23m!)
  b.lathe([
    [0.185, 1.04],
    [0.19, 1.08],
    [0.235, 1.15],
    [0.22, 1.21],
    [0.14, 1.23],
    [0, 1.235],
  ], 0, 0, 0, {n: 12, c: [CAP_VISOR, CAP_GOLD]})
  b.box(0.28, 0.025, 0.15, 0, 1.06, -0.16, {rx: 0.16, c: CAP_VISOR})
  b.box(0.055, 0.045, 0.022, 0, 1.13, -0.215, {c: BRASS})

  // 4. Right arm (+x) raised smartly with a crisp WHITE GLOVE & gold cuff!
  limb(b, [
    [0.21, 0.72, 0],
    [0.34, 0.78, -0.06],
    [0.42, 0.92, -0.12],
  ], [0.058, 0.048, 0.042], {n: 7, c: [COAT_DARK, COAT]})
  cuff(b, 0.38, 0.85, -0.09, 0.056, 0.055, {c: BRASS})
  hand(b, 0.42, 0.92, -0.12, 1, {s: 0.9, c: GLOVE, curl: 0.1, rz: 2.5})

  // 5. Left arm (-x) holding a glowing brass-and-lime signal lantern!
  limb(b, [
    [-0.21, 0.72, 0],
    [-0.32, 0.56, -0.06],
    [-0.38, 0.48, -0.12],
  ], [0.058, 0.048, 0.042], {n: 7, c: [COAT_DARK, COAT]})
  cuff(b, -0.35, 0.52, -0.09, 0.056, 0.055, {c: BRASS})
  hand(b, -0.38, 0.48, -0.12, -1, {s: 0.82, c: GLOVE, curl: 0.55})
  // Signal lantern hanging from the left hand
  const lx = -0.4, ly = 0.24, lz = -0.14
  b.ring(0.055, 0.01, lx, ly + 0.18, lz, {n: 8, m: 3, c: BRASS})
  b.cyl(0.09, 0.035, lx, ly + 0.13, lz, {n: 8, c: BRASS})
  b.cyl(0.072, 0.14, lx, ly + 0.045, lz, {n: 8, c: LANTERN_GLOW, glow: true})
  b.cyl(0.095, 0.035, lx, ly - 0.035, lz, {n: 8, c: BRASS})
}
