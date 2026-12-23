// A route on the floor as points along a line: where you are, and which way you face, after so many metres.
import {clamp} from './math.mjs'

/** points: [x, north], corners rounded with radius R. at(s) gives the point and the heading s metres along. */
export function pathRoute(points, closed = true, R = 0.7) {
  const P = [],
    n = points.length
  points.forEach((b, i) => {
    if (!closed && (i === 0 || i === n - 1)) {
      P.push(b)
      return
    }
    const a = points[(i + n - 1) % n],
      c = points[(i + 1) % n],
      la = Math.hypot(a[0] - b[0], a[1] - b[1]),
      lc = Math.hypot(c[0] - b[0], c[1] - b[1]),
      r = Math.min(R, la / 2, lc / 2)
    const p = [b[0] + ((a[0] - b[0]) * r) / la, b[1] + ((a[1] - b[1]) * r) / la],
      q = [b[0] + ((c[0] - b[0]) * r) / lc, b[1] + ((c[1] - b[1]) * r) / lc]
    for (let k = 0; k <= 6; k++) {
      const t = k / 6,
        u = 1 - t
      P.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]])
    }
  })
  if (closed) P.push(P[0])
  const s = [0]
  for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
  const L = s.at(-1),
    out = {x: 0, z: 0, a: 0}
  return {
    L,
    s,
    P,
    at(d) {
      d = closed ? ((d % L) + L) % L : clamp(d, 0, L)
      let lo = 0,
        hi = s.length - 1
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1
        s[m] > d ? (hi = m) : (lo = m)
      }
      const f = (d - s[lo]) / (s[hi] - s[lo] || 1),
        a = P[lo],
        b = P[hi]
      out.x = a[0] + (b[0] - a[0]) * f
      out.z = a[1] + (b[1] - a[1]) * f
      out.a = Math.atan2(b[1] - a[1], b[0] - a[0])
      return out
    },
    nearest(x, z) {
      let best = 0,
        bd = 1e9
      for (let d = 0; d < L; d += 0.25) {
        const q = this.at(d),
          k = (q.x - x) ** 2 + (q.z - z) ** 2
        if (k < bd) {
          bd = k
          best = d
        }
      }
      return best
    },
  }
}
