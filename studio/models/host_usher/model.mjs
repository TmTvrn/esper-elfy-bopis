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

function alienHand(b, x, y, z, side, c, {scale = 0.85, cuff = null, cuffC = null} = {}) {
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

const skin = '#d8c4ff',
  skinShade = shaded(skin, 0.22),
  litChin = '#ffe29c',
  coat = '#664a90',
  coatMid = '#8d6eb8',
  vest = '#dcc4f4',
  brass = '#e9d8b0',
  pop = '#55e0d2',
  boot = '#241b38'

function buildArm(b, side, withLantern) {
  b.ball(0.052, 0, 0, 0, {c: coat, detail: 1})
  b.bar([[0, 0, 0], [side * 0.055, -0.19, -0.03], [side * 0.065, -0.37, -0.09]], t => 0.042 - 0.008 * t, {c: coat, n: 6, smooth: false})
  const hx = side * 0.065, hy = -0.39, hz = -0.10
  alienHand(b, hx, hy, hz, side, skin, {scale: 0.85, cuff: [0.044, 0.045, 0.045], cuffC: vest})
  if (withLantern) {
    const tilt = 0.62
    const lx = hx, ly = hy - 0.05, lz = hz - 0.02
    const pt = d => [lx, ly - d * cos(tilt), lz + d * sin(tilt)]
    const pMid = pt(0.19), pTop = pt(0.09), pBot = pt(0.28)
    b.bar([[lx, ly, lz], pTop], 0.01, {c: brass, n: 4, smooth: false})
    b.ring(0.034, 0.009, ...pt(0.06), {c: brass, m: 4, n: 8})
    b.cyl(0.086, 0.036, ...pTop, {c: coat, n: 8, r2: 0.044, rx: tilt})
    b.cyl(0.066, 0.16, ...pMid, {c: '#ffdf8a', glow: true, n: 8, rx: tilt})
    for (let i = 0; i < 4; i++) {
      const a = PI / 4 + (PI / 2) * i
      const rxOff = 0.072 * cos(a), rzOff = 0.072 * sin(a)
      b.bar(
        [
          [pTop[0] + rxOff, pTop[1] + rzOff * sin(tilt), pTop[2] + rzOff * cos(tilt)],
          [pBot[0] + rxOff, pBot[1] + rzOff * sin(tilt), pBot[2] + rzOff * cos(tilt)],
        ],
        0.009,
        {c: brass, n: 4, smooth: false},
      )
    }
    b.cyl(0.094, 0.034, ...pBot, {c: brass, n: 8, r2: 0.074, rx: tilt})
  }
}

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      for (const s of [-1, 1]) {
        const x = s * 0.095
        b.chamfer(0.08, 0.066, 0.18, x, 0.033, -0.04, {c: boot, r: 0.014, top: [0.85, 0.85]})
        b.bar([[x, 0.06, 0.0], [x, 0.26, -0.03], [x * 0.9, 0.46, 0.01]], t => 0.043 + 0.008 * t, {c: boot, n: 6, smooth: false})
      }
      const hipR = ringPts(8, 0.45, 0.165, 0.13, 0, 0.02, PI / 8)
      const waistR = ringPts(8, 0.62, 0.145, 0.12, 0, -0.01, PI / 8)
      const chestR = ringPts(8, 0.84, 0.185, 0.145, 0, -0.06, PI / 8)
      const shR = ringPts(8, 0.97, 0.175, 0.135, 0, -0.095, PI / 8)
      const neckR = ringPts(8, 1.04, 0.09, 0.085, 0, -0.11, PI / 8)
      loft(b, [hipR, waistR, chestR, shR, neckR], [coat, coat, coatMid, coat])

      b.box(0.145, 0.33, 0.038, 0, 0.74, -0.165, {c: vest, rx: 0.22})
      for (const s of [-1, 1]) b.box(0.04, 0.34, 0.025, s * 0.09, 0.77, -0.175, {c: coat, rx: 0.22, rz: s * 0.12})
      for (let i = 0; i < 3; i++) b.ball(0.014, 0, 0.64 + i * 0.068, -0.175 - i * 0.015, {c: brass, detail: 0})
      b.box(0.066, 0.09, 0.03, 0, 0.93, -0.195, {c: pop, rx: 0.22})
      b.ball(0.016, 0, 0.94, -0.214, {c: brass, detail: 0})

      for (const s of [-1, 1]) {
        flatFold(b, [[s * 0.08, 0.96, -0.14], [s * 0.15, 1.07, -0.06], [0, 1.09, 0.02]], 0.022, coat, coatMid)
      }

      const coatBack = shaded(coat, 0.2)
      for (const s of [-1, 1]) {
        const topIn = [s * 0.02, 0.56, 0.13]
        const topOut = [s * 0.155, 0.58, 0.07]
        const midIn = [s * 0.045, 0.34, 0.20]
        const midOut = [s * 0.175, 0.35, 0.15]
        const tip = [s * 0.115, 0.12, 0.28]
        flatFold(b, [topIn, topOut, midOut], 0.024, coat, coatBack)
        flatFold(b, [topIn, midOut, midIn], 0.024, coat, coatBack)
        flatFold(b, [midIn, midOut, tip], 0.022, coat, coatBack)
        b.cyl(0.018, 0.016, s * 0.065, 0.58, 0.135, {c: brass, rx: PI / 2, n: 6})
      }
      b.bar([[-0.15, 0.60, -0.02], [0, 0.59, 0.12], [0.15, 0.60, -0.02]], 0.011, {c: brass, n: 4, smooth: false})
    },
  },
  head: {
    pivot: [0, 1.03, -0.11],
    build(b) {
      b.at(0, 1.03, -0.11, 0, () => {
        const neckR = ringPts(8, -0.01, 0.075, 0.075, 0, 0, PI / 8)
        const chinR = ringPts(8, 0.065, 0.115, 0.148, 0, -0.042, PI / 8)
        const mouthR = ringPts(8, 0.15, 0.155, 0.165, 0, -0.025, PI / 8)
        const eyeR = ringPts(8, 0.26, 0.17, 0.17, 0, -0.015, PI / 8)
        const crownR = ringPts(8, 0.355, 0.13, 0.155, 0, 0.015, PI / 8)
        loft(b, [neckR, chinR, mouthR, eyeR, crownR], [litChin, mix(skin, litChin, 0.52), skin, skinShade])
        b.box(0.105, 0.04, 0.088, 0, 0.052, -0.142, {c: litChin})
        flatFold(b, [[0, 0.33, -0.05], [0, 0.38, 0.12], [0, 0.23, 0.22]], 0.036, skinShade, skinShade)

        // Distinct sly half-lidded seafoam-teal alien eyes with mischievous asymmetrical brows!
        for (const s of [-1, 1]) {
          parkEye(b, s * 0.074, 0.236, -0.166, 0.044, {
            iris: pop,
            rim: boot,
            lid: coat,
            shut: 0.44,
            turn: -s * 0.24,
            look: [0.12, -0.05],
          })
          b.box(0.092, 0.016, 0.024, s * 0.078, 0.308 + (s > 0 ? 0.012 : 0), -0.172, {c: boot, rz: s * 0.24})
        }

        // Long theatrical sly toothy crescent grin (bright gleaming teeth inside plum smile — NEVER a mustache!)
        b.ball(0.068, 0, 0.124, -0.170, {c: '#30144a', detail: 0, s: [1.55, 0.56, 0.42]})
        // Gleaming curved white teeth row
        for (let i = -2; i <= 2; i++) {
          const tx = i * 0.028
          const ty = 0.128 + i * i * 0.0055
          const tz = -0.194 + Math.abs(i) * 0.010
          b.box(0.024, 0.022, 0.016, tx, ty, tz, {c: '#fffdf5', rz: i * 0.14})
        }
        // Subtle rosy-violet lower lip curve
        b.ball(0.042, 0, 0.098, -0.184, {c: '#a87ce6', detail: 0, s: [1.2, 0.30, 0.32]})

        // Pillbox hat with gold band & tassel
        b.at(0.02, 0.35, 0, -0.15, () => {
          b.cyl(0.135, 0.145, 0, 0.07, 0, {c: coat, n: 10, rx: 0.14, rz: -0.12, r2: 0.142})
          b.ring(0.138, 0.014, 0, 0.025, 0, {c: brass, rx: PI / 2 + 0.14, rz: -0.12, m: 4, n: 10})
          b.bar([[0.13, 0.12, 0], [0.165, 0.05, -0.03], [0.175, -0.02, -0.04]], 0.009, {c: brass, n: 4, smooth: false})
          b.ball(0.022, 0.175, -0.035, -0.04, {c: pop, detail: 0})
        })
      })
    },
  },
  left: {
    pivot: [-0.19, 0.88, -0.06],
    build(b) {
      b.at(-0.19, 0.88, -0.06, 0, () => buildArm(b, -1, false))
    },
  },
  right: {
    pivot: [0.19, 0.88, -0.06],
    build(b) {
      b.at(0.19, 0.88, -0.06, 0, () => buildArm(b, 1, true))
    },
  },
}
