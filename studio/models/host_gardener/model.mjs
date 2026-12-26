import {sunlit, shaded, PI, tau, sin, cos} from 'kit'
import {eye as parkEye} from 'parts'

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

const skin = '#b8e89a',
  skinShade = shaded(skin, 0.22),
  podDark = '#62412f',
  podMid = '#9a6a48',
  podLight = '#c9c08c',
  leafDark = '#23705c',
  leafMid = '#4f8757',
  leafBright = '#74c678',
  bloom = '#ff9ac0',
  brass = '#e9c071'

function buildArm(b, side, withCan) {
  b.ball(0.058, 0, 0, 0, {c: leafDark, detail: 1})
  b.bar([[0, 0, 0], [side * 0.065, -0.17, -0.02], [side * 0.075, -0.34, -0.08]], t => 0.046 - 0.008 * t, {c: podMid, n: 6, smooth: false})
  const hx = side * 0.075, hy = -0.36, hz = -0.09
  alienHand(b, hx, hy, hz, side, skin, {scale: 0.95, cuff: [0.048, 0.035, 0.04], cuffC: leafBright})
  if (withCan) {
    const tilt = 0.92
    const cx = hx, cy = hy - 0.12, cz = hz - 0.04
    b.cyl(0.115, 0.19, cx, cy, cz, {c: [leafDark, leafBright], n: 10, r2: 0.095, rx: tilt})
    b.ring(0.088, 0.015, cx, cy + 0.09 * cos(tilt), cz - 0.09 * sin(tilt), {c: brass, arc: PI, m: 4, n: 8, rx: tilt})
    const s0 = [cx, cy - 0.05 * cos(tilt) - 0.08 * sin(tilt), cz + 0.05 * sin(tilt) - 0.08 * cos(tilt)]
    const s1 = [cx, cy + 0.04 * cos(tilt) - 0.28 * sin(tilt), cz - 0.04 * sin(tilt) - 0.28 * cos(tilt)]
    b.bar([s0, s1], t => 0.024 - 0.007 * t, {c: leafBright, n: 5, smooth: false})
    b.cyl(0.045, 0.032, s1[0], s1[1] - 0.015, s1[2] - 0.015, {c: brass, rx: PI / 2 + 0.55, n: 8, r2: 0.02})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      for (const s of [-1, 1]) {
        const x = s * 0.135
        b.bar([[x, 0.04, 0], [x * 1.05, 0.18, -0.015], [x * 0.9, 0.34, 0]], t => 0.052 - 0.004 * t, {c: podDark, n: 6, smooth: false})
        const ankle = [x, 0.045, 0]
        for (const [tx, tz] of [[s * 0.09, -0.15], [-s * 0.042, -0.16], [s * 0.02, 0.13]]) {
          b.bar([ankle, [x + tx * 0.6, 0.032, tz * 0.6], [x + tx, 0.014, tz]], t => 0.028 - 0.014 * t, {c: podDark, n: 5, smooth: false})
        }
      }

      const podMod = i => (i % 2 === 0 ? 1.08 : 0.92)
      const botR = ringPts(10, 0.28, 0.22, 0.19, 0, 0, 0, podMod)
      const midR = ringPts(10, 0.54, 0.285, 0.25, 0, 0, 0, podMod)
      const upR = ringPts(10, 0.80, 0.225, 0.195, 0, 0, 0, podMod)
      const topR = ringPts(10, 0.98, 0.13, 0.12, 0, 0, 0, podMod)
      const ribCol = i => (i % 2 === 0 ? podMid : podDark)
      loft(b, [botR, midR, upR, topR], [ribCol, ribCol, i => (i % 2 === 0 ? sunlit(podMid, 0.15) : podDark)])

      b.ring(0.268, 0.018, 0, 0.52, 0, {c: podLight, rx: PI / 2, m: 4, n: 10, s: [1, 0.88, 1]})
      flatFold(b, [[-0.17, 0.52, -0.235], [-0.04, 0.52, -0.255], [-0.11, 0.37, -0.265]], 0.028, podLight, podDark)
      b.ball(0.022, -0.105, 0.47, -0.272, {c: bloom, detail: 0})

      for (const s of [-1, 1]) {
        flatFold(b, [[0, 0.96, -0.12], [s * 0.22, 0.92, -0.10], [s * 0.11, 0.78, -0.23]], 0.02, leafBright, leafDark)
      }
      const capeLeaves = [
        [-0.55, 0.38, 0.26, leafDark],
        [-0.28, 0.30, 0.33, leafMid],
        [0.0, 0.26, 0.36, leafBright],
        [0.28, 0.30, 0.33, leafMid],
        [0.55, 0.38, 0.26, leafDark],
      ]
      for (const [ang, tipY, tipZ, col] of capeLeaves) {
        const a0 = ang - 0.34, a1 = ang + 0.34
        const topL = [0.16 * sin(a0), 0.95, 0.14 * cos(a0)]
        const topR = [0.16 * sin(a1), 0.95, 0.14 * cos(a1)]
        const midL = [0.33 * sin(a0), 0.64, 0.27 * cos(a0)]
        const midR = [0.33 * sin(a1), 0.64, 0.27 * cos(a1)]
        const tip = [0.30 * sin(ang), tipY, tipZ * cos(ang * 0.7)]
        flatFold(b, [topL, topR, midR], 0.022, col, leafDark)
        flatFold(b, [topL, midR, midL], 0.022, col, leafDark)
        flatFold(b, [midL, midR, tip], 0.02, col, leafDark)
        b.bar([[0.15 * sin(ang), 0.93, 0.15 * cos(ang)], [0.27 * sin(ang), (tipY + 0.93) * 0.5, tipZ * 0.85 * cos(ang * 0.7)]], 0.008, {c: sunlit(col, 0.3), n: 4, smooth: false})
      }
    },
  },
  head: {
    pivot: [0, 0.99, 0],
    build(b) {
      b.at(0, 0.99, 0, 0, () => {
        const neckR = ringPts(8, 0.0, 0.095, 0.09, 0, 0, PI / 8)
        const jawR = ringPts(8, 0.09, 0.17, 0.16, 0, -0.01, PI / 8)
        const eyeR = ringPts(8, 0.21, 0.205, 0.19, 0, -0.01, PI / 8)
        const browR = ringPts(8, 0.31, 0.185, 0.175, 0, 0, PI / 8)
        const topR = ringPts(8, 0.37, 0.14, 0.14, 0, 0, PI / 8)
        loft(b, [neckR, jawR, eyeR, browR, topR], [skinShade, skin, skin, skin])

        for (const s of [-1, 1]) {
          flatFold(b, [[s * 0.18, 0.22, 0.02], [s * 0.255, 0.25, 0.05], [s * 0.19, 0.16, 0.03]], 0.018, leafMid, leafDark)
        }

        // Distinct warm sunny honey-amber eyes with gentle happy lower-cheek puffs & soft leaf brows!
        for (const s of [-1, 1]) {
          parkEye(b, s * 0.082, 0.216, -0.186, 0.048, {
            iris: '#ffc93c',
            rim: podDark,
            turn: -s * 0.24,
            look: [0, 0.08],
          })
          // Warm rosy-blossom happy cheek puff nudging bottom of eye into a gentle smile
          b.ball(0.032, s * 0.118, 0.166, -0.172, {c: bloom, detail: 0, s: [1.15, 0.65, 0.45]})
          b.box(0.084, 0.016, 0.022, s * 0.084, 0.284, -0.184, {c: leafDark, rz: s * 0.16})
        }

        // Gentle open sunny orchard smile (warm berry interior + rosy tongue — zero mustache!)
        b.ball(0.042, 0, 0.114, -0.174, {c: '#6e2c32', detail: 0, s: [1.35, 0.78, 0.44]})
        b.ball(0.030, 0, 0.098, -0.182, {c: bloom, detail: 0, s: [1.15, 0.48, 0.36]})

        // Woven sun hat with sprouting orchard blossom
        b.lathe([[0.39, 0.31], [0.23, 0.35], [0.19, 0.43], [0.10, 0.49], [0.001, 0.50]], 0, 0, 0, {c: [podMid, podLight], n: 12})
        b.ring(0.215, 0.016, 0, 0.365, 0, {c: leafDark, rx: PI / 2, m: 4, n: 10})
        b.bar([[0, 0.49, 0], [0.03, 0.59, -0.02], [0.06, 0.65, -0.05]], 0.018, {c: leafMid, n: 5, smooth: false})
        flatFold(b, [[0.015, 0.55, -0.01], [-0.11, 0.61, -0.04], [-0.03, 0.52, -0.06]], 0.016, leafBright, leafDark)
        flatFold(b, [[0.025, 0.57, -0.01], [0.14, 0.62, 0.02], [0.08, 0.53, 0.05]], 0.016, leafBright, leafDark)
        b.ball(0.052, 0.065, 0.665, -0.055, {c: bloom, detail: 1})
        b.ball(0.026, 0.065, 0.675, -0.095, {c: brass, detail: 0})
      })
    },
  },
  left: {
    pivot: [-0.24, 0.86, 0],
    build(b) {
      b.at(-0.24, 0.86, 0, 0, () => buildArm(b, -1, false))
    },
  },
  right: {
    pivot: [0.24, 0.86, 0],
    build(b) {
      b.at(0.24, 0.86, 0, 0, () => buildArm(b, 1, true))
    },
  },
}
