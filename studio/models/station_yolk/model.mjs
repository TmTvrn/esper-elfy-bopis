// Set 14 · Yolk (station_yolk) — golden yolk creature bulging over a whole thick cracked eggshell, two eyes on top, one hand waving, one holding a train ticket, and a small suitcase tied to the back.
import {limb, eye, hand} from 'parts'
import {sunlit, shaded} from 'kit'

const {sin, cos, PI} = Math

const SHELL_OUT = '#f4ebd4'
const SHELL_IN = '#d8ccb0'
const YOLK_DEEP = '#e67e18'
const YOLK_MID = '#f8a626'
const YOLK_TOP = '#ffca44'
const TICKET = '#f6f0dc'
const TICKET_BAND = '#2c8a7c'
const CASE_BROWN = '#7c4e32'
const CASE_BRASS = '#e2b646'
const ROPE = '#c8aa78'
const MOUTH = '#6e2e10'

export default b => {
  // 1. Whole 360-degree eggshell base with thick cracked jagged rim (compact depth <= 0.28m!)
  b.lathe([
    [0.0, 0.0],
    [0.14, 0.02],
    [0.19, 0.12],
    [0.2, 0.24],
    [0.175, 0.24],
    [0.15, 0.1],
    [0, 0.08],
  ], 0, 0, 0, {n: 12, s: [1.0, 1.0, 0.54], c: [SHELL_IN, SHELL_OUT]})
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2
    const rx = sin(a) * 0.184, rz = cos(a) * 0.092
    b.cyl(0.032, 0.072, rx, 0.265, rz, {r2: 0.008, n: 4, c: SHELL_OUT})
  }

  // 2. Plump golden-orange yolk body bulging right over the cracked rim (y = 0.18..0.59)
  b.lathe([
    [0.15, 0.18],
    [0.22, 0.3],
    [0.235, 0.42],
    [0.19, 0.54],
    [0.1, 0.59],
    [0, 0.6],
  ], 0, 0, -0.005, {n: 12, s: [1.02, 1.0, 0.48], c: [YOLK_DEEP, YOLK_TOP]})

  // 3. Two joyful eyes perched on top of the yolk & happy little smile on front (-z)
  for (const s of [-1, 1]) {
    eye(b, s * 0.088, 0.56, -0.082, 0.048, {iris: '#2c1e14', turn: s * 0.2})
  }
  b.box(0.052, 0.022, 0.016, 0, 0.46, -0.114, {c: MOUTH})

  // 4. Right arm (+x) waving cheerfully (total height <= 0.69m!)
  limb(b, [
    [0.18, 0.44, -0.01],
    [0.27, 0.52, -0.02],
    [0.31, 0.6, -0.02],
  ], [0.036, 0.03, 0.026], {n: 6, c: [YOLK_MID, YOLK_TOP]})
  hand(b, 0.31, 0.6, -0.02, 1, {s: 0.68, c: YOLK_TOP, curl: 0.15, rz: 2.6})

  // 5. Left arm (-x) holding out a crisp train ticket!
  limb(b, [
    [-0.18, 0.42, -0.01],
    [-0.27, 0.38, -0.03],
    [-0.31, 0.42, -0.05],
  ], [0.036, 0.03, 0.026], {n: 6, c: [YOLK_MID, YOLK_TOP]})
  hand(b, -0.31, 0.42, -0.05, -1, {s: 0.68, c: YOLK_TOP, curl: 0.45})
  b.box(0.085, 0.12, 0.012, -0.33, 0.47, -0.072, {ry: 0.2, rz: 0.14, c: TICKET})
  b.box(0.087, 0.028, 0.014, -0.33, 0.49, -0.072, {ry: 0.2, rz: 0.14, c: TICKET_BAND})

  // 6. Small brown leather suitcase tied snugly to the back (+z) of the egg shell!
  b.ring(0.185, 0.011, 0, 0.16, 0, {n: 12, m: 3, rx: PI / 2, s: [1.0, 0.5, 1.0], c: ROPE})
  b.chamfer(0.22, 0.14, 0.048, 0, 0.16, 0.092, {r: 0.01, c: [shaded(CASE_BROWN, 0.14), CASE_BROWN]})
  b.box(0.07, 0.03, 0.018, 0, 0.24, 0.092, {c: CASE_BRASS})
  for (const sx of [-0.06, 0.06]) {
    b.box(0.022, 0.145, 0.052, sx, 0.16, 0.092, {c: CASE_BRASS})
  }
}
