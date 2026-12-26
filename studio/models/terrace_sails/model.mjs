// Set 14 · Folded ear sails (terrace_sails) — lilac long-neck seated traveller with fan-folding back sail fins, calm elongated face, thin crossed legs, and a glowing drink in one hand.
import {limb, eye, hand} from 'parts'
import {sunlit, shaded} from 'kit'

const {sin, cos, PI} = Math

const LILAC = '#b678cc'
const LILAC_LIGHT = '#d29ce6'
const LILAC_DARK = '#864e9c'
const SAIL_PINK = '#ee8cb8'
const SAIL_RIB = '#7e3c78'
const CUP_DARK = '#2e5854'
const DRINK_LIME = '#b8f254'
const STRAW = '#58c8a4'
const MOUTH = '#442654'

export default b => {
  // 1. Seated slender lilac teardrop body (seat height ~0.34m, torso up to 0.72m)
  b.lathe([
    [0.0, 0.34],
    [0.14, 0.38],
    [0.18, 0.5],
    [0.14, 0.64],
    [0.07, 0.74],
    [0, 0.76],
  ], 0, 0, 0.04, {n: 10, s: [0.95, 1.0, 1.05], c: [LILAC_DARK, LILAC]})

  // 2. Thin graceful crossed legs reaching cleanly down to y = 0!
  // Left leg crossing over right knee down to the floor
  limb(b, [
    [-0.1, 0.4, 0.02],
    [-0.14, 0.44, -0.24],
    [0.08, 0.24, -0.32],
    [0.14, 0.02, -0.28],
  ], [0.044, 0.036, 0.028, 0.022], {n: 6, c: [LILAC_DARK, LILAC_LIGHT]})
  // Right leg underneath reaching to the floor
  limb(b, [
    [0.1, 0.4, 0.02],
    [0.14, 0.38, -0.22],
    [-0.04, 0.18, -0.28],
    [-0.12, 0.02, -0.24],
  ], [0.044, 0.036, 0.028, 0.022], {n: 6, c: [LILAC_DARK, LILAC]})

  // 3. Long graceful lilac neck & calm elongated alien head (y = 0.72..1.18)
  limb(b, [
    [0, 0.72, 0.04],
    [0, 0.9, 0.0],
    [0, 1.06, -0.04],
  ], [0.052, 0.038, 0.042], {n: 8, c: [LILAC, LILAC_LIGHT]})

  // Calm elongated face tilted gently forward
  b.at(0, 1.12, -0.07, 0, () => {
    b.ball(0.115, 0, 0, 0, {c: [LILAC, LILAC_LIGHT], s: [0.92, 0.85, 1.32], detail: 1})
    for (const s of [-1, 1]) {
      eye(b, s * 0.072, 0.02, -0.122, 0.042, {iris: '#342458', lid: 0.26, turn: s * 0.22})
    }
    b.box(0.042, 0.012, 0.015, 0, -0.035, -0.145, {c: MOUTH})
    // Folded ear-sail fins sweeping gracefully back from the temples!
    for (const s of [-1, 1]) {
      b.box(0.02, 0.12, 0.22, s * 0.09, 0.02, 0.12, {ry: s * 0.45, rz: -s * 0.2, c: [SAIL_RIB, SAIL_PINK]})
      b.box(0.016, 0.08, 0.18, s * 0.11, -0.04, 0.11, {ry: s * 0.55, rz: -s * 0.35, c: SAIL_PINK})
    }
  })

  // 4. Fan-folding sail fins running down the back (+z) like a pleated fan!
  for (let i = 0; i < 5; i++) {
    const t = i / 4
    const fy = 0.82 - t * 0.36
    const fz = 0.14 + sin(t * PI) * 0.1
    const spread = 0.32 + sin(t * PI) * 0.24
    for (const s of [-1, 1]) {
      b.box(0.018, 0.095, 0.26, s * 0.06, fy, fz + 0.08, {
        rx: 0.18 - t * 0.35,
        ry: s * spread,
        c: i % 2 === 0 ? SAIL_PINK : sunlit(SAIL_PINK, 0.1),
      })
      b.cyl(0.009, 0.26, s * 0.06, fy + 0.035, fz + 0.08, {n: 4, rx: PI / 2 + 0.18 - t * 0.35, ry: s * spread, c: SAIL_RIB})
    }
  }

  // 5. Slender arms: left arm resting on lap, right arm holding a glowing lime drink!
  limb(b, [
    [-0.14, 0.64, 0.02],
    [-0.22, 0.5, -0.1],
    [-0.14, 0.44, -0.22],
  ], [0.032, 0.026, 0.022], {n: 6, c: LILAC_LIGHT})
  hand(b, -0.14, 0.44, -0.22, -1, {s: 0.7, c: LILAC_LIGHT, curl: 0.4})

  limb(b, [
    [0.14, 0.64, 0.02],
    [0.24, 0.54, -0.12],
    [0.2, 0.62, -0.26],
  ], [0.032, 0.026, 0.022], {n: 6, c: LILAC_LIGHT})
  hand(b, 0.2, 0.62, -0.26, 1, {s: 0.7, c: LILAC_LIGHT, curl: 0.5})

  // Drink bowl/cup with glowing lime-green beverage & bent teal straw!
  const dx = 0.2, dy = 0.66, dz = -0.32
  b.lathe([[0.055, 0], [0.095, 0.04], [0.095, 0.08], [0, 0.08]], dx, dy, dz, {n: 8, c: CUP_DARK})
  b.ball(0.068, dx, dy + 0.08, dz, {c: DRINK_LIME, glow: true, s: [1.0, 0.6, 1.0], detail: 0})
  limb(b, [[dx, dy + 0.08, dz], [dx, dy + 0.22, dz], [dx - 0.06, dy + 0.24, dz + 0.06]], [0.012, 0.012, 0.012], {n: 4, c: STRAW})
}
