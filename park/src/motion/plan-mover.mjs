// Moving models placed in plan coordinates, built with fewer triangles. Used by the northern lands.
import {lean} from '../core/lean-builder-flat.mjs'
import {builder, solid, lit, glass} from '../core/prop-kit.mjs'
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'

/** A model that moves: its own group at a plan position. Returns the group; draw round 0,0,0. */
export function mover(name, group, x, y, z, ang, build) {
  const b = lean(builder())
  build(b)
  const out = b.done(false),
    o = new T.Group()
  o.name = name
  o.position.set(x, y, -z)
  o.rotation.y = ang
  for (const [k, m] of [['solid', solid], ['glow', lit], ['glass', glass]])
    if (out[k]) {
      const q = new T.Mesh(out[k], m)
      q.name = name + ' ' + k
      q.userData.moving = true
      q.userData.plan = true
      o.add(q)
    }
  o.userData.plan = true
  ctx.group(group).add(o)
  return o
}
