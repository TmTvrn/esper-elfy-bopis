// Prop kit. A model is built once from primitives with colours in its vertices, then instanced wherever the plan asks for it.
// Coordinates are park metres: x east, y up, z north. `ang` turns the front of a prop: 0 faces south, Math.PI/2 faces east,
// Math.PI faces north, -Math.PI/2 faces west. Inside a model the front looks along -z (south) and +x is to the right as seen from behind.
import * as T from 'three'
import {ctx, V} from './scene-context.mjs'
import {builder, rgb, PI} from './model-builder.mjs'
export {PI, tau, sin, cos, clamp, mix, sunlit, shaded, builder, shade} from './model-builder.mjs'
export const SOUTH = 0,
  EAST = PI / 2,
  NORTH = PI,
  WEST = -PI / 2
const models = new Map(),
  placed = new Map()
export const solid = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.58, metalness: 0.06, flatShading: true})
export const lit = new T.MeshBasicMaterial({vertexColors: true})
export const glass = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.12,
  metalness: 0.1,
  transparent: true,
  opacity: 0.34,
  depthWrite: false,
  side: T.DoubleSide,
})
// define('bin_tide', b=>{...}) once; place('bin_tide','0',x,y,z,ang) as often as the plan likes.
export function define(name, build, opt = {}) {
  if (models.has(name)) console.warn('Prop defined twice:', name)
  else models.set(name, {build, opt, geo: null})
}
export const defined = () => [...models.keys()]

// A second name for the same model.
export function alias(name, of) {
  if (!models.has(name)) models.set(name, models.get(of))
}

export function geometry(name) {
  const m = models.get(name)
  if (!m) throw Error('No prop ' + name)
  if (!m.geo) {
    if (m.opt.make) m.geo = m.opt.make()
    else {
      const b = builder()
      m.build(b)
      m.geo = b.done(m.opt.ground !== false)
    }
  }
  return m.geo
}

export function place(name, level, x, y, z, ang = 0, s = 1, tint = '#ffffff') {
  if (!models.has(name)) throw Error('No prop ' + name)
  const k = name + '|' + level
  if (!placed.has(k)) placed.set(k, [])
  placed.get(k).push([x, y, z, ang, s, tint])
}

// Call once, after everything is placed. One draw per model, material and level.
export function finishProps() {
  const o = new T.Object3D(),
    mats = {solid, glow: lit, glass}
  for (const [k, rows] of placed) {
    const [name, level] = k.split('|'),
      geo = geometry(name),
      group = ctx.group('props' + level)
    for (const kind of ['solid', 'glow', 'glass'])
      if (geo[kind]) {
        const im = new T.InstancedMesh(geo[kind], mats[kind], rows.length)
        im.name = name
        rows.forEach(([x, y, z, a, s, t], i) => {
          o.position.copy(V(x, y, z))
          o.rotation.set(0, a, 0)
          if (Array.isArray(s)) o.scale.set(...s)
          else o.scale.setScalar(s)
          o.updateMatrix()
          im.setMatrixAt(i, o.matrix)
          im.setColorAt(i, rgb(t))
        })
        group.add(im)
        if (kind !== 'glass') ctx.instances.push(im)
      }
  }
  placed.clear()
}
