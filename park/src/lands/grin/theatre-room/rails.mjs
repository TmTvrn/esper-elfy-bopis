// Grin Theatre — golden upper bowed rails with ball joints & tassels, two pairs of meshing clockwork gears,
// lower dark iron pipe rail with clamps, pulleys, small bulbs and two large round bulbs,
// two 6-sided hanging brass lanterns, and dusty roof timber beams behind it all.
import {Set3, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {GOLD, IRON, BULB, WOOD} from './looks.mjs'
import {addGear, addLantern, addMiniTassel, addPulleyClamp} from './rails/parts.mjs'

export const ready = true

const DUSTY_WOOD = {...WOOD, a: '#8c6d52', b: '#4a3524', c: '#b89f82', wear: 0.72}

/** Sample a downward-sagging bow curve between two 3D points. */
function bowPoints(a, b, sag, n = 10) {
  return Array.from({length: n + 1}, (_, i) => {
    const t = i / n
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t - sag * Math.sin(t * PI),
      a[2] + (b[2] - a[2]) * t,
    ]
  })
}

/** Add a gold upper rail bow between `a` and `b` with ball joints, clamps, and hanging tassels. */
function addUpperBow(s, a, b, {sag = 0.56, tassels = 3, seed = 0} = {}) {
  const pts = bowPoints(a, b, sag, 10)
  s.add('brass', tube(pts, 0.068, {n: 8, steps: 14}), GOLD)

  // Ball joint + double clamp rings at both ends
  for (const p of [a, b]) {
    s.add('brass', ball(0.11, 2), {at: p, ...GOLD})
    s.add('brass', ring(0.088, 0.02, {n: 10, m: 5}), {at: p, turn: [0, PI / 2, 0], ...GOLD})
  }

  // Hanging gold tassels along the bow (every one slightly varied)
  for (let i = 0; i < tassels; i++) {
    const t = (i + 0.5) / tassels
    const tx = a[0] + (b[0] - a[0]) * t
    const ty = a[1] + (b[1] - a[1]) * t - sag * Math.sin(t * PI) - 0.055
    const tz = a[2] + (b[2] - a[2]) * t
    const drop = 0.24 + 0.09 * Math.sin(t * PI) + 0.03 * Math.sin(seed + i * 2.1)
    addMiniTassel(s, {topAt: [tx, ty, tz], drop, seed: seed + i * 1.7})
  }
}

/** Add a dark iron lower rail arc with gold clamps, pulleys, and warm small bulbs. */
function addLowerRail(s, a, b, {sag = 0.28, bulbs = 6, pulleys = 2} = {}) {
  const pts = bowPoints(a, b, sag, 12)
  // Dark iron pipe
  s.add('steel', tube(pts, 0.048, {n: 8, steps: 16}), IRON)

  // Gold end caps / clamps
  for (const p of [a, b]) {
    s.add('brass', ball(0.076, 2), {at: p, ...GOLD})
    s.add('brass', ring(0.062, 0.016, {n: 10, m: 5}), {at: p, turn: [0, PI / 2, 0], ...GOLD})
  }

  // Small warm bulbs in brass sockets along the pipe
  for (let i = 1; i <= bulbs; i++) {
    const t = i / (bulbs + 1)
    const bx = a[0] + (b[0] - a[0]) * t
    const by = a[1] + (b[1] - a[1]) * t - sag * Math.sin(t * PI)
    const bz = a[2] + (b[2] - a[2]) * t
    // Brass clamp socket
    s.add('brass', ring(0.054, 0.014, {n: 8, m: 4}), {at: [bx, by, bz], turn: [0, PI / 2, 0], ...GOLD})
    s.add('brass', turned([[0.0, 0], [0.042, 0], [0.034, 0.045], [0, 0.045]], 8), {
      at: [bx, by + 0.035, bz + 0.025],
      ...GOLD,
    })
    s.add('lamp', ball(0.056, 1), {at: [bx, by + 0.11, bz + 0.03], ...BULB})
  }

  // Gold clamps with pulleys & hooks underneath
  for (let i = 0; i < pulleys; i++) {
    const t = (i + 1) / (pulleys + 1)
    const px = a[0] + (b[0] - a[0]) * t
    const py = a[1] + (b[1] - a[1]) * t - sag * Math.sin(t * PI)
    const pz = a[2] + (b[2] - a[2]) * t
    addPulleyClamp(s, [px, py, pz])
  }
}

/** Add one large round warm bulb in an ornate brass socket at `at`. */
function addLargeBulb(s, at) {
  const [x, y, z] = at
  const sock = turned(
    [
      [0.0, -0.14],
      [0.075, -0.14],
      [0.095, -0.09],
      [0.082, -0.04],
      [0.105, -0.01],
      [0.0, -0.01],
    ],
    12,
  )
  s.add('brass', sock, {at: [x, y, z], ...GOLD})
  s.add('lamp', ball(0.145, 2), {at: [x, y + 0.08, z + 0.02], ...BULB})
}

