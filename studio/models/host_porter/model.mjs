import {mix, sunlit, shaded, PI, tau, sin, cos} from 'kit'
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

function alienHand(b, x, y, z, side, c, scale = 0.92) {
  const s = scale
  b.box(0.068 * s, 0.064 * s, 0.044 * s, x, y, z, {c})
  b.bar([[x - side * 0.026 * s, y + 0.008 * s, z - 0.01 * s], [x - side * 0.054 * s, y - 0.026 * s, z - 0.04 * s]], 0.015 * s, {c, n: 4, smooth: false})
  for (const [fx, fz] of [[-0.017, -0.012], [0.02, -0.006]]) {
    b.bar(
      [
        [x + side * fx * s, y - 0.022 * s, z + fz * s],
        [x + side * fx * 1.05 * s, y - 0.072 * s, z + (fz - 0.024) * s],
      ],
      t => (0.016 - 0.004 * t) * s,
      {c, n: 4, smooth: false},
    )
  }
}

const skin = '#a8e4d8',
  skinShade = shaded(skin, 0.2),
  coat = '#c4633f',
  coatLight = '#eb9360',
  coatDark = '#8c3f30',
  pants = '#2b3944',
  boot = '#1c242c',
  brass = '#f0bd55',
  silver = '#b4c2cf',
  cream = '#f6ebd4'

