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

const skin = '#ffd9a8',
  skinShade = shaded(skin, 0.2),
  panelA = '#e8dcc0',
  panelB = '#4f8757',
  panelC = '#ff84b3',
  panelD = '#5ca4b8',
  stitch = '#3a2c38',
  springC = '#e9c071',
  gold = '#ffd54a'

function buildArm(b, side, withHoop) {
  b.ball(0.064, 0, 0, 0, {c: side < 0 ? panelB : panelD, detail: 1})
  b.bar([[0, 0, 0], [side * 0.055, -0.15, -0.02], [side * 0.068, -0.30, -0.07]], t => 0.052 - 0.008 * t, {c: side < 0 ? panelB : panelD, n: 6, smooth: false})
  const hx = side * 0.072, hy = -0.33, hz = -0.08
  b.cyl(0.052, 0.036, hx, hy + 0.05, hz, {c: stitch, n: 7})
  b.ball(0.07 * 1.08, hx, hy, hz, {c: skin, s: [1.05, 1.15, 0.92], detail: 1})
  b.ball(0.036 * 1.08, hx - side * 0.052 * 1.08, hy + 0.016 * 1.08, hz - 0.032 * 1.08, {c: skin, detail: 0})
  if (withHoop) {
    b.at(hx + 0.04, hy - 0.14, hz - 0.04, -0.45, () => {
      b.ring(0.24, 0.024, 0, 0, 0, {c: '#ff7fb4', m: 4, n: 16, ry: PI / 2})
      for (let i = 0; i < 6; i++) {
        const a = (tau * i) / 6
        b.ball(0.034, 0, 0.24 * sin(a), 0.24 * cos(a), {c: gold, detail: 0})
      }
    })
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      for (const s of [-1, 1]) {
        const x = s * 0.145
        b.ball(0.102, x, 0.052, -0.02, {c: panelB, s: [1.0, 0.54, 1.24], detail: 1})
        b.cyl(0.088, 0.018, x, 0.01, -0.02, {c: stitch, n: 8, s: [1, 1, 1.2]})
        const pts = []
        for (let i = 0; i <= 10; i++) {
          const t = i / 10
          const a = t * tau * 2.5
          pts.push([x + 0.04 * cos(a), 0.08 + t * 0.23, 0.04 * sin(a)])
        }
        b.bar(pts, 0.017, {c: springC, n: 4, smooth: false})
      }

      const panels = [panelA, panelB, panelC, panelD, panelA, panelB, panelC, panelD]
      const botR = ringPts(8, 0.28, 0.285, 0.265, 0, 0, PI / 8)
      const lowR = ringPts(8, 0.47, 0.345, 0.315, 0, 0, PI / 8)
      const midR = ringPts(8, 0.70, 0.285, 0.26, 0, 0, PI / 8)
      const topR = ringPts(8, 0.89, 0.18, 0.165, 0, 0, PI / 8)
      const neckR = ringPts(8, 0.94, 0.115, 0.11, 0, 0, PI / 8)
      loft(b, [botR, lowR, midR, topR, neckR], [
        i => shaded(panels[i], 0.12),
        i => panels[i],
        i => panels[i],
        i => sunlit(panels[i], 0.12),
      ])

      for (let i = 0; i < 8; i++) {
        const a = PI / 8 + (tau * i) / 8
        b.bar(
          [
            [0.29 * cos(a), 0.29, 0.27 * sin(a)],
            [0.35 * cos(a), 0.47, 0.32 * sin(a)],
            [0.29 * cos(a), 0.70, 0.265 * sin(a)],
            [0.185 * cos(a), 0.89, 0.17 * sin(a)],
          ],
          0.011,
          {c: stitch, n: 4, smooth: false},
        )
      }
      b.ring(0.145, 0.034, 0, 0.92, 0, {c: panelC, rx: PI / 2, m: 4, n: 10})

      b.cyl(0.044, 0.025, 0, 0.56, -0.308, {c: gold, rx: PI / 2, n: 8})
      b.cyl(0.056, 0.028, 0, 0.56, 0.308, {c: gold, rx: PI / 2, n: 8})
      b.box(0.044, 0.012, 0.032, 0, 0.56, 0.314, {c: stitch, rz: PI / 4})
      b.box(0.044, 0.012, 0.032, 0, 0.56, 0.314, {c: stitch, rz: -PI / 4})
      b.box(0.085, 0.056, 0.018, 0.14, 0.38, 0.275, {c: panelA, ry: 0.45})
    },
  },
  head: {
    pivot: [0, 0.93, 0],
    build(b) {
      b.at(0, 0.93, 0, 0, () => {
        const botR = ringPts(8, 0.03, 0.175, 0.155, 0, 0, PI / 8)
        const midR = ringPts(8, 0.18, 0.245, 0.20, 0, 0, PI / 8)
        const topR = ringPts(8, 0.32, 0.22, 0.18, 0, 0, PI / 8)
        const capR = ringPts(8, 0.38, 0.135, 0.115, 0, 0, PI / 8)
        loft(b, [botR, midR, topR, capR], [skinShade, skin, skin])

        for (const s of [-1, 1]) {
          b.box(0.068, 0.088, 0.04, s * 0.24, 0.20, 0.01, {c: panelC, rz: -s * 0.25})
        }

        // Distinct big joyful starry sapphire-teal button-plush eyes with 4-point star sparkles!
        for (const s of [-1, 1]) {
          b.at(s * 0.092, 0.214, -0.194, -s * 0.24, () => {
            b.cyl(0.058, 0.014, 0, 0, 0.006, {c: stitch, rx: PI / 2, n: 10})
            b.cyl(0.050, 0.014, 0, 0, -0.004, {c: '#3ac8eb', glow: true, rx: PI / 2, n: 10})
            b.cyl(0.030, 0.012, 0, 0, -0.012, {c: INK, rx: PI / 2, n: 8})
            // 4-point star sparkle glint!
            b.ball(0.022, 0.014, 0.016, -0.020, {c: '#ffffff', glow: true, gem: true, s: [0.35, 1.0, 0.3]})
            b.ball(0.022, 0.014, 0.016, -0.020, {c: '#ffffff', glow: true, gem: true, s: [1.0, 0.35, 0.3]})
          })
          b.box(0.084, 0.018, 0.022, s * 0.092, 0.294, -0.190, {c: stitch, rz: s * 0.20})
          b.cyl(0.036, 0.012, s * 0.152, 0.148, -0.178, {c: panelC, rx: PI / 2, ry: -s * 0.35, n: 6})
        }

        // Big joyful laughing beanbag smile (wide happy open laugh with coral-pink tongue & white upper smile — zero mustache!)
        b.ball(0.064, 0, 0.114, -0.186, {c: '#591b38', detail: 0, s: [1.45, 0.86, 0.45]})
        b.ball(0.044, 0, 0.090, -0.198, {c: '#ff6e9c', detail: 0, s: [1.18, 0.52, 0.38]})
        b.box(0.096, 0.020, 0.016, 0, 0.140, -0.200, {c: '#fffdf5'})

        // Bouncy coiled spring-antennae with plush pom-poms
        for (const s of [-1, 1]) {
          b.bar(
            [
              [s * 0.11, 0.36, 0],
              [s * 0.17, 0.44, -0.02],
              [s * 0.13, 0.50, 0.01],
              [s * 0.21, 0.57, -0.03],
            ],
            0.014,
            {c: springC, n: 4, smooth: false},
          )
          b.ball(0.048, s * 0.22, 0.59, -0.035, {c: s < 0 ? panelC : gold, detail: 1})
        }
      })
    },
  },
  left: {
    pivot: [-0.25, 0.79, 0],
    build(b) {
      b.at(-0.25, 0.79, 0, 0, () => buildArm(b, -1, false))
    },
  },
  right: {
    pivot: [0.25, 0.79, 0],
    build(b) {
      b.at(0.25, 0.79, 0, 0, () => buildArm(b, 1, true))
    },
  },
}
