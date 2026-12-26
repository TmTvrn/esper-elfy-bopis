import {PI, tau, sin, cos, mix, sunlit, shaded} from 'kit'

const INK = '#2b2740',
  CREAM = '#fff1cc',
  WHITE = '#fff8ee',
  CHEEK = '#ff98b8',
  GOLD = '#ffd166'

// Midway land palette
const L = {
  floor: ['#3b1f50', '#56296f', '#241233', '#c9ff4a'],
  wall: ['#2a0f3d', '#6c1f7d', '#d44bb0'],
  metal: ['#f4b0da', '#96407c'],
  seat: ['#d43f86', '#8a2560'],
  glow: '#ffd9a0',
  pop: '#5ff0e0',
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

// Excited theatrical golden-iris eye with high lifted eager brow (NO cross V-frown!)
function eagerEye(b, x, y, z, r, side) {
  b.at(x, y, z, 0, () => {
    b.cyl(r * 1.15, r * 0.36, 0, 0, r * 0.1, {c: INK, rx: PI / 2, n: 7})
    b.ball(r, 0, 0, -r * 0.08, {c: WHITE, detail: 0, s: [1, 1, 0.72]})
    b.cyl(r * 0.64, r * 0.14, 0, 0, -r * 0.62, {c: GOLD, rx: PI / 2, n: 7, glow: true})
    b.cyl(r * 0.40, r * 0.14, 0, 0, -r * 0.68, {c: INK, rx: PI / 2, n: 6})
    b.ball(r * 0.22, r * 0.22, r * 0.22, -r * 0.84, {c: WHITE, gem: true, glow: true})
    // High excited theatrical brow arch!
    b.box(r * 1.85, r * 0.28, r * 0.40, 0, r * 1.18, -r * 0.42, {c: GOLD, rz: -side * 0.25})
  })
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      const dark = L.wall[0], plum = L.seat[0], stormDk = '#564c80', storm = '#7f74ad', stormLt = '#b5acd8', brass = L.metal[0]
      mat(b)
      rail(b)
      // Sign plate at [0.42, -0.25]
      b.chamfer(0.62, 0.17, 0.05, 0, 0.42, -0.215, {c: brass, r: 0.02})
      for (const s of [-1, 1]) ball(b, 0.028, s * 0.33, 0.42, -0.23, L.pop)
      rod(b, [[0, 0.42, -0.20], [0, 0.42, 0]], 0.03, L.metal[1])

      // Stage boots grounded on y = 0
      for (const s of [-1, 1]) {
        b.at(s * 0.17, 0, -0.02, -s * 0.16, () => {
          b.box(0.136, 0.042, 0.23, 0, 0.021, -0.02, {c: INK})
          b.chamfer(0.126, 0.088, 0.198, 0, 0.078, -0.015, {c: dark, r: 0.026, top: [0.82, 0.78]})
          b.cyl(0.06, 0.062, 0, 0.13, 0.02, {c: GOLD, n: 7})
        })
        b.bar([[s * 0.16, 0.14, 0.01], [s * 0.13, 0.44, 0.04]], 0.058, {c: stormDk, n: 6, smooth: false})
      }

      // Billowy storm-cloud body
      loftRings(b, [
        {y: 0.40, z: 0.05, rx: 0.22, rz: 0.16, c: dark},
        {y: 0.56, z: 0.06, rx: 0.24, rz: 0.17, c: plum},
        {y: 0.76, z: 0.10, rx: 0.26, rz: 0.17, c: stormDk},
        {y: 1.02, z: 0.12, rx: 0.23, rz: 0.16, c: storm},
        {y: 1.24, z: 0.10, rx: 0.28, rz: 0.18, c: storm},
      ], {n: 8})
      b.ring(0.245, 0.02, 0, 0.56, 0.06, {c: brass, rx: PI / 2, n: 9, m: 3})

      // Billowing cloud head puffs + back lightning bolt emblem
      for (const [x, y, z, r, c] of [
        [0, 1.32, 0.08, 0.23, storm],
        [-0.25, 1.29, 0.08, 0.17, stormLt],
        [0.25, 1.29, 0.08, 0.17, stormLt],
        [-0.12, 1.46, 0.10, 0.14, stormLt],
        [0.13, 1.45, 0.10, 0.15, storm],
        [0, 1.18, 0.22, 0.18, stormDk],
        [-0.22, 0.78, 0.09, 0.12, storm],
        [0.22, 0.78, 0.09, 0.12, storm],
      ]) {
        b.ball(r, x, y, z, {c, detail: r > 0.19 ? 1 : 0})
      }
      b.slab([[-0.04, 0.11], [0.08, 0.11], [0.01, 0], [0.07, 0], [-0.06, -0.14], [-0.01, -0.03], [-0.06, -0.03]], 0.024, 0, 0.92, 0.28, {c: GOLD})

      // DISTINCT EXPRESSION: EAGER THEATRICAL GRIN! Excited golden-iris eyes + HUGE joyful crescent grin with teeth!
      eagerEye(b, -0.10, 1.33, -0.14, 0.058, -1)
      eagerEye(b, 0.10, 1.33, -0.14, 0.058, 1)
      for (const s of [-1, 1]) b.ball(0.034, s * 0.18, 1.26, -0.11, {c: CHEEK, detail: 0, s: [1.1, 0.72, 0.5]})
      // Big eager theatrical crescent grin with bright white teeth!
      b.box(0.18, 0.062, 0.045, 0, 1.20, -0.145, {c: INK})
      for (const s of [-1, 1]) {
        b.box(0.08, 0.036, 0.04, s * 0.11, 1.228, -0.142, {c: INK, rz: s * 0.52})
      }
      for (let i = 0; i < 4; i++) {
        b.box(0.032, 0.032, 0.022, -0.06 + i * 0.04, 1.215, -0.168, {c: WHITE})
      }

      // Upper fists holding the thunder sheet + lower arms holding twin rope grips
      for (const s of [-1, 1]) {
        b.bar([[s * 0.25, 1.22, 0.04], [s * 0.42, 1.2, -0.08], [s * 0.31, 1.16, -0.15]], 0.04, {c: storm, n: 5, smooth: false})
        b.chamfer(0.1, 0.085, 0.09, s * 0.29, 1.16, -0.16, {c: stormLt, r: 0.022})
        b.box(0.08, 0.022, 0.03, s * 0.29, 1.15, -0.21, {c: stormDk})
      }
      b.bar([[0.2, 0.88, 0.06], [0.36, 0.92, -0.04], [0.34, 0.95, -0.1]], 0.026, {c: stormDk, n: 5, smooth: false})
      b.chamfer(0.064, 0.055, 0.055, 0.34, 0.95, -0.11, {c: stormLt, r: 0.015})
      b.at(0.34, 0.95, -0.12, 0, () => {
        rod(b, [[0, 0.02, 0], [0, 0, -0.09], [0, -0.08, -0.10]], 0.013, CREAM, 5)
        b.ring(0.046, 0.015, 0, -0.12, -0.10, {c: L.pop, n: 10, m: 3})
      })

      b.bar([[-0.2, 0.68, 0.06], [-0.36, 0.7, -0.04], [-0.34, 0.72, -0.1]], 0.026, {c: stormDk, n: 5, smooth: false})
      b.chamfer(0.064, 0.055, 0.055, -0.34, 0.72, -0.11, {c: stormLt, r: 0.015})
      b.at(-0.34, 0.72, -0.12, 0, () => {
        rod(b, [[0, 0.02, 0], [0, 0, -0.09], [0, -0.08, -0.10]], 0.013, CREAM, 5)
        b.ring(0.046, 0.015, 0, -0.12, -0.10, {c: L.pop, n: 10, m: 3})
      })
    },
  },
  move: {
    pivot: [0, 1.16, -0.16],
    build(b) {
      // Shaking metal thunder sheet with golden lightning bolt
      b.at(0, 1.16, -0.16, 0, () => {
        b.box(0.6, 0.5, 0.015, 0, -0.26, 0, {c: '#c3d0e2'})
        for (let i = 0; i < 4; i++) b.box(0.6, 0.018, 0.028, 0, -0.08 - i * 0.12, 0, {c: '#8b98b0'})
        b.slab([[-0.05, 0.12], [0.1, 0.12], [0.01, -0.01], [0.08, -0.01], [-0.08, -0.2], [-0.02, -0.05], [-0.08, -0.05]], 0.014, 0, -0.25, -0.02, {c: GOLD})
      })
    },
  },
}
