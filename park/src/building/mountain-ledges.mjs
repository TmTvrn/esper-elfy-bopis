// Close work on the rock that stands behind the freight dock: ledges that follow the dipping beds, a spring line under the
// lowest one, and tufts where soil has lodged. Laid over the mountain's own faces (mountain.mjs calls it per triangle).
import {place, mix} from '../core/prop-kit.mjs'
import {OUT} from '../style/outdoor-colors.mjs'

const DIP = 0.11 // the beds' slope, as in mountain.mjs
const BEDS = [-5.6, -2.2, 1.6, 6.2],
  SPRING = 0 // about 2.7, 6, 10 and 14.5 m up at x -75
export const BEHIND_DOCK = (x, z) => x > -92 && x < -54 && z > 88 && z < 130
const rnd = p => {
  const v = Math.sin(p[0] * 91.7 + p[2] * 47.3) * 43758.5453
  return v - Math.floor(v)
}

// Plain faces the train passes on the far side: the same beds and green, no water, and shallow so the coaches clear them.
export const FAR = (x, z) => (x > 44 && x < 68 && z > 60 && z < 76) || (x > 18 && x < 40 && z > 83 && z < 102)

export function ledges(m, a, b, c, {at = -75, deep = 1, spring = true} = {}) {
  const u = b.map((v, k) => v - a[k]),
    w = c.map((v, k) => v - a[k])
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
    l = Math.hypot(...n)
  if (l < 0.3 || Math.abs(n[1]) / l > 0.72) return
  const h = Math.hypot(n[0], n[2]),
    o = n[1] < 0 ? -1 : 1,
    N = [(o * n[0]) / h, 0, (o * n[2]) / h],
    P = [a, b, c],
    f = p => p[1] + DIP * p[0] // a height field: outward leans up
  BEDS.forEach((base, level) => {
    const bed = base + DIP * (at + 75)
    const cut = []
    for (let i = 0; i < 3; i++) {
      const p = P[i],
        q = P[(i + 1) % 3],
        s = f(p) - bed,
        t = f(q) - bed
      if (s * t < 0) {
        const k = s / (s - t)
        cut.push(p.map((v, j) => v + (q[j] - v) * k))
      }
    }
    if (cut.length < 2) return
    if ((level !== SPRING || !spring) && Math.sin(cut[0][0] * 0.55 + cut[0][2] * 0.37 + level * 2.3) > (spring ? 0.35 : -0.15)) return
    const [p, q] = cut,
      out = (e, d, dy = 0) => [e[0] + N[0] * d, e[1] + dy, e[2] + N[2] * d]
    if (!spring) return outcrop(m, p, q, out, deep)
    const dp = (0.3 + 0.65 * rnd(p)) * deep,
      dq = (0.3 + 0.65 * rnd(q)) * deep
    const quad = (a, b, c, d, col) => {
      for (const t of [[a, b, c], [a, c, d]]) {
        m.put(t[0], t[1], t[2], col)
        m.put(t[0], t[2], t[1], col)
      }
    }
    const P0 = out(p, dp),
      Q0 = out(q, dq)
    quad(p, P0, Q0, q, rnd(q) > (spring ? 0.45 : 0.2) ? OUT.moss : OUT.sand2) // the ledge's back
    quad(P0, out(p, dp, -0.22), out(q, dq, -0.22), Q0, '#b48a9a') // its broken edge
    quad(out(p, dp, -0.22), out(p, 0.02, -0.6), out(q, 0.02, -0.6), out(q, dq, -0.22), '#2e2048') // shadow under it
    if (level === SPRING && spring) {
      // the spring line: wet rock below, a drip here and there, moss where it lands
      quad(out(p, 0.05, -0.6), out(p, 0.07, -1.5), out(q, 0.07, -1.5), out(q, 0.05, -0.6), mix('#3b2c62', '#1b1236', 0.3))
      if (rnd(p) > 0.55) {
        const d = out(p, dp * 0.9, -0.2),
          e = out(p, 0.3, -Math.max(0.4, p[1] - 0.1))
        quad(d, [d[0] + 0.09, d[1], d[2]], [e[0] + 0.14, e[1], e[2]], e, '#9fe3ee')
        place('tuft', 'out', e[0], e[1] - 0.05, e[2], rnd(e) * 6, 1.5)
      }
    } else if (rnd(p) > (spring ? 0.7 : 0.86))
      place(
        rnd(q) > 0.5 && spring ? 'shrub_c' : 'tuft',
        'out',
        (P0[0] + p[0]) / 2,
        p[1] - 0.05,
        (P0[2] + p[2]) / 2,
        rnd(p) * 6,
        0.5 + rnd(q) * 0.5,
      )
  })
}

// A broken bed seen close from the train. Depth and thickness come from each end's own place, so neighbours join into
// one rough lip in the rock's colours, with moss lying on it.
function outcrop(m, p, q, out, deep) {
  // one side only, turned to face the track: the other side is inside the mountain
  const o = out([0, 0, 0], 1),
    tri = (a, b, c, col) => {
      const u = b.map((v, k) => v - a[k]),
        w = c.map((v, k) => v - a[k]),
        y = u[2] * w[0] - u[0] * w[2]
      const face = (u[1] * w[2] - u[2] * w[1]) * o[0] + y * up + (u[0] * w[1] - u[1] * w[0]) * o[2]
      face > 0 ? m.put(a, c, b, col) : m.put(a, b, c, col)
    }
  let up = 0
  const quad = (a, b, c, d, col, lean) => {
    up = lean
    tri(a, b, c, col)
    tri(a, c, d, col)
  }
  const s = p.map((v, k) => v + (q[k] - v) * (0.35 + 0.3 * rnd(p)))
  const E = [p, s, q].map(e => {
    const d = (0.08 + 0.8 * rnd(e) * rnd(e)) * deep,
      t = 0.14 + 0.4 * rnd([e[2], 0, e[0]])
    return {in: e, top: out(e, d, 0.1 * rnd(e)), low: out(e, d * 0.8, -t), foot: out(e, 0.02, -t - 0.35)}
  })
  for (let i = 0; i < 2; i++) {
    const a = E[i],
      b = E[i + 1],
      r = rnd(i ? q : p)
    quad(a.in, a.top, b.top, b.in, r > 0.4 ? mix(OUT.moss, OUT.plum, 0.25) : mix(OUT.plum, OUT.lilac, 0.5), 3)
    quad(
      a.top,
      a.low,
      b.low,
      b.top,
      r > 0.45 ? mix(OUT.moss, r > 0.75 ? OUT.moss2 : OUT.plum, 0.25) : mix(OUT.plum, OUT.lilac, 0.3 + r * 0.2),
      0.2,
    )
    quad(a.low, a.foot, b.foot, b.low, '#3a285f', -0.6)
  }
  if (rnd(s) > 0.93) place('tuft', 'out', (E[1].top[0] + s[0]) / 2, s[1], (E[1].top[2] + s[2]) / 2, rnd(q) * 6, 0.7 + rnd(s) * 0.6)
}
