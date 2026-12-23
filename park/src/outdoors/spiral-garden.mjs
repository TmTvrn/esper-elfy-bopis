// The Spiral Garden on the front lawn: flower bands that wind like the Tidekeeper's water round a gravel walk,
// with a small pavilion at the eye. Low enough to see the store over, broad enough to read from the air.
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {randomAt2} from '../core/random.mjs'
import {addStillModel} from '../core/place-model.mjs'

const EYE = [-49, -50]
// The walk is 2.4 m wide from its mouth on the north side to the pavilion, so a chair goes all the way in.
const KX = 1.1,
  PITCH = 3.4,
  R0 = 4,
  TURNS = 1.4,
  END = TURNS * tau,
  TAIL = 0.7,
  LAST = END + TAIL,
  MOUTH = 1.72

const TIDES = [['#35c9c2', '#a8f4e6'], ['#a46be0', '#dcbcff'], ['#ff6f7f', '#ffc2b4'], ['#ffc832', '#fff0a0']]

export function buildSpiralGarden() {
  addStillModel(
    'Spiral Garden',
    'Site',
    b => {
      const [cx, cz] = EYE
      const at = (t, o, y) => {
        const r = R0 + (PITCH * t) / tau + o + 0.75 * Math.max(0, t - END) ** 2,
          a = MOUTH + LAST - t
        return [cx + cos(a) * r * KX, y, cz + sin(a) * r]
      }
      const quad = (p, q, r, s, c) => {
        b.tri(p, q, r, {c})
        b.tri(p, r, s, {c})
      }
      // the walk winds clockwise, so its faces are wound the other way about
      const face = (p, q, r, o) => b.tri(p, r, q, o),
        turf = (p, q, r, s, c) => {
          face(p, q, r, {c})
          face(p, r, s, {c})
        }
      // the gravel walk, with a pale edge each side
      for (let t = 0, i = 0; t < LAST; i++) {
        const d = Math.min(0.14, LAST - t + 0.001),
          u = t + d
        for (const [o0, o1, y, c] of [
          [-1.32, -1.2, 0.03, '#ffffff'],
          [-1.2, 1.2, 0.022, i % 3 ? '#fff0d2' : '#fbe4c0'],
          [1.2, 1.32, 0.03, '#ffffff'],
        ])
          turf(at(t, o0, y), at(t, o1, y), at(u, o1, y), at(u, o0, y), c)
        t = u
      }
      // the bands: a mound of colour outside each turn of the walk, broken every so often to step through
      const SHAPE = [[-0.56, 0], [-0.42, 0.7], [-0.12, 1], [0.2, 0.92], [0.44, 0.62], [0.56, 0]],
        MID = 1.72,
        GAP = 2.9
      // the last stretch flares out and sinks into the grass, the tail of the wave
      const tall = t =>
        (0.36 + 0.22 * (0.5 + 0.5 * sin(t * 6.3)) + 0.08 * sin(t * 17)) * (t > END ? Math.max(0.12, 1 - (t - END) / TAIL) : 1)
      const open = t => t < END && t % GAP < 2.4 / ((R0 + (PITCH * t) / tau + MID) * 1.05) && t > 1
      for (let t = 0; t < LAST;) {
        const d = Math.min(0.11, LAST - t + 0.001),
          u = t + d
        if (!open(t)) {
          const k = Math.floor(t / (tau * 0.55)) % 4,
            [c, l] = TIDES[k],
            green = mix(OUT.moss, c, 0.35)
          for (let j = 0; j < SHAPE.length - 1; j++) {
            const [a0, ya] = SHAPE[j],
              [e0, ye] = SHAPE[j + 1],
              a = a0 * 0.85,
              e = e0 * 0.85
            turf(
              at(t, MID + a, ya * tall(t)),
              at(t, MID + e, ye * tall(t)),
              at(u, MID + e, ye * tall(u)),
              at(u, MID + a, ya * tall(u)),
              j === 0 || j === 4 ? green : j === 2 ? mix(c, l, 0.25) : c,
            )
          }
          // close the cut ends at the gaps
          for (const [w, open_, flip] of [[t, open(t - 0.11) || t === 0, true], [u, open(u) || u >= LAST, false]])
            if (open_)
              for (let j = 1; j < SHAPE.length - 1; j++) {
                const P = q => at(w, MID + SHAPE[q][0] * 0.85, SHAPE[q][1] * tall(w))
                flip ? face(P(0), P(j + 1), P(j), {c: green}) : face(P(0), P(j), P(j + 1), {c: green})
              }
          // flower heads
          const n = Math.round(d * (R0 + (PITCH * t) / tau + MID) * 1.05 * 11)
          for (let i = 0; i < n; i++) {
            const s = randomAt2(t, i),
              o = (randomAt2(i, t) - 0.5) * 0.68,
              w = t + s * d,
              [x, , z] = at(w, MID + o, 0),
              y = tall(w) * (1 - Math.abs(o) * 0.6) + 0.03 + randomAt2(s, i) * 0.13,
              r = 0.06 + randomAt2(i, s) * 0.05
            const col = i % 7 === 0 ? '#ffffff' : i % 3 === 0 ? l : c,
              top = [x, y + r * 0.75, z],
              P = m => [x + cos((m * PI) / 2 + s * 6) * r, y, z + sin((m * PI) / 2 + s * 6) * r]
            for (let m = 0; m < 4; m++) {
              face(top, P(m), P(m + 1), {c: col})
              face(top, P(m + 1), P(m), {c: col})
            }
          }
        }
        t = u
      }
      // ---- the pavilion at the eye ----
      const ring = (r, y, n, i) => [cx + cos((i * tau) / n) * r, y, cz + sin((i * tau) / n) * r]
      for (let i = 0; i < 18; i++) {
        const c = i % 2 ? '#cdb4d6' : '#e0cbe4'
        b.tri(ring(0, 0.045, 18, i), ring(2.4, 0.045, 18, i), ring(2.4, 0.045, 18, i + 1), {c})
        quad(ring(2.4, 0.045, 18, i), ring(3, 0.02, 18, i), ring(3, 0.02, 18, i + 1), ring(2.4, 0.045, 18, i + 1), '#8a6a9c')
      }
      const N = 6
      for (let i = 0; i < N; i++) {
        const [x, , z] = ring(2.6, 0, N, i + 0.5)
        b.cyl(0.09, 2.55, x, 1.33, z, {n: 7, c: OUT.teal})
        b.cyl(0.15, 0.2, x, 0.17, z, {n: 7, c: '#6d4a7a'})
        b.cyl(0.13, 0.09, x, 2.56, z, {n: 7, c: OUT.gold})
      }
      // a scalloped two-tier roof in sea and cream
      for (let i = 0; i < N * 3; i++) {
        const c = i % 2 ? '#f6ead6' : '#35c9c2',
          M = N * 2
        const e0 = ring(3.25, 2.62, M, i),
          e1 = ring(3.25, 2.62, M, i + 1),
          lip = ring(3.42, 2.42, M, i + 0.5),
          m0 = ring(1.5, 3.38, M, i),
          m1 = ring(1.5, 3.38, M, i + 1),
          top = [cx, 3.85, cz]
        for (const [p, q, r] of [[e0, m1, e1], [e0, m0, m1], [m0, top, m1], [e0, e1, lip]]) {
          b.tri(p, q, r, {c})
          b.tri(r, q, p, {c: mix(c, '#4a3276', 0.3)})
        }
        b.ball(0.06, ...ring(3.42, 2.38, M, i + 0.5), {detail: 0, c: '#ffd98a', glow: true})
      }
      b.cyl(0.1, 0.3, cx, 3.95, cz, {n: 7, c: OUT.gold})
      b.ball(0.18, cx, 4.25, cz, {detail: 0, c: '#ff8fc0', glow: true})
      // a curved seat that looks north-east, at the store
      for (let i = 0; i <= 8; i++) {
        const a = PI * 0.99 + i * PI * 0.059,
          x = cx + cos(a + PI * 0.02) * 2.05,
          z = cz + sin(a + PI * 0.02) * 2.05,
          ry = Math.atan2(cos(a), sin(a))
        b.box(0.36, 0.08, 0.5, x, 0.5, z, {c: '#d9a066', ry: a + PI / 2 + PI * 0.02, bevel: 0.02})
        b.box(0.12, 0.42, 0.36, x, 0.27, z, {c: '#6d4a7a', ry: a + PI / 2 + PI * 0.02})
        b.box(0.34, 0.42, 0.09, cx + cos(a + PI * 0.02) * 2.33, 0.82, cz + sin(a + PI * 0.02) * 2.33, {
          c: '#ff8f7a',
          ry: a + PI / 2 + PI * 0.02,
          bevel: 0.03,
        })
      }
    },
    true,
  )
}
