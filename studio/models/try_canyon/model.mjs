import {PI, tau, sin, cos, mix, sunlit, shaded} from 'kit'

const INK = '#2b2740',
  CREAM = '#fff1cc',
  WHITE = '#fff8ee',
  WOOD = '#9a6a45',
  CHEEK = '#ff9678',
  TONGUE = '#ff7496'

// Yard land palette
const L = {
  floor: ['#36434d', '#475863', '#212b33', '#ff9238'],
  wall: ['#8c3f30', '#c4633f', '#eb9360'],
  metal: ['#b4c2cf', '#485564'],
  seat: ['#e37a3a', '#9c4a24'],
  glow: '#ffcf6e',
  pop: '#d6f04a',
}

const ball = (b, r, x, y, z, c, o = {}) => b.ball(r, x, y, z, {c, detail: o.detail ?? (r > 0.16 ? 1 : 0), ...o})
const disc = (b, r, h, x, y, z, c, o = {}) => b.cyl(r, h, x, y, z, {c, n: o.n || 8, ...o})
const rod = (b, pts, r, c, n = 5, o = {}) => b.bar(pts, r, {c, n, seg: o.seg || Math.max(2, (pts.length - 1) * 2), ...o})

function triOut(b, p0, p1, p2, center, o = {}) {
  const ax = p0[0], ay = p0[1], az = -p0[2]
  const bx = p1[0], by = p1[1], bz = -p1[2]
  const cx = p2[0], cy = p2[1], cz = -p2[2]
  const ux = bx - ax, uy = by - ay, uz = bz - az
  const vx = cx - ax, vy = cy - ay, vz = cz - az
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
  const mx = (ax + bx + cx) / 3 - center[0], my = (ay + by + cy) / 3 - center[1], mz = (az + bz + cz) / 3 + center[2]
  if (nx * mx + ny * my + nz * mz >= 0) b.tri(p0, p1, p2, o)
  else b.tri(p0, p2, p1, o)
}
const quadOut = (b, p0, p1, p2, p3, ctr, o) => {
  triOut(b, p0, p1, p2, ctr, o)
  triOut(b, p0, p2, p3, ctr, o)
}

function loftRings(b, rings, {n = 7, c = CREAM} = {}) {
  const pts = rings.map(r => {
    const cx = r.x || 0, cy = r.y, cz = r.z || 0, rx = r.rx, rz = r.rz ?? rx
    return Array.from({length: n}, (_, i) => {
      const a = (i * tau) / n
      return [cx + rx * cos(a), cy, cz + rz * sin(a)]
    })
  })
  for (let k = 0; k < rings.length - 1; k++) {
    const A = pts[k], B = pts[k + 1]
    const ctr = [((rings[k].x || 0) + (rings[k + 1].x || 0)) * 0.5, (rings[k].y + rings[k + 1].y) * 0.5, ((rings[k].z || 0) + (rings[k + 1].z || 0)) * 0.5]
    const col = rings[k + 1].c || rings[k].c || c
    for (let i = 0; i < n; i++) quadOut(b, A[i], A[(i + 1) % n], B[(i + 1) % n], B[i], ctr, {c: col})
  }
  const r0 = rings[0], r1 = rings.at(-1)
  for (let i = 0; i < n; i++) {
    triOut(b, [r0.x || 0, r0.y, r0.z || 0], pts[0][i], pts[0][(i + 1) % n], [r0.x || 0, r0.y + 0.05, r0.z || 0], {c: r0.c || c})
    triOut(b, [r1.x || 0, r1.y, r1.z || 0], pts.at(-1)[i], pts.at(-1)[(i + 1) % n], [r1.x || 0, r1.y - 0.05, r1.z || 0], {c: r1.c || c})
  }
}

function mat(b) {
  const floor = sunlit(L.floor[1], 0.22), print = L.floor[2], edge = mix(L.glow, L.floor[1], 0.2), R = 0.72, Z = -0.14
  const at = (r, i, y, x = 0, z = Z, n = 16) => [x + r * cos((i * tau) / n), y, z + r * sin((i * tau) / n)]
  for (let i = 0; i < 16; i++) {
    b.tri([0, 0.007, Z], at(R - 0.05, i, 0.007), at(R - 0.05, i + 1, 0.007), {c: floor})
    const [a, c, d, e] = [at(R - 0.05, i, 0.009), at(R - 0.05, i + 1, 0.009), at(R, i + 1, 0.004), at(R, i, 0.004)]
    b.tri(a, e, d, {c: edge, glow: true}).tri(a, d, c, {c: edge, glow: true})
  }
  for (const [x, z] of [[0.24, -0.68], [0.45, -0.63]]) {
    const y = 0.011
    for (let i = 1; i < 5; i++) b.tri(at(0.055, 0, y, x, z, 6), at(0.055, i, y, x, z, 6), at(0.055, i + 1, y, x, z, 6), {c: print})
    for (const k of [-1, 1]) {
      const p = [x + k * 0.012, y, z + 0.045], q = [x + k * 0.085, y, z + 0.14], w = [x + k * 0.052, y, z + 0.038]
      b.tri(...(k > 0 ? [p, w, q] : [p, q, w]), {c: print})
    }
  }
}

