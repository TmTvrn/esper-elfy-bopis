// Set 26 · Capsule dock (ways_dock) — dark-green platform with striped floor edges, violet-footed posts with warm globe lamps, curved docking cradle with 3 padded hooks, and silver guide rail with center stop.
import {limb} from 'parts'
import {sunlit, shaded} from 'kit'

const {PI} = Math

const GREEN_DARK = '#1b645c'
const GREEN_DEEP = '#134a44'
const VIOLET_FOOT = '#56406e'
const VIOLET_PAD = '#3a2b4c'
const SILVER = '#cfd6dc'
const SILVER_DARK = '#8b96a0'
const LAMP_WARM = '#ffefa8'
const STRIPE_GOLD = '#eab840'

export default b => {
  // 1. Low dark-green dock floor pad with striped gold-and-violet floor edges (y = 0..0.05)
  b.box(2.44, 0.045, 1.14, 0, 0.0225, 0.02, {c: [GREEN_DEEP, GREEN_DARK]})
  for (const sx of [-1.23, 1.23]) {
    for (let i = 0; i < 4; i++) {
      const sz = -0.38 + i * 0.27
      b.box(0.08, 0.055, 0.22, sx, 0.028, sz, {c: i % 2 === 0 ? STRIPE_GOLD : VIOLET_FOOT})
    }
  }
  // Striped rear threshold curb along +z
  for (let i = 0; i < 5; i++) {
    const sx = -0.96 + i * 0.48
    b.box(0.4, 0.055, 0.08, sx, 0.028, 0.55, {c: i % 2 === 0 ? STRIPE_GOLD : VIOLET_FOOT})
  }

  // 2. Two violet-footed dark-green/silver dock posts topped with warm globe lamps (z = -0.44, top at 1.31m!)
  const pz = -0.44
  for (const sx of [-1.18, 1.18]) {
    b.lathe([[0.12, 0.04], [0.11, 0.14], [0.075, 0.22], [0, 0.23]], sx, 0, pz, {n: 6, c: VIOLET_FOOT})
    b.cyl(0.048, 0.96, sx, 0.68, pz, {r2: 0.042, n: 6, c: [GREEN_DEEP, SILVER_DARK]})
    b.cyl(0.068, 0.04, sx, 1.16, pz, {n: 6, c: SILVER})
    b.ball(0.078, sx, 1.24, pz, {c: LAMP_WARM, glow: true, detail: 0})
  }

  // 3. Curved dark-green docking cradle sweeping between the posts (z curves slightly inward!)
  limb(b, [
    [-1.16, 0.62, pz],
    [-0.6, 0.58, pz + 0.09],
    [0.0, 0.56, pz + 0.12],
    [0.6, 0.58, pz + 0.09],
    [1.16, 0.62, pz],
  ], [0.085, 0.095, 0.1, 0.095, 0.085], {n: 6, c: [GREEN_DEEP, sunlit(GREEN_DARK, 0.08)]})

  // Three padded dark-violet capsule cradle hooks curving softly outward from the cradle!
  for (const hx of [-0.72, 0.0, 0.72]) {
    const hz = hx === 0 ? pz + 0.12 : pz + 0.08
    const hy = hx === 0 ? 0.56 : 0.58
    limb(b, [
      [hx, hy + 0.02, hz],
      [hx, hy - 0.1, hz - 0.11],
      [hx, hy - 0.06, hz - 0.19],
    ], [0.055, 0.06, 0.048], {n: 5, c: VIOLET_PAD})
    b.box(0.11, 0.04, 0.05, hx, hy + 0.06, hz + 0.05, {c: SILVER})
  }

  // 4. Upper silver guide rail spanning between posts with a chunky center bumper stop!
  b.cyl(0.028, 2.34, 0, 0.84, pz, {n: 6, rz: PI / 2, c: SILVER})
  b.box(0.24, 0.11, 0.12, 0, 0.84, pz, {c: [VIOLET_FOOT, STRIPE_GOLD]})
}
