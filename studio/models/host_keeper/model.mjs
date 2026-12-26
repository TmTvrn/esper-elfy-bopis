import {sunlit, shaded, PI, tau, sin, cos} from 'kit'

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

function alienHand(b, x, y, z, side, c, {scale = 0.95, cuff = null, cuffC = null} = {}) {
  const s = scale
  if (cuff) b.cyl(cuff[0], cuff[1], x, y + cuff[2], z, {c: cuffC, n: 7})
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

const skin = '#9fd8ff',
  skinShade = shaded(skin, 0.22),
  tunic = '#59438c',
  tunicDark = '#2f2350',
  tunicLight = '#8a6fba',
  bronze = '#e0a34a',
  bronzeDark = '#8d5a2b',
  water = '#39d8e6',
  padDark = '#1f7f83',
  padMid = '#3fb7a6',
  lotus = '#ff8fb0'

function buildArm(b, side, withNet) {
  b.ball(0.048, 0, 0, 0, {c: tunic, detail: 1})
  b.bar([[0, 0, 0], [side * 0.06, -0.22, -0.02], [side * 0.07, -0.45, -0.08]], t => 0.036 - 0.008 * t, {c: tunic, n: 6, smooth: false})
  const hx = side * 0.07, hy = -0.47, hz = -0.09
  alienHand(b, hx, hy, hz, side, skin, {scale: 0.95, cuff: [0.04, 0.038, 0.045], cuffC: padMid})
  if (withNet) {
    b.bar([[hx, hy + 0.46, hz + 0.06], [hx, hy - 0.32, hz - 0.14]], 0.016, {c: bronzeDark, n: 5, smooth: false})
    b.ring(0.155, 0.016, hx, hy - 0.35, hz - 0.28, {c: bronze, rx: PI / 2, m: 4, n: 10})
    b.lathe([[0.145, 0], [0.100, -0.09], [0.001, -0.13]], hx, hy - 0.35, hz - 0.28, {c: ['#56d6c4', '#9eeee4'], n: 10})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      for (const s of [-1, 1]) {
        const x = s * 0.118
        b.bar([[x, 0.035, 0.01], [x, 0.27, -0.015], [x * 0.9, 0.52, 0]], t => 0.038 + 0.008 * t, {c: skinShade, n: 6, smooth: false})
        b.cyl(0.048, 0.035, x, 0.06, 0, {c: tunicDark, n: 6})
        const heel = [x, 0.026, 0.05]
        const toes = [
          [x + s * 0.105, 0.02, -0.15],
          [x + s * 0.01, 0.02, -0.19],
          [x - s * 0.076, 0.02, -0.14],
        ]
        for (const tip of toes) b.bar([heel, tip], t => 0.028 - 0.012 * t, {c: skin, n: 5, smooth: false})
        flatFold(b, [heel, toes[0], toes[1]], 0.018, water, padDark)
        flatFold(b, [heel, toes[1], toes[2]], 0.018, water, padDark)
      }

      const hemR = ringPts(8, 0.44, 0.20, 0.165, 0, 0, PI / 8)
      const hipR = ringPts(8, 0.62, 0.165, 0.14, 0, 0, PI / 8)
      const waistR = ringPts(8, 0.78, 0.145, 0.125, 0, 0, PI / 8)
      const chestR = ringPts(8, 0.98, 0.17, 0.14, 0, 0, PI / 8)
      const shR = ringPts(8, 1.09, 0.155, 0.125, 0, 0, PI / 8)
      const neckR = ringPts(8, 1.15, 0.08, 0.08, 0, 0, PI / 8)
      loft(b, [hemR, hipR, waistR, chestR, shR, neckR], [tunicDark, tunic, tunic, tunic, tunicLight])

      b.box(0.08, 0.56, 0.026, 0, 0.76, -0.142, {c: tunicDark})
      b.box(0.042, 0.54, 0.03, 0, 0.76, -0.146, {c: padMid})

      for (let i = 0; i < 6; i++) {
        const a = (tau * i) / 6
        const p0 = [0.09 * cos(a - 0.35), 1.07, 0.085 * sin(a - 0.35)]
        const p1 = [0.09 * cos(a + 0.35), 1.07, 0.085 * sin(a + 0.35)]
        const tip = [0.19 * cos(a), 0.96, 0.165 * sin(a)]
        flatFold(b, [p0, p1, tip], 0.018, padMid, padDark)
      }
      b.cyl(0.158, 0.048, 0, 0.77, 0, {c: bronze, n: 8, s: [1, 1, 0.88]})
      b.ball(0.036, 0, 0.75, -0.158, {c: water, detail: 0, s: [0.85, 1.35, 0.65]})
      b.cyl(0.204, 0.04, 0, 0.46, 0, {c: padMid, n: 8, s: [1, 1, 0.84]})

      b.bar([[-0.12, 1.06, -0.05], [-0.14, 0.95, 0.14], [-0.07, 0.80, 0.16]], 0.011, {c: bronzeDark, n: 4, smooth: false})
      b.bar([[0.12, 1.06, -0.05], [0.14, 0.95, 0.14], [0.07, 0.80, 0.16]], 0.011, {c: bronzeDark, n: 4, smooth: false})
      b.lathe([[0.06, 0], [0.105, 0.12], [0.095, 0.28], [0.07, 0.32]], 0, 0.68, 0.21, {c: [bronzeDark, bronze], n: 8, rx: 0.1})
      b.ring(0.082, 0.012, 0, 0.99, 0.22, {c: padMid, rx: PI / 2 + 0.1, m: 4, n: 8})
    },
  },
  head: {
    pivot: [0, 1.15, 0],
    build(b) {
      b.at(0, 1.15, 0, 0, () => {
        b.cyl(0.068, 0.11, 0, 0.05, 0, {c: skinShade, n: 8})
        const jawR = ringPts(8, 0.10, 0.125, 0.125, 0, -0.01, PI / 8)
        const cheekR = ringPts(8, 0.20, 0.175, 0.165, 0, -0.01, PI / 8)
        const browR = ringPts(8, 0.31, 0.17, 0.16, 0, 0, PI / 8)
        const topR = ringPts(8, 0.38, 0.12, 0.12, 0, 0, PI / 8)
        loft(b, [jawR, cheekR, browR, topR], [skinShade, skin, skin])

        for (const s of [-1, 1]) {
          flatFold(b, [[s * 0.15, 0.24, 0.02], [s * 0.245, 0.22, 0.08], [s * 0.15, 0.15, 0.03]], 0.018, water, padDark)
          flatFold(b, [[s * 0.14, 0.17, 0.02], [s * 0.22, 0.13, 0.07], [s * 0.12, 0.10, 0.02]], 0.016, padMid, padDark)
        }

        // Distinct serene tall oval aqua-lagoon alien eyes with luminous sea-aqua irises, soft dreamy lids & double sparkle glints!
        for (const s of [-1, 1]) {
          b.at(s * 0.074, 0.228, -0.158, -s * 0.26, () => {
            b.cyl(0.048, 0.014, 0, 0, 0.005, {c: tunicDark, rx: PI / 2, s: [0.92, 1, 1.32], n: 10})
            b.cyl(0.041, 0.014, 0, 0, -0.004, {c: water, glow: true, rx: PI / 2, s: [0.92, 1, 1.32], n: 10})
            b.cyl(0.024, 0.012, 0, -0.004, -0.011, {c: '#18345e', rx: PI / 2, s: [0.85, 1, 1.25], n: 8})
            // Dreamy upper lagoon lid
            b.box(0.088, 0.024, 0.022, 0, 0.038, -0.010, {c: skinShade, rz: s * 0.10})
            // Double starry sparkle glints
            b.ball(0.012, 0.014, 0.016, -0.018, {c: '#ffffff', glow: true, gem: true})
            b.ball(0.007, -0.012, -0.016, -0.018, {c: '#c4ffff', glow: true, gem: true})
          })
          b.box(0.078, 0.014, 0.020, s * 0.076, 0.304, -0.156, {c: padDark, rz: s * 0.16})
        }

        // Gentle peaceful small O-hum lagoon mouth (sculpted soft aqua lip ring + tiny dark center — zero mustache!)
        b.ring(0.022, 0.011, 0, 0.128, -0.154, {c: lotus, m: 4, n: 8})
        b.ball(0.016, 0, 0.128, -0.150, {c: tunicDark, detail: 0})

        // Broad lily-pad hat with lotus bud & hanging water drops
        b.lathe([[0.17, 0.34], [0.13, 0.43], [0.05, 0.47], [0.001, 0.48]], 0, 0, 0, {c: [padDark, padMid], n: 10})
        b.ball(0.052, 0.02, 0.50, -0.02, {c: lotus, s: [0.85, 1.3, 0.85], detail: 0})
        for (let i = 0; i < 4; i++) {
          const a = (PI / 2) * i + 0.4
          flatFold(
            b,
            [
              [0.02 + 0.02 * cos(a), 0.46, -0.02 + 0.02 * sin(a)],
              [0.02 + 0.08 * cos(a), 0.51, -0.02 + 0.08 * sin(a)],
              [0.02 + 0.05 * cos(a + 0.5), 0.47, -0.02 + 0.05 * sin(a + 0.5)],
            ],
            0.012,
            lotus,
            sunlit(lotus, 0.35),
          )
        }
        const segs = 11, startA = 0.22, spanA = tau - 0.44
        for (let i = 0; i < segs; i++) {
          const a0 = startA + (spanA * i) / segs
          const a1 = startA + (spanA * (i + 1)) / segs
          const rIn = 0.155, rOut = 0.415 + (i % 2 ? 0.015 : -0.01)
          const yIn = 0.355, yOut = 0.315
          const p0 = [rIn * cos(a0), yIn, rIn * sin(a0)]
          const p1 = [rIn * cos(a1), yIn, rIn * sin(a1)]
          const q0 = [rOut * cos(a0), yOut, rOut * sin(a0)]
          const q1 = [rOut * cos(a1), yOut, rOut * sin(a1)]
          flatFold(b, [p0, q0, q1], 0.02, i % 2 ? padMid : padDark, padDark)
          flatFold(b, [p0, q1, p1], 0.02, i % 2 ? padMid : padDark, padDark)
          if (i % 2 === 0) b.bar([[rIn * cos(a0), yIn + 0.012, rIn * sin(a0)], [rOut * 0.92 * cos(a0), yOut + 0.012, rOut * 0.92 * sin(a0)]], 0.008, {c: sunlit(padMid, 0.3), n: 4, smooth: false})
        }
        for (let i = 0; i < 7; i++) {
          const a = startA + (spanA * (i + 0.5)) / 7
          const r = 0.40
          const dropLen = 0.065 + (i % 3) * 0.028
          const dx = r * cos(a), dz = r * sin(a)
          b.bar([[dx, 0.31, dz], [dx, 0.31 - dropLen, dz]], 0.005, {c: '#9eeee4', n: 4, smooth: false})
          b.ball(0.024, dx, 0.31 - dropLen - 0.016, dz, {c: '#9eeee4', glow: true, s: [0.75, 1.35, 0.75], detail: 0})
        }
      })
    },
  },
  left: {
    pivot: [-0.17, 1.01, 0],
    build(b) {
      b.at(-0.17, 1.01, 0, 0, () => buildArm(b, -1, false))
    },
  },
  right: {
    pivot: [0.17, 1.01, 0],
    build(b) {
      b.at(0.17, 1.01, 0, 0, () => buildArm(b, 1, true))
    },
  },
}
