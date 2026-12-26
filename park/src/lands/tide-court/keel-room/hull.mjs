// Massive suspended hull & glowing brass keel ribs of the Sixth Boat arching overhead across
// Tide Court's entrance (local z = -7.2..+8.6), with lapped copper/patina strakes, glowing
// aquamarine keel guide seam, sweeping cradle ribs, and the soaring prow with the Sixth Lantern.
import {Set3, T, V, block, turned, tube, ball, ring, PI} from '../../../style/pbr/kit.mjs'
import {
  AQUA_GLOW, BRASS, GOLD_TRIM, HULL_BRONZE, HULL_COPPER, HULL_PATINA,
  KEEL_TIMBER, LANTERN_WARM, RIB_TIMBER,
} from './looks.mjs'

export const ready = true
const {sin, cos, max, min, sqrt} = Math
const clamp = (v, a = 0, b = 1) => max(a, min(b, v))

// Hull curve in room-local z (-7.2 at south entrance to +8.6 at soaring prow over Tide Court)
const Z0 = -7.2, Z1 = 8.6, GUN = 5.95
export function keelY(z) {
  const t = clamp((z - 2.4) / (Z1 - 2.4))
  return 3.55 + 1.45 * t ** 2.1
}
export function hullBeam(z) {
  const t = clamp((z - 2.2) / (Z1 - 2.2))
  return 4.35 * sqrt(max(0.02, 1 - t ** 2.25))
}
export function hullPt(z, side, s, drop = 0) {
  const a = (s * PI) / 2
  const k = keelY(z)
  const B = hullBeam(z)
  const w = 0.18 + (B - 0.18) * sin(a)
  return [side * w, k + (GUN - k) * (1 - cos(a)) ** 0.92 - drop, z]
}

export function build() {
  const s = new Set3('hull')
  buildHullStrakes(s)
  buildKeelAndSeam(s)
  buildCradleRibs(s)
  buildProwAndSixthLantern(s)
  return {group: s.finish()}
}

function buildHullStrakes(s) {
  // Lapped copper, bronze, and verdigris patina hull strakes curving smoothly from keel to gunwale
  const zSteps = 12, sSteps = 7
  const zs = Array.from({length: zSteps + 1}, (_, i) => Z0 + (i / zSteps) * (Z1 - Z0))
  for (const side of [-1, 1]) {
    for (let j = 0; j < sSteps; j++) {
      const sA = j / sSteps, sB = (j + 1) / sSteps
      const sMid = (sA + sB) / 2
      for (let i = 0; i < zSteps; i++) {
        const zA = zs[i], zB = zs[i + 1], zMid = (zA + zB) / 2
        const p0 = hullPt(zMid, side, sA, 0.04)
        const p1 = hullPt(zMid, side, sB, 0)
        const q0 = hullPt(zA, side, sMid, 0.02)
        const q1 = hullPt(zB, side, sMid, 0.02)
        const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2
        const wCross = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + 0.08
        const lRun = Math.hypot(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]) + 0.06
        const roll = Math.atan2(p1[1] - p0[1], p1[0] - p0[0])
        const pitch = -Math.atan2(q1[1] - q0[1], q1[2] - q0[2])
        const yaw = Math.atan2(q1[0] - q0[0], q1[2] - q0[2])
        const pat = (i * 5 + j * 3 + (side > 0 ? 1 : 0)) % 7 === 0
        const mat = pat ? HULL_PATINA : (i + j) % 2 ? HULL_COPPER : HULL_BRONZE
        s.add('brass', block(wCross, 0.09, lRun, 0.014), {
          at: [mx, my, zMid], turn: [pitch, yaw, roll], smooth: 28, ...mat,
        })
      }
      // Glowing aquamarine caulked seam accent running along strake #2 & #5!
      if (j === 2 || j === 5) {
        const seamPts = zs.map(z => hullPt(z, side, sA, 0.075))
        s.add('lamp', tube(seamPts, 0.024, {n: 6, steps: 26}), {smooth: 45, ...AQUA_GLOW})
      }
    }
    // Heavy brass gunwale rubbing-strake rail along the top edge
    const gunPts = zs.map(z => hullPt(z, side, 1.0, 0.02))
    s.add('brass', tube(gunPts, 0.11, {n: 8, steps: 26}), {smooth: 45, ...BRASS})
  }
}

