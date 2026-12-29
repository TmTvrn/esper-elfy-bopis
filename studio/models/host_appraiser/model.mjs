import {mix, shaded, PI, tau, sin, cos} from 'kit'
import {eye as parkEye} from 'parts'

const INK = '#171522'

function triOut(b, p0, p1, p2, ref, o) {
  const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = -(p1[2] - p0[2])
  const bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = -(p2[2] - p0[2])
  const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx
  const mx = (p0[0] + p1[0] + p2[0]) / 3 - ref[0]
  const my = (p0[1] + p1[1] + p2[1]) / 3 - ref[1]
  const mz = -((p0[2] + p1[2] + p2[2]) / 3 - ref[2])
  if (nx * mx + ny * my + nz * mz >= 0) b.tri(p0, p1, p2, o)
  else b.tri(p0, p2, p1, o)
}

function quadOut(b, a, c, d, e, ref, o) {
  triOut(b, a, c, d, ref, o)
  triOut(b, a, d, e, ref, o)
}

function loft(b, rings, cList, capBot = true, capTop = true) {
  const n = rings[0].length
  const midOf = r => {
    let x = 0, y = 0, z = 0
    for (const p of r) { x += p[0]; y += p[1]; z += p[2] }
    return [x / n, y / n, z / n]
  }
  for (let k = 0; k < rings.length - 1; k++) {
    const r0 = rings[k], r1 = rings[k + 1]
    const m0 = midOf(r0), m1 = midOf(r1)
    const ref = [(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2, (m0[2] + m1[2]) / 2]
    const col = Array.isArray(cList) ? cList[Math.min(k, cList.length - 1)] : cList
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      const c = typeof col === 'function' ? col(i, k) : col
      quadOut(b, r0[i], r0[j], r1[j], r1[i], ref, {c})
    }
  }
  if (capBot) {
    const r0 = rings[0], m0 = midOf(r0), m1 = midOf(rings[1])
    const c = Array.isArray(cList) ? (typeof cList[0] === 'function' ? cList[0](0, 0) : cList[0]) : cList
    for (let i = 0; i < n; i++) triOut(b, m0, r0[i], r0[(i + 1) % n], m1, {c})
  }
  if (capTop) {
    const rL = rings.at(-1), mL = midOf(rL), mP = midOf(rings.at(-2))
    const col = Array.isArray(cList) ? cList.at(-1) : cList
    const c = typeof col === 'function' ? col(0, rings.length - 2) : col
    for (let i = 0; i < n; i++) triOut(b, mL, rL[i], rL[(i + 1) % n], mP, {c})
  }
}

function ringPts(n, y, rx, rz, cx = 0, cz = 0, phase = 0) {
  return Array.from({length: n}, (_, i) => {
    const a = phase + (tau * i) / n
    return [cx + rx * cos(a), y, cz + rz * sin(a)]
  })
}

function flatFold(b, pts, thick, cFront, cBack = cFront) {
  const [a, c, d] = pts
  const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2]
  const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
  const l = Math.hypot(nx, ny, nz) || 1
  nx = (nx / l) * thick * 0.5
  ny = (ny / l) * thick * 0.5
  nz = (nz / l) * thick * 0.5
  const A = pts.map(p => [p[0] + nx, p[1] + ny, p[2] + nz])
  const B = pts.map(p => [p[0] - nx, p[1] - ny, p[2] - nz])
  const ref = [(a[0] + c[0] + d[0]) / 3, (a[1] + c[1] + d[1]) / 3, (a[2] + c[2] + d[2]) / 3]
  triOut(b, A[0], A[1], A[2], ref, {c: cFront})
  triOut(b, B[0], B[1], B[2], ref, {c: cBack})
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3
    quadOut(b, A[i], A[j], B[j], B[i], ref, {c: cBack})
  }
}

const skin = '#f4b8cf',
  skinShade = shaded(skin, 0.2),
  coat = '#3b7d57',
  coatDark = '#1f4a3b',
  vestDark = '#8f2742',
  vest = mix(vestDark, '#f2c8b0', 0.34),
  brass = '#f0dc82',
  silver = '#dbe0ce',
  shoe = '#261a24'

