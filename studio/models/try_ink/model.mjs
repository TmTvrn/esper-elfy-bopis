import {PI, tau, sin, cos, mix, sunlit, shaded} from 'kit'

const INK = '#2b2740',
  CREAM = '#fff1cc',
  WHITE = '#fff8ee',
  CHEEK = '#ff8a8a'

// Paper land palette
const L = {
  floor: ['#8a3140', '#ab4a4d', '#561d2d', '#f3e2bd'],
  wall: ['#28274f', '#434184', '#f3e2bd'],
  metal: ['#e4593c', '#43202c'],
  seat: ['#e9d3a6', '#b28c5a'],
  glow: '#ffe2a6',
  pop: '#e8482f',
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

function loftRings(b, rings, {n = 6, c = CREAM} = {}) {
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

function star(b, n, r, x, y, z, c, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = PI / 2 + (i * tau) / n, w = PI / n
    b.slab([[0, 0], [r * 0.45 * cos(a - w), r * 0.45 * sin(a - w)], [r * cos(a), r * sin(a)], [r * 0.45 * cos(a + w), r * 0.45 * sin(a + w)]], 0.022, x, y, z, {c, ...o})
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
      const indigo = L.wall[1], dark = L.wall[0], paper = L.wall[2], verm = L.metal[0]
      mat(b)
      rail(b)
      // Sign plate at [0.45, -0.27]
      b.chamfer(0.62, 0.17, 0.05, 0, 0.45, -0.235, {c: verm, r: 0.02})
      for (const s of [-1, 1]) ball(b, 0.028, s * 0.33, 0.45, -0.25, L.pop)
      rod(b, [[0, 0.45, -0.22], [0, 0.45, 0]], 0.03, L.metal[1])

      // Four claw feet grounded on y = 0
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          b.at(sx * 0.24, 0, sz * 0.15, sz > 0 ? PI : 0, () => {
            b.box(0.122, 0.052, 0.112, 0, 0.026, 0, {c: dark})
            for (const ta of [-0.55, 0, 0.55]) {
              b.box(0.042, 0.038, 0.076, sin(ta) * 0.086, 0.019, -cos(ta) * 0.086, {c: verm, ry: -ta})
            }
          })
          b.bar([[sx * 0.23, 0.06, sz * 0.14], [sx * 0.21, 0.2, sz * 0.1]], 0.042, {c: dark, n: 5, smooth: false})
        }
      }

      // Squat pleated press belly
      b.chamfer(0.54, 0.52, 0.34, 0, 0.44, 0.02, {c: dark, r: 0.035})
      for (let i = 0; i < 7; i++) {
        b.box(0.05, 0.48, 0.38 - (i % 2) * 0.05, -0.21 + i * 0.07, 0.44, 0.02, {c: i % 2 ? paper : indigo})
      }
      // Back inkwell reservoir & paper-scroll spool
      disc(b, 0.14, 0.46, 0, 0.46, 0.22, L.seat[1], {rz: PI / 2, n: 8})
      disc(b, 0.105, 0.5, 0, 0.46, 0.22, paper, {rz: PI / 2, n: 8})
      b.box(0.24, 0.22, 0.12, 0, 0.24, 0.22, {c: INK})
      b.ring(0.065, 0.016, 0, 0.27, 0.28, {c: verm, n: 8, m: 3})

      // Wide projecting lip-like lower platen bed (y = 0.74) with printed star
      b.chamfer(0.68, 0.1, 0.42, 0, 0.74, -0.03, {c: verm, r: 0.028})
      b.box(0.62, 0.035, 0.36, 0, 0.695, -0.05, {c: shaded(verm, 0.35)})
      b.box(0.36, 0.014, 0.25, 0, 0.795, -0.06, {c: WHITE})
      star(b, 5, 0.072, 0, 0.806, -0.06, L.pop, {rx: PI / 2, ry: 0.18})

      // Arched press-cheek pillars framing the moving stamp platen
      for (const s of [-1, 1]) {
        loftRings(b, [
          {x: s * 0.3, y: 0.76, z: 0.06, rx: 0.07, rz: 0.08, c: dark},
          {x: s * 0.32, y: 1.06, z: 0.04, rx: 0.082, rz: 0.09, c: indigo},
          {x: s * 0.29, y: 1.32, z: 0.08, rx: 0.065, rz: 0.075, c: indigo},
        ], {n: 6})
        b.ring(0.065, 0.024, s * 0.33, 1.38, 0.08, {c: verm, n: 8, m: 3, arc: PI * 1.5})
      }
      b.bar([[-0.29, 1.32, 0.09], [0, 1.4, 0.15], [0.29, 1.32, 0.09]], 0.052, {c: dark, n: 5, smooth: false})
      b.box(0.54, 0.24, 0.09, 0, 1.05, 0.17, {c: indigo})

      // DISTINCT EXPRESSION: Curious wide eyes on press cheeks with asymmetrical raised brows + rosy dots!
      for (const s of [-1, 1]) {
        const browH = s < 0 ? 0.085 : 0.068 // left brow lifted higher in playful curiosity!
        b.at(s * 0.32, 1.10, -0.055, s * 0.16, () => {
          b.cyl(0.072, 0.024, 0, 0, 0.008, {c: INK, rx: PI / 2, n: 7})
          b.ball(0.060, 0, 0, -0.005, {c: WHITE, detail: 0, s: [1, 1, 0.72]})
          b.cyl(0.036, 0.01, -s * 0.008, 0.005, -0.040, {c: verm, rx: PI / 2, n: 6})
          b.cyl(0.022, 0.01, -s * 0.008, 0.005, -0.045, {c: INK, rx: PI / 2, n: 6})
          b.ball(0.013, 0.012, 0.014, -0.054, {c: WHITE, gem: true, glow: true})
          // Curious arched vermilion brow (lifted, zero frown!)
          b.box(0.11, 0.02, 0.026, 0, browH, -0.026, {c: verm, rz: -s * 0.22})
        })
        b.ball(0.026, s * 0.33, 1.00, -0.065, {c: CHEEK, detail: 0, s: [1.1, 0.75, 0.5]})
      }

      // Roller arms with INK-DIPPED FINGERS holding both lever grips
      for (const [s, gy] of [[1, 0.93], [-1, 0.68]]) {
        b.bar([[s * 0.28, gy + 0.04, 0.02], [s * 0.38, gy + 0.03, -0.08], [s * 0.34, gy, -0.14]], 0.036, {c: indigo, n: 5, smooth: false})
        disc(b, 0.038, 0.075, s * 0.37, gy + 0.02, -0.07, INK, {rz: PI / 2, n: 7})
        // Inky-fingered hand
        b.box(0.085, 0.062, 0.068, s * 0.34, gy, -0.14, {c: paper})
        for (const dx of [-0.03, 0, 0.03]) b.box(0.02, 0.024, 0.052, s * 0.34 + dx, gy - 0.005, -0.18, {c: INK})
        b.at(s * 0.34, gy, -0.17, 0, () => {
          rod(b, [[0, 0, 0], [0, 0.02, -0.12]], 0.02, verm)
          ball(b, 0.046, 0, 0.03, -0.15, L.pop, {detail: 0})
        })
      }
    },
  },
  move: {
    pivot: [0, 1.16, 0.02],
    build(b) {
      // Moving upper-lip stamp platen with cute CURIOUS O-MOUTH on the front face!
      b.at(0, 1.16, 0.02, 0, () => {
        b.chamfer(0.38, 0.2, 0.25, 0, 0.03, 0, {c: L.seat[0], r: 0.045})
        b.box(0.4, 0.055, 0.27, 0, -0.05, -0.01, {c: L.metal[0]})
        b.box(0.34, 0.06, 0.22, 0, -0.105, 0, {c: INK})
        for (let i = 0; i < 5; i++) {
          b.box(0.064, 0.16, 0.024, -0.14 + i * 0.07, 0.21, 0.01, {c: i % 2 ? WHITE : L.pop, rz: (i - 2) * -0.16})
        }
        star(b, 5, 0.048, 0, 0.075, -0.132, L.pop)
        // Cute round curious O-mouth below the star on the platen front!
        b.cyl(0.038, 0.03, 0, -0.015, -0.132, {c: INK, rx: PI / 2, n: 8})
        b.ring(0.044, 0.014, 0, -0.015, -0.144, {c: L.metal[0], n: 8, m: 3})
      })
    },
  },
}
