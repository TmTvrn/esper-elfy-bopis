import {shaded, PI, tau, cos, sin} from 'kit'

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

function ringPts(n, y, rx, rz, cx = 0, cz = 0, phase = 0, mod = null) {
  return Array.from({length: n}, (_, i) => {
    const a = phase + (tau * i) / n
    const k = mod ? mod(i, a) : 1
    return [cx + rx * k * cos(a), y, cz + rz * k * sin(a)]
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

const skin = '#ffe59a',
  skinFold = shaded(skin, 0.16),
  indigo = '#434184',
  indigoDark = '#28274f',
  cream = '#f3e2bd',
  vermilion = '#e8482f',
  vermilionDark = shaded(vermilion, 0.22)

function buildArm(b, side, withPaper) {
  const sh = [0, 0.01, 0]
  const pleats = [
    [side * 0.05, -0.34, -0.11],
    [side * 0.115, -0.38, -0.06],
    [side * 0.145, -0.36, 0.01],
    [side * 0.165, -0.33, 0.08],
    [side * 0.125, -0.28, 0.14],
    [side * 0.075, -0.22, 0.17],
  ]
  for (let i = 0; i < pleats.length - 1; i++) {
    const a = pleats[i], c = pleats[i + 1]
    const col = i === 0 || i === 4 ? vermilion : i % 2 === 1 ? cream : indigo
    flatFold(b, [sh, a, c], 0.016, col, indigoDark)
  }
  b.bar([[0, 0, 0], [side * 0.06, -0.32, -0.06]], 0.03, {c: indigoDark, n: 4, smooth: false})
  const hx = side * 0.065, hy = -0.35, hz = -0.08, s = 0.95
  const r0 = ringPts(4, hy + 0.03 * s, 0.045 * s, 0.025 * s, hx, hz, PI / 4)
  const r1 = ringPts(4, hy - 0.04 * s, 0.056 * s, 0.022 * s, hx + side * 0.01 * s, hz - 0.02 * s, PI / 4)
  const tip = [hx + side * 0.01 * s, hy - 0.1 * s, hz - 0.04 * s]
  loft(b, [r0, r1], skin, true, false)
  for (let i = 0; i < 4; i++) triOut(b, r1[i], r1[(i + 1) % 4], tip, [hx, hy - 0.02 * s, hz], {c: i % 2 ? skin : shaded(skin, 0.14)})
  if (withPaper) {
    const cx = hx - 0.02, cy = hy - 0.06, cz = hz - 0.07
    flatFold(b, [[cx, cy + 0.02, cz - 0.15], [cx - 0.14, cy + 0.07, cz + 0.06], [cx, cy - 0.02, cz + 0.05]], 0.012, '#fff4da', '#e9dcc0')
    flatFold(b, [[cx, cy + 0.02, cz - 0.15], [cx, cy - 0.02, cz + 0.05], [cx + 0.14, cy + 0.07, cz + 0.06]], 0.012, '#fff4da', '#e9dcc0')
    flatFold(b, [[cx, cy + 0.02, cz - 0.15], [cx, cy + 0.15, cz + 0.02], [cx, cy - 0.02, cz + 0.05]], 0.012, vermilion, vermilionDark)
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      for (const s of [-1, 1]) {
        const x = s * 0.125
        const r0 = [[x - 0.055, 0, 0.07], [x + 0.055, 0, 0.07], [x, 0, -0.14]]
        const r1 = [[x - 0.04, 0.07, 0.05], [x + 0.04, 0.07, 0.05], [x, 0.045, -0.09]]
        loft(b, [r0, r1], indigoDark, true, true)
        const leg0 = ringPts(3, 0.05, 0.048, 0.048, x, 0.01, -PI / 2)
        const leg1 = ringPts(3, 0.34, 0.056, 0.056, x * 0.9, 0, -PI / 2)
        loft(b, [leg0, leg1], [cream, indigoDark])
      }

      const pleatMod = i => (i % 2 === 0 ? 1.14 : 0.88)
      const hemR = ringPts(8, 0.28, 0.27, 0.22, 0, 0, 0, pleatMod)
      const waistR = ringPts(8, 0.62, 0.19, 0.16, 0, 0, 0, pleatMod)
      const shR = ringPts(8, 0.96, 0.255, 0.185, 0, 0, 0, pleatMod)
      const neckR = ringPts(8, 1.03, 0.105, 0.095, 0, 0, 0, pleatMod)
      loft(b, [hemR, waistR, shR, neckR], [
        i => (i % 2 === 0 ? indigo : indigoDark),
        i => (i % 2 === 0 ? indigo : indigoDark),
        i => (i % 2 === 0 ? cream : indigo),
      ])

      flatFold(b, [[-0.14, 0.98, -0.14], [0.06, 0.64, -0.195], [-0.17, 0.66, -0.18]], 0.02, cream, indigoDark)
      flatFold(b, [[0.14, 0.98, -0.14], [-0.05, 0.64, -0.195], [0.17, 0.66, -0.18]], 0.02, vermilion, vermilionDark)
      const obi0 = ringPts(6, 0.56, 0.22, 0.195, 0, 0, 0)
      const obi1 = ringPts(6, 0.68, 0.215, 0.19, 0, 0, 0)
      loft(b, [obi0, obi1], [i => (i % 2 ? vermilion : vermilionDark)])

      const hub = [0, 0.64, 0.18]
      const rays = [
        [-0.25, 0.81, 0.28, vermilion],
        [-0.14, 0.89, 0.26, cream],
        [0.0, 0.91, 0.25, vermilion],
        [0.14, 0.89, 0.26, cream],
        [0.25, 0.81, 0.28, vermilion],
      ]
      for (let i = 0; i < rays.length - 1; i++) {
        const a = rays[i], c = rays[i + 1]
        flatFold(b, [hub, [a[0], a[1], a[2]], [c[0], c[1], c[2]]], 0.018, a[3], vermilionDark)
      }
      for (const s of [-1, 1]) {
        flatFold(b, [hub, [s * 0.13, 0.60, 0.22], [s * 0.17, 0.34, 0.28]], 0.018, vermilion, cream)
      }
    },
  },
  head: {
    pivot: [0, 1.02, 0],
    build(b) {
      b.at(0, 1.02, 0, 0, () => {
        const neckR = ringPts(4, 0.0, 0.085, 0.085, 0, 0, 0)
        const jawR = ringPts(6, 0.09, 0.155, 0.155, 0, -0.015, 0)
        const midR = ringPts(6, 0.21, 0.218, 0.208, 0, -0.02, 0)
        const browR = ringPts(6, 0.31, 0.188, 0.182, 0, -0.01, 0)
        const topR = ringPts(4, 0.38, 0.11, 0.11, 0, 0.01, 0)
        loft(b, [jawR, midR, browR], [
          i => (i % 2 === 0 ? skin : skinFold),
          i => (i % 2 === 0 ? skin : skinFold),
        ])
        loft(b, [neckR, ringPts(4, 0.09, 0.145, 0.145, 0, -0.015, 0)], skinFold)
        loft(b, [ringPts(4, 0.31, 0.165, 0.165, 0, -0.01, 0), topR], skin)

        // Distinct crisp folded origami kite-diamond eyes in vermilion-gold with indigo paper brows!
        for (const s of [-1, 1]) {
          b.ball(0.068, s * 0.082, 0.218, -0.184, {c: indigoDark, gem: true, s: [1.12, 1.0, 0.24]})
          b.ball(0.056, s * 0.082, 0.218, -0.192, {c: '#ff7b36', glow: true, gem: true, s: [1.06, 0.96, 0.22]})
          b.ball(0.038, s * 0.082, 0.218, -0.199, {c: '#ffe04d', glow: true, gem: true, s: [0.95, 0.90, 0.20]})
          b.ball(0.022, s * 0.082, 0.218, -0.206, {c: INK, gem: true, s: [0.85, 1.05, 0.18]})
          b.ball(0.012, s * 0.082 + 0.014, 0.232, -0.214, {c: '#ffffff', glow: true, gem: true})
          flatFold(b, [[s * 0.028, 0.278, -0.195], [s * 0.15, 0.295, -0.162], [s * 0.092, 0.316, -0.186]], 0.016, indigoDark, indigo)
        }

        // Crisp folded origami diamond-beak smile (vermilion upper fold + coral lower fold + dark V center — zero mustache!)
        flatFold(b, [[-0.044, 0.122, -0.186], [0.044, 0.122, -0.186], [0, 0.146, -0.206]], 0.014, vermilion, vermilionDark)
        flatFold(b, [[-0.038, 0.120, -0.188], [0.038, 0.120, -0.188], [0, 0.092, -0.202]], 0.014, '#ff946b', vermilionDark)
        b.ball(0.018, 0, 0.118, -0.196, {c: indigoDark, gem: true, s: [1.5, 0.55, 0.45]})

        // Sweeping 3-fin origami star-kite crest
        flatFold(b, [[0, 0.35, -0.12], [0, 0.64, 0.04], [0, 0.42, 0.24]], 0.024, vermilion, vermilionDark)
        flatFold(b, [[0, 0.38, 0.04], [0, 0.56, 0.26], [0, 0.33, 0.19]], 0.02, cream, skinFold)
        for (const s of [-1, 1]) {
          flatFold(b, [[s * 0.05, 0.36, -0.08], [s * 0.26, 0.53, 0.06], [s * 0.10, 0.34, 0.15]], 0.018, cream, indigo)
          flatFold(b, [[s * 0.06, 0.37, -0.02], [s * 0.21, 0.46, 0.18], [s * 0.04, 0.32, 0.18]], 0.016, vermilion, vermilionDark)
        }
      })
    },
  },
  left: {
    pivot: [-0.22, 0.90, 0],
    build(b) {
      b.at(-0.22, 0.90, 0, 0, () => buildArm(b, -1, false))
    },
  },
  right: {
    pivot: [0.22, 0.90, 0],
    build(b) {
      b.at(0.22, 0.90, 0, 0, () => buildArm(b, 1, true))
    },
  },
}
