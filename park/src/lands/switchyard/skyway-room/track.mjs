// Chunky wide orange molded-plastic racing track with raised guardrails, glowing cyan arrow chevrons, giant vertical purple-and-orange loop with energetic sparks, and yellow racer.
import {Set3, block, tube, ring, turned, slab, ball, T, PI} from '../../../style/pbr/kit.mjs'

export const ready = true

export function build() {
  const s = new Set3('track')

  const orangeTrack = {a: '#f56e1e', b: '#82280a', c: '#ffaa40', rough: 0.28, wear: 0.35, coat: 0.65}
  const purpleRim = {a: '#5a3890', b: '#241448', c: '#865cc8', rough: 0.36, wear: 0.35, coat: 0.45}
  const steelMat = {a: '#3e4a64', b: '#1a2030', c: '#7282a4', rough: 0.4, wear: 0.4}
  const cyanArrow = {a: '#38ecff', b: '#1094cc', c: '#e4ffff', k: [1.95], rough: 0.18}
  const sparkGlow = {a: '#ffae2c', b: '#e45210', c: '#fff8cc', k: [2.15], rough: 0.18}

  // Chunky ribbon track builder: flat beveled deck planks + raised side guardrails + cyan chevrons + steel supports
  const trackRibbon = (pts, {width = 0.54, steps = 22, chevrons = 5, supports = []} = {}) => {
    const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal')
    const sample = curve.getSpacedPoints(steps)
    const leftPts = []
    const rightPts = []

    for (let i = 0; i < sample.length; i++) {
      const p = sample[i]
      const prev = sample[Math.max(0, i - 1)]
      const next = sample[Math.min(sample.length - 1, i + 1)]
      const tan = next.clone().sub(prev).normalize()
      const side = new T.Vector3(0, 1, 0).cross(tan).normalize()
      leftPts.push(p.clone().addScaledVector(side, -width / 2).add(new T.Vector3(0, 0.05, 0)).toArray())
      rightPts.push(p.clone().addScaledVector(side, width / 2).add(new T.Vector3(0, 0.05, 0)).toArray())

      if (i < sample.length - 1) {
        const q = sample[i + 1]
        const mid = p.clone().add(q).multiplyScalar(0.5)
        const segLen = p.distanceTo(q) + 0.04
        const yaw = Math.atan2(tan.x, tan.z)
        const pitch = -Math.asin(Math.max(-0.98, Math.min(0.98, tan.y)))
        // Wide molded track deck segment
        s.add('enamel', block(width, 0.09, segLen, 0.018), {
          at: mid.toArray(),
          turn: [pitch, yaw, 0],
          ...orangeTrack,
        })
        // Dark steel under-chassis spine
        s.add('steel', block(width * 0.56, 0.07, segLen, 0.012), {
          at: [mid.x, mid.y - 0.07, mid.z],
          turn: [pitch, yaw, 0],
          ...steelMat,
        })
      }
    }
    // Raised chunky orange guardrails along both sides of the ribbon
    s.add('enamel', tube(leftPts, 0.052, {n: 8, steps: steps, straight: true}), {smooth: 40, ...orangeTrack})
    s.add('enamel', tube(rightPts, 0.052, {n: 8, steps: steps, straight: true}), {smooth: 40, ...orangeTrack})

    // Glowing cyan arrow chevrons along the camera-facing side of the track
    for (let k = 1; k <= chevrons; k++) {
      const i = Math.max(1, Math.min(sample.length - 2, Math.floor((k / (chevrons + 1)) * sample.length)))
      const p = sample[i]
      const tan = sample[i + 1].clone().sub(sample[i - 1]).normalize()
      const yaw = Math.atan2(tan.x, tan.z)
      const pitch = -Math.asin(Math.max(-0.98, Math.min(0.98, tan.y)))
      s.add('lamp', block(0.06, 0.075, 0.28, 0.012), {
        at: [p.x, p.y + 0.03, p.z + 0.29],
        turn: [pitch, yaw, 0],
        ...cyanArrow,
      })
    }

    for (const [p, targetY] of supports) {
      s.add('steel', tube([p, [p[0], targetY, p[2]]], 0.065, {n: 8, straight: true}), {smooth: 45, ...steelMat})
      s.add('steel', block(0.22, 0.09, 0.22, 0.018), {at: [p[0], targetY, p[2]], ...steelMat})
    }
  }

  // 1. Upper-left sweeping overhead track coming in from A1-B2 down toward the launch gantry
  trackRibbon([
    [-7.6, 4.35, -3.0],
    [-6.0, 3.72, -3.7],
    [-4.6, 3.18, -4.3],
    [-3.5, 2.68, -4.9],
  ], {width: 0.56, steps: 16, chevrons: 3, supports: [[[-6.0, 3.72, -3.7], 5.15], [[-4.6, 3.18, -4.3], 5.15]]})

  // 2. Giant vertical loop right behind the launch gates (D5-F6)
  const loopCenter = [-2.38, 2.28, -6.28]
  const loopR = 1.38
  // Thick outer purple structural casing ring + wide inner bright orange track ring
  s.add('enamel', ring(loopR + 0.11, 0.16, {n: 36, m: 10}), {
    at: loopCenter,
    turn: [0, PI / 2 - 0.34, 0],
    smooth: 45,
    ...purpleRim,
  })
  s.add('enamel', ring(loopR - 0.02, 0.14, {n: 36, m: 10}), {
    at: loopCenter,
    turn: [0, PI / 2 - 0.34, 0],
    smooth: 45,
    ...orangeTrack,
  })
  // Glowing inner spark-arc & tiny looping car inside the right side of the loop
  s.add('lamp', ring(loopR - 0.15, 0.042, {n: 32, m: 8, arc: PI * 1.25}), {
    at: loopCenter,
    turn: [0, PI / 2 - 0.34, -0.55],
    smooth: 45,
    ...sparkGlow,
  })
  // Energetic spark flecks & streaks flying off the loop
  for (let i = 0; i < 14; i++) {
    const a = -0.5 + i * 0.15
    const r = loopR - 0.18 - (i % 3) * 0.09
    s.add('lamp', ball(0.028, 1), {
      at: [loopCenter[0] + Math.sin(0.34) * Math.cos(a) * r, loopCenter[1] + Math.sin(a) * r, loopCenter[2] + Math.cos(0.34) * Math.cos(a) * r],
      ...sparkGlow,
    })
  }
  s.add('steel', tube([[loopCenter[0] - 0.32, 0.0, loopCenter[2] - 0.5], [loopCenter[0] - 0.32, 1.38, loopCenter[2] - 0.5]], 0.075, {n: 8, straight: true}), {smooth: 45, ...steelMat})
  s.add('steel', tube([[loopCenter[0] + 0.32, 0.0, loopCenter[2] + 0.5], [loopCenter[0] + 0.32, 1.38, loopCenter[2] + 0.5]], 0.075, {n: 8, straight: true}), {smooth: 45, ...steelMat})

  // 3. Long sweeping exit track rising from the loop across center-right up to C12!
  const exitPts = [
    [-1.95, 1.12, -5.95],
    [-1.05, 1.58, -6.65],
    [-0.05, 2.18, -7.10],
    [1.15, 2.38, -7.05],
    [2.18, 2.52, -6.25],
    [2.95, 2.70, -5.05],
    [3.55, 2.92, -3.75],
    [4.10, 3.16, -2.45],
  ]
  trackRibbon(exitPts, {
    width: 0.54,
    steps: 28,
    chevrons: 7,
    supports: [
      [[1.15, 2.38, -7.05], 0.0],
      [[2.35, 2.55, -6.55], 0.0],
    ],
  })

  // Bright yellow wedge racer zipping along the elevated right track!
  const yCar = [1.58, 2.60, -6.78]
  const yelMat = {a: '#ffd828', b: '#9c6c08', c: '#fff6a8', rough: 0.22, wear: 0.2, coat: 0.88}
  s.add('enamel', block(0.50, 0.16, 0.26, 0.035), {at: yCar, turn: [0, -0.45, 0.08], ...yelMat})
  s.add('enamel', block(0.24, 0.10, 0.20, 0.025), {at: [yCar[0] - 0.04, yCar[1] + 0.10, yCar[2]], turn: [0, -0.45, 0.08], a: '#1c2438', b: '#0a0e18', c: '#486088', rough: 0.18, coat: 0.9})
  for (const dx of [-0.16, 0.16]) {
    for (const dz of [-0.13, 0.13]) {
      s.add('vinyl', turned([[0.06, -0.028], [0.06, 0.028]], 10), {
        at: [yCar[0] + dx, yCar[1] - 0.03, yCar[2] + dz],
        turn: [PI / 2, 0, 0],
        smooth: 45,
        a: '#1a1c24',
        b: '#0a0b10',
        c: '#343846',
      })
    }
  }

  return {group: s.finish(), tick: () => {}}
}