function buildArm(b, side, withGem) {
  b.ball(0.054, 0, 0, 0, {c: coat, detail: 1})
  b.bar([[0, 0, 0], [side * 0.065, -0.16, -0.03], [side * 0.075, -0.32, -0.08]], t => 0.046 - 0.012 * t, {c: coat, n: 6, smooth: false})
  const hx = side * 0.075, hy = -0.34, hz = -0.09
  b.cyl(0.042, 0.038, hx, hy + 0.04, hz + 0.005, {c: silver, n: 7})
  b.box(0.046, 0.046, 0.034, hx, hy, hz, {c: skin})
  for (const [dx, dy, dz] of [[-0.022, -0.035, -0.028], [0.004, -0.055, -0.022], [0.024, -0.048, -0.012]]) {
    b.bar([[hx + side * dx * 0.5, hy - 0.012, hz], [hx + side * dx, hy + dy, hz + dz]], t => 0.011 - 0.004 * t, {c: skin, n: 4, smooth: false})
  }
  if (withGem) {
    b.ball(0.092, hx - 0.015, hy - 0.095, hz - 0.05, {c: ['#7a5cd6', '#c9b2ff'], gem: true, s: [0.85, 1.25, 0.85]})
    b.ball(0.025, hx + 0.02, hy - 0.06, hz - 0.095, {c: '#ffffff', glow: true, detail: 0})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      for (const s of [-1, 1]) {
        const x = s * 0.125
        b.chamfer(0.095, 0.066, 0.165, x, 0.033, -0.025, {c: shoe, r: 0.015})
        b.box(0.035, 0.022, 0.016, x, 0.05, -0.105, {c: brass})
        b.cyl(0.048, 0.23, x, 0.17, 0, {c: coatDark, n: 7})
      }

      const baseR = ringPts(10, 0.27, 0.255, 0.225, 0, -0.02, PI / 10)
      const bellyR = ringPts(10, 0.45, 0.335, 0.305, 0, -0.055, PI / 10)
      const midR = ringPts(10, 0.66, 0.285, 0.25, 0, -0.035, PI / 10)
      const chestR = ringPts(10, 0.86, 0.21, 0.18, 0, -0.015, PI / 10)
      const neckR = ringPts(10, 0.98, 0.12, 0.11, 0, -0.01, PI / 10)
      loft(b, [baseR, bellyR, midR, chestR, neckR], [coatDark, coat, coat, coatDark])

      const vBot = ringPts(8, 0.31, 0.175, 0.12, 0, -0.19, PI / 8)
      const vBel = ringPts(8, 0.47, 0.228, 0.168, 0, -0.235, PI / 8)
      const vMid = ringPts(8, 0.66, 0.19, 0.135, 0, -0.195, PI / 8)
      const vTop = ringPts(8, 0.85, 0.135, 0.095, 0, -0.145, PI / 8)
      loft(b, [vBot, vBel, vMid, vTop], [vestDark, vest, vest])
      for (const s of [-1, 1]) {
        b.bar([[s * 0.11, 0.92, -0.135], [s * 0.18, 0.72, -0.225], [s * 0.21, 0.46, -0.295], [s * 0.15, 0.30, -0.23]], 0.026, {c: coatDark, n: 4, smooth: false})
      }
      for (let i = 0; i < 4; i++) {
        const y = 0.39 + i * 0.105
        const z = -0.35 - (i === 1 ? 0.034 : i === 0 ? 0.012 : i === 2 ? -0.018 : -0.078)
        b.ball(0.017, 0, y, z, {c: brass, detail: 0})
      }
      b.bar([[0.01, 0.56, -0.38], [0.11, 0.49, -0.382], [0.20, 0.53, -0.32]], 0.009, {c: brass, n: 4, smooth: false})
      b.cyl(0.118, 0.045, 0, 0.96, -0.01, {c: silver, n: 8})
      for (const s of [-1, 1]) flatFold(b, [[0, 0.935, -0.14], [s * 0.07, 0.96, -0.15], [s * 0.07, 0.91, -0.15]], 0.016, vestDark, shoe)

      b.box(0.24, 0.044, 0.028, 0, 0.52, 0.24, {c: vestDark})
      b.box(0.055, 0.052, 0.034, 0, 0.52, 0.255, {c: brass})
      b.box(0.024, 0.22, 0.02, 0, 0.38, 0.23, {c: coatDark})
      b.box(0.082, 0.155, 0.165, -0.27, 0.44, 0.11, {c: '#7a4526', ry: 0.35})
      b.box(0.09, 0.055, 0.172, -0.275, 0.50, 0.11, {c: '#5a3019', ry: 0.35})
      b.ball(0.018, -0.318, 0.47, 0.10, {c: brass, detail: 0})
    },
  },
  head: {
    pivot: [0, 0.98, -0.02],
    build(b) {
      b.at(0, 0.98, -0.02, 0, () => {
        const neckR = ringPts(8, 0.0, 0.09, 0.09, 0, 0, PI / 8)
        const jawR = ringPts(8, 0.09, 0.17, 0.16, 0, -0.01, PI / 8)
        const eyeR = ringPts(8, 0.21, 0.205, 0.19, 0, -0.01, PI / 8)
        const browR = ringPts(8, 0.32, 0.18, 0.17, 0, 0, PI / 8)
        const crownR = ringPts(8, 0.40, 0.125, 0.13, 0, 0.01, PI / 8)
        loft(b, [neckR, jawR, eyeR, browR, crownR], [skinShade, skin, skin, skin])

        for (let i = 0; i < 3; i++) {
          const z = -0.04 + i * 0.065
          const h = 0.48 - i * 0.025
          flatFold(b, [[0, 0.37, z - 0.03], [0, h, z + 0.04], [0, 0.33, z + 0.08]], 0.026, vestDark, skinShade)
        }

        // Distinct inquisitive left eye (-x): warm amber-rose iris with raised skeptical collector brow!
        parkEye(b, -0.096, 0.215, -0.188, 0.040, {
          iris: '#ff9650',
          rim: vestDark,
          lid: skinShade,
          shut: 0.25,
          turn: 0.24,
          look: [0.14, 0.05],
        })
        b.box(0.082, 0.016, 0.022, -0.096, 0.286, -0.188, {c: vestDark, rz: 0.24})

        // Distinct magnified right eye (+x) inside jeweler's loupe: luminous amethyst-violet iris with concentric gem sparkle!
        b.cyl(0.086, 0.014, 0.095, 0.22, -0.218, {c: '#f5ebff', glow: true, rx: PI / 2, n: 12})
        b.cyl(0.068, 0.014, 0.095, 0.22, -0.224, {c: '#b56eff', glow: true, rx: PI / 2, n: 12})
        b.cyl(0.036, 0.012, 0.095, 0.22, -0.231, {c: INK, rx: PI / 2, n: 10})
        b.ball(0.018, 0.122, 0.246, -0.238, {c: '#ffffff', glow: true, gem: true})
        b.ball(0.010, 0.072, 0.194, -0.238, {c: '#e6c8ff', glow: true, gem: true})
        b.cyl(0.104, 0.048, 0.095, 0.22, -0.215, {c: '#7a5224', rx: PI / 2, n: 12, open: true})
        b.ring(0.104, 0.016, 0.095, 0.22, -0.24, {c: brass, m: 4, n: 12})
        b.ring(0.104, 0.012, 0.095, 0.22, -0.192, {c: '#7a5224', m: 4, n: 12})
        b.bar([[0.195, 0.20, -0.22], [0.23, 0.09, -0.17], [0.19, -0.02, -0.13]], 0.008, {c: brass, n: 4, smooth: false})
        b.box(0.106, 0.016, 0.022, 0.095, 0.338, -0.190, {c: vestDark, rz: -0.12})

        // Delicate pursed rose-berry "ooh/hmm" bud mouth (zero mustache!)
        b.ball(0.028, 0.008, 0.106, -0.178, {c: '#b53658', detail: 0, s: [1.15, 0.85, 0.55]})
        b.ball(0.015, 0.008, 0.108, -0.190, {c: '#3a1020', detail: 0, s: [0.95, 0.80, 0.45]})
        b.ball(0.016, 0.008, 0.094, -0.188, {c: '#ff9eb8', detail: 0, s: [1.1, 0.42, 0.38]})
      })
    },
  },
  left: {
    pivot: [-0.22, 0.85, -0.01],
    build(b) {
      b.at(-0.22, 0.85, -0.01, 0, () => buildArm(b, -1, false))
    },
  },
  right: {
    pivot: [0.22, 0.85, -0.01],
    build(b) {
      b.at(0.22, 0.85, -0.01, 0, () => buildArm(b, 1, true))
    },
  },
}
