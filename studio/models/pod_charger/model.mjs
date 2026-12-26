// Set 26 · Pod charger — sleeping seed-pod body in dark green on a violet foot, set-in glowing screen, silver holster & weighted hanging hose, warm top lamp, and silver spine seam on back.
import {loft, limb} from 'parts'
import {sunlit, shaded} from 'kit'

const GREEN_DARK = '#1b645c'
const GREEN_DEEP = '#134a44'
const VIOLET_FOOT = '#56406e'
const VIOLET_MID = '#705888'
const SILVER = '#cfd6dc'
const SILVER_DARK = '#8b96a0'
const LAMP_WARM = '#ffefa8'
const SCREEN_GLOW = '#78f2ff'
const BEZEL_DARK = '#24303a'
const HOSE_DARK = '#342c44'

export default b => {
  // 1. Sculpted violet foot plinth resting cleanly on y = 0
  b.chamfer(0.58, 0.12, 0.44, 0, 0.06, 0, {r: 0.03, c: [VIOLET_FOOT, VIOLET_MID]})

  // 2. Organic sleeping seed-pod body (solid oval-scaled lathe tapering softly at base & crown)
  b.lathe([
    [0.21, 0.1],
    [0.27, 0.48],
    [0.29, 0.98],
    [0.23, 1.32],
    [0.14, 1.48],
    [0, 1.5],
  ], 0, 0, 0, {n: 10, s: [1.0, 1.0, 0.74], c: [GREEN_DEEP, sunlit(GREEN_DARK, 0.08)]})

  // Designed back: sculpted silver spine rib & lower ventilation louvre
  b.box(0.055, 1.05, 0.04, 0, 0.78, 0.195, {c: SILVER_DARK})
  b.box(0.24, 0.04, 0.03, 0, 0.42, 0.19, {c: VIOLET_FOOT})
  b.box(0.24, 0.04, 0.03, 0, 0.34, 0.19, {c: VIOLET_FOOT})

  // 3. Set-in screen bezel, glowing cyan display & 3 indicator buttons on front (-z)
  b.box(0.32, 0.34, 0.05, 0, 1.02, -0.195, {c: SILVER})
  b.box(0.28, 0.3, 0.055, 0, 1.02, -0.2, {c: BEZEL_DARK})
  b.box(0.22, 0.16, 0.06, 0, 1.06, -0.202, {c: SCREEN_GLOW, glow: true})
  for (const [bx, col] of [[-0.07, '#64d884'], [0, LAMP_WARM], [0.07, '#ee7862']]) {
    b.box(0.045, 0.04, 0.062, bx, 0.93, -0.203, {c: col})
  }
  // Subtle silver front emblem diamond
  b.box(0.085, 0.085, 0.025, 0, 0.54, -0.2, {rz: Math.PI / 4, c: SILVER})

  // 4. Silver plug holster & weighted hanging hose on the right side (+x)
  b.cyl(0.072, 0.16, 0.28, 0.88, -0.06, {r2: 0.055, n: 6, rz: -0.35, c: SILVER})
  b.cyl(0.045, 0.1, 0.32, 0.95, -0.06, {n: 6, rz: -0.35, c: VIOLET_FOOT})
  // Heavy weighted cable hanging naturally down and looping back into the lower pod
  limb(b, [
    [0.27, 0.82, -0.06],
    [0.39, 0.56, -0.02],
    [0.41, 0.3, 0.02],
    [0.32, 0.22, 0.04],
    [0.22, 0.36, 0.04],
  ], [0.032, 0.032, 0.032, 0.032, 0.03], {n: 5, c: HOSE_DARK})

  // 5. Silver crown collar & glowing warm seed-cap lamp on top (top at ~1.65m!)
  b.cyl(0.14, 0.05, 0, 1.5, 0, {r2: 0.12, n: 8, c: SILVER})
  b.lathe([[0.11, 0], [0.1, 0.07], [0.05, 0.12], [0, 0.13]], 0, 1.52, 0, {n: 8, c: LAMP_WARM, glow: true})
}