function buildArm(b, side, withTool) {
  b.ball(0.066, 0, 0, 0, {c: coat, detail: 1})
  b.bar([[0, 0, 0], [side * 0.042, -0.19, -0.015], [side * 0.048, -0.37, -0.05]], t => 0.054 - 0.01 * t, {c: coat, n: 6, smooth: false})
  b.cyl(0.052, 0.045, side * 0.048, -0.34, -0.045, {c: coatDark, n: 7})
  b.ring(0.053, 0.008, side * 0.048, -0.325, -0.045, {c: brass, rx: PI / 2, m: 4, n: 7})
  const hx = side * 0.048, hy = -0.39, hz = -0.055
  alienHand(b, hx, hy, hz, side, cream, 0.92)
  if (withTool) {
    b.bar([[hx, hy + 0.04, hz], [hx, hy - 0.26, hz - 0.03]], 0.017, {c: '#7a4526', n: 5, smooth: false})
    b.ring(0.114, 0.02, hx, hy - 0.36, hz - 0.03, {c: brass, m: 4, n: 10})
    b.cyl(0.100, 0.018, hx, hy - 0.36, hz - 0.036, {c: '#6dff8c', glow: true, rx: PI / 2, n: 10})
    b.cyl(0.100, 0.016, hx, hy - 0.36, hz - 0.022, {c: coatDark, rx: PI / 2, n: 10})
    b.cyl(0.050, 0.018, hx, hy - 0.36, hz - 0.016, {c: brass, rx: PI / 2, n: 8})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      for (const s of [-1, 1]) {
        const x = s * 0.122
        b.chamfer(0.11, 0.082, 0.185, x, 0.041, -0.025, {c: boot, r: 0.016})
        b.box(0.114, 0.02, 0.19, x, 0.01, -0.025, {c: INK})
        b.cyl(0.06, 0.34, x, 0.24, 0, {c: pants, n: 8, r2: 0.07})
        b.box(0.016, 0.31, 0.024, x + s * 0.06, 0.24, 0, {c: brass})
      }
      const hemR = ringPts(10, 0.39, 0.235, 0.18, 0, 0, PI / 10)
      const waistR = ringPts(10, 0.56, 0.205, 0.16, 0, 0, PI / 10)
      const chestR = ringPts(10, 0.86, 0.285, 0.195, 0, 0, PI / 10)
      const shR = ringPts(10, 0.99, 0.275, 0.17, 0, 0, PI / 10)
      const collarR = ringPts(10, 1.05, 0.13, 0.12, 0, 0, PI / 10)
      loft(b, [hemR, waistR, chestR, shR, collarR], [coatDark, coat, coat, coatLight])

      b.cyl(0.128, 0.075, 0, 1.05, 0, {c: coatDark, n: 10, r2: 0.114})
      b.ring(0.12, 0.012, 0, 1.08, 0, {c: brass, rx: PI / 2, m: 4, n: 10})

      b.chamfer(0.22, 0.42, 0.036, 0, 0.77, -0.185, {c: coatDark, r: 0.01, top: [1.18, 1]})
      flatFold(b, [[-0.07, 1.02, -0.155], [0.07, 1.02, -0.155], [0, 0.89, -0.208]], 0.014, cream, cream)
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const y = 0.62 + i * 0.095
          const bx = s * (0.064 + i * 0.011)
          b.cyl(0.019, 0.015, bx, y, -0.206 - i * 0.002, {c: brass, rx: PI / 2, n: 6})
        }
      }
      for (const s of [-1, 1]) {
        b.box(0.13, 0.034, 0.11, s * 0.24, 1.005, 0, {c: coatDark, rz: -s * 0.14})
        b.box(0.122, 0.016, 0.09, s * 0.245, 1.025, 0, {c: brass, rz: -s * 0.14})
        b.cyl(0.024, 0.088, s * 0.305, 0.99, 0, {c: brass, rx: PI / 2, n: 6})
      }
      b.cyl(0.218, 0.055, 0, 0.56, 0, {c: boot, n: 10, s: [1, 1, 0.78]})
      b.box(0.09, 0.068, 0.03, 0, 0.56, -0.178, {c: brass})
      b.box(0.044, 0.036, 0.036, 0, 0.56, -0.182, {c: boot})

      b.bar([[-0.18, 0.99, -0.135], [-0.06, 0.83, -0.208], [0.06, 0.71, -0.208]], 0.008, {c: brass, n: 4, smooth: false})
      b.cyl(0.02, 0.07, 0.075, 0.695, -0.212, {c: brass, rz: 0.55, n: 6})
      b.ball(0.026, 0.10, 0.675, -0.212, {c: brass, detail: 0})

      b.box(0.026, 0.42, 0.02, 0, 0.77, 0.185, {c: coatDark})
      b.box(0.20, 0.048, 0.028, 0, 0.56, 0.17, {c: coatDark})
      for (const s of [-1, 1]) b.cyl(0.017, 0.016, s * 0.075, 0.56, 0.188, {c: brass, rx: PI / 2, n: 6})
      b.box(0.038, 0.16, 0.024, 0, 0.46, 0.178, {c: pants})
      b.box(0.105, 0.135, 0.05, -0.16, 0.50, 0.155, {c: '#5a3222', ry: -0.35})
      b.box(0.028, 0.024, 0.018, -0.17, 0.52, 0.182, {c: brass, ry: -0.35})
    },
  },
  head: {
    pivot: [0, 1.06, 0],
    build(b) {
      b.at(0, 1.06, 0, 0, () => {
        const neckR = ringPts(8, 0.0, 0.09, 0.088, 0, 0, PI / 8)
        const jawR = ringPts(8, 0.075, 0.14, 0.14, 0, -0.02, PI / 8)
        const cheekR = ringPts(8, 0.195, 0.215, 0.185, 0, -0.01, PI / 8)
        const browR = ringPts(8, 0.295, 0.205, 0.185, 0, -0.015, PI / 8)
        const crownR = ringPts(8, 0.36, 0.18, 0.17, 0, 0, PI / 8)
        loft(b, [neckR, jawR, cheekR, browR, crownR], [skinShade, skin, skin, skin])

        for (const s of [-1, 1]) {
          flatFold(b, [[s * 0.19, 0.25, 0.02], [s * 0.275, 0.27, 0.05], [s * 0.21, 0.15, 0.03]], 0.024, skinShade, coatDark)
          b.box(0.022, 0.065, 0.026, s * 0.23, 0.22, 0.03, {c: brass, rz: -s * 0.2})
        }

        // Distinct alert signal-gold eyes with tall proud irises & confident terracotta brows
        for (const s of [-1, 1]) {
          parkEye(b, s * 0.088, 0.218, -0.182, 0.048, {
            iris: '#ffca3a',
            rim: coatDark,
            white: true,
            turn: -s * 0.22,
            look: [0, 0.06],
          })
          b.box(0.096, 0.020, 0.026, s * 0.09, 0.288, -0.186, {c: coatDark, rz: -s * 0.12})
        }
        // Subtle alien bridge ridge
        b.box(0.028, 0.036, 0.028, 0, 0.176, -0.192, {c: skinShade})
        // Warm cordial open grin (clear smile with rosy lower lip & white upper smile edge — zero mustache!)
        b.ball(0.044, 0, 0.106, -0.170, {c: '#7a2638', detail: 0, s: [1.45, 0.72, 0.45]})
        b.ball(0.034, 0, 0.094, -0.176, {c: '#e87c8a', detail: 0, s: [1.25, 0.42, 0.38]})
        b.box(0.072, 0.015, 0.014, 0, 0.120, -0.184, {c: '#fffdf5'})

        // Tall station cap
        b.cyl(0.20, 0.065, 0, 0.38, 0, {c: coatDark, n: 10})
        b.cyl(0.20, 0.17, 0, 0.498, 0, {c: coat, n: 10, r2: 0.24})
        b.cyl(0.24, 0.022, 0, 0.59, 0, {c: coatLight, n: 10, r2: 0.215})
        b.ring(0.202, 0.013, 0, 0.41, 0, {c: brass, rx: PI / 2, m: 4, n: 10})
        b.box(0.26, 0.024, 0.145, 0, 0.355, -0.185, {c: boot, rx: 0.18})
        b.box(0.23, 0.012, 0.032, 0, 0.365, -0.25, {c: silver, rx: 0.18})
        b.box(0.075, 0.075, 0.026, 0, 0.50, -0.228, {c: brass, rz: PI / 4})
        b.ball(0.024, 0, 0.50, -0.242, {c: '#6dff8c', detail: 0})
        for (const s of [-1, 1]) b.box(0.058, 0.02, 0.016, s * 0.072, 0.50, -0.222, {c: silver, rz: s * 0.2})
      })
    },
  },
  left: {
    pivot: [-0.275, 0.94, 0],
    build(b) {
      b.at(-0.275, 0.94, 0, 0, () => buildArm(b, -1, false))
    },
  },
  right: {
    pivot: [0.275, 0.94, 0],
    build(b) {
      b.at(0.275, 0.94, 0, 0, () => buildArm(b, 1, true))
    },
  },
}
