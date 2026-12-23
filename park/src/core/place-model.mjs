// Puts a model built with the prop kit into the park: standing still, turning or swinging, or as many moving copies in one draw.
import {builder, lit, solid, glass} from './prop-kit.mjs'
import * as T from 'three'
import {ctx} from './scene-context.mjs'
import {every} from './clock.mjs'
export const TOP = 6.08

// One still model, drawn at park coordinates in a level's group.
export function addStillModel(name, group, build, ground = false) {
  const b = builder()
  build(b)
  const out = b.done(ground),
    g = ctx.group(group)
  for (const [k, m] of [['solid', solid], ['glow', lit], ['glass', glass]])
    if (out[k]) {
      const o = new T.Mesh(out[k], m)
      o.name = name + ' · ' + k
      o.userData.plan = true
      g.add(o)
    }
  return out.tris
}

// A model that turns or swings: drawn round its own origin, then moved by step(group,t). t=0 is a good still.
export function addMovingModel(name, group, [x, y, z], build, step, ground = false) {
  const b = builder()
  build(b)
  const out = b.done(ground),
    o = new T.Group()
  o.name = name
  o.userData.plan = true
  o.position.set(x, y, -z)
  for (const [k, m] of [['solid', solid], ['glow', lit], ['glass', glass]])
    if (out[k]) {
      const q = new T.Mesh(out[k], m)
      q.name = name + ' · ' + k
      q.userData.plan = true
      o.add(q)
    }
  ctx.group(group).add(o)
  step(o, 0)
  every(t => step(o, t))
  return o
}

// Many moving copies of one model in one draw: step(i,t) gives [x,y,z,turn,roll,scale] in park metres.
export function addInstancedModel(name, group, n, build, step) {
  const b = builder()
  build(b)
  const out = b.done(false),
    o = new T.Object3D(),
    ms = []
  for (const [k, m] of [['solid', solid], ['glow', lit], ['glass', glass]])
    if (out[k]) {
      const q = new T.InstancedMesh(out[k], m, n)
      q.name = name + ' · ' + k
      q.userData.plan = true
      q.frustumCulled = false
      ctx.group(group).add(q)
      ms.push(q)
    }
  const go = t => {
    for (let i = 0; i < n; i++) {
      const [x, y, z, a = 0, r = 0, s = 1] = step(i, t)
      o.position.set(x, y, -z)
      o.rotation.set(0, a, r, 'YXZ')
      o.scale.setScalar(s)
      o.updateMatrix()
      for (const q of ms) q.setMatrixAt(i, o.matrix)
    }
    for (const q of ms) q.instanceMatrix.needsUpdate = true
  }
  go(0)
  every(go)
}