export function build() {
  const s = new Set3('rails')

  // 1. Behind it all: timber beams of the roof in WOOD, x = -9..7, y = 7.4..7.9, dusty on top
  // All wood uses along:'x' (rafters rotated 90 deg) so wood + dusty wood = only 2 meshes total.
  s.add('wood', block(16.4, 0.36, 0.42, 0.02), {at: [-1.0, 7.68, -10.35], along: 'x', ...WOOD})
  s.add('wood', block(16.4, 0.06, 0.44, 0.01), {at: [-1.0, 7.88, -10.35], along: 'x', ...DUSTY_WOOD})
  s.add('wood', block(16.4, 0.26, 0.34, 0.02), {at: [-1.0, 7.52, -9.25], along: 'x', ...WOOD})
  s.add('wood', block(16.4, 0.05, 0.36, 0.01), {at: [-1.0, 7.67, -9.25], along: 'x', ...DUSTY_WOOD})
  for (let i = 0; i < 6; i++) {
    const rx = -8.2 + i * 2.9
    s.add('wood', block(2.6, 0.34, 0.28, 0.018), {at: [rx, 7.72, -10.0], turn: [0, PI / 2, 0], along: 'x', ...WOOD})
    s.add('wood', block(2.6, 0.05, 0.30, 0.01), {at: [rx, 7.91, -10.0], turn: [0, PI / 2, 0], along: 'x', ...DUSTY_WOOD})
  }

  // 2. Upper gold rail at z = -8.8: bows of ~1.3 m from [-9.1, 7.0] through [-3.3, 7.4],
  // then again from [1.85, 7.55] through [2.5, 7.4] to the right edge (~6.5)
  const leftNodes = [
    [-9.1, 7.12, -8.8],
    [-7.75, 7.36, -8.8],
    [-6.40, 7.42, -8.8],
    [-5.05, 7.42, -8.8],
    [-3.30, 7.48, -8.8],
  ]
  for (let i = 0; i < leftNodes.length - 1; i++) {
    addUpperBow(s, leftNodes[i], leftNodes[i + 1], {sag: 0.56, tassels: 3, seed: i * 3.1})
  }
  const rightNodes = [
    [1.85, 7.55, -8.8],
    [3.45, 7.45, -8.8],
    [4.95, 7.36, -8.8],
    [6.45, 7.20, -8.8],
  ]
  for (let i = 0; i < rightNodes.length - 1; i++) {
    addUpperBow(s, rightNodes[i], rightNodes[i + 1], {sag: 0.56, tassels: 3, seed: 20 + i * 3.7})
  }

  // 3. Meshing gear pairs at z = -8.8 (in front of the upper-right swag and upper-left curtain!)
  // Left pair: [-5.18, 6.96] & [-4.15, 7.11] (dist = 1.041 m -> pitchR 0.671 + 0.370 = 1.041, 20:11 teeth)
  const gL1 = s.part('gearL1', [-5.18, 6.96, -8.8])
  const gL2 = s.part('gearL2', [-4.15, 7.11, -8.8])
  addGear(s, {into: 'gearL1', pitchR: 0.671, teeth: 20, thick: 0.05, spokes: 5})
  addGear(s, {into: 'gearL2', pitchR: 0.370, teeth: 11, thick: 0.05, spokes: 5})

  // Right pair: [5.95, 6.78] & [4.85, 7.04] (dist = 1.130 m -> pitchR 0.729 + 0.401 = 1.130, 20:11 teeth)
  const gR1 = s.part('gearR1', [5.95, 6.78, -8.8])
  const gR2 = s.part('gearR2', [4.85, 7.04, -8.8])
  addGear(s, {into: 'gearR1', pitchR: 0.729, teeth: 20, thick: 0.05, spokes: 5})
  addGear(s, {into: 'gearR2', pitchR: 0.401, teeth: 11, thick: 0.05, spokes: 5})

  // Compute exact initial phase offsets so each gear pair meshes tooth-into-valley at t = 0
  const angL = Math.atan2(7.11 - 6.96, -4.15 - -5.18)
  const phaseL2 = PI + angL + (angL * 20) / 11 + PI / 11
  const angR = Math.atan2(7.04 - 6.78, 4.85 - 5.95)
  const phaseR2 = PI + angR + (angR * 20) / 11 + PI / 11

  gL1.rotation.z = 0
  gL2.rotation.z = phaseL2
  gR1.rotation.z = 0
  gR2.rotation.z = phaseR2

  // 4. Lower dark iron pipe rail at z = -9.5 with clamps, pulleys, small bulbs, and two large round bulbs
  addLowerRail(s, [-5.06, 6.24, -9.5], [-1.90, 5.70, -9.5], {sag: 0.24, bulbs: 5, pulleys: 2})
  addLowerRail(s, [2.80, 5.60, -9.5], [5.54, 6.07, -9.5], {sag: 0.24, bulbs: 5, pulleys: 2})
  addLargeBulb(s, [-2.65, 5.83, -9.5])
  addLargeBulb(s, [3.11, 5.84, -9.5])

  // 5. Two large 6-sided hanging lanterns at z = -9.3 (0.95 m high)
  addLantern(s, {at: [-3.23, 6.27, -9.3], chainTopY: 7.36})
  addLantern(s, {at: [3.57, 5.96, -9.3], chainTopY: 7.22})

  const group = s.finish()
  return {
    group,
    tick: t => {
      const w = 0.22 // slow theatrical clockwork speed (rad/s)
      gL1.rotation.z = t * w
      gL2.rotation.z = phaseL2 - t * w * (20 / 11)
      gR1.rotation.z = -t * w * 0.9
      gR2.rotation.z = phaseR2 + t * w * 0.9 * (20 / 11)
    },
  }
}
