// Grin Theatre — the six heavy-lidded eyes that watch the hall (3 on each side of the mouth).
// Real 0.36 m eyeballs with veined cream sclera, 3-ring amber/orange/dark-red irises, upright slit pupils,
// clear glass domes, thick cast-brass petal lids with rolled lips/rivets/curls, and living tick() animation.
import {Set3, T, ball} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD} from './looks.mjs'
import {
  buildLidShell,
  buildLidTrim,
  buildEyeHousing,
  buildEyeVeins,
  buildIrisCap,
  buildCorneaDome,
  makeIrisMaterial,
} from './eyes/shapes.mjs'

export const ready = true

const SCLERA = {a: '#f7ebd4', b: '#c2a08c', c: '#ffffff'}
const VEIN = {a: '#a61c26', b: '#4a0810', c: '#d03e46', wear: 0.1}
const CORNEA = {a: '#eaf4f8', b: '#9ab4c0', c: '#ffffff', k: [0.07]}

// Six eyes flanking the mouth arch, tilted so outer corners point away from the mouth.
// Base gaze (gx, gy) aims inward toward the stage at t = 0 matching target.webp.
const EYES = [
  // Left side (outer-left corner tilts slightly down-left away from mouth)
  {id: 'L0', at: [-3.72, 4.94, -9.96], rotZ: 0.14, rotY: 0.10, gx: 0.46, gy: -0.04, sleepy: false, seed: 1},
  {id: 'L1', at: [-4.68, 3.60, -9.96], rotZ: 0.04, rotY: 0.12, gx: 0.48, gy: -0.02, sleepy: false, seed: 2},
  {id: 'L2', at: [-5.10, 2.08, -9.96], rotZ: 0.06, rotY: 0.14, gx: 0.44, gy: 0.02, sleepy: false, seed: 3},
  // Right side (outer-right corner tilts slightly down-right away from mouth)
  {id: 'R0', at: [4.46, 4.76, -9.96], rotZ: -0.14, rotY: -0.10, gx: -0.44, gy: -0.04, sleepy: false, seed: 4},
  {id: 'R1', at: [5.48, 3.56, -9.96], rotZ: -0.06, rotY: -0.12, gx: -0.46, gy: -0.02, sleepy: false, seed: 5},
  // Lower-right eye is sleepy: upper lid hangs noticeably lower and is mended with a screw
  {id: 'R2', at: [5.96, 2.08, -9.96], rotZ: -0.05, rotY: -0.14, gx: -0.40, gy: 0.00, sleepy: true, seed: 6},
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
  const irisGeo = buildIrisCap(0.369, 0.53)

  const irisParts = []
  const lidParts = []

  for (let i = 0; i < EYES.length; i++) {
    const e = EYES[i]
    const turn = [0, e.rotY, e.rotZ]
    const baseSleep = e.sleepy ? 0.28 : 0.0

    // 1. Static eyeball sclera: true 0.36 m radius ball + recessed almond corner sclera fill
    s.add('eye', ball(0.36, 2), {at: e.at, turn, smooth: 80, ...SCLERA})
    const cornerFill = ball(0.355, 1)
    cornerFill.scale(1.36, 0.95, 0.82)
    s.add('eye', cornerFill, {at: e.at, turn, smooth: 80, ...SCLERA})

    // 2. Static fine crimson veins hugging the outer sides of the 0.36 m eyeball
    for (const v of buildEyeVeins(0.366, 1.0, e.seed)) {
      s.add('enamel', v, {at: e.at, turn, smooth: 60, ...VEIN})
    }

    // 3. Static clear wet glass cornea dome
    s.add('glass', buildCorneaDome(0.375, 1.04), {at: e.at, turn, smooth: 80, ...CORNEA})

    // 4. Static lower cast-brass petal lid (lighter than upper lid) + rolled lip + rivets + curls
    const lowerShell = buildLidShell({
      rInner: 0.382,
      thickness: 0.050,
      latArch: 0.54,
      bandWidth: 0.54,
      lonSpan: 1.44,
      lonSegs: 14,
      latSegs: 4,
      xScale: 1.56,
      yScale: 1.14,
      upper: false,
    })
    s.add('brass', lowerShell, {at: e.at, turn, smooth: 50, ...GOLD})

    const lowerTrim = buildLidTrim({
      r: 0.422,
      latArch: 0.54,
      bandWidth: 0.54,
      lonSpan: 1.42,
      xScale: 1.56,
      yScale: 1.14,
      lipRadius: 0.034,
      rivetCount: 3,
      upper: false,
      mended: false,
    })
    for (const g of lowerTrim.geoms) s.add('brass', g, {at: e.at, turn, smooth: 50, ...GOLD})

    // 5. Static back housing bowl + corner hinges + dark recessed corner pockets
    const housing = buildEyeHousing({r: 0.435, xScale: 1.56, yScale: 1.14})
    for (const g of housing.gold) s.add('brass', g, {at: e.at, turn, smooth: 50, ...GOLD})
    for (const g of housing.dark) s.add('brass', g, {at: e.at, turn, smooth: 40, ...DARK_GOLD})

    // 6. Moving upper cast-brass petal lid (heavier, slightly hooded over the top of the iris)
    const lidName = `lid_${e.id}`
    const lidPart = s.part(lidName, e.at)
    const upperShell = buildLidShell({
      rInner: 0.382,
      thickness: 0.060,
      latArch: 0.58,
      bandWidth: 0.82,
      lonSpan: 1.44,
      lonSegs: 14,
      latSegs: 4,
      xScale: 1.56,
      yScale: 1.14,
      upper: true,
    })
    s.add('brass', upperShell, {into: lidName, smooth: 50, ...GOLD})

    const upperTrim = buildLidTrim({
      r: 0.428,
      latArch: 0.58,
      bandWidth: 0.82,
      lonSpan: 1.42,
      xScale: 1.56,
      yScale: 1.14,
      lipRadius: 0.044,
      rivetCount: 4,
      upper: true,
      mended: e.sleepy,
    })
    for (const g of upperTrim.geoms) s.add('brass', g, {into: lidName, smooth: 50, ...GOLD})
    for (const g of upperTrim.darkGeoms) s.add('brass', g, {into: lidName, smooth: 50, ...GOLD})

    lidPart.rotation.order = 'ZYX'
    lidPart.rotation.set(baseSleep, e.rotY, e.rotZ)
    lidParts.push({part: lidPart, spec: e, baseSleep})

    // 7. Moving iris + upright slit pupil as its own part (1 mesh per eye -> 6 meshes total)
    const irisPart = s.part(`iris_${e.id}`, e.at)
    const irisMesh = new T.Mesh(irisGeo, irisMat)
    irisMesh.name = `irisMesh_${e.id}`
    // Slight horizontal offset along the sclera surface when gazing inward
    irisPart.add(irisMesh)
    irisPart.rotation.order = 'YXZ'
    irisPart.rotation.set(e.gy, e.rotY + e.gx, 0)
    irisParts.push({part: irisPart, spec: e})
  }

  const group = s.finish()

  const tick = t => {
    const leadX = gazeStep(t, 4.2, 0.7, 0.22)
    const leadY = gazeStep(t, 5.1, 1.9, 0.11)
    const followX = gazeStep(Math.max(0, t - 0.35), 4.2, 0.7, 0.22)
    const followY = gazeStep(Math.max(0, t - 0.35), 5.1, 1.9, 0.11)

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
        dx = gazeStep(t, 3.6 + i * 0.65, i * 2.1, 0.20)
        dy = gazeStep(t, 4.5 + i * 0.55, i * 1.3 + 0.5, 0.10)
      }

      iris.rotation.set(e.gy + dy, e.rotY + e.gx + dx, 0)

      let blink = 0
      if (i === 1) blink = blinkPulse(t, 7.2, 2.4, 1.35) * 0.68
      else if (i === 5) blink = blinkPulse(t, 9.5, 4.8, 1.65) * 0.45
      else if (i === 2) blink = blinkPulse(t, 11.4, 7.0, 0.95) * 0.62

      lid.rotation.set(baseSleep + blink + dy * 0.35, e.rotY, e.rotZ)
    }
  }

  return {group, tick}
}
