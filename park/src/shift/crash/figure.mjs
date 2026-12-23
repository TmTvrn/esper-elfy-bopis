// Any traveller of the park as a loose doll: the same shape and colors, cut into head, body, arms and legs that can swing.
import * as T from 'three'
import {solid, lit, glass} from '../../core/prop-kit.mjs'
import {cutFaces} from './cutting.mjs'

const PARTS = ['body', 'head', 'legR', 'legL', 'armR', 'armL'],
  HERE = new T.Matrix4(),
  cuts = new Map() // geometry -> its parts, kept: there are only a few dozen models

function cut(geometry) {
  if (cuts.has(geometry)) return cuts.get(geometry)
  const {aPerson, aLimb, position} = geometry.attributes,
    ix = geometry.index,
    n = (ix ? ix.count : position.count) / 3,
    lists = Object.fromEntries(PARTS.map(k => [k, []])),
    mesh = {geometry, matrixWorld: HERE}
  for (let t = 0; t < n; t++) {
    const i = ix ? ix.getX(3 * t) : 3 * t
    // only the lower end of a leg carries the mark, so one marked corner makes the whole triangle a leg
    let leg = 0,
      arm = 0
    for (let k = 0; k < 3 && aLimb; k++) {
      const c = ix ? ix.getX(3 * t + k) : 3 * t + k
      leg ||= aLimb.getX(c)
      arm ||= aLimb.getY(c)
    }
    lists[aPerson?.getY(i) > 0.5 ? 'head' : leg ? (leg > 0 ? 'legR' : 'legL') : arm ? (arm > 0 ? 'armR' : 'armL') : 'body'].push(t)
  }
  const parts = {}
  for (const k of PARTS) {
    if (!lists[k].length) continue
    const g = cutFaces(mesh, lists[k], HERE),
      {min, max} = g.boundingBox,
      z = k === 'head' ? aPerson.getY(ix ? ix.getX(3 * lists[k][0]) : 3 * lists[k][0]) - 1 : (min.z + max.z) / 2,
      // it hangs from its upper end; the head stands on its lower one
      y = k === 'head' ? min.y : k === 'body' ? 0 : max.y - 0.05
    parts[k] = {g, pivot: new T.Vector3((min.x + max.x) / 2, y, z)}
  }
  geometry.boundingBox || geometry.computeBoundingBox()
  const made = {parts, tall: geometry.boundingBox.max.y}
  cuts.set(geometry, made)
  return made
}

/** The cloth is painted in greys and takes the tint; every other color keeps itself (see person-shaders.mjs). */
function dye(g, tint) {
  const own = g.clone(),
    c = own.attributes.color,
    keep = own.attributes.aPerson
  if (c)
    for (let i = 0; i < c.count; i++)
      if (!keep || keep.getX(i) < 0.5) c.setXYZ(i, c.getX(i) * tint.r, c.getY(i) * tint.g, c.getZ(i) * tint.b)
  return own
}

/** shapes: [{geometry, kind: 'solid' | 'glow' | 'glass'}]. The doll's own middle is `half` above its feet. */
export function createFigure(shapes, tint = new T.Color(1, 1, 1), scale = 1) {
  const main = shapes.find(s => s.kind === 'solid') || shapes[0],
    {parts, tall} = cut(main.geometry),
    half = tall * 0.45,
    root = new T.Group(),
    soft = new T.Group(),
    frame = new T.Group(),
    limbs = {},
    own = []
  const mesh = (geometry, material, into) => {
    const m = new T.Mesh(geometry, material)
    m.userData.shared = true
    m.frustumCulled = false
    m.position.copy(into.position).negate()
    into.add(m)
  }
  root.name = 'tumbling'
  root.userData.moving = true
  root.add(soft)
  soft.add(frame)
  for (const [k, {g, pivot}] of Object.entries(parts)) {
    const joint = (limbs[k] = new T.Group()),
      geometry = dye(g, tint)
    own.push(geometry)
    joint.position.copy(pivot)
    mesh(geometry, solid, joint)
    frame.add(joint)
  }
  for (const s of shapes) {
    if (s === main) continue
    s.geometry.boundingBox || s.geometry.computeBoundingBox()
    // eyes and lamps on the head turn with it
    mesh(s.geometry, s.kind === 'glow' ? lit : glass, limbs.head && s.geometry.boundingBox.min.y > tall * 0.6 ? limbs.head : frame)
  }
  frame.position.y = -half
  root.scale.setScalar(scale)
  return {
    root,
    limbs,
    half: half * scale,
    tall: tall * scale,
    /** Squash (below 1) or stretch (above 1) along its own height, keeping its bulk. */
    squash(k) {
      const wide = 1 / Math.sqrt(k)
      soft.scale.set(wide, k, wide)
    },
    free() {
      for (const g of own) g.dispose()
    },
  }
}
/** What createFigure needs, taken from a drawn figure: a group of meshes, or batches of one. */
export function shapesOf(object) {
  const shapes = [],
    tint = new T.Color(1, 1, 1)
  object.traverse(o => {
    if (!o.isMesh || !o.geometry.attributes.aPerson) return
    if (o.isInstancedMesh && o.instanceColor) o.getColorAt(0, tint)
    shapes.push({geometry: o.geometry, kind: o.material === lit ? 'glow' : o.material === glass ? 'glass' : 'solid'})
  })
  return {shapes, tint}
}
/**
 * The same doll made of a jointed figure of somebody else's: it rides along as itself, and free() puts it back where it was.
 * Whatever hangs from its body are arms here and whatever stands on the ground are legs, be it a wheel or a dozen feet.
 */
export function rideFigure(object, tall) {
  const root = new T.Group(),
    soft = new T.Group(),
    half = tall * 0.45,
    {parent} = object,
    was = [object.position.clone(), object.quaternion.clone()],
    limbs = {},
    joints = []
  object.traverse(o => {
    const up = o.isBone && o.parent?.name
    if (up !== 'root' && up !== 'body') return
    if (o.name === 'body') return
    const kind = o.name === 'head' ? 'head' : (up === 'root' ? 'leg' : 'arm') + (o.position.x < 0 ? 'L' : 'R')
    joints.push([o, o.quaternion.clone()])
    // one in the middle carries the rest, and would leave the others behind
    const share = kind === 'head' ? 1 : o.position.x ? 0.75 : 0.2
    ;(limbs[kind] ??= []).push([o, o.rotation.clone(), share])
  })
  for (const k in limbs) {
    const list = limbs[k]
    limbs[k] = {rotation: {set: (x, y, z) => list.forEach(([o, r, s]) => o.rotation.set(r.x + x * s, r.y + y * s, r.z + z * s))}}
  }
  root.name = 'tumbling'
  root.userData.moving = true
  root.add(soft)
  soft.add(object)
  object.position.set(0, -half, 0)
  object.quaternion.identity()
  return {
    root,
    limbs,
    half,
    tall,
    squash(k) {
      const wide = 1 / Math.sqrt(k)
      soft.scale.set(wide, k, wide)
    },
    free() {
      parent?.add(object)
      object.position.copy(was[0])
      object.quaternion.copy(was[1])
      for (const [o, q] of joints) o.quaternion.copy(q)
    },
  }
}
export function forgetFigures() {
  for (const {parts} of cuts.values()) for (const {g} of Object.values(parts)) g.dispose()
  cuts.clear()
}
