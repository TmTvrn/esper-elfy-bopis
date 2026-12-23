// Leaves, bells and flower beds along the ramp.
import {mix, cos, sin, PI, tau} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {angleOf, slope, at, VIOLET, GOLD, put, SEAT} from './shared.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {ctx} from '../../core/scene-context.mjs'

// ---------------------------------------------------------------- planting under the low end of the ramp
export const blades = []

export function leafBlade(b, p, dir, l, w, c, bend = 0.5) {
  blades.push({p, l, c, tint: mix(c, '#eafff0', 0.14)})
  const dx = cos(dir),
    dz = sin(dir),
    q = (t, s) => [
      p[0] + dx * l * t + dz * s * w * sin(PI * Math.min(1, t * 0.95 + 0.05)),
      p[1] + l * (bend * sin(t * 2.2) + 0.25 * t),
      p[2] + dz * l * t - dx * s * w * sin(PI * Math.min(1, t * 0.95 + 0.05)),
    ]
  const T3 = l < 0.6 ? [0, 0.5, 1] : [0, 0.35, 0.7, 1]
  for (let i = 0; i < T3.length - 1; i++)
    for (const s of [-1, 1]) {
      const A = q(T3[i], 0),
        B = q(T3[i], s),
        C = q(T3[i + 1], s),
        D = q(T3[i + 1], 0),
        k = s < 0 ? c : mix(c, '#eafff0', 0.14)
      for (const f of [[A, B, C], [A, C, D], [A, C, B], [A, D, C]])
        b.tri(...f, {c: k})
    }
}

export function bell(b, x, y, z, s, c = '#ff7fb4') {
  b.lathe([[0, 0], [0.1, 0.05], [0.13, 0.18], [0.06, 0.3], [0, 0.34]], x, y - 0.34 * s, z, {n: 6, c: ['#ffd0e2', c], s, glow: true})
}

export function bed() {
  const b = builder()
  for (let i = 0; i < 34; i++) {
    const s = 9.6 + i * 0.66,
      a = angleOf(s),
      a1 = angleOf(s + 0.67),
      top = Math.min(0.6, slope(s) - 0.02 - 0.36 + 0.0)
    if (top < 0.2) continue
    for (const [r, o] of [[10.98, 1], [14.02, 0]]) {
      const A = at(a, r, 0.08),
        B = at(a1, r, 0.08),
        C = at(a1, r, top),
        D = at(a, r, top)
      const f = o
        ? [[A, C, B], [A, D, C]]
        : [[A, B, C], [A, C, D]]
      for (const t of f) b.tri(...t, {c: i % 2 ? VIOLET : '#574294'})
    }
    b.tri(at(a, 10.98, top), at(a1, 14.02, top), at(a1, 10.98, top), {c: '#1f5a57'})
    b.tri(at(a, 10.98, top), at(a, 14.02, top), at(a1, 14.02, top), {c: '#267066'})
    for (const r of [10.98, 14.02]) b.bar([at(a, r, top), at(a1, r, top)], 0.035, {c: GOLD, n: 4, smooth: false})
    const room = slope(s) - 0.45 - top
    if (room < 0.35) continue
    for (let k = 0; k < 3; k++) {
      const p = at(a + randomAt2Offset(i, k) * 0.05, 11.35 + randomAt2Offset(i, k + 5) * 2.3, top)
      leafBlade(b, p, randomAt2Offset(i, k + 9) * tau, Math.min(0.75, room * 0.8), 0.13, ['#1f7f83', '#3fb7a6', '#2a8f74'][k], 0.6)
    }
    if (i % 2) {
      const p = at(a, 11.3 + randomAt2Offset(i, 20) * 2.4, top),
        h = Math.min(0.8, room * 0.8)
      b.bar([p, [p[0] + 0.06, p[1] + h, p[2]]], 0.015, {c: '#2f8f6a', n: 4})
      bell(b, p[0] + 0.06, p[1] + h, p[2], 0.8)
    }
  }
  put(ctx.group(SEAT), b, {ground: true, name: 'under-ramp bed'})
}