function rail(b) {
  rod(b, [
    [-0.57, 0, 0.02], [-0.58, 0.55, 0.02], [-0.56, 0.9, 0.05], [-0.47, 1, 0.13], [-0.25, 1.01, 0.22],
    [0, 1.01, 0.23], [0.25, 1.01, 0.22], [0.47, 1, 0.13], [0.56, 0.9, 0.05], [0.58, 0.55, 0.02], [0.57, 0, 0.02],
  ], 0.032, L.metal[0], 5)
  rod(b, [[0, 0.9, 0.02], [0, 1.01, 0.23]], 0.04, L.metal[0])
  for (const x of [-0.57, 0.57]) {
    disc(b, 0.07, 0.035, x, 0.018, 0.02, L.metal[1])
    ball(b, 0.05, x, 0.99, 0.05, L.seat[0], {s: [0.9, 0.9, 1.4]})
  }
}

// Wide curious lizard eye with raised wonder brow (no grumpy V-brow!)
function curiousEye(b, x, y, z, r, side, browLift = 0) {
  b.at(x, y, z, 0, () => {
    b.cyl(r * 1.16, r * 0.36, 0, 0, r * 0.1, {c: INK, rx: PI / 2, n: 7})
    b.ball(r, 0, 0, -r * 0.08, {c: WHITE, detail: 0, s: [1, 1, 0.72]})
    b.cyl(r * 0.65, r * 0.14, 0, 0, -r * 0.62, {c: L.pop, rx: PI / 2, n: 6})
    b.cyl(r * 0.42, r * 0.14, 0, 0, -r * 0.68, {c: INK, rx: PI / 2, n: 6})
    b.ball(r * 0.22, r * 0.22, r * 0.22, -r * 0.84, {c: WHITE, gem: true, glow: true})
    // High surprised/curious brow arch
    b.box(r * 1.8, r * 0.26, r * 0.42, 0, r * (1.22 + browLift), -r * 0.40, {c: L.wall[0], rz: -side * 0.22})
  })
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      const rockDk = L.wall[0], rock = L.wall[1], rockLt = L.wall[2], belly = L.seat[1]
      mat(b)
      rail(b)
      // Sign plate at [0.45, -0.25]
      b.chamfer(0.62, 0.17, 0.05, 0, 0.45, -0.215, {c: L.metal[0], r: 0.02})
      for (const s of [-1, 1]) ball(b, 0.028, s * 0.33, 0.45, -0.23, L.pop)
      rod(b, [[0, 0.45, -0.20], [0, 0.45, 0]], 0.03, L.metal[1])

      // Four splayed rock-lizard legs + clawed feet grounded on y = 0
      const legs = [[-0.36, 0.94, -0.1, -1], [-0.34, 0.94, 0.14, -1], [0.32, 0.62, -0.1, 1], [0.32, 0.62, 0.14, 1]]
      for (const [lx, lh, lz, sx] of legs) {
        b.at(lx, 0, lz, lz > 0 ? PI : 0, () => {
          b.box(0.124, 0.054, 0.115, 0, 0.027, 0, {c: rockDk})
          for (const a of [-0.55, 0, 0.55]) {
            b.box(0.042, 0.038, 0.078, sin(a) * 0.088, 0.019, -cos(a) * 0.088, {c: rockLt, ry: -a})
          }
        })
        loftRings(b, [
          {x: lx, y: 0.05, z: lz, rx: 0.075, rz: 0.07, c: rockDk},
          {x: lx + sx * 0.045, y: lh * 0.5, z: lz * 1.05, rx: 0.095, rz: 0.085, c: rock},
          {x: lx * 0.92, y: lh, z: lz * 0.65, rx: 0.085, rz: 0.075, c: rockLt},
        ], {n: 6})
      }

      // Continuous sloped rock-lizard torso whose back IS the crawler ramp
      b.slab([[-0.4, 0.99], [0.38, 0.63], [0.38, 0.46], [-0.4, 0.72]], 0.28, 0, 0, 0.02, {c: rock})
      b.slab([[-0.36, 0.74], [0.36, 0.48], [0.34, 0.41], [-0.36, 0.62]], 0.22, 0, 0, 0.02, {c: belly})
      b.slab([[-0.38, 1.02], [0.38, 0.65], [0.38, 0.59], [-0.38, 0.95]], 0.25, 0, 0, -0.04, {c: WOOD})
      for (let i = 0; i < 6; i++) {
        const bx = -0.27 + i * 0.108, by = 0.995 - i * 0.054
        b.box(0.052, 0.034, 0.16, bx, by, -0.04, {c: L.seat[0], rz: -0.46})
        b.box(0.076, 0.08, 0.068, bx, by + 0.01, 0.16, {c: i % 2 ? rockLt : rockDk, rz: -0.46})
      }

      // Faceted alien shovel-head at top-left (y = 0.96..1.28)
      loftRings(b, [
        {x: -0.41, y: 0.96, z: -0.06, rx: 0.13, rz: 0.15, c: rockDk},
        {x: -0.43, y: 1.08, z: -0.11, rx: 0.16, rz: 0.175, c: rock},
        {x: -0.42, y: 1.21, z: -0.07, rx: 0.145, rz: 0.145, c: rockLt},
        {x: -0.39, y: 1.28, z: -0.04, rx: 0.085, rz: 0.085, c: rockLt},
      ], {n: 7})
      for (const dx of [-0.08, 0.06])
        b.cyl(0.032, 0.11, -0.41 + dx, 1.31, 0.02, {c: L.metal[0], r2: 0.008, n: 5, rx: -0.3})

      // DISTINCT EXPRESSION: Curious asymmetric wide eyes + round delighted O-mouth!
      curiousEye(b, -0.43 - 0.074, 1.155, -0.255, 0.058, -1, 0.18) // bigger surprised left eye
      curiousEye(b, -0.43 + 0.072, 1.145, -0.255, 0.046, 1, 0.0)   // slightly smaller right eye
      // Cute round curious O-mouth with lip ring + tiny peeking pink tongue!
      b.cyl(0.048, 0.05, -0.43, 1.03, -0.265, {c: INK, rx: PI / 2, n: 8})
      b.ring(0.055, 0.018, -0.43, 1.03, -0.285, {c: rockDk, n: 8, m: 3})
      b.ball(0.024, -0.43, 1.012, -0.288, {c: TONGUE, detail: 0, s: [1.1, 0.6, 0.7]})
      // Warm cheek dots
      for (const s of [-1, 1]) b.ball(0.028, -0.43 + s * 0.12, 1.07, -0.23, {c: CHEEK, detail: 0, s: [1.1, 0.75, 0.5]})

      // Racing pennant spire
      b.bar([[-0.36, 1.25, 0.04], [-0.36, 1.52, 0.04]], 0.015, {c: L.metal[0], n: 4, smooth: false})
      b.slab([[0, 0.08], [0.22, 0], [0, -0.08]], 0.014, -0.35, 1.44, 0.04, {c: L.pop})

      // Coiled segmented rock-tail at right foot
      rod(b, [[0.35, 0.56, 0.02], [0.49, 0.52, 0.08], [0.55, 0.62, 0.04], [0.5, 0.74, -0.04]], t => 0.085 - 0.045 * t, rock, 5, {seg: 6})
      b.ball(0.06, 0.5, 0.76, -0.05, {c: L.pop, gem: true})

      // Articulated rock-arms holding both lever grips
      b.bar([[0.34, 0.64, -0.04], [0.42, 0.82, -0.1], [0.34, 0.93, -0.13]], 0.032, {c: rockLt, n: 5, smooth: false})
      b.box(0.072, 0.055, 0.065, 0.34, 0.93, -0.14, {c: rock})
      b.at(0.34, 0.93, -0.16, 0, () => {
        rod(b, [[0, 0, 0], [0, 0.02, -0.12]], 0.02, L.metal[0])
        ball(b, 0.046, 0, 0.03, -0.15, L.pop, {detail: 0})
      })

      b.bar([[-0.36, 0.72, -0.08], [-0.4, 0.7, -0.14], [-0.34, 0.68, -0.14]], 0.032, {c: rockLt, n: 5, smooth: false})
      b.box(0.072, 0.055, 0.065, -0.34, 0.68, -0.14, {c: rock})
      b.at(-0.34, 0.68, -0.16, 0, () => {
        rod(b, [[0, 0, 0], [0, 0.02, -0.12]], 0.02, L.metal[0])
        ball(b, 0.046, 0, 0.03, -0.15, L.pop, {detail: 0})
      })
    },
  },
  move: {
    pivot: [-0.22, 1.08, -0.05],
    build(b) {
      b.at(-0.22, 1.08, -0.05, 0, () => {
        b.chamfer(0.24, 0.095, 0.17, 0, 0, 0, {c: L.pop, r: 0.028})
        b.chamfer(0.14, 0.085, 0.13, -0.02, 0.08, 0, {c: CREAM, r: 0.024, top: [0.8, 0.85]})
        // Cheerful bright crawler eye
        b.ball(0.032, 0.04, 0.09, -0.065, {c: WHITE, detail: 0})
        b.cyl(0.016, 0.012, 0.04, 0.09, -0.092, {c: INK, rx: PI / 2, n: 6})
        for (const x of [-0.085, 0.085]) {
          for (const z of [-0.1, 0.1]) {
            disc(b, 0.055, 0.042, x, -0.055, z, INK, {rx: PI / 2, n: 7})
            disc(b, 0.026, 0.048, x, -0.055, z, L.metal[0], {rx: PI / 2, n: 5})
          }
        }
      })
    },
  },
}
