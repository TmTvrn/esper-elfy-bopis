import {shaded, PI, tau, sin, cos} from 'kit'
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

function alienHand(b, x, y, z, side, c, {scale = 1, cuff = null, cuffC = null} = {}) {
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

const skin = '#c9f0d0',
  skinShade = shaded(skin, 0.22),
  suit = '#23282d',
  suitMid = '#46534e',
  pipeCol = '#255c4e',
  verdigris = '#5fbf9d',
  brass = '#d9a441',
  copper = '#a8643a',
  steel = '#b2beca',
  pop = '#b4f53a'

export const parts = {
  body: {
    pivot: [0, 0, 0],
    build(b) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const lx = sx * 0.195, lz = sz * 0.16
          b.cyl(0.086, 0.07, lx, 0.035, lz, {c: suit, n: 8, r2: 0.074})
          b.cyl(0.08, 0.018, lx, 0.068, lz, {c: brass, n: 8})
          b.bar([[lx, 0.07, lz], [sx * 0.155, 0.28, sz * 0.125]], 0.055, {c: pipeCol, n: 6, smooth: false})
        }
      }

      const botR = ringPts(10, 0.22, 0.28, 0.235, 0, 0, PI / 10)
      const bellyR = ringPts(10, 0.42, 0.335, 0.27, 0, 0, PI / 10)
      const chestR = ringPts(10, 0.64, 0.305, 0.24, 0, 0, PI / 10)
      const shR = ringPts(10, 0.72, 0.24, 0.195, 0, 0, PI / 10)
      loft(b, [botR, bellyR, chestR, shR], [suit, suitMid, suit])

      b.cyl(0.20, 0.04, 0, 0.735, 0, {c: verdigris, n: 10})
      b.cyl(0.16, 0.09, 0, 0.785, 0, {c: pipeCol, n: 10})
      b.cyl(0.205, 0.036, 0, 0.82, 0, {c: verdigris, n: 10})
      for (let i = 0; i < 8; i++) {
        const a = (tau * i) / 8
        b.cyl(0.016, 0.048, 0.184 * cos(a), 0.825, 0.184 * sin(a), {c: brass, n: 5})
      }

      for (const s of [-1, 1]) {
        b.bar([[s * 0.145, 0.72, -0.14], [s * 0.145, 0.64, -0.25], [s * 0.145, 0.44, -0.275]], 0.022, {c: verdigris, n: 4, smooth: false})
        b.box(0.054, 0.044, 0.028, s * 0.145, 0.60, -0.262, {c: brass})
      }
      b.cyl(0.078, 0.036, 0, 0.48, -0.275, {c: brass, rx: PI / 2, n: 10})
      b.cyl(0.06, 0.04, 0, 0.48, -0.28, {c: '#f6f2e2', rx: PI / 2, n: 10})
      b.box(0.012, 0.044, 0.01, 0.012, 0.495, -0.302, {c: '#d9483b', rz: -0.5})
      b.cyl(0.33, 0.048, 0, 0.37, 0, {c: copper, n: 10, s: [1, 1, 0.82]})

      for (const s of [-1, 1]) {
        b.cyl(0.07, 0.27, s * 0.105, 0.48, 0.27, {c: copper, n: 8})
        b.cyl(0.07, 0.045, s * 0.105, 0.63, 0.27, {c: brass, n: 8, r2: 0.038})
        b.cyl(0.07, 0.04, s * 0.105, 0.33, 0.27, {c: suit, n: 8, r2: 0.048})
        b.cyl(0.075, 0.022, s * 0.105, 0.52, 0.27, {c: suit, n: 8})
      }
      b.bar([[-0.105, 0.65, 0.27], [-0.105, 0.71, 0.255], [0.105, 0.71, 0.255], [0.105, 0.65, 0.27]], 0.017, {c: verdigris, n: 4, smooth: false})
      b.cyl(0.038, 0.018, 0, 0.71, 0.285, {c: '#ff6a5c', rx: PI / 2, n: 8})
    },
  },
  head: {
    pivot: [0, 0.77, 0],
    build(b) {
      b.at(0, 0.77, 0, 0, () => {
        const baseR = ringPts(10, 0.05, 0.18, 0.165, 0, 0, PI / 10)
        const midR = ringPts(10, 0.19, 0.255, 0.215, 0, 0, PI / 10)
        const browR = ringPts(10, 0.31, 0.24, 0.205, 0, 0, PI / 10)
        const topR = ringPts(10, 0.38, 0.17, 0.15, 0, 0, PI / 10)
        loft(b, [baseR, midR, browR, topR], [skinShade, skin, skin])

        // ONE BIG EYE BEHIND BRASS PORTHOLE (-x): glowing chartreuse-lime iris with 4-point mechanical star pupil!
        b.cyl(0.118, 0.044, -0.085, 0.22, -0.212, {c: brass, rx: PI / 2, n: 10})
        b.ring(0.114, 0.02, -0.085, 0.22, -0.232, {c: copper, m: 4, n: 10})
        for (let i = 0; i < 6; i++) {
          const a = (tau * i) / 6
          b.ball(0.012, -0.085 + 0.116 * cos(a), 0.22 + 0.116 * sin(a), -0.244, {c: brass, detail: 0})
        }
        b.cyl(0.090, 0.016, -0.085, 0.22, -0.234, {c: pop, glow: true, rx: PI / 2, n: 10})
        b.ball(0.054, -0.085, 0.22, -0.246, {c: INK, gem: true, s: [0.34, 1.0, 0.22]})
        b.ball(0.054, -0.085, 0.22, -0.246, {c: INK, gem: true, s: [1.0, 0.34, 0.22]})
        b.ball(0.018, -0.056, 0.248, -0.252, {c: '#ffffff', glow: true, gem: true})

        // ONE SMALL SQUINTING MECHANIC EYE (+x): warm amber-gold iris with heavy verdigris lid!
        parkEye(b, 0.125, 0.216, -0.204, 0.044, {
          iris: '#ffbe3b',
          rim: pipeCol,
          lid: verdigris,
          shut: 0.36,
          turn: -0.22,
        })
        b.box(0.098, 0.022, 0.026, 0.125, 0.282, -0.208, {c: pipeCol, rz: -0.20})

        // Hearty lopsided open mechanic chuckle (warm open grin with pink tongue & two cute tooth pips — zero mustache!)
        b.ball(0.058, 0.01, 0.104, -0.204, {c: '#301c28', detail: 0, s: [1.35, 0.72, 0.45]})
        b.ball(0.036, 0.015, 0.086, -0.218, {c: '#e86e7a', detail: 0, s: [1.1, 0.45, 0.35]})
        // Cute lopsided white tooth pips
        b.box(0.024, 0.022, 0.016, -0.036, 0.126, -0.218, {c: '#fffdf4'})
        b.box(0.022, 0.018, 0.016, 0.048, 0.124, -0.216, {c: '#fffdf4'})

        // Riveted verdigris boiler cap & tall bolted gauge-feelers
        b.lathe([[0.25, 0.32], [0.22, 0.40], [0.12, 0.45], [0.001, 0.46]], 0, 0, 0, {c: [pipeCol, verdigris], n: 10})
        b.ring(0.248, 0.015, 0, 0.325, 0, {c: brass, rx: PI / 2, m: 4, n: 10})
        for (const s of [-1, 1]) {
          b.bar([[s * 0.15, 0.38, 0], [s * 0.22, 0.54, -0.02], [s * 0.26, 0.68, -0.04]], 0.017, {c: copper, n: 4, smooth: false})
          b.cyl(0.025, 0.024, s * 0.22, 0.54, -0.02, {c: brass, n: 6})
          b.ball(0.036, s * 0.265, 0.70, -0.045, {c: pop, detail: 0})
        }
      })
    },
  },
  left: {
    pivot: [-0.275, 0.66, 0],
    build(b) {
      b.at(-0.275, 0.66, 0, 0, () => {
        b.ball(0.066, 0, 0, 0, {c: pipeCol, detail: 1})
        b.bar([[0, 0, 0], [-0.055, -0.15, -0.02], [-0.065, -0.29, -0.06]], t => 0.052 - 0.006 * t, {c: suitMid, n: 6, smooth: false})
        alienHand(b, -0.065, -0.31, -0.07, -1, skin, {scale: 1.0, cuff: [0.056, 0.044, 0.044], cuffC: brass})
      })
    },
  },
  right: {
    pivot: [0.275, 0.66, 0],
    build(b) {
      b.at(0.275, 0.66, 0, 0, () => {
        b.ball(0.076, 0, 0, 0, {c: pipeCol, detail: 1})
        b.bar([[0, 0, 0], [0.075, -0.14, -0.03], [0.105, -0.25, -0.07]], t => 0.058 + 0.016 * t, {c: suitMid, n: 6, smooth: false})
        b.cyl(0.082, 0.055, 0.105, -0.24, -0.07, {c: brass, n: 8})
        const wx = 0.12, wy = -0.30, wz = -0.085
        b.box(0.11, 0.11, 0.088, wx, wy, wz, {c: skin, rz: 0.18})
        b.box(0.072, 0.12, 0.056, wx + 0.015, wy - 0.08, wz - 0.03, {c: steel, rz: 0.2})
        b.box(0.20, 0.076, 0.068, wx + 0.04, wy - 0.16, wz - 0.05, {c: steel, rz: 0.2})
        b.box(0.06, 0.14, 0.066, wx - 0.025, wy - 0.245, wz - 0.05, {c: steel, rz: 0.08})
        b.box(0.06, 0.14, 0.066, wx + 0.115, wy - 0.225, wz - 0.05, {c: steel, rz: 0.3})
        b.cyl(0.028, 0.078, wx + 0.04, wy - 0.15, wz - 0.05, {c: brass, rx: PI / 2, n: 6})
      })
    },
  },
}
