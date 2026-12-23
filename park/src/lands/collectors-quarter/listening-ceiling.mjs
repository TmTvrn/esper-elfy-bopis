// The Listening Room's ceiling listens: ripples run out from the lamp over the Pulse Garden, felt shells ride on them and grow on
// the way, and at the north end a great ear trumpet hangs with its mouth towards the harp.
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {gatherStillModel, setLandMetal, BR, BR2} from '../../motion/merged-models.mjs'
const CX = -14,
  CZ = 66.4,
  Y = 9.19,
  ROOM = [-18.75, -7.25, 60.4, 78.9]
const INKS = ['#5b2f86', '#7a3f96', '#2f7f8c', '#4a2a78', '#a8527e', '#2f8f8a', '#6a3a92', '#b86a6a']
const inside = (x, z) => x > ROOM[0] && x < ROOM[1] && z > ROOM[2] && z < ROOM[3]
const down = (b, p, c) => {
  const [A, B, C] = p,
    up = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2])
  up > 0 ? b.tri(A, B, C, {c}) : b.tri(A, C, B, {c})
} // a flat piece that is seen from below

export function buildListeningCeiling() {
  setLandMetal('collect')
  gatherStillModel('Listening Room · ripples', 'props1', b => {
    for (let k = 0; k < 9; k++) {
      const r = 3.25 + k * 1.02 + k * k * 0.05,
        n = Math.round((tau * r) / 0.95),
        w = 0.17 + 0.03 * k,
        c = INKS[k % 8],
        at = (q, i) => [CX + q * sin((i * tau) / n), Y, CZ + q * cos((i * tau) / n)],
        run = []
      let row = []
      for (let i = 0; i <= n; i++) {
        const p = at(r, i),
          e = at(r, i + 1),
          ok = inside(p[0], p[2]) && inside(e[0], e[2])
        if (ok && i < n) {
          const A = at(r - w, i),
            B = at(r + w, i),
            C = at(r + w, i + 1),
            D = at(r - w, i + 1)
          down(b, [A, B, C], c)
          down(b, [A, C, D], c)
          row.push([p[0], Y - 0.012, p[2]])
        } else if (row.length) {
          row.push([p[0], Y - 0.012, p[2]])
          if (row.length > 2) run.push(row)
          row = []
        }
      }
      for (const q of run) b.bar(q, 0.032, {n: 3, smooth: false, c: k % 2 ? BR2 : mix(c, '#ffb0e0', 0.25)})
    }
  })
  // shells of felt: a fan of seven ribs, cupped downward
  const shell = (b, x, z, s, k) => {
    const a = Math.atan2(x - CX, z - CZ),
      [c, d] = [['#8a2f5c', '#ff9ab0'], ['#1f6f7c', '#7fe8d8'], ['#4a3a9a', '#b9a2ff'], ['#a8562a', '#ffcf7a']][k % 4]
    b.at(
      x,
      Y,
      z,
      a,
      () => {
        const P = i => {
            const t = (i / 7 - 0.5) * 2.3,
              R = i % 1 ? 0.58 : 0.5
            return [R * sin(t), -0.2 + (i % 1 ? -0.03 : 0.0), R * cos(t) - 0.12]
          },
          H = [0, -0.05, -0.2]
        for (let i = 0; i < 7; i++) {
          const p = P(i),
            m = P(i + 0.5),
            e = P(i + 1)
          down(b, [H, p, m], mix(c, d, 0.25))
          down(b, [H, m, e], mix(c, d, 0.6))
          b.tri(p, m, [m[0], -0.0, m[2] * 0.8], {c: mix(d, '#ffffff', 0.25)})
          b.tri(m, e, [m[0], -0.0, m[2] * 0.8], {c: mix(d, '#ffffff', 0.25)})
        }
        b.ball(0.07, 0, -0.07, -0.18, {c: BR, gem: true})
      },
      s,
    )
  }
  gatherStillModel('Listening Room · felt shells', 'props1', b => {
    const S = [
      [-17.5, 70.6],
      [-14.6, 70.3],
      [-11.5, 70.7],
      [-9.4, 69.2],
      [-17.5, 73.6],
      [-11.5, 73.2],
      [-8.3, 72.4],
      [-17.5, 76.7],
      [-11.5, 76.2],
      [-9.4, 75.4],
      [-8.3, 77.9],
      [-12.8, 78.1],
      [-9.4, 62.6],
      [-8.3, 65.6],
      [-17.6, 62.2],
    ]
    S.forEach(([x, z], i) => shell(b, x, z, 0.62 + 0.045 * Math.hypot(x - CX, z - CZ), i))
  })
  // the ear trumpet
  gatherStillModel('Listening Room · ear trumpet', 'props1', b => {
    const X = -14.55,
      H = 8.68,
      Z = 75.15,
      R = t => 0.43 * Math.pow(1 - t, 2.6) + 0.075 // from the mouth at Z back to the north
    const lobe = (a, r) => r * (1 + 0.09 * cos(3 * a + 0.6) + 0.05 * cos(5 * a)),
      n = 14,
      rows = [0, 0.06, 0.14, 0.25, 0.4, 0.6, 0.8, 1],
      pt = (t, i, q = 1) => {
        const a = (i * tau) / n,
          r = lobe(a, R(t)) * q
        return [X + r * cos(a) * 1.12, H + r * sin(a) * 0.98, Z + 1.9 * t]
      }
    for (let j = 0; j < rows.length - 1; j++)
      for (let i = 0; i < n; i++) {
        const s = rows[j],
          t = rows[j + 1],
          A = pt(s, i),
          B = pt(s, i + 1),
          C = pt(t, i + 1),
          D = pt(t, i),
          c = i % 2 ? ['#ffc67a', '#d88a3a'] : ['#e8a04a', '#a85c2c'],
          o = mix(c[0], c[1], t)
        b.tri(A, C, B, {c: o})
        b.tri(A, D, C, {c: o})
        if (j < 5) {
          const q = 0.95,
            a = pt(s, i, q),
            e = pt(s, i + 1, q),
            f = pt(t, i + 1, q),
            g = pt(t, i, q),
            m = mix(i % 2 ? '#ff8fb0' : '#e0567e', '#4a1238', Math.min(1, t * 1.9))
          b.tri(a, e, f, {c: m})
          b.tri(a, f, g, {c: m})
        }
      }
    b.bar(
      Array.from({length: n}, (_, i) => pt(0, i, 0.98)),
      0.035,
      {n: 5, seg: 28, closed: true, c: [BR2, '#fff0c8']},
    )
    // the tail curls up on itself like an ear
    b.bar(
      Array.from({length: 13}, (_, i) => {
        const a = -PI / 2 + i * 0.62,
          r = 0.34 - 0.021 * i
        return [X + 0.012 * i, H + 0.33 + r * sin(a) * 0.98 - 0.0, Z + 1.9 + 0.02 + r * cos(a)]
      }),
      t => 0.082 - 0.045 * t,
      {n: 7, seg: 26, c: ['#a85c2c', '#ffc67a']},
    )
    for (const t of [0.3, 0.72]) {
      const r = R(t)
      b.ring(r * 1.06, 0.024, X, H, Z + 1.9 * t, {n: 14, m: 4, s: [1.12, 1, 1], c: BR})
      for (const s of [-1, 1])
        b.bar([[X + s * r * 0.9, H + r * 0.5, Z + 1.9 * t], [X + s * 0.3, Y, Z + 1.9 * t]], 0.016, {n: 4, seg: 1, c: '#fff0c8'})
    }
    for (let i = 0; i < 3; i++)
      b.bar(
        Array.from({length: 7}, (_, k) => {
          const a = PI * (1.18 + k * 0.107),
            r = 0.56 + i * 0.13
          return [X + r * cos(a) * 1.05, H + r * sin(a) * 0.8, Z - 0.12 - i * 0.17]
        }),
        0.02,
        {n: 4, seg: 8, c: ['#7fe8d8', '#b9a2ff', '#ff9ab0'][i]},
      )
  })
}
