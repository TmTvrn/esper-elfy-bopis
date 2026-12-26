import {PI, tau, sin, cos, mix, sunlit} from 'kit'

const INK = '#2b2740',
  CREAM = '#fff1cc',
  WHITE = '#fff8ee',
  CHEEK = '#ffb08c'

// Star Post land palette (limit: 1,400 triangles!)
const L = {
  floor: ['#a2a8c6', '#bac1dc', '#676c93', '#f2f5ff'],
  wall: ['#0d4a54', '#157a80', '#4db3b0'],
  metal: ['#ccd5e8', '#5d6789'],
  seat: ['#157a80', '#0c4d56'],
  glow: '#ffe39a',
  pop: '#ffd24a',
}

const disc = (b, r, h, x, y, z, c, o = {}) => b.cyl(r, h, x, y, z, {c, n: o.n || 8, ...o})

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

function star(b, n, r, x, y, z, c) {
  for (let i = 0; i < n; i++) {
    const a = PI / 2 + (i * tau) / n, w = PI / n
    b.slab([[0, 0], [r * 0.45 * cos(a - w), r * 0.45 * sin(a - w)], [r * cos(a), r * sin(a)], [r * 0.45 * cos(a + w), r * 0.45 * sin(a + w)]], 0.024, x, y, z, {c})
  }
}

// Lean mat (60 tris) matching 1.44 m diameter
function mat(b) {
  const floor = sunlit(L.floor[1], 0.22), edge = mix(L.glow, L.floor[1], 0.2), R = 0.72, Z = -0.14
  const at = (r, i, y) => [r * cos((i * tau) / 14), y, Z + r * sin((i * tau) / 14)]
  for (let i = 0; i < 14; i++) {
    b.tri([0, 0.006, Z], at(R - 0.05, i, 0.006), at(R - 0.05, i + 1, 0.006), {c: floor})
    const [a, c, d, e] = [at(R - 0.05, i, 0.008), at(R - 0.05, i + 1, 0.008), at(R, i + 1, 0.003), at(R, i, 0.003)]
    b.tri(a, e, d, {c: edge, glow: true}).tri(a, d, c, {c: edge, glow: true})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      const dark = L.wall[0], teal = L.wall[1], aqua = L.wall[2], silver = L.metal[0], pop = L.pop
      mat(b)

      // Star Post guest-care low pedestal table (y = 0 .. 0.80)
      disc(b, 0.26, 0.05, 0, 0.025, 0.02, dark, {n: 10})
      disc(b, 0.085, 0.74, 0, 0.40, 0.02, teal, {n: 8})
      disc(b, 0.46, 0.055, 0, 0.775, 0.02, silver, {n: 12})
      disc(b, 0.40, 0.015, 0, 0.805, 0.02, '#6c5ce7', {n: 12})

      // Cute Star Post sprite standing on the 0.80 m table
      for (const s of [-1, 1]) {
        b.box(0.095, 0.042, 0.13, s * 0.125, 0.822, 0.06, {c: dark, ry: -s * 0.18})
        b.box(0.065, 0.032, 0.05, s * 0.125, 0.818, -0.015, {c: pop, ry: -s * 0.18})
      }
      loftRings(b, [
        {y: 0.84, z: 0.08, rx: 0.15, rz: 0.11, c: dark},
        {y: 1.04, z: 0.08, rx: 0.18, rz: 0.13, c: teal},
        {y: 1.26, z: 0.08, rx: 0.16, rz: 0.12, c: teal},
        {y: 1.44, z: 0.07, rx: 0.11, rz: 0.09, c: pop},
        {y: 1.58, z: 0.05, rx: 0.145, rz: 0.11, c: aqua},
        {y: 1.68, z: 0.05, rx: 0.095, rz: 0.085, c: aqua},
      ], {n: 7})
      b.bar([[0, 1.24, 0.08], [0, 1.24, -0.05]], 0.036, {c: silver, n: 5, smooth: false})

      // 5-point golden star crest behind head + star cape on BACK
      star(b, 5, 0.19, 0, 1.56, 0.13, pop)
      b.slab([[-0.11, 0.18], [0.11, 0.18], [0.18, -0.22], [-0.18, -0.22]], 0.026, 0, 1.12, 0.2, {c: dark, rx: 0.16})
      star(b, 5, 0.09, 0, 1.14, 0.225, pop)

      // DISTINCT EXPRESSION: Warm helpful BEAM peeking cleanly ABOVE the wheel!
      for (const s of [-1, 1]) {
        b.at(s * 0.068, 1.61, -0.048, 0, () => {
          b.ball(0.036, 0, 0, 0, {c: WHITE, detail: 0, s: [1, 1.05, 0.75]})
          b.cyl(0.021, 0.01, 0, 0, -0.025, {c: INK, rx: PI / 2, n: 6})
          b.ball(0.009, 0.008, 0.009, -0.032, {c: WHITE, gem: true, glow: true})
          b.box(0.066, 0.012, 0.018, 0, 0.044, -0.014, {c: dark, rz: -s * 0.24})
        })
        b.ball(0.022, s * 0.102, 1.56, -0.038, {c: CHEEK, detail: 0, s: [1.1, 0.7, 0.5]})
      }
      // Wide warm beaming curved smile clearly visible above the wheel rim!
      b.box(0.052, 0.018, 0.022, 0, 1.54, -0.055, {c: INK})
      b.box(0.042, 0.016, 0.02, -0.036, 1.555, -0.05, {c: INK, rz: -0.52})
      b.box(0.042, 0.016, 0.02, 0.036, 1.555, -0.05, {c: INK, rz: 0.52})

      // Welcoming arms holding up the wheel + sign plate
      for (const s of [-1, 1]) {
        b.bar([[s * 0.15, 1.28, 0.08], [s * 0.35, 1.28, 0.02], [s * 0.33, 1.22, -0.05]], 0.03, {c: aqua, n: 5, smooth: false})
        b.box(0.065, 0.055, 0.055, s * 0.33, 1.22, -0.055, {c: CREAM})
      }
      b.box(0.50, 0.14, 0.045, 0, 0.90, -0.20, {c: silver})
      b.bar([[0, 0.90, -0.18], [0, 0.90, 0.06]], 0.022, {c: L.metal[1], n: 4, smooth: false})
      // Golden wheel pointer at top of wheel (clearing the beaming face!)
      b.slab([[-0.038, 0.052], [0.038, 0.052], [0, -0.045]], 0.028, 0, 1.50, -0.10, {c: pop})
    },
  },
  move: {
    pivot: [0, 1.24, -0.06],
    build(b) {
      // 8-slice colorful spinning welcome wheel
      b.at(0, 1.24, -0.06, 0, () => {
        for (let i = 0; i < 8; i++) {
          const a = (i * PI) / 4
          b.slab(
            [[0, 0], [0.29 * cos(a - PI / 8), 0.29 * sin(a - PI / 8)], [0.29 * cos(a + PI / 8), 0.29 * sin(a + PI / 8)]],
            0.045, 0, 0, 0,
            {c: [L.pop, CREAM, L.seat[0], '#ff8fb0'][i % 4]},
          )
          b.box(0.036, 0.036, 0.036, 0.29 * cos(a), 0.29 * sin(a), -0.026, {c: L.metal[0]})
        }
        disc(b, 0.06, 0.07, 0, 0, -0.025, INK, {rx: PI / 2, n: 8})
      })
    },
  },
}
