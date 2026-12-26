// Grin Theatre — the six heavy-lidded eyes that watch the hall (3 on each side of the mouth).
// Wide 1.6x bulging warm-cream eyeballs with rosy corners filling the lids corner-to-corner,
// large glowing yellow-to-orange 3-ring irises with upright slit pupils, wet glass domes,
// double-rolled smooth cast-brass petal lids, and living tick() animation.
import {Set3, T} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD} from './looks.mjs'
import {
  buildLidShell,
  buildLidTrim,
  buildEyeHousing,
  buildScleraEllipsoid,
  buildCorneaDome,
  buildIrisCap,
  makeIrisMaterial,
} from './eyes/shapes.mjs'

export const ready = true

// Warm rosy-cream sclera that blushes softly rosy toward both corners (via eye shader nook/open)
const SCLERA = {a: '#f2cfa8', b: '#c4524a', c: '#ffffff', k: [1]}
const CORNEA = {a: '#eef6fa', b: '#9ab4c0', c: '#ffffff', k: [0.07]}

// Six eyes ~20% larger so each nearly kisses the crimson gum arch, tilted away from the mouth.
// Base gaze (gx, gy) aims inward toward the stage at t = 0 matching target.webp.
const EYES = [
  // Left side
  {id: 'L0', at: [-3.76, 4.92, -9.94], rotZ: 0.14, rotY: 0.10, gx: 0.22, gy: -0.02, sleepy: false},
  {id: 'L1', at: [-4.76, 3.60, -9.94], rotZ: 0.05, rotY: 0.12, gx: 0.24, gy: -0.01, sleepy: false},
  {id: 'L2', at: [-5.14, 2.10, -9.94], rotZ: 0.06, rotY: 0.14, gx: 0.20, gy: 0.01, sleepy: false},
  // Right side
  {id: 'R0', at: [4.56, 4.78, -9.94], rotZ: -0.14, rotY: -0.10, gx: -0.20, gy: -0.02, sleepy: false},
  {id: 'R1', at: [5.54, 3.56, -9.94], rotZ: -0.06, rotY: -0.12, gx: -0.22, gy: -0.01, sleepy: false},
  // Lower-right eye is sleepy: upper lid hangs noticeably lower and is mended with a screw
  {id: 'R2', at: [6.02, 2.10, -9.94], rotZ: -0.05, rotY: -0.14, gx: -0.20, gy: 0.00, sleepy: true},
]

function gazeStep(t, period, phase, amp) {
  if (t <= 0) return 0
  const ramp = Math.min(1, t / 0.4)
  const u = (t + phase) / period
  const cell = Math.floor(u)
  const frac = u - cell
  const s = Math.min(1, frac / 0.18)
  const ease = s * s * (3 - 2 * s)
  const val = k => Math.sin(k * 12.9898 + phase * 7.13) * amp
  return (val(cell) + (val(cell + 1) - val(cell)) * ease) * ramp
}

function blinkPulse(t, period, offset, dur = 1.1) {
  if (t <= 0) return 0
  const local = ((t + offset) % period + period) % period
  if (local > dur) return 0
  const u = local / dur
  return Math.sin(u * Math.PI) ** 2
}

