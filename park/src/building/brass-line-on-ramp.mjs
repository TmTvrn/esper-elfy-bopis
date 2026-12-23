// The brass line carries on upstairs: up the spring ramp here, and round the two rings as plan routes (plan_loop,
// plan_attic). Discs at the forks are signs of kind 'disc' (signage.mjs).
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {builder, sin, cos} from '../core/prop-kit.mjs'
import {angleOf, slope} from './spring/shared.mjs'
import {HOMEWARD} from '../style/floors/inlays.mjs'

export function wayline() {
  const b = builder(),
    R = 12.5,
    CZ = 28
  const at = (s, dr, dy) => {
    const a = angleOf(s),
      r = R + dr
    return [r * cos(a), slope(s) + dy, CZ + r * sin(a)]
  }
  const band = (s0, s1, r0, r1, dy, c) => {
    const A = at(s0, r0, dy),
      B = at(s0, r1, dy),
      C = at(s1, r1, dy),
      D = at(s1, r0, dy)
    b.tri(A, B, C, {c})
    b.tri(A, C, D, {c})
    b.tri(A, C, B, {c})
    b.tri(A, D, C, {c})
  }
  for (let s = 0; s < 184; s += 0.6) {
    band(s, s + 0.6, -0.075, 0.075, 0.022, HOMEWARD.groove)
    band(s, s + 0.6, -0.05, 0.05, 0.028, HOMEWARD.brass)
    band(s, s + 0.6, 0.008, 0.03, 0.031, HOMEWARD.bead)
  }
  for (let s = 2; s < 184; s += 4)
    for (const [k, h, c] of [[1.36, 0.034, HOMEWARD.groove], [1, 0.038, HOMEWARD.bead]]) {
      const tip = at(s + 0.2 * k, 0, h),
        l = at(s - 0.11 * k, -0.13 * k, h),
        m = at(s - 0.03 * k, 0, h),
        r = at(s - 0.11 * k, 0.13 * k, h)
      for (const [p, q] of [[l, m], [m, r]]) {
        b.tri(tip, p, q, {c})
        b.tri(tip, q, p, {c})
      }
    }
  const o = new T.Mesh(b.done(false).solid, new T.MeshStandardMaterial({vertexColors: true, roughness: 0.4, metalness: 0.3}))
  o.name = 'brass line on the ramp'
  ctx.group('spring').add(o)
}
