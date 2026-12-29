import {PI, tau, sin, cos, mix, sunlit, shaded} from 'kit'

const INK = '#2b2740',
  CREAM = '#fff1cc',
  WHITE = '#fff8ee',
  WOOD = '#9a6a45',
  CHEEK = '#ff9898'

// Market land palette
const L = {
  floor: ['#c06546', '#d98760', '#83392f', '#fbe6c0'],
  wall: ['#6e2838', '#d2573a', '#f7a35c'],
  metal: ['#f4e2bf', '#ab7048'],
  seat: ['#1f8f86', '#14605e'],
  glow: '#ffd993',
  pop: '#56d6b4',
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

function loftRings(b, rings, {n = 9, c = CREAM} = {}) {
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

// Delighted baker goggle-eye: sparkling wide eye + cheerful lifted arched brow (outer tip relaxed, inner tip lifted!)
function bakerEye(b, x, y, z, r, side) {
  b.at(x, y, z, 0, () => {
    // Brass goggle rim + dark socket
    b.ring(r * 1.24, r * 0.16, 0, 0, -r * 0.42, {c: L.metal[0], n: 8, m: 3})
    b.cyl(r * 1.12, r * 0.36, 0, 0, r * 0.1, {c: L.wall[0], rx: PI / 2, n: 7})
    // Bright white eyeball + warm teal iris + twinkling pupil + double glint
    b.ball(r, 0, 0, -r * 0.08, {c: WHITE, detail: 0, s: [1, 1, 0.72]})
    b.cyl(r * 0.62, r * 0.14, 0, 0.0, -r * 0.62, {c: L.seat[0], rx: PI / 2, n: 6})
    b.cyl(r * 0.42, r * 0.14, 0, 0.01, -r * 0.68, {c: INK, rx: PI / 2, n: 6})
    b.ball(r * 0.22, r * 0.2, r * 0.22, -r * 0.84, {c: WHITE, gem: true, glow: true})
    // Happy laughing lower cheek-squint rim (crescent push-up!)
    b.box(r * 1.65, r * 0.32, r * 0.85, 0, -r * 0.72, -r * 0.12, {c: L.wall[2], rz: side * 0.12})
    // High cheerful arched brow (tilts UP toward inner brow, gentle delighted arc!)
    b.box(r * 1.85, r * 0.26, r * 0.42, 0, r * 1.18, -r * 0.42, {c: L.wall[0], rz: -side * 0.22})
  })
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      const dark = L.wall[0], terra = L.wall[1], warm = L.wall[2], teal = L.seat[0], brass = L.metal[0]
      mat(b)
      rail(b)
      // Sign plate at [0.45, -0.20]
      b.chamfer(0.62, 0.17, 0.05, 0, 0.45, -0.165, {c: brass, r: 0.02})
      for (const s of [-1, 1]) ball(b, 0.028, s * 0.33, 0.45, -0.18, L.pop)
      rod(b, [[0, 0.45, -0.15], [0, 0.45, 0]], 0.03, L.metal[1])

      // Baker clogs standing flat on y = 0
      for (const s of [-1, 1]) {
        b.at(s * 0.16, 0, -0.02, -s * 0.18, () => {
          b.box(0.138, 0.054, 0.206, 0, 0.027, -0.02, {c: dark})
          b.chamfer(0.122, 0.058, 0.156, 0, 0.072, 0, {c: WOOD, r: 0.02})
        })
        b.bar([[s * 0.15, 0.08, 0], [s * 0.13, 0.26, 0.01]], 0.055, {c: terra, n: 6, smooth: false})
      }

      // Rotund aproned baker body rising continuously into wide pie-platter collar
      loftRings(b, [
        {y: 0.22, rx: 0.22, rz: 0.18, c: terra},
        {y: 0.46, rx: 0.26, rz: 0.22, c: CREAM},
        {y: 0.70, rx: 0.22, rz: 0.19, c: CREAM},
        {y: 0.84, rx: 0.34, rz: 0.29, c: terra},
        {y: 0.91, rx: 0.36, rz: 0.31, c: warm},
      ], {n: 9})

      // Teal apron waist-sash + tied bow & tucked wooden spoon on BACK
      b.ring(0.255, 0.022, 0, 0.56, 0, {c: teal, rx: PI / 2, n: 9, m: 3})
      for (const s of [-1, 1]) {
        b.slab([[0, 0], [s * 0.12, 0.07], [s * 0.14, -0.05], [s * 0.03, -0.04]], 0.028, 0, 0.56, 0.24, {c: teal})
      }
      b.bar([[0.08, 0.46, 0.23], [0.16, 0.74, 0.24]], 0.016, {c: WOOD, n: 4, smooth: false})
      b.ball(0.042, 0.17, 0.76, 0.24, {c: WOOD, detail: 0, s: [1.1, 1.3, 0.5]})

      // Scalloped pastry-ruffle collar pearls around the platter rim
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4
        b.ball(0.05, 0.34 * cos(a), 0.86, 0.28 * sin(a), {c: i % 2 ? CREAM : teal, detail: 0, s: [1, 0.75, 1]})
      }

      // DELIGHTED TASTING SMILE + rosy cheeks framing the pink licking tongue!
      b.box(0.22, 0.07, 0.06, 0, 0.88, -0.27, {c: INK})
      // Upturned happy smile corners curving joyfully up on left & right!
      for (const s of [-1, 1]) {
        b.box(0.075, 0.032, 0.038, s * 0.12, 0.91, -0.285, {c: INK, rz: s * 0.52})
        // Rosy tasting cheeks!
        b.ball(0.042, s * 0.20, 0.92, -0.26, {c: CHEEK, detail: 0, s: [1.2, 0.75, 0.6]})
      }
      // Playful pink baker tongue popping out from the delighted smile!
      b.chamfer(0.16, 0.038, 0.18, 0, 0.885, -0.32, {c: '#ff6f91', r: 0.014})
      b.chamfer(0.16, 0.12, 0.038, 0, 0.825, -0.40, {c: '#ff6f91', r: 0.014})
      b.box(0.016, 0.02, 0.16, 0, 0.905, -0.32, {c: '#c22a5c'})

      // Transparent glass cloche hat/head where the pies spin inside (y = 0.92..1.52)
      b.cyl(0.31, 0.34, 0, 1.09, 0.02, {c: '#dff4ff', glass: true, n: 12})
      b.lathe([[0.31, 0], [0.26, 0.13], [0.15, 0.21], [0.001, 0.24]], 0, 1.26, 0.02, {c: '#dff4ff', glass: true, n: 12})
      b.ring(0.31, 0.018, 0, 0.92, 0.02, {c: brass, rx: PI / 2, n: 12, m: 3})
      b.ring(0.318, 0.016, 0, 1.12, 0.02, {c: brass, rx: PI / 2, n: 12, m: 3})
      // Delighted baker goggle-eyes
      bakerEye(b, -0.125, 1.12, -0.295, 0.058, -1)
      bakerEye(b, 0.125, 1.12, -0.295, 0.058, 1)
      b.ball(0.072, 0, 1.51, 0.02, {c: brass, detail: 0})

      // Baker arms in rolled sleeves with oven-mitt hands + crank & lever grips
      b.bar([[0.24, 0.78, -0.02], [0.37, 0.86, -0.06], [0.34, 0.93, -0.09]], 0.032, {c: terra, n: 5, smooth: false})
      b.ball(0.04, 0.24, 0.78, -0.02, {c: CREAM, detail: 0})
      b.chamfer(0.076, 0.065, 0.065, 0.34, 0.93, -0.10, {c: teal, r: 0.018})
      // Right crank grip at [0.34, 0.93, -0.15]
      b.at(0.34, 0.93, -0.11, 0, () => {
        b.ring(0.08, 0.015, 0, 0, -0.05, {c: brass, n: 10, m: 3})
        ball(b, 0.032, 0.08, 0, -0.08, L.pop)
        rod(b, [[0, 0, 0], [0, 0, -0.05]], 0.018, L.metal[1])
      })

      b.bar([[-0.24, 0.68, -0.02], [-0.36, 0.68, -0.08], [-0.34, 0.68, -0.10]], 0.032, {c: terra, n: 5, smooth: false})
      b.ball(0.04, -0.24, 0.68, -0.02, {c: CREAM, detail: 0})
      b.chamfer(0.076, 0.065, 0.065, -0.34, 0.68, -0.11, {c: teal, r: 0.018})
      // Left lever grip at [-0.34, 0.68, -0.12]
      b.at(-0.34, 0.68, -0.11, 0, () => {
        rod(b, [[0, 0, 0], [0, 0.02, -0.12]], 0.02, brass)
        ball(b, 0.048, 0, 0.03, -0.15, L.pop, {detail: 0})
      })
    },
  },
  move: {
    pivot: [0, 0.93, 0.02],
    build(b) {
      // Spinning assortment of 5 colorful pies inside the baker's glass cloche hat!
      b.at(0, 0.93, 0.02, 0, () => {
        for (let i = 0; i < 4; i++) {
          const a = (i * PI) / 2 + 0.4
          const x = 0.155 * cos(a), z = 0.155 * sin(a)
          lathe(b, [[0.08, 0], [0.115, 0.068], [0.001, 0.11]], '#d9a066', x, 0, z, {n: 8})
          b.ball(0.034, x, 0.12, z, {c: ['#c22a5c', '#6fd6c4', '#9b7ede', '#8ccf5c'][i], detail: 0})
        }
        lathe(b, [[0.075, 0], [0.09, 0.07], [0.001, 0.13]], '#d9a066', 0, 0.11, 0, {n: 8})
      })
    },
  },
}