function buildKeelAndSeam(s) {
  // Monumental dark mahogany keel spine, beveled brass keel shoe, and glowing aquamarine guide strip
  const zs = Array.from({length: 15}, (_, i) => Z0 + (i / 14) * (Z1 - Z0))
  const keelPts = zs.map(z => [0, keelY(z) - 0.02, z])
  const shoePts = zs.map(z => [0, keelY(z) - 0.18, z])
  const glowPts = zs.map(z => [0, keelY(z) - 0.25, z])
  s.add('wood', tube(keelPts, 0.22, {n: 8, steps: 32}), {smooth: 35, ...KEEL_TIMBER})
  s.add('brass', tube(shoePts, 0.13, {n: 8, steps: 32}), {smooth: 45, ...BRASS})
  s.add('lamp', tube(glowPts, 0.042, {n: 6, steps: 32}), {smooth: 45, ...AQUA_GLOW})

  // Brass keel-bolt bosses along the underside of the shoe
  for (let z = -6.0; z <= 7.2; z += 1.65) {
    s.add('brass', turned([[0.09, 0], [0.09, 0.06], [0, 0.08]], 8), {
      at: [0, keelY(z) - 0.28, z], turn: [PI, 0, 0], smooth: 35, ...GOLD_TRIM,
    })
  }
}

function buildCradleRibs(s) {
  // Five pairs of grand curved brass-and-timber cradle ribs arching from the pillars up to the keel
  const ribZs = [-4.2, -0.4, 3.4, 7.2]
  for (const rz of ribZs) {
    for (const side of [-1, 1]) {
      const pts = [
        [side * 4.15, 2.35, rz],
        [side * 4.18, 3.35, rz],
        hullPt(rz, side, 0.86, 0.12),
        hullPt(rz, side, 0.56, 0.12),
        hullPt(rz, side, 0.26, 0.12),
        [side * 0.16, keelY(rz) - 0.14, rz],
      ]
      s.add('wood', tube(pts, 0.13, {n: 8, steps: 22}), {smooth: 40, ...RIB_TIMBER})
      // Gleaming inlaid brass spine hugging the underside of every cradle rib
      const bPts = pts.map(([x, y, z]) => [x * 0.985, y - 0.11, z])
      s.add('brass', tube(bPts, 0.048, {n: 8, steps: 22}), {smooth: 45, ...GOLD_TRIM})
      // Brass knee-clasp bracket where rib meets the keel
      s.add('brass', block(0.24, 0.22, 0.34, 0.03), {
        at: [side * 0.24, keelY(rz) - 0.1, rz], smooth: 35, ...BRASS,
      })
    }
  }
}

function buildProwAndSixthLantern(s) {
  // Soaring curved brass stempost & twin gilded scroll flourishes at the prow (z = Z1 = 8.6)
  const k = keelY(Z1)
  const stemPts = [
    [0, k - 0.12, Z1 - 0.25],
    [0, k + 0.35, Z1 + 0.25],
    [0, GUN - 0.15, Z1 + 0.55],
    [0, GUN + 0.45, Z1 + 0.15],
  ]
  s.add('brass', tube(stemPts, 0.15, {n: 10, steps: 18}), {smooth: 45, ...GOLD_TRIM})

  // Twin sweeping brass scroll volutes flanking the prow
  for (const side of [-1, 1]) {
    const scroll = [
      [side * 0.18, k + 0.1, Z1 - 0.1],
      [side * 0.65, k - 0.05, Z1 - 0.05],
      [side * 0.92, k + 0.35, Z1 - 0.25],
      [side * 0.72, k + 0.72, Z1 - 0.42],
      [side * 0.42, k + 0.52, Z1 - 0.35],
    ]
    s.add('brass', tube(scroll, 0.055, {n: 8, steps: 18}), {smooth: 45, ...BRASS})
  }

  // Radiant Sixth Lantern figurehead suspended from the prow scroll!
  const lx = 0, ly = k + 0.12, lz = Z1 + 0.36
  s.add('brass', tube([[0, k + 0.65, Z1 + 0.32], [lx, ly + 0.42, lz]], 0.025, {n: 8}), {smooth: 45, ...GOLD_TRIM})
  s.add('brass', turned([[0.32, 0], [0.22, 0.16], [0.09, 0.32], [0, 0.38]], 10), {at: [lx, ly + 0.16, lz], smooth: 40, ...GOLD_TRIM})
  s.add('lamp', ball(0.25, 2).scale(0.95, 1.28, 0.95), {at: [lx, ly - 0.08, lz], smooth: 55, ...LANTERN_WARM})
  s.add('brass', ring(0.29, 0.024, {n: 16, m: 6}), {at: [lx, ly - 0.08, lz], turn: [PI / 2, 0, 0], smooth: 45, ...BRASS})
  s.add('brass', turned([[0.2, 0], [0.09, -0.2], [0, -0.3]], 10), {at: [lx, ly - 0.34, lz], smooth: 40, ...GOLD_TRIM})
}
