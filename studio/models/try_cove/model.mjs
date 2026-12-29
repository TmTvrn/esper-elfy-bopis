import {PI, tau, sin, cos, mix, sunlit, shaded} from 'kit'

const INK = '#2b2740',
  CREAM = '#fff1cc',
  WHITE = '#fff8ee',
  WOOD = '#9a6a45',
  CHEEK = '#f5a8c8'

// Clock land palette
const L = {
  floor: ['#1f4a40', '#2c6153', '#122d27', '#e89a6c'],
  wall: ['#327566', '#4c9d88', '#9ad8bf'],
  metal: ['#e39468', '#7d4429'],
  seat: ['#2b6c5e', '#184740'],
  glow: '#ffe0a0',
  pop: '#f2d6ff',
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

function loftRings(b, rings, {n = 8, c = CREAM} = {}) {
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

// Peaceful dreamy crescent-smile eye (^ happy-closed dream arch, serene & welcoming!)
function dreamyEye(b, x, y, z, r, side) {
  b.at(x, y, z, 0, () => {
    // Soft pastel lavender-teal eyelid mound
    b.ball(r * 1.05, 0, 0, 0, {c: L.wall[2], detail: 0, s: [1.08, 0.95, 0.65]})
    // Serene happy-closed curved arch (^ crescent!)
    b.box(r * 0.95, r * 0.26, r * 0.25, -r * 0.36, 0.0, -r * 0.62, {c: INK, rz: 0.42})
    b.box(r * 0.95, r * 0.26, r * 0.25, r * 0.36, 0.0, -r * 0.62, {c: INK, rz: -0.42})
    // Gentle high lifted dreamy brow
    b.box(r * 1.45, r * 0.20, r * 0.30, 0, r * 1.08, -r * 0.32, {c: L.wall[0], rz: -side * 0.16})
  })
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      const dark = L.wall[0], teal = L.wall[1], mint = L.wall[2], bronze = L.metal[0]
      mat(b)
      rail(b)
      // Sign plate at [0.42, -0.24]
      b.chamfer(0.62, 0.17, 0.05, 0, 0.42, -0.205, {c: bronze, r: 0.02})
      for (const s of [-1, 1]) ball(b, 0.028, s * 0.33, 0.42, -0.22, L.pop)
      rod(b, [[0, 0.42, -0.19], [0, 0.42, 0]], 0.03, L.metal[1])

      // Four tucked scalloped pad-feet grounded on y = 0
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          b.at(sx * 0.22, 0, sz * 0.14, sz > 0 ? PI : 0, () => {
            b.chamfer(0.115, 0.046, 0.135, 0, 0.023, -0.01, {c: dark, r: 0.016, top: [0.85, 0.85]})
            for (const tx of [-1, 1]) b.box(0.048, 0.036, 0.06, tx * 0.04, 0.018, -0.075, {c: mint})
          })
        }
      }

      // Smooth pear-faceted seated body (y = 0.06..0.70)
      loftRings(b, [
        {y: 0.06, z: 0.06, rx: 0.24, rz: 0.18, c: dark},
        {y: 0.28, z: 0.07, rx: 0.31, rz: 0.23, c: teal},
        {y: 0.52, z: 0.08, rx: 0.28, rz: 0.21, c: teal},
        {y: 0.70, z: 0.10, rx: 0.19, rz: 0.16, c: mint},
      ], {n: 8})
      // Clockwork shell plate & crescent emblem on BACK
      b.chamfer(0.28, 0.34, 0.08, 0, 0.4, 0.27, {c: dark, r: 0.025})
      b.ring(0.085, 0.016, 0, 0.42, 0.31, {c: bronze, n: 8, m: 3, arc: PI * 1.4})

      // Central brass axle support holding the rain stick at [0, 1.14, -0.13]
      b.bar([[0, 0.68, 0.08], [0, 1.14, 0.06], [0, 1.14, -0.1]], 0.032, {c: bronze, n: 6, smooth: false})
      b.ring(0.055, 0.016, 0, 1.14, -0.05, {c: L.metal[1], n: 8, m: 3})

      // Long graceful ringed neck rising behind rain stick
      rod(b, [[0.04, 0.68, 0.12], [0.1, 0.98, 0.17], [0.22, 1.24, 0.15], [0.24, 1.32, 0.08]], t => 0.07 - 0.014 * t, teal, 6, {seg: 8})
      for (const [nx, ny, nz] of [[0.07, 0.84, 0.16], [0.14, 1.06, 0.17], [0.21, 1.22, 0.14]]) {
        b.ring(0.066, 0.015, nx, ny, nz, {c: bronze, rx: PI / 2, n: 7, m: 3})
      }

      // Peaceful dreamy alien head perched cleanly above the rain stick
      loftRings(b, [
        {x: 0.24, y: 1.20, z: 0.06, rx: 0.105, rz: 0.10, c: teal},
        {x: 0.24, y: 1.31, z: 0.05, rx: 0.14, rz: 0.125, c: mint},
        {x: 0.24, y: 1.40, z: 0.07, rx: 0.105, rz: 0.10, c: teal},
      ], {n: 7})

      // DISTINCT EXPRESSION: Peaceful dreamy happy-crescent eyes + rosy cheeks + gentle curved smile!
      dreamyEye(b, 0.24 - 0.058, 1.33, -0.055, 0.042, -1)
      dreamyEye(b, 0.24 + 0.058, 1.33, -0.055, 0.042, 1)
      for (const s of [-1, 1]) b.ball(0.025, 0.24 + s * 0.095, 1.28, -0.045, {c: CHEEK, detail: 0, s: [1.1, 0.7, 0.5]})
      // Sweet curved upturned serene smile
      b.box(0.042, 0.016, 0.024, 0.24, 1.245, -0.068, {c: INK})
      b.box(0.036, 0.015, 0.022, 0.24 - 0.030, 1.258, -0.062, {c: INK, rz: -0.52})
      b.box(0.036, 0.015, 0.022, 0.24 + 0.030, 1.258, -0.062, {c: INK, rz: 0.52})

      // Sleepy crescent nightcap spire on head
      b.bar([[0.24, 1.4, 0.08], [0.29, 1.52, 0.08], [0.36, 1.54, 0.06]], 0.015, {c: bronze, n: 4, smooth: false})
      b.ring(0.044, 0.014, 0.38, 1.51, 0.06, {c: L.pop, n: 7, m: 3, arc: PI * 1.4})

      // Long articulated tail sweeping up from back-left haunch to tip the rain stick
      rod(b, [[-0.18, 0.44, 0.18], [-0.36, 0.68, 0.15], [-0.42, 0.98, 0.08], [-0.36, 1.16, 0]], t => 0.068 - 0.028 * t, teal, 6, {seg: 8})
      b.slab([[0, 0.04], [-0.09, 0.09], [-0.12, -0.02], [-0.04, -0.08]], 0.032, -0.35, 1.16, -0.02, {c: L.pop})
      b.ring(0.045, 0.014, -0.38, 1.06, 0.04, {c: bronze, rx: PI / 2, n: 7, m: 3})

      // Arms + lever & rope grips
      b.bar([[0.24, 0.64, 0.04], [0.37, 0.84, -0.04], [0.34, 0.93, -0.12]], 0.032, {c: teal, n: 5, smooth: false})
      b.chamfer(0.07, 0.06, 0.06, 0.34, 0.93, -0.13, {c: mint, r: 0.016})
      b.at(0.34, 0.93, -0.14, 0, () => {
        rod(b, [[0, 0, 0], [0, 0.02, -0.12]], 0.02, bronze)
        ball(b, 0.046, 0, 0.03, -0.15, L.pop, {detail: 0})
      })

      b.bar([[-0.24, 0.56, 0.04], [-0.36, 0.66, -0.04], [-0.34, 0.72, -0.12]], 0.032, {c: teal, n: 5, smooth: false})
      b.chamfer(0.07, 0.06, 0.06, -0.34, 0.72, -0.13, {c: mint, r: 0.016})
      b.at(-0.34, 0.72, -0.14, 0, () => {
        rod(b, [[0, 0.02, 0], [0, 0, -0.09], [0, -0.08, -0.10]], 0.013, CREAM, 5)
        b.ring(0.046, 0.015, 0, -0.12, -0.10, {c: L.pop, n: 10, m: 3})
      })
    },
  },
  move: {
    pivot: [0, 1.14, -0.13],
    build(b) {
      // Banded wooden rain stick
      b.at(0, 1.14, -0.13, 0, () => {
        disc(b, 0.082, 0.66, 0, 0, 0, WOOD, {rz: PI / 2, n: 9})
        for (let i = 0; i < 6; i++) b.ring(0.085, 0.016, -0.25 + i * 0.10, 0, 0, {c: i % 2 ? L.pop : CREAM, ry: PI / 2, n: 8, m: 3})
        for (const s of [-1, 1]) ball(b, 0.09, s * 0.34, 0, 0, L.metal[0], {detail: 0, s: [0.6, 1, 1]})
      })
    },
  },
}
