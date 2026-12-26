// Set 14 · Chrysalis (station_chrysalis) — tall traveller in a spirally ribbed jade chrysalis coat, dark gold-trimmed collar, real shy alien head peeking out, laced boots, and folded relief wings at the back.
import {limb, eye, shoe} from 'parts'
import {sunlit, shaded} from 'kit'

const {sin, cos, PI} = Math

const COAT_BASE = '#92cc5c'
const COAT_LIGHT = '#b8e87c'
const COAT_RIB = '#6ea842'
const COLLAR_DARK = '#2a2238'
const COLLAR_TRIM = '#e89838'
const SKIN = '#a6d878'
const SKIN_LIGHT = '#c4ec98'
const BOOT_DARK = '#322640'
const LACE = '#f2e8cc'
const WING_RELIEF = '#c8f09c'
const MOUTH = '#3a4a2c'

export default b => {
  // 1. Tall laced dark-plum boots resting cleanly on y = 0..0.64m
  for (const s of [-1, 1]) {
    const lx = s * 0.115
    shoe(b, lx, 0, -0.02, {s: 0.95, c: BOOT_DARK, sole: '#1c1426', cuff: COLLAR_TRIM, turn: -s * 0.12})
    b.cyl(0.068, 0.56, lx, 0.34, 0.01, {r2: 0.075, n: 8, c: BOOT_DARK})
    // Crisscross cream boot laces climbing up the front (-z) of each boot!
    for (let i = 0; i < 4; i++) {
      const ly = 0.18 + i * 0.095
      b.box(0.075, 0.014, 0.016, lx, ly, -0.06, {rz: 0.45, c: LACE})
      b.box(0.075, 0.014, 0.016, lx, ly, -0.06, {rz: -0.45, c: LACE})
    }
  }

  // 2. Tall jade chrysalis coat with ribbed segments that spiral gracefully upward (y = 0.56..1.50m)
  const segs = 7
  for (let i = 0; i < segs; i++) {
    const t = i / (segs - 1)
    const y0 = 0.56 + t * 0.86
    const h = 0.17
    const r = 0.16 + sin(t * PI * 0.85 + 0.15) * 0.165 // classic spindle chrysalis silhouette!
    const tilt = 0.11 // gentle spiral cant
    const yaw = i * 0.42
    b.at(0, y0, 0, yaw, () => {
      b.lathe([
        [r * 0.86, 0],
        [r * 1.03, h * 0.5],
        [r * 0.9, h],
        [0, h + 0.01],
      ], 0, 0, 0, {
        n: 10,
        rx: tilt,
        s: [1.0, 1.0, 0.84],
        c: i % 2 === 0 ? [COAT_RIB, COAT_LIGHT] : [COAT_BASE, sunlit(COAT_LIGHT, 0.06)],
      })
    })
  }

  // 3. Faint folded chrysalis wing shapes sculpted in relief along the back (+z)!
  for (const s of [-1, 1]) {
    b.at(s * 0.11, 1.12, 0.21, -s * 0.24, () => {
      b.chamfer(0.15, 0.52, 0.04, 0, 0, 0, {r: 0.016, rx: 0.06, rz: s * 0.12, c: [COAT_RIB, WING_RELIEF]})
      b.chamfer(0.11, 0.34, 0.032, s * 0.02, -0.14, 0.022, {r: 0.012, rx: 0.06, rz: s * 0.16, c: WING_RELIEF})
    })
  }

  // 4. High flared dark plum collar with warm amber-gold trim (y = 1.46..1.74m)
  b.lathe([
    [0.24, 1.46],
    [0.19, 1.56],
    [0.25, 1.72],
    [0.21, 1.74],
    [0.14, 1.62],
  ], 0, 0, 0.02, {n: 12, c: [COLLAR_DARK, sunlit(COLLAR_DARK, 0.08)]})
  b.ring(0.245, 0.018, 0, 1.72, 0.02, {n: 12, m: 4, rx: PI / 2, c: COLLAR_TRIM})
  b.ring(0.24, 0.016, 0, 1.47, 0.02, {n: 12, m: 4, rx: PI / 2, c: COLLAR_TRIM})

  // 5. Real sculpted alien head with a shy gentle face peeking out above the collar (y = 1.66..2.02m)!
  b.lathe([
    [0.0, 1.66],
    [0.11, 1.72],
    [0.145, 1.84],
    [0.12, 1.96],
    [0, 2.0],
  ], 0, 0, -0.03, {n: 10, s: [0.95, 1.0, 1.06], c: [SKIN, SKIN_LIGHT]})
  // Shy slightly-lidded eyes peeking out over the high collar!
  for (const s of [-1, 1]) {
    eye(b, s * 0.062, 1.85, -0.155, 0.036, {iris: '#2e4a38', lid: 0.25, turn: s * 0.2})
    // Delicate curled feeler antennae rising gently behind the brow
    limb(b, [
      [s * 0.06, 1.94, -0.02],
      [s * 0.11, 2.02, 0.02],
      [s * 0.14, 1.98, 0.06],
    ], [0.014, 0.01, 0.012], {n: 4, c: SKIN_LIGHT})
  }
  b.box(0.036, 0.012, 0.014, 0, 1.77, -0.155, {c: MOUTH})
}
