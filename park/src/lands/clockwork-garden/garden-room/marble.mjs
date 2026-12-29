// Marble Run: brass Chime Post launcher, sweeping twin-rail brass & glass spiral track,
// glowing brass chime gates, Crystal Catch Bowl, and animated glowing glass marbles.
import {Set3, T, PI, TAU, block, turned, tube, ring, ball} from '../../../style/pbr/kit.mjs'
import {
  BRASS,
  POLISHED_BRASS,
  AGED_BRASS,
  COPPER,
  TEAL_ENAMEL,
  PLUM_ENAMEL,
  CRYSTAL_GLASS,
  AMBER_CRYSTAL,
  EMERALD_CRYSTAL,
  SAPPHIRE_CRYSTAL,
  RUBY_CRYSTAL,
  MAGENTA_CRYSTAL,
  LAMP_WARM,
  LAMP_MINT,
  LAMP_BLUE,
  LAMP_CORAL,
} from './looks.mjs'
import {addGear} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('marble')

  // ---- 1. Brass Chime Post Launcher (South-West corner x = -6.05, z = +3.35) ----
  const lx = -6.05,
    lz = 3.35
  s.add('enamel', turned([[0, 0], [0.46, 0], [0.42, 0.16], [0.32, 0.24], [0.28, 0.85], [0.34, 0.92], [0, 0.92]], 12), {
    at: [lx, 0, lz],
    smooth: 35,
    ...PLUM_ENAMEL,
  })
  s.add('brass', ring(0.35, 0.03, {n: 18, m: 6}), {at: [lx, 0.92, lz], turn: [PI / 2, 0, 0], smooth: 40, ...POLISHED_BRASS})
  // Tall fluted brass launcher shaft
  s.add('brass', turned([[0, 0], [0.11, 0], [0.095, 2.25], [0.14, 2.35], [0, 2.35]], 12), {at: [lx, 0.92, lz], smooth: 40, ...BRASS})
  // Helical marble-lift brass spiral wrapping around the Chime Post
  const liftPts = Array.from({length: 41}, (_, i) => {
    const t = i / 40
    const a = t * TAU * 4.5
    return [lx + 0.21 * Math.cos(a), 0.95 + t * 2.05, lz + 0.21 * Math.sin(a)]
  })
  s.add('brass', tube(liftPts, 0.022, {n: 6, steps: 48}), {smooth: 45, ...POLISHED_BRASS})
  // Golden Chime Bell Dome at top of launcher
  s.add('brass', turned([[0, 0], [0.34, 0], [0.3, 0.22], [0.18, 0.36], [0.04, 0.44], [0, 0.48]], 16), {at: [lx, 3.18, lz], smooth: 45, ...POLISHED_BRASS})
  s.add('lamp', ball(0.11, 1), {at: [lx, 3.74, lz], smooth: 50, ...LAMP_WARM})
  addGear(s, 'brass', COPPER, {R: 0.28, teeth: 12, depth: 0.03, spokes: 4, at: [lx, 2.95, lz], turn: [PI / 2, 0, 0]})

  // ---- 2. Sweeping Twin-Rail Brass & Glass Spiral Marble Track ----
  const trackWaypoints = [
    [lx + 0.15, 2.95, lz - 0.15],
    [-6.65, 2.66, 1.95],
    [-6.9, 2.42, 0.1],
    [-6.72, 2.46, -2.0],
    [-6.55, 3.08, -4.3],
    [-5.4, 3.48, -5.95],
    [-3.4, 3.42, -6.15],
    [-1.65, 3.12, -5.6],
    [-0.95, 2.62, -4.85],
    [-1.05, 2.08, -4.15],
    [-1.45, 1.72, -4.35],
    [-1.25, 1.48, -4.4],
  ]
  const curve = new T.CatmullRomCurve3(
    trackWaypoints.map(p => new T.Vector3(...p)),
    false,
    'centripetal',
  )
  const N = 64
  const samples = curve.getPoints(N)
  const leftRail = [],
    rightRail = [],
    troughPts = []
  const up = new T.Vector3(0, 1, 0)

  for (let i = 0; i <= N; i++) {
    const p = samples[i]
    const tan = curve.getTangent(i / N).normalize()
    const side = new T.Vector3().crossVectors(tan, up).normalize()
    leftRail.push([p.x + side.x * 0.075, p.y, p.z + side.z * 0.075])
    rightRail.push([p.x - side.x * 0.075, p.y, p.z - side.z * 0.075])
    troughPts.push([p.x, p.y - 0.048, p.z])
  }

  s.add('brass', tube(leftRail, 0.018, {n: 6, steps: N, straight: true}), {smooth: 45, ...POLISHED_BRASS})
  s.add('brass', tube(rightRail, 0.018, {n: 6, steps: N, straight: true}), {smooth: 45, ...POLISHED_BRASS})
  // Glass-tinted lower channel guide rail
  s.add('glass', tube(troughPts, 0.032, {n: 6, steps: N, straight: true}), {smooth: 45, ...CRYSTAL_GLASS})

  // Periodic brass cross-ties & slender suspension rods up to the conservatory ceiling ribs
  for (let i = 3; i < N - 2; i += 4) {
    const L = leftRail[i],
      R = rightRail[i],
      P = samples[i]
    s.add('brass', tube([L, [P.x, P.y - 0.06, P.z], R], 0.013, {n: 5, straight: true}), {smooth: 35, ...AGED_BRASS})
    if (i % 8 === 3) {
      s.add('brass', tube([[P.x, P.y - 0.06, P.z], [P.x, 4.52, P.z]], 0.012, {n: 6, straight: true}), {smooth: 35, ...AGED_BRASS})
      s.add('brass', ball(0.032, 1), {at: [P.x, P.y - 0.07, P.z], smooth: 40, ...POLISHED_BRASS})
    }
  }

  // ---- 3. Three Glowing Brass Chime Gates straddling the track (static, merged into main meshes) ----
  for (const [idx, u] of [0.22, 0.52, 0.74].entries()) {
    const P = curve.getPoint(u)
    const tan = curve.getTangent(u).normalize()
    const yaw = Math.atan2(tan.x, tan.z)
    const gm = new T.Matrix4().compose(P, new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0, 'YXZ')), new T.Vector3(1, 1, 1))
    s.add('brass', ring(0.24, 0.024, {n: 16, m: 6, arc: PI}), {at: [0, 0.02, 0], matrix: gm, smooth: 40, ...POLISHED_BRASS})
    for (const sx of [-0.14, 0.14]) {
      s.add('brass', tube([[sx, 0.18, 0], [sx, -0.22, 0]], 0.014, {n: 6, straight: true}), {matrix: gm, smooth: 40, ...BRASS})
    }
    s.add('lamp', ball(0.055, 1), {at: [0, 0.28, 0], matrix: gm, smooth: 50, ...(idx === 1 ? LAMP_MINT : LAMP_WARM)})
  }

  // ---- 4. Crystal Catch Bowl Pedestal (North-East mid x = -1.25, z = -4.4) ----
  {
    const cx = -1.25,
      cz = -4.4
    s.add('enamel', turned([[0, 0], [0.44, 0], [0.38, 0.14], [0.22, 0.26], [0.16, 1.05], [0.28, 1.18], [0, 1.18]], 12), {
      at: [cx, 0, cz],
      smooth: 35,
      ...TEAL_ENAMEL,
    })
    s.add('brass', ring(0.4, 0.028, {n: 20, m: 6}), {at: [cx, 0.12, cz], turn: [PI / 2, 0, 0], smooth: 40, ...BRASS})
    // Flared brass & crystal catch bowl
    s.add('brass', turned([[0, 0], [0.22, 0.02], [0.46, 0.18], [0.5, 0.28], [0.45, 0.3], [0.2, 0.08], [0, 0.08]], 20), {
      at: [cx, 1.16, cz],
      smooth: 45,
      ...POLISHED_BRASS,
    })
    s.add('brass', ring(0.49, 0.026, {n: 22, m: 6}), {at: [cx, 1.45, cz], turn: [PI / 2, 0, 0], smooth: 45, ...POLISHED_BRASS})
    // Glowing resting marbles nestled in the catch bowl
    const bowlMarbles = [
      [0.14, 0.08, AMBER_CRYSTAL],
      [-0.12, 0.11, SAPPHIRE_CRYSTAL],
      [0.02, -0.14, RUBY_CRYSTAL],
      [-0.16, -0.06, EMERALD_CRYSTAL],
      [0.16, -0.1, MAGENTA_CRYSTAL],
    ]
    for (const [dx, dz, look] of bowlMarbles) {
      s.add('crystal', ball(0.072, 1), {at: [cx + dx, 1.32, cz + dz], smooth: 0, ...look})
    }
    s.add('lamp', ball(0.1, 1), {at: [cx, 1.3, cz], smooth: 50, ...LAMP_MINT})
  }

  // ---- 5. Eight Animated Glowing Glass Marbles rolling along the track ----
  const marbleLooks = [
    ['lamp', LAMP_BLUE],
    ['lamp', LAMP_MINT],
    ['lamp', LAMP_WARM],
    ['lamp', LAMP_CORAL],
    ['crystal', MAGENTA_CRYSTAL],
    ['crystal', SAPPHIRE_CRYSTAL],
    ['crystal', EMERALD_CRYSTAL],
    ['crystal', AMBER_CRYSTAL],
  ]
  const marbles = marbleLooks.map(([matName, look], i) => {
    const p = s.part(`marble${i}`, [0, 0, 0])
    s.add(matName, ball(0.082, 1), {into: `marble${i}`, smooth: 50, ...look})
    return {part: p, offset: i / marbleLooks.length}
  })

  const group = s.finish()

  const tick = t => {
    for (const m of marbles) {
      const u = (m.offset + t * 0.045) % 1
      const pos = curve.getPoint(u)
      m.part.position.set(pos.x, pos.y + 0.055, pos.z)
    }
  }
  tick(0)

  return {group, tick}
}
