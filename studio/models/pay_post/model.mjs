// Set 26 · Pay post — same seed-pod family as pod_charger: violet bolted foot & stem, dark-green sculpted head, hooded glowing screen, card slot, round silver key, warm top lamp, and silver back rib.
import {sunlit, shaded} from 'kit'

const {sin, cos, PI} = Math

const GREEN_DARK = '#1b645c'
const GREEN_DEEP = '#134a44'
const VIOLET_FOOT = '#56406e'
const VIOLET_MID = '#705888'
const SILVER = '#cfd6dc'
const SILVER_DARK = '#8b96a0'
const LAMP_WARM = '#ffefa8'
const SCREEN_GLOW = '#78f2ff'
const SLOT_DARK = '#202832'

export default b => {
  // 1. Violet flanged foot + tapered stem with silver collar & 4 silver anchor bolts (y = 0..0.72)
  b.lathe([
    [0.23, 0.0],
    [0.23, 0.07],
    [0.13, 0.16],
    [0.11, 0.68],
    [0, 0.7],
  ], 0, 0, 0, {n: 8, c: [VIOLET_FOOT, VIOLET_MID]})
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * PI * 2 + PI / 4
    b.box(0.036, 0.025, 0.036, cos(a) * 0.228, 0.0625, sin(a) * 0.228, {c: SILVER})
  }
  b.cyl(0.135, 0.04, 0, 0.68, 0, {n: 6, c: SILVER})

  // 2. Dark-green seed-pod head (matching pod_charger family!) + designed silver spine on back
  b.lathe([
    [0.14, 0.7],
    [0.24, 0.82],
    [0.24, 1.18],
    [0.17, 1.35],
    [0, 1.38],
  ], 0, 0, 0, {n: 8, s: [1.0, 1.0, 0.8], c: [GREEN_DEEP, sunlit(GREEN_DARK, 0.08)]})
  b.box(0.05, 0.44, 0.035, 0, 1.04, 0.185, {c: SILVER_DARK})

  // 3. Protective silver hood overhanging the glowing cyan screen on front (-z)
  b.box(0.28, 0.035, 0.12, 0, 1.24, -0.22, {rx: 0.18, c: SILVER})
  b.box(0.028, 0.18, 0.09, -0.135, 1.14, -0.21, {c: SILVER_DARK})
  b.box(0.028, 0.18, 0.09, 0.135, 1.14, -0.21, {c: SILVER_DARK})
  b.box(0.22, 0.16, 0.04, 0, 1.13, -0.185, {c: SCREEN_GLOW, glow: true})

  // 4. Dark card slot, round silver key & ticket tray below the screen
  b.box(0.1, 0.035, 0.04, -0.06, 0.96, -0.19, {c: SLOT_DARK})
  b.cyl(0.042, 0.035, 0.075, 0.96, -0.195, {n: 6, rx: PI / 2, c: SILVER})
  b.box(0.16, 0.055, 0.055, 0, 0.84, -0.195, {c: SILVER_DARK})

  // 5. Warm glowing crown lamp on top (reaches y = 1.48m!)
  b.lathe([[0.095, 0], [0.08, 0.07], [0, 0.11]], 0, 1.37, 0, {n: 6, c: LAMP_WARM, glow: true})
}
