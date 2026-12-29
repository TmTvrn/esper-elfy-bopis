import {PI, tau, sin, cos, mix, sunlit, shaded} from 'kit'

const INK = '#2b2740',
  CREAM = '#fff1cc',
  WHITE = '#fff8ee',
  CHEEK = '#ff947a'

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
const lathe = (b, prof, c, x = 0, y = 0, z = 0, o = {}) => b.lathe(prof, x, y, z, {c, n: o.n || 9, ...o})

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

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      const dark = shaded(L.wall[0], 0.15), shell = L.wall[1]
      const teal = '#2f8574', tealLt = sunlit(teal, 0.22), tealDk = shaded(teal, 0.28)
      mat(b)
      rail(b)
      // Sign plate at [0.42, -0.20]
      b.chamfer(0.62, 0.17, 0.05, 0, 0.42, -0.165, {c: L.metal[0], r: 0.02})
      for (const s of [-1, 1]) ball(b, 0.028, s * 0.33, 0.42, -0.18, L.pop)
      rod(b, [[0, 0.42, -0.15], [0, 0.42, 0]], 0.03, L.metal[1])

      // Frame legs + shoes grounded on y = 0
      for (const s of [-1, 1]) {
        b.box(0.14, 0.052, 0.22, s * 0.34, 0.026, -0.04, {c: INK})
        b.box(0.11, 0.068, 0.15, s * 0.34, 0.072, -0.04, {c: L.metal[1]})
        b.bar([[s * 0.34, 0.08, -0.04], [s * 0.25, 0.56, 0.06], [s * 0.12, 1.04, 0.09]], 0.042, {c: shell, n: 5, smooth: false})
        b.bar([[s * 0.32, 0.09, 0.02], [s * 0.16, 0.54, 0.16]], 0.025, {c: L.metal[1], n: 5, smooth: false})
      }
      b.chamfer(0.56, 0.14, 0.11, 0, 0.42, -0.09, {c: dark, r: 0.03})
      b.chamfer(0.28, 0.07, 0.22, 0, 0.55, 0.13, {c: L.seat[1], r: 0.02})
      b.bar([[0, 0.44, 0.06], [0, 0.55, 0.13]], 0.03, {c: L.metal[1], n: 5, smooth: false})

      // Seated alien cyclist torso
      loftRings(b, [
        {y: 0.56, z: 0.14, rx: 0.16, rz: 0.11, c: tealDk},
        {y: 0.74, z: 0.15, rx: 0.19, rz: 0.125, c: teal},
        {y: 0.92, z: 0.14, rx: 0.20, rz: 0.12, c: teal},
        {y: 1.06, z: 0.11, rx: 0.13, rz: 0.095, c: tealLt},
        {y: 1.18, z: 0.11, rx: 0.09, rz: 0.08, c: tealLt},
      ], {n: 7})
      // Back cycling pack & twin tailpipe vents
      b.chamfer(0.24, 0.28, 0.1, 0, 0.82, 0.24, {c: L.seat[0], r: 0.028, top: [0.85, 0.85]})
      for (const s of [-1, 1]) {
        disc(b, 0.038, 0.06, s * 0.065, 0.74, 0.29, L.metal[0], {rx: PI / 2, n: 7})
        disc(b, 0.022, 0.02, s * 0.065, 0.74, 0.32, INK, {rx: PI / 2, n: 6})
      }

      // Pedaling legs reaching to crank pedals
      for (const s of [-1, 1]) {
        const kneeY = s > 0 ? 0.64 : 0.52, pedalY = s > 0 ? 0.44 : 0.34
        b.bar([[s * 0.14, 0.62, 0.12], [s * 0.23, kneeY, 0], [s * 0.2, pedalY, -0.02]], 0.034, {c: teal, n: 5, smooth: false})
        b.box(0.08, 0.055, 0.12, s * 0.2, pedalY - 0.02, -0.04, {c: L.seat[0]})
        b.bar([[s * 0.12, pedalY - 0.02, -0.02], [s * 0.25, pedalY - 0.02, -0.02]], 0.014, {c: L.metal[0], n: 4, smooth: false})
      }

      // Stationary axle-neck & front sculpted helmeted alien face at y = 1.06
      b.bar([[0, 1.06, 0.11], [0, 1.06, -0.08]], 0.052, {c: tealDk, n: 6, smooth: false})
      loftRings(b, [
        {y: 0.94, z: -0.10, rx: 0.115, rz: 0.085, c: tealDk},
        {y: 1.04, z: -0.11, rx: 0.155, rz: 0.105, c: tealLt},
        {y: 1.15, z: -0.10, rx: 0.14, rz: 0.095, c: L.seat[0]},
        {y: 1.21, z: -0.09, rx: 0.08, rz: 0.06, c: L.seat[0]},
      ], {n: 7})
      b.box(0.24, 0.032, 0.09, 0, 1.14, -0.17, {c: L.seat[1]})
      for (const s of [-1, 1]) {
        b.slab([[0, -0.03], [s * 0.09, 0.05], [s * 0.07, -0.05]], 0.024, s * 0.125, 1.07, -0.08, {c: L.pop})
      }

      // DISTINCT EXPRESSION: Playful WINK & cheeky asymmetric SMIRK under cycling goggles!
      // Left eye (-x): bright wide twinkling eye under silver goggle
      b.at(-0.065, 1.07, -0.178, 0, () => {
        b.ring(0.056, 0.009, 0, 0, -0.022, {c: L.metal[0], n: 8, m: 3})
        b.ball(0.045, 0, 0, -0.004, {c: WHITE, detail: 0, s: [1, 1, 0.72]})
        b.cyl(0.024, 0.01, 0.004, 0, -0.034, {c: INK, rx: PI / 2, n: 6})
        b.ball(0.011, 0.012, 0.012, -0.042, {c: WHITE, gem: true, glow: true})
        b.box(0.082, 0.014, 0.022, 0, 0.056, -0.02, {c: L.seat[1], rz: 0.16})
      })
      // Right eye (+x): cheerful playful WINK (^ arch!) under silver goggle
      b.at(0.065, 1.07, -0.178, 0, () => {
        b.ring(0.056, 0.009, 0, 0, -0.022, {c: L.metal[0], n: 8, m: 3})
        b.ball(0.044, 0, 0, -0.004, {c: tealLt, detail: 0, s: [1, 1, 0.7]})
        b.box(0.042, 0.014, 0.018, -0.014, 0.002, -0.032, {c: INK, rz: 0.48})
        b.box(0.042, 0.014, 0.018, 0.014, 0.002, -0.032, {c: INK, rz: -0.48})
        b.box(0.082, 0.014, 0.022, 0, 0.054, -0.02, {c: L.seat[1], rz: -0.22})
      })
      // Playful cheeky asymmetric SMIRK lifting high on the winking right side (+x) + rosy cheek!
      b.box(0.058, 0.016, 0.024, -0.012, 0.985, -0.205, {c: INK, rz: 0.14})
      b.box(0.058, 0.018, 0.024, 0.036, 1.002, -0.202, {c: INK, rz: 0.54})
      b.ball(0.022, 0.095, 1.015, -0.18, {c: CHEEK, detail: 0, s: [1.1, 0.7, 0.5]})

      // Bell-tower crest + brass bell perched on top (y = 1.49, z = 0.08)
      b.bar([[0, 1.16, 0.11], [0, 1.44, 0.08]], 0.034, {c: L.metal[0], n: 6, smooth: false})
      b.ring(0.055, 0.016, 0, 1.38, 0.09, {c: L.seat[0], rx: PI / 2, n: 8, m: 3})
      lathe(b, [[0.115, -0.06], [0.09, -0.01], [0.072, 0.05], [0.001, 0.09]], '#ffd166', 0, 1.47, 0.08, {n: 9})
      b.ball(0.03, 0, 1.39, 0.08, {c: INK, detail: 0})

      // Arms + crank & rope grips
      b.bar([[0.17, 0.9, 0.12], [0.32, 0.85, 0.03], [0.4, 0.93, -0.06]], 0.032, {c: teal, n: 5, smooth: false})
      b.chamfer(0.072, 0.062, 0.062, 0.4, 0.93, -0.07, {c: tealLt, r: 0.016})
      b.at(0.4, 0.93, -0.1, 0, () => {
        b.ring(0.08, 0.015, 0, 0, -0.05, {c: L.metal[0], n: 10, m: 3})
        ball(b, 0.032, 0.08, 0, -0.08, L.pop)
        rod(b, [[0, 0, 0], [0, 0, -0.05]], 0.018, L.metal[1])
      })

      b.bar([[-0.17, 0.84, 0.12], [-0.32, 0.77, 0.02], [-0.36, 0.72, -0.06]], 0.032, {c: teal, n: 5, smooth: false})
      b.chamfer(0.072, 0.062, 0.062, -0.36, 0.72, -0.07, {c: tealLt, r: 0.016})
      b.at(-0.36, 0.72, -0.1, 0, () => {
        rod(b, [[0, 0.02, 0], [0, 0, -0.09], [0, -0.08, -0.10]], 0.013, CREAM, 5)
        b.ring(0.046, 0.015, 0, -0.12, -0.10, {c: L.pop, n: 10, m: 3})
      })
    },
  },
  move: {
    pivot: [0, 1.06, -0.03],
    build(b) {
      // Spinning spoked wheel framing the cyclist's winking face!
      b.at(0, 1.06, -0.03, 0, () => {
        b.ring(0.32, 0.042, 0, 0, 0.01, {c: INK, n: 12, m: 4})
        b.ring(0.275, 0.016, 0, 0, 0.01, {c: L.pop, n: 12, m: 3})
        b.ring(0.155, 0.018, 0, 0, 0.01, {c: L.metal[0], n: 10, m: 3})
        for (let i = 0; i < 8; i++) {
          const a = (i * PI) / 4
          b.bar([[0.15 * cos(a), 0.15 * sin(a), 0.01], [0.275 * cos(a), 0.275 * sin(a), 0.01]], 0.011, {c: CREAM, n: 4, smooth: false})
          b.ball(0.026, 0.32 * cos(a), 0.32 * sin(a), -0.028, {c: L.glow, gem: true, glow: true})
        }
      })
    },
  },
}
