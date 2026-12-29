import {PI, tau, sin, cos, mix, sunlit, shaded} from 'kit'

const INK = '#2b2740',
  CREAM = '#fff1cc',
  WHITE = '#fff8ee',
  WOOD = '#9a6a45',
  CHEEK = '#ff9884'

// Market land palette
const L = {
  floor: ['#c06546', '#d98760', '#83392f', '#fbe6c0'],
  wall: ['#6e2838', '#d2573a', '#f7a35c'],
  metal: ['#f4e2bf', '#ab7048'],
  seat: ['#1f8f86', '#14605e'],
  glow: '#ffd993',
  pop: '#56d6b4',
  leaf: ['#23786a', '#86c95d', '#ff86a8'],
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

function loftRings(b, rings, {n = 8, c = CREAM} = {}) {
  const pts = rings.map(r => {
    const cx = r.x || 0, cy = r.y, cz = r.z || 0, rx = r.rx, rz = r.rz ?? rx, tw = r.twist || 0
    return Array.from({length: n}, (_, i) => {
      const a = tw + (i * tau) / n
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

// Delighted chef savoring eye: warm sparkling eye with soft golden iris & high cheerful arched brow!
function chefEye(b, x, y, z, r, side) {
  b.at(x, y, z, 0, () => {
    b.cyl(r * 1.15, r * 0.36, 0, 0, r * 0.1, {c: INK, rx: PI / 2, n: 7})
    b.ball(r, 0, 0, -r * 0.08, {c: WHITE, detail: 0, s: [1, 1, 0.72]})
    b.cyl(r * 0.62, r * 0.14, 0, 0.01, -r * 0.62, {c: '#e69b3a', rx: PI / 2, n: 6})
    b.cyl(r * 0.40, r * 0.14, 0, 0.02, -r * 0.68, {c: INK, rx: PI / 2, n: 6})
    b.ball(r * 0.22, r * 0.2, r * 0.22, -r * 0.84, {c: WHITE, gem: true, glow: true})
    // Warm happy lower cheek push-up
    b.box(r * 1.6, r * 0.30, r * 0.75, 0, -r * 0.70, -r * 0.10, {c: sunlit(WOOD, 0.16), rz: side * 0.14})
    // High delighted arched brow (warmly lifted, zero V-frown!)
    b.box(r * 1.75, r * 0.26, r * 0.38, 0, r * 1.18, -r * 0.40, {c: shaded(WOOD, 0.28), rz: -side * 0.24})
  })
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      const woodDk = shaded(WOOD, 0.28), woodLt = sunlit(WOOD, 0.16), brass = L.metal[0], leafDk = L.leaf[0], leafLt = L.leaf[1]
      mat(b)
      rail(b)
      // Sign plate at [0.45, -0.29]
      b.chamfer(0.62, 0.17, 0.05, 0, 0.45, -0.255, {c: brass, r: 0.02})
      for (const s of [-1, 1]) ball(b, 0.028, s * 0.33, 0.45, -0.27, L.pop)
      rod(b, [[0, 0.45, -0.24], [0, 0.45, 0]], 0.03, L.metal[1])

      // Three sturdy turned-wood tripod claw feet grounded on y = 0
      for (let i = 0; i < 3; i++) {
        const a = PI / 6 + (i * tau) / 3
        b.at(0.23 * cos(a), 0, 0.23 * sin(a), -a + PI / 2, () => {
          b.box(0.118, 0.050, 0.11, 0, 0.025, 0, {c: woodDk})
          for (const ta of [-0.55, 0, 0.55]) {
            b.box(0.04, 0.036, 0.074, sin(ta) * 0.084, 0.018, -cos(ta) * 0.084, {c: brass, ry: -ta})
          }
        })
      }

      // Wood-turned spice-mill body WITH HELICAL TWISTING NECK
      loftRings(b, [
        {y: 0.06, rx: 0.23, rz: 0.21, c: woodDk, twist: 0},
        {y: 0.28, rx: 0.29, rz: 0.26, c: WOOD, twist: 0.12},
        {y: 0.52, rx: 0.26, rz: 0.24, c: WOOD, twist: 0.24},
        {y: 0.68, rx: 0.145, rz: 0.14, c: woodDk, twist: 0.55},
        {y: 0.78, rx: 0.135, rz: 0.13, c: woodLt, twist: 0.92},
        {y: 0.88, rx: 0.17, rz: 0.16, c: WOOD, twist: 1.25},
        {y: 1.04, rx: 0.24, rz: 0.22, c: WOOD, twist: 1.25},
        {y: 1.18, rx: 0.21, rz: 0.19, c: woodLt, twist: 1.25},
        {y: 1.23, rx: 0.11, rz: 0.11, c: brass, twist: 1.25},
      ], {n: 8})
      for (const [rr, yy] of [[0.29, 0.28], [0.148, 0.68], [0.148, 0.84], [0.245, 1.05]]) {
        b.ring(rr, 0.02, 0, yy, 0, {c: brass, rx: PI / 2, n: 10, m: 3})
      }

      // Curved wooden waist shelf on BACK holding 5 corked spice jars
      const shelfPts = []
      for (let i = 0; i <= 6; i++) {
        const a = PI * (0.04 + (i * 0.92) / 6)
        shelfPts.push([0.32 * cos(a), 0.54, 0.3 * sin(a)])
      }
      b.bar(shelfPts, 0.036, {c: woodDk, n: 5, smooth: false})
      const jarCols = ['#ff8f6b', '#8ccf5c', '#ffd166', '#c22a5c', '#56d6b4']
      for (let i = 0; i < 5; i++) {
        const a = PI * (0.14 + i * 0.18)
        const jx = 0.32 * cos(a), jz = 0.3 * sin(a)
        disc(b, 0.036, 0.1, jx, 0.61, jz, jarCols[i], {n: 6})
        disc(b, 0.022, 0.03, jx, 0.675, jz, CREAM, {n: 6})
      }

      // DISTINCT EXPRESSION: Delighted chef savoring face — sparkling eyes, rosy cheeks, lush leaf moustache, happy smile!
      chefEye(b, -0.09, 1.08, -0.215, 0.056, -1)
      chefEye(b, 0.09, 1.08, -0.215, 0.056, 1)
      b.ball(0.052, 0, 0.985, -0.225, {c: L.seat[0], detail: 0})
      for (const s of [-1, 1]) {
        b.ball(0.034, s * 0.165, 1.00, -0.19, {c: CHEEK, detail: 0, s: [1.1, 0.72, 0.55]})
        // Lush twin-leaf herbal moustache
        b.slab([[0, 0.02], [s * 0.12, 0.05], [s * 0.22, -0.02], [s * 0.14, -0.06], [0, -0.02]], 0.03, s * 0.02, 0.915, -0.21, {c: leafLt, ry: -s * 0.25})
        b.slab([[0, 0], [s * 0.1, -0.03], [s * 0.18, -0.09], [s * 0.08, -0.08]], 0.024, s * 0.02, 0.895, -0.2, {c: leafDk, ry: -s * 0.25})
      }
      // Warm beaming smile peeking beneath the herbal moustache
      b.box(0.058, 0.02, 0.026, 0, 0.84, -0.195, {c: INK})
      b.box(0.044, 0.018, 0.024, -0.04, 0.855, -0.19, {c: INK, rz: -0.5})
      b.box(0.044, 0.018, 0.024, 0.04, 0.855, -0.19, {c: INK, rz: 0.5})

      // Turned-wood arms + crank & lever grips
      b.bar([[0.18, 0.82, -0.02], [0.34, 0.88, -0.09], [0.34, 0.93, -0.14]], 0.032, {c: WOOD, n: 5, smooth: false})
      b.chamfer(0.07, 0.06, 0.06, 0.34, 0.93, -0.15, {c: woodLt, r: 0.016})
      b.at(0.34, 0.93, -0.16, 0, () => {
        b.ring(0.08, 0.015, 0, 0, -0.05, {c: brass, n: 10, m: 3})
        ball(b, 0.032, 0.08, 0, -0.08, L.pop)
        rod(b, [[0, 0, 0], [0, 0, -0.05]], 0.018, L.metal[1])
      })

      b.bar([[-0.22, 0.64, -0.04], [-0.34, 0.66, -0.1], [-0.33, 0.68, -0.15]], 0.032, {c: WOOD, n: 5, smooth: false})
      b.chamfer(0.07, 0.06, 0.06, -0.33, 0.68, -0.16, {c: woodLt, r: 0.016})
      b.at(-0.33, 0.68, -0.17, 0, () => {
        rod(b, [[0, 0, 0], [0, 0.02, -0.12]], 0.02, brass)
        ball(b, 0.046, 0, 0.03, -0.15, L.pop, {detail: 0})
      })
    },
  },
  move: {
    pivot: [0, 1.24, 0],
    build(b) {
      // Turning brass spice-mill crank arm on top
      b.at(0, 1.24, 0, 0, () => {
        lathe(b, [[0.11, 0], [0.09, 0.07], [0.04, 0.11]], L.metal[0])
        rod(b, [[0, 0.08, 0], [0, 0.17, 0], [0.3, 0.19, 0]], 0.028, L.metal[0])
        ball(b, 0.072, 0.31, 0.23, 0, L.pop, {detail: 1})
      })
    },
  },
}
