import {PI, tau, sin, cos, mix, sunlit, shaded} from 'kit'

const INK = '#2b2740',
  CREAM = '#fff1cc',
  WHITE = '#fff8ee',
  CHEEK = '#ff98a8'

// Collect land palette
const L = {
  floor: ['#aba78f', '#c8c4ae', '#6b6852', '#3b7d57'],
  wall: ['#1f4a3b', '#3b7d57', '#9fce62'],
  metal: ['#dbe0ce', '#667060'],
  seat: ['#8f2742', '#5a1a31'],
  glow: '#fff0b8',
  pop: '#c94b63',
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

// Wide-eyed wonder stalk eye: starry wide iris, double glowing glint, high lifted wonder brow!
function wonderStalkEye(b, pts, r, side) {
  const tip = pts.at(-1)
  rod(b, pts, t => r * (0.58 - 0.16 * t), L.wall[1], 5, {seg: 6})
  b.ring(r * 0.65, r * 0.18, pts[0][0], pts[0][1], pts[0][2], {c: L.wall[2], rx: PI / 2, n: 8, m: 3})
  b.ball(r * 1.32, tip[0], tip[1], tip[2] + r * 0.20, {c: L.wall[2], detail: 0, s: [1.05, 1.05, 1.08]})
  b.at(tip[0], tip[1], tip[2] - r * 0.22, 0, () => {
    b.cyl(r * 1.15, r * 0.34, 0, 0, r * 0.1, {c: L.wall[0], rx: PI / 2, n: 7})
    b.ball(r * 1.02, 0, 0, -r * 0.08, {c: WHITE, detail: 0, s: [1, 1, 0.72]})
    // Bright golden-amber wonder iris + big dark pupil + double starry glint
    b.cyl(r * 0.68, r * 0.14, 0, 0, -r * 0.62, {c: '#ffd452', rx: PI / 2, n: 7})
    b.cyl(r * 0.44, r * 0.14, 0, 0, -r * 0.68, {c: INK, rx: PI / 2, n: 6})
    b.ball(r * 0.24, r * 0.24, r * 0.24, -r * 0.85, {c: WHITE, gem: true, glow: true})
    b.ball(r * 0.13, -r * 0.20, -r * 0.18, -r * 0.83, {c: WHITE, gem: true, glow: true})
    // High delighted wonder-brow arching UP cleanly above the stalk eye!
    b.box(r * 1.7, r * 0.24, r * 0.36, 0, r * 1.28, -r * 0.35, {c: L.wall[0], rz: -side * 0.26})
  })
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      const dark = L.wall[0], green = L.wall[1], lime = L.wall[2], brass = L.metal[0], plum = L.seat[0]
      mat(b)
      rail(b)
      // Sign plate at [0.45, -0.25]
      b.chamfer(0.62, 0.17, 0.05, 0, 0.45, -0.215, {c: brass, r: 0.02})
      for (const s of [-1, 1]) ball(b, 0.028, s * 0.33, 0.45, -0.23, L.pop)
      rod(b, [[0, 0.45, -0.20], [0, 0.45, 0]], 0.03, L.metal[1])

      // Three flanged gallery-claw feet grounded on y = 0
      for (let i = 0; i < 3; i++) {
        const a = PI / 6 + (i * tau) / 3
        b.at(0.22 * cos(a), 0, 0.22 * sin(a), -a + PI / 2, () => {
          b.box(0.122, 0.052, 0.112, 0, 0.026, 0, {c: dark})
          for (const ta of [-0.55, 0, 0.55]) {
            b.box(0.042, 0.038, 0.076, sin(ta) * 0.086, 0.019, -cos(ta) * 0.086, {c: brass, ry: -ta})
          }
        })
      }

      // Ribbed drum body (y = 0.06..0.85)
      loftRings(b, [
        {y: 0.06, rx: 0.18, rz: 0.16, c: dark},
        {y: 0.26, rx: 0.25, rz: 0.21, c: green},
        {y: 0.50, rx: 0.26, rz: 0.22, c: green},
        {y: 0.72, rx: 0.21, rz: 0.18, c: lime},
        {y: 0.85, rx: 0.14, rz: 0.13, c: dark},
      ], {n: 8})
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3 + PI / 6
        b.bar([[0.18 * cos(a), 0.1, 0.16 * sin(a)], [0.265 * cos(a), 0.44, 0.225 * sin(a)], [0.16 * cos(a), 0.82, 0.14 * sin(a)]], 0.016, {c: brass, n: 4, smooth: false})
      }

      // Back brass ticket-winding key & collector plate
      b.box(0.18, 0.24, 0.06, 0, 0.5, 0.22, {c: plum})
      b.ring(0.065, 0.016, 0, 0.5, 0.28, {c: brass, n: 8, m: 3})

      // DISTINCT EXPRESSION: Joyful curved open-smile ticket-slot mouth with rosy cheeks!
      b.box(0.20, 0.068, 0.055, 0, 0.64, -0.205, {c: INK})
      b.box(0.22, 0.022, 0.05, 0, 0.68, -0.21, {c: lime})
      b.box(0.21, 0.022, 0.05, 0, 0.60, -0.21, {c: lime})
      for (const s of [-1, 1]) {
        // Cheerful upturned mouth corners + rosy cheeks!
        b.box(0.065, 0.026, 0.04, s * 0.115, 0.665, -0.21, {c: INK, rz: s * 0.48})
        b.ball(0.032, s * 0.16, 0.69, -0.185, {c: CHEEK, detail: 0, s: [1.1, 0.75, 0.5]})
      }
      // Playful ticket tongue sticking out of the smiling mouth slot!
      b.box(0.13, 0.014, 0.20, 0, 0.635, -0.25, {c: CREAM})
      b.box(0.08, 0.016, 0.035, 0, 0.635, -0.33, {c: L.pop})

      // Twin wide-eyed wonder stalks curving outside the spinning drum
      for (const s of [-1, 1]) {
        b.bar([[s * 0.12, 0.8, 0], [s * 0.35, 0.88, 0], [s * 0.36, 1.12, 0]], 0.036, {c: brass, n: 5, smooth: false})
        wonderStalkEye(b, [[s * 0.16, 0.78, 0.02], [s * 0.42, 0.94, 0], [s * 0.42, 1.2, -0.04], [s * 0.35, 1.28, -0.09]], 0.066, s)
      }

      // Arms + crank & rope grips
      b.bar([[0.24, 0.74, -0.05], [0.36, 0.85, -0.08], [0.36, 0.93, -0.1]], 0.03, {c: green, n: 5, smooth: false})
      b.chamfer(0.07, 0.06, 0.06, 0.36, 0.93, -0.11, {c: lime, r: 0.016})
      b.at(0.36, 0.93, -0.12, 0, () => {
        b.ring(0.08, 0.015, 0, 0, -0.05, {c: brass, n: 10, m: 3})
        ball(b, 0.032, 0.08, 0, -0.08, L.pop)
        rod(b, [[0, 0, 0], [0, 0, -0.05]], 0.018, L.metal[1])
      })

      b.bar([[-0.24, 0.64, -0.06], [-0.32, 0.68, -0.12], [-0.3, 0.7, -0.14]], 0.03, {c: green, n: 5, smooth: false})
      b.chamfer(0.07, 0.06, 0.06, -0.3, 0.7, -0.15, {c: lime, r: 0.016})
      b.at(-0.3, 0.7, -0.16, 0, () => {
        rod(b, [[0, 0.02, 0], [0, 0.0, -0.09], [0, -0.08, -0.10]], 0.013, CREAM, 5)
        b.ring(0.046, 0.015, 0, -0.12, -0.10, {c: L.pop, n: 10, m: 3})
      })
    },
  },
  move: {
    pivot: [0, 1.12, 0],
    build(b) {
      // Spinning ticket drum with crisp ticket paddles
      b.at(0, 1.12, 0, 0, () => {
        disc(b, 0.24, 0.56, 0, 0, 0, L.seat[0], {rz: PI / 2, n: 10})
        for (let i = 0; i < 8; i++) {
          const a = (i * PI) / 4
          b.box(0.48, 0.055, 0.055, 0, 0.24 * cos(a), 0.24 * sin(a), {c: i % 2 ? L.pop : CREAM, rx: a})
        }
        for (const s of [-1, 1]) b.ring(0.24, 0.022, s * 0.28, 0, 0, {c: L.metal[0], ry: PI / 2, n: 10, m: 3})
      })
    },
  },
}
