// Where the spring stands, its colors, and the parts all its files use.
import {PI, cos, sin, solid, lit, glass, clamp} from '../../core/prop-kit.mjs'
import * as T from 'three'
import {ctx} from '../../core/scene-context.mjs'

export const CZ = 28,
  rad = d => (d * PI) / 180
export const at = (a, r, y) => [r * cos(a), y, CZ + r * sin(a)]
export const GOLD = '#e8ae48',
  BRONZE = '#8d5a2b',
  PLUM = '#2f2350',
  VIOLET = '#4f3a7d',
  LILAC = '#7d62ad',
  SEA = '#39d8e6'
export const SEAT = 'spring'
// Rail glass is thinner than shop glass: guests look through four layers of it at once.
export const clear = new T.MeshBasicMaterial({color: '#a9e4ec', transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide})
export const nest = name => {
  const g = new T.Group()
  g.name = name
  g.userData.moving = true
  ctx.group(SEAT).add(g)
  return g
}

export function put(parent, b, {ground = false, name = 'hub', mats = {}} = {}) {
  const g = b.done?.(ground) ?? b,
    all = {solid, glow: lit, glass, ...mats},
    out = []
  for (const k of ['solid', 'glow', 'glass'])
    if (g[k]) {
      const m = new T.Mesh(g[k], all[k])
      m.name = name
      parent.add(m)
      out.push(m)
    }
  return out
}

// ---------------------------------------------------------------- the ramp
// A flat gold strap through points on a rail: it lies in the rail's own plane, seen from both sides.
export function strap(b, P, w) {
  const N = P.length - 1,
    q = (i, s) => {
      const A = P[Math.max(0, i - 1)],
        B = P[Math.min(N, i + 1)],
        h = Math.hypot(B[0] - A[0], B[2] - A[2]),
        l = Math.hypot(h, B[1] - A[1]),
        k = (s * w * (B[1] - A[1])) / l / (h || 1)
      return [P[i][0] - (B[0] - A[0]) * k, P[i][1] + (s * w * h) / l, P[i][2] - (B[2] - A[2]) * k]
    }
  for (let i = 0; i < N; i++)
    for (const f of [[q(i, -1), q(i + 1, -1), q(i + 1, 1)], [q(i, -1), q(i + 1, 1), q(i, 1)]]) {
      b.tri(...f, {c: GOLD})
      b.tri(f[0], f[2], f[1], {c: GOLD})
    }
}
// s runs along a radius of 11.2 m; the turn starts at -70 degrees. Every 9.2 m climbs .6 with a flat length at each end.
export const angleOf = s => rad(-70) + s / 11.2,
  slope = s => {
    s = Math.min(s, 184)
    const n = Math.min(19, Math.floor(s / 9.2 + 1e-9)),
      u = s - 9.2 * n
    return 0.6 * (n + clamp((u - 0.925) / 7.35))
  }
export const END = 185.1,
  GAPS = [[91.075, 92.925], [183.075, END]]
export const open = s => GAPS.some(([a, b]) => s > a + 0.02 && s < b - 0.02)
