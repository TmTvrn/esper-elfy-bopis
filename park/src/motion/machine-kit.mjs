// What the moving machines share: paints, marks, models drawn with the kit, and pieces hung on a pivot.
// Everything that moves carries userData.moving, so nothing merges it into the still park.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {builder, solid, lit} from '../core/prop-kit.mjs'
import {lift} from './detach-parts.mjs'

export const plain = (color, o = {}) => new T.MeshBasicMaterial({color, ...o})
export const soft = (color, o = {}) => new T.MeshStandardMaterial({color, roughness: 0.45, flatShading: true, ...o})
export const mark = (o, name) => {
  o.name = name
  o.userData.moving = true
  return o
}
const moving = o => {
  o.traverse(m => {
    m.userData.moving = true
  })
  return o
}
/** Adds a machine's part to its floor. */
export const add = (level, o, name = o.name) => {
  o.name = name
  ctx.group('moves' + level).add(moving(o))
  return o
}
export const glowing = (color, o = {}) =>
  new T.MeshBasicMaterial({color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, ...o})
export const at = (o, x, y, z) => {
  o.position.set(x, y, -z)
  return o
}

/** A moving model drawn with the kit: fn(b) in its own metres (x forward or right, y up, z north). */
export function model(fn) {
  const b = builder()
  fn(b)
  const geo = b.done(false),
    g = new T.Group()
  if (geo.solid) g.add(new T.Mesh(geo.solid, solid))
  if (geo.glow) g.add(new T.Mesh(geo.glow, lit))
  return g
}

/** Lift a box of one module's work and hang it on a pivot, given in plan metres. */
export function hung(spec) {
  const g = lift({whole: true, ...spec})
  if (!g.children.length) return null
  return moving(g)
}