export function build() {
  const s = new Set3('eyes')
  const irisMat = makeIrisMaterial()
  // Large 1.5x iris cap (R = 1.05 pivoted at local z = -0.70 so it glides smoothly over the 0.31-deep sclera)
  const irisGeo = buildIrisCap(1.05, 0.265)
  const scleraGeo = buildScleraEllipsoid({rx: 0.70, ry: 0.43, rz: 0.31})
  const corneaGeo = buildCorneaDome({rx: 0.72, ry: 0.45, rz: 0.37})

  const irisParts = []
  const lidParts = []

  for (let i = 0; i < EYES.length; i++) {
    const e = EYES[i]
    const turn = [0, e.rotY, e.rotZ]
    const baseSleep = e.sleepy ? 0.26 : 0.0

    // 1. Wide 1.6x bulging almond sclera filling the lids from corner to corner (warm cream + rosy corners)
    s.add('eye', scleraGeo, {at: e.at, turn, smooth: 80, ...SCLERA})

    // 2. Clear wet glass cornea dome over the almond eyeball
    s.add('glass', corneaGeo, {at: e.at, turn, smooth: 80, ...CORNEA})

    // 3. Static lower cast-brass petal lid with two smooth rolled folds (inner thin lip + outer thick fold)
    const lowerShell = buildLidShell({
      rx: 0.72,
      ry: 0.45,
      rz: 0.36,
      thickness: 0.052,
      latArch: 0.56,
      bandWidth: 0.54,
      lonSpan: 1.44,
      lonSegs: 20,
      latSegs: 4,
      upper: false,
    })
    s.add('brass', lowerShell, {at: e.at, turn, smooth: 40, ...GOLD})

    const lowerTrim = buildLidTrim({
      rx: 0.75,
      ry: 0.48,
      rz: 0.39,
      latArch: 0.56,
      bandWidth: 0.54,
      lonSpan: 1.44,
      innerLipRadius: 0.032,
      outerFoldRadius: 0.056,
      rivetCount: 3,
      upper: false,
      mended: false,
    })
    for (const g of lowerTrim) s.add('brass', g, {at: e.at, turn, smooth: 40, ...GOLD})

    // 4. Static back housing bowl + corner hinges
    const housing = buildEyeHousing({rx: 0.75, ry: 0.48, rz: 0.39})
    for (const g of housing.gold) s.add('brass', g, {at: e.at, turn, smooth: 40, ...GOLD})
    for (const g of housing.dark) s.add('brass', g, {at: e.at, turn, smooth: 40, ...DARK_GOLD})

    // 5. Moving upper cast-brass petal lid (heavier, double-rolled folds, smooth: 40)
    const lidName = `lid_${e.id}`
    const lidPart = s.part(lidName, e.at)
    const upperShell = buildLidShell({
      rx: 0.72,
      ry: 0.45,
      rz: 0.36,
      thickness: 0.060,
      latArch: 0.62,
      bandWidth: 0.76,
      lonSpan: 1.44,
      lonSegs: 20,
      latSegs: 4,
      upper: true,
    })
    s.add('brass', upperShell, {into: lidName, smooth: 40, ...GOLD})

    const upperTrim = buildLidTrim({
      rx: 0.75,
      ry: 0.48,
      rz: 0.39,
      latArch: 0.62,
      bandWidth: 0.76,
      lonSpan: 1.44,
      innerLipRadius: 0.038,
      outerFoldRadius: 0.070,
      rivetCount: 4,
      upper: true,
      mended: e.sleepy,
    })
    for (const g of upperTrim) s.add('brass', g, {into: lidName, smooth: 40, ...GOLD})

    lidPart.rotation.order = 'ZYX'
    lidPart.rotation.set(baseSleep, e.rotY, e.rotZ)
    lidParts.push({part: lidPart, spec: e, baseSleep})

    // 6. Moving glowing iris + upright slit pupil pivoting smoothly around (0, 0, -0.70) behind eye center
    const pivotZ = -0.70
    const pivotAt = [
      e.at[0] + Math.sin(e.rotY) * pivotZ,
      e.at[1],
      e.at[2] + Math.cos(e.rotY) * pivotZ,
    ]
    const irisPart = s.part(`iris_${e.id}`, pivotAt)
    const irisMesh = new T.Mesh(irisGeo, irisMat)
    irisMesh.name = `irisMesh_${e.id}`
    irisPart.add(irisMesh)
    irisPart.rotation.order = 'YXZ'
    irisPart.rotation.set(e.gy, e.rotY + e.gx, 0)
    irisParts.push({part: irisPart, spec: e})
  }

  const group = s.finish()

  const tick = t => {
    const leadX = gazeStep(t, 4.2, 0.7, 0.14)
    const leadY = gazeStep(t, 5.1, 1.9, 0.06)
    const followX = gazeStep(Math.max(0, t - 0.35), 4.2, 0.7, 0.14)
    const followY = gazeStep(Math.max(0, t - 0.35), 5.1, 1.9, 0.06)

    for (let i = 0; i < EYES.length; i++) {
      const {part: iris, spec: e} = irisParts[i]
      const {part: lid, baseSleep} = lidParts[i]

      let dx = 0
      let dy = 0
      if (i === 0) {
        dx = leadX
        dy = leadY
      } else if (i === 3) {
        dx = followX
        dy = followY
      } else {
        dx = gazeStep(t, 3.6 + i * 0.65, i * 2.1, 0.13)
        dy = gazeStep(t, 4.5 + i * 0.55, i * 1.3 + 0.5, 0.05)
      }

      iris.rotation.set(e.gy + dy, e.rotY + e.gx + dx, 0)

      let blink = 0
      if (i === 1) blink = blinkPulse(t, 7.2, 2.4, 1.35) * 0.68
      else if (i === 5) blink = blinkPulse(t, 9.5, 4.8, 1.65) * 0.48
      else if (i === 2) blink = blinkPulse(t, 11.4, 7.0, 0.95) * 0.62

      lid.rotation.set(baseSleep + blink + dy * 0.45, e.rotY, e.rotZ)
    }
  }

  return {group, tick}
}
