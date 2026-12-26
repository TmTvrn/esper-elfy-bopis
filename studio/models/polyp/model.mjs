import {limb, eye} from 'parts'
import {PI, tau, sin, cos} from 'kit'

const CORAL = '#f07072'
const CORAL_HI = '#ff9c94'
const CORAL_SH = '#c74c52'
const TIP = '#ffe0d9'
const SHELL = '#f0e6d2'
const SHELL_SH = '#cfc2ab'
const KELP = '#6d8528'
const KELP_HI = '#91ad3b'
const CLASP = '#2a2e38'
const EYE_O = '#ff981a'
const BUBBLE = '#cceeff'

export default b => {
  // Wide ruffled coral bell-skirt standing solidly on y = 0 (y: 0.0..0.52)
  b.lathe([
    [0.0, 0.0],
    [0.28, 0.0],
    [0.34, 0.08],
    [0.33, 0.22],
    [0.25, 0.38],
    [0.18, 0.52],
    [0.19, 0.68],
    [0.16, 0.78],
    [0.0, 0.79],
  ], 0, 0, 0, {n: 12, c: [CORAL_SH, CORAL_HI]})

  // Eight sculpted coral skirt ruffle lobes + draping olive kelp seaweed fringe around hem
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    const rx = sin(a) * 0.31, rz = -cos(a) * 0.31
    b.ball(0.095, rx, 0.09, rz, {c: i % 2 === 0 ? CORAL_HI : CORAL, detail: 0, s: [0.95, 1.0, 0.95]})
    limb(b, [
      [sin(a) * 0.34, 0.22, -cos(a) * 0.34],
      [sin(a) * 0.36, 0.03, -cos(a) * 0.36],
    ], [0.024, 0.012], {n: 4, c: i % 2 === 0 ? KELP : KELP_HI})
  }

  // Twisted olive kelp belt around waist (y = 0.50) with dark oval shell clasp in front
  b.ring(0.195, 0.036, 0, 0.50, 0, {n: 12, m: 4, rx: PI / 2, c: [KELP, KELP_HI]})
  b.ball(0.048, 0.05, 0.50, -0.225, {c: CLASP, detail: 0, s: [1.3, 0.85, 0.65]})
  b.box(0.08, 0.014, 0.02, 0.05, 0.50, -0.252, {c: SHELL})

  // Necklace of 7 scalloped pearly cream shells draped around collar (front & back)
  for (let i = 0; i < 7; i++) {
    const a = -PI * 0.85 + (i * PI * 1.7) / 6
    const sx = sin(a) * 0.195, sz = -cos(a) * 0.195
    b.at(sx, 0.72, sz, -a, () => {
      b.ball(0.054, 0, 0, 0, {c: i % 2 === 0 ? SHELL : SHELL_SH, detail: 0, s: [1.05, 1.15, 0.42]})
    })
  }
  b.ring(0.175, 0.015, 0, 0.77, 0, {n: 10, m: 4, rx: PI / 2, c: KELP_HI})

  // Coral chalice head (y: 0.78..1.05)
  b.lathe([
    [0.0, 0.76],
    [0.14, 0.79],
    [0.19, 0.88],
    [0.205, 0.98],
    [0.195, 1.05],
    [0.14, 1.05],
    [0.11, 0.98],
    [0.0, 0.97],
  ], 0, 0, 0, {n: 10, c: [CORAL_SH, CORAL_HI]})

  // Crown of 10 soft wavy pink-to-white tube fingers ringing the top of the coral chalice!
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10
    const r0 = 0.175
    const lean = 0.095 + (i % 2) * 0.035
    const h = 0.15 + (i % 3) * 0.035
    limb(b, [
      [sin(a) * r0, 1.03, -cos(a) * r0],
      [sin(a) * (r0 + lean * 0.55), 1.03 + h * 0.65, -cos(a) * (r0 + lean * 0.55)],
      [sin(a) * (r0 + lean), 1.03 + h, -cos(a) * (r0 + lean)],
    ], [0.022, 0.017, 0.009], {n: 4, c: [CORAL_HI, TIP]})
  }

  // Cute bright orange eyes & puckered polyp O-mouth blowing bubbles!
  for (const s of [-1, 1]) {
    eye(b, s * 0.088, 0.935, -0.188, 0.032, {iris: EYE_O, turn: -s * 0.36, look: [0.1, 0.1]})
  }
  b.ring(0.036, 0.018, 0.01, 0.875, -0.205, {n: 8, m: 4, c: CORAL_HI})
  b.ball(0.024, 0.01, 0.875, -0.195, {c: CORAL_SH, detail: 0})

  // Chain of graduated clear glass bubbles rising from mouth into ONE BIG ringed bubble!
  const bubbles = [
    [0.05, 0.90, -0.23, 0.024, 0],
    [0.10, 0.94, -0.24, 0.036, 0],
    [0.17, 0.99, -0.24, 0.052, 0],
    [0.26, 1.05, -0.23, 0.072, 0],
    [0.37, 1.12, -0.21, 0.115, 1],
  ]
  for (const [bx, by, bz, br, det] of bubbles) {
    b.ball(br, bx, by, bz, {c: BUBBLE, glass: true, detail: det})
  }
  b.ring(0.118, 0.014, 0.37, 1.12, -0.21, {n: 10, m: 4, rx: 0.7, ry: 0.5, c: CORAL_HI})

  // Two coral arms branching into dual anemone-bud hands with shell cuffs and waving tube fingers!
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.16, 0.68, 0.0],
      [s * 0.28, 0.64, -0.02],
      [s * 0.34, 0.72, -0.04],
    ], [0.058, 0.050, 0.046], {n: 5, c: [CORAL_SH, CORAL]})
    const buds = [
      [s * 0.39, 0.82, -0.04],
      [s * 0.30, 0.83, -0.06],
    ]
    for (const [bx, by, bz] of buds) {
      limb(b, [[s * 0.34, 0.72, -0.04], [bx, by, bz]], [0.036, 0.034], {n: 5, c: CORAL})
      b.ring(0.038, 0.014, bx, by, bz, {n: 6, m: 4, rx: PI / 2, c: SHELL_SH})
      for (const f of [-1, 1]) {
        limb(b, [
          [bx, by + 0.01, bz],
          [bx + s * 0.03 + f * 0.024, by + 0.088, bz + f * 0.018],
        ], [0.014, 0.006], {n: 4, c: [CORAL_HI, TIP]})
      }
    }
  }
}
