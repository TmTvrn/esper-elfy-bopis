// Banded canyon rock, shared by the Switchyard walls and the cavern of Understone.
import {randomAt2} from '../core/random.mjs'
import {mix} from '../core/prop-kit.mjs'

export const CLAY = ['#8a3a30', '#a04432', '#b54d33', '#d4683d', '#ea8a50', '#f4ab6c', '#c9563a']

// Layered rock in a vertical plane. u runs along the wall, y up, +z out of the back. Openings are functions y=>[lo,hi] or null.
export function strata(
  b,
  {u0, u1, y0, y1, depth = 1, gaps = [], seed = 1, pal = CLAY, step = 2.1, thin = 1, rough = 0.35, back = true, edge = 0},
) {
  let y = y0,
    k = 0
  const lay = [0.95, 0.42, 1.2, 0.55, 0.8, 0.34, 1.05]
  while (y < y1 - 0.02) {
    const th = Math.min(lay[(k + seed) % 7] * thin * (0.85 + 0.3 * randomAt2(k, seed)), y1 - y),
      a = y,
      c = y + th,
      proj = (k % 2 ? 0.05 : -0.12) + (randomAt2(k * 3, seed) - 0.5) * rough
    // what is left of this band once the openings are cut
    const J = (s, h) => edge * (randomAt2(h * 3.1, seed + s) * 0.9 - 0.45 + 0.35 * Math.max(0, (h - y0) / (y1 - y0) - 0.55) * 2.2)
    let runs = [[u0 - J(1, a), u0 - J(1, c), u1 + J(2, a), u1 + J(2, c)]]
    for (const g of gaps) {
      const p = g(a + 0.001),
        q = g(c - 0.001)
      if (!p && !q) continue
      const m = p || q,
        mid = (m[0] + m[1]) / 2,
        P = p || [mid, mid],
        Q = q || [mid, mid],
        next = []
      for (const [l0, l1, r0, r1] of runs) {
        if (Math.max(P[1], Q[1]) <= Math.min(l0, l1) || Math.min(P[0], Q[0]) >= Math.max(r0, r1)) {
          next.push([l0, l1, r0, r1])
          continue
        }
        if (P[0] > l0 + 0.02 || Q[0] > l1 + 0.02) next.push([l0, l1, Math.max(l0, P[0]), Math.max(l1, Q[0])])
        if (P[1] < r0 - 0.02 || Q[1] < r1 - 0.02) next.push([Math.min(r0, P[1]), Math.min(r1, Q[1]), r0, r1])
      }
      runs = next
    }
    const col = pal[(k * 3 + seed) % pal.length]
    for (const [l0, l1, r0, r1] of runs) {
      const n = Math.max(1, Math.round((Math.max(r0, r1) - Math.min(l0, l1)) / step))
      for (let i = 0; i < n; i++) {
        const f = i / n,
          g = (i + 1) / n,
          A = l0 + (r0 - l0) * f,
          B = l0 + (r0 - l0) * g,
          C = l1 + (r1 - l1) * g,
          D = l1 + (r1 - l1) * f,
          j = (s, t) => -depth / 2 + proj + (randomAt2(i * 7 + s, k * 5 + t + seed) - 0.5) * rough * 1.3
        const q = [[A, a, j(0, 0)], [B, a, j(1, 0)], [C, c, j(1, 1)], [D, c, j(0, 1)]],
          z = depth / 2,
          tone = mix(col, pal[(k * 3 + seed + 1 + ((i * 5 + k) % 3)) % pal.length], 0.5 * randomAt2(i + seed, k * 3)),
          lift = mix(tone, '#ffd9a0', 0.16 * randomAt2(i, k)),
          low = mix(tone, '#5a2030', 0.12)
        b.tri(q[0], q[1], q[2], {c: [low, lift]})
        b.tri(q[0], q[2], q[3], {c: [low, lift]})
        const ledge = (p, r, t) => {
          b.tri(p, r, [r[0], r[1], z], {c: t})
          b.tri(p, [r[0], r[1], z], [p[0], p[1], z], {c: t})
        }
        ledge(q[3], q[2], mix(col, '#ffcf92', 0.35))
        ledge(q[1], q[0], mix(col, '#2a1020', 0.5))
        ledge(q[2], q[1], mix(col, '#4a1b26', 0.3))
        ledge(q[0], q[3], mix(col, '#4a1b26', 0.3))
        if (back) {
          b.tri([A, a, z], [C, c, z], [B, a, z], {c: low})
          b.tri([A, a, z], [D, c, z], [C, c, z], {c: low})
        }
      }
    }
    y = c
    k++
  }
}
