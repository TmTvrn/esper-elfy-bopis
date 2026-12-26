import {PI, tau, sin, cos, mix, sunlit, shaded} from 'kit'

const INK = '#2b2740',
  CREAM = '#fff1cc',
  WHITE = '#fff8ee',
  TONGUE = '#ff6f91'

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

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      const dark = L.wall[0], plum = L.wall[1], mag = L.wall[2], brass = L.metal[0], pop = L.pop
      mat(b)
      rail(b)
      // Sign plate at [0.45, -0.25]
      b.chamfer(0.62, 0.17, 0.05, 0, 0.45, -0.215, {c: brass, r: 0.02})
      for (const s of [-1, 1]) ball(b, 0.028, s * 0.33, 0.45, -0.23, pop)
      rod(b, [[0, 0.45, -0.20], [0, 0.45, 0]], 0.03, L.metal[1])

      // Curly-toed jester-boot feet & springy legs grounded on y = 0
      for (const s of [-1, 1]) {
        b.at(s * 0.17, 0, -0.03, -s * 0.24, () => {
          b.box(0.106, 0.04, 0.172, 0, 0.02, -0.01, {c: dark})
          b.box(0.10, 0.065, 0.154, 0, 0.064, -0.01, {c: plum})
          rod(b, [[0, 0.05, -0.07], [0, 0.085, -0.14], [0, 0.14, -0.13]], 0.022, plum, 5, {seg: 4})
          b.ball(0.025, 0, 0.15, -0.13, {c: '#ffd166', gem: true})
        })
        b.bar([[s * 0.16, 0.09, 0], [s * 0.12, 0.36, 0.02], [s * 0.1, 0.56, 0]], 0.046, {c: s > 0 ? mag : plum, n: 6, smooth: false})
      }

      // Ruffled jester waist collar + flared carnival cup-head
      loftRings(b, [
        {y: 0.48, rx: 0.17, rz: 0.14, c: dark},
        {y: 0.60, rx: 0.23, rz: 0.19, c: pop},
        {y: 0.67, rx: 0.19, rz: 0.16, c: dark},
      ], {n: 8})
      loftRings(b, [
        {y: 0.67, rx: 0.21, rz: 0.19, c: plum},
        {y: 0.96, rx: 0.29, rz: 0.26, c: mag},
        {y: 1.28, rx: 0.33, rz: 0.29, c: mag},
      ], {n: 10})
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3
        b.bar([[0.22 * cos(a), 0.7, 0.2 * sin(a)], [0.335 * cos(a), 1.28, 0.295 * sin(a)]], 0.02, {c: i % 2 ? CREAM : pop, n: 4, smooth: false})
      }
      b.ring(0.32, 0.028, 0, 1.29, 0, {c: brass, rx: PI / 2, n: 12, m: 3})

      // Bulging dice-rattling cheeks
      for (const s of [-1, 1]) {
        b.chamfer(0.14, 0.15, 0.15, s * 0.27, 0.94, -0.1, {c: sunlit(mag, 0.12), r: 0.028, rz: s * 0.18})
      }

      // DISTINCT EXPRESSION: Playful jester sly-smirk & big laughing crescent grin with teeth + tongue!
      // Left eye (-x): bright wide mischievous eye with cyan iris
      b.at(-0.115, 1.14, -0.295, 0, () => {
        b.cyl(0.072, 0.024, 0, 0, 0.008, {c: INK, rx: PI / 2, n: 7})
        b.ball(0.062, 0, 0, -0.005, {c: WHITE, detail: 0, s: [1, 1, 0.72]})
        b.cyl(0.038, 0.01, 0.006, 0, -0.042, {c: pop, rx: PI / 2, n: 6})
        b.cyl(0.024, 0.01, 0.008, 0, -0.046, {c: INK, rx: PI / 2, n: 6})
        b.ball(0.013, 0.016, 0.014, -0.056, {c: WHITE, gem: true, glow: true})
        b.box(0.115, 0.018, 0.026, 0, 0.076, -0.028, {c: dark, rz: 0.24}) // high playful lifted brow
      })
      // Right eye (+x): playful mischievous happy-squint smirk eye!
      b.at(0.115, 1.14, -0.295, 0, () => {
        b.cyl(0.072, 0.024, 0, 0, 0.008, {c: INK, rx: PI / 2, n: 7})
        b.ball(0.062, 0, 0, -0.005, {c: WHITE, detail: 0, s: [1, 1, 0.72]})
        b.cyl(0.036, 0.01, -0.006, 0.008, -0.042, {c: pop, rx: PI / 2, n: 6})
        b.cyl(0.022, 0.01, -0.008, 0.008, -0.046, {c: INK, rx: PI / 2, n: 6})
        b.ball(0.013, 0.012, 0.018, -0.056, {c: WHITE, gem: true, glow: true})
        // Sly smiling lower lid push-up
        b.box(0.11, 0.036, 0.055, 0, -0.038, -0.014, {c: mag, rz: 0.18})
        b.box(0.115, 0.018, 0.026, 0, 0.072, -0.028, {c: dark, rz: -0.18})
      })

      // Big curved laughing crescent mouth with chunky white teeth + pink tongue!
      b.box(0.24, 0.115, 0.055, 0, 0.915, -0.265, {c: INK})
      b.box(0.26, 0.028, 0.05, 0, 0.975, -0.275, {c: CREAM})
      b.box(0.22, 0.028, 0.05, 0, 0.855, -0.275, {c: CREAM})
      for (const s of [-1, 1]) {
        // Joyful upturned laughing corners!
        b.box(0.075, 0.032, 0.045, s * 0.135, 0.96, -0.265, {c: INK, rz: s * 0.52})
      }
      for (let i = 0; i < 4; i++) {
        b.box(0.036, 0.04, 0.024, -0.068 + i * 0.045, 0.945, -0.295, {c: WHITE})
      }
      b.ball(0.058, 0, 0.885, -0.295, {c: TONGUE, detail: 0, s: [1.3, 0.58, 0.7]})

      // Folded jester-flap ears with brass bells
      for (const s of [-1, 1]) {
        b.slab([[0, 0.04], [s * 0.16, 0.14], [s * 0.22, -0.02], [s * 0.14, -0.16], [s * 0.04, -0.06]], 0.04, s * 0.31, 1.18, 0.02, {c: s > 0 ? pop : CREAM, ry: -s * 0.22})
        b.ball(0.036, s * 0.46, 1.03, 0.06, {c: '#ffd166', detail: 0})
      }

      // Back jester tail & diamond back-patch
      b.slab([[0, 0.12], [0.12, 0], [0, -0.12], [-0.12, 0]], 0.03, 0, 0.96, 0.27, {c: CREAM})
      b.slab([[0, 0.07], [0.07, 0], [0, -0.07], [-0.07, 0]], 0.034, 0, 0.96, 0.275, {c: pop})
      b.bar([[0, 0.56, 0.16], [0, 0.42, 0.3], [0.1, 0.32, 0.28]], 0.022, {c: plum, n: 4, smooth: false})
      b.ball(0.032, 0.11, 0.31, 0.28, {c: '#ffd166', gem: true})

      // Arms + lever & waving paw grips
      b.bar([[0.24, 0.84, -0.02], [0.38, 0.88, -0.08], [0.36, 0.93, -0.12]], 0.03, {c: plum, n: 5, smooth: false})
      b.chamfer(0.07, 0.06, 0.06, 0.36, 0.93, -0.13, {c: pop, r: 0.016})
      b.at(0.36, 0.93, -0.14, 0, () => {
        rod(b, [[0, 0, 0], [0, 0.02, -0.12]], 0.02, brass)
        ball(b, 0.046, 0, 0.03, -0.15, pop, {detail: 0})
      })

      b.bar([[-0.22, 0.64, -0.02], [-0.35, 0.66, -0.08], [-0.33, 0.68, -0.12]], 0.03, {c: plum, n: 5, smooth: false})
      b.chamfer(0.07, 0.06, 0.06, -0.33, 0.68, -0.13, {c: pop, r: 0.016})
      b.at(-0.33, 0.68, -0.14, 0, () => {
        rod(b, [[0, 0, 0], [0, 0.01, -0.09]], 0.024, L.seat[0])
        ball(b, 0.05, 0, 0.02, -0.12, pop, {detail: 0, s: [1, 1, 0.7]})
        for (const dx of [-0.04, 0, 0.04]) ball(b, 0.02, dx, 0.068 - Math.abs(dx) * 0.3, -0.13, CREAM)
      })
    },
  },
  move: {
    pivot: [0, 1.42, 0],
    build(b) {
      // Giant tumbling carnival die
      b.at(0, 1.42, 0, 0, () => {
        b.chamfer(0.24, 0.24, 0.24, 0, 0, 0, {c: CREAM, r: 0.045})
        for (const [x, y] of [[-0.06, 0.06], [0.06, -0.06], [0, 0]]) b.ball(0.026, x, y, -0.124, {c: INK, gem: true})
        for (const x of [-0.06, 0.06]) b.ball(0.026, x, 0.124, 0, {c: L.pop, gem: true})
        b.ball(0.034, 0.124, 0, 0, {c: L.pop, gem: true})
      })
    },
  },
}
