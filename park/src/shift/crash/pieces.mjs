// What one breakable comes apart into, worked out once and kept until it falls: a frame that goes over in one piece, lumps
// that stood on it, and its packs. All of it is measured from the scene, so no shelf or display needs code of its own.
import * as T from 'three'
import {solid} from '../../core/prop-kit.mjs'
import {cutFaces, cutCopy, reach, together, solids} from './cutting.mjs'

const SMALL = 0.62, // a thing up to this long stands on a shelf; anything longer is the shelf
  CRUMB = 0.055, // price tickets and trim stay with what they are on
  LUMPS = 34, // most lumps of one breakable; the smallest stay on the frame
  PLATES = 14 // most boxes that stand for the frame in the physics
const MERGED = 15e3 // corners; a bigger model stays whole, for taking it apart would be felt
const UP = new T.Vector3(0, 1, 0),
  WHITE = new T.Color(1, 1, 1)

/** The place of a breakable: its middle on the floor, its front towards +z. */
export const placeOf = (b, y) =>
  new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromAxisAngle(UP, b.turn)).setPosition(b.x, y, -b.z)

/** One drawn thing: a copy of a shared shape {geometry, material, color, matrix}, or a cut shape of its own (matrix null). */
function parts(record, into, clip) {
  const out = [],
    m = new T.Matrix4()
  for (const [mesh, i] of record.copies) {
    mesh.getMatrixAt(i, m)
    if (!m.elements[0] && !m.elements[1] && !m.elements[2]) continue
    m.premultiply(mesh.matrixWorld).premultiply(into)
    const matrix = clip ? cutCopy(mesh.geometry, m, ...clip) : m.clone()
    if (!matrix) continue
    const color = new T.Color(1, 1, 1)
    if (mesh.instanceColor) mesh.getColorAt(i, color)
    out.push({geometry: mesh.geometry, material: mesh.material, color, matrix, box: reach(mesh.geometry, matrix), name: mesh.name})
  }
  for (const [mesh, list] of record.faces) {
    const geometry = cutFaces(mesh, list, into, clip)
    if (!geometry) continue
    const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
    out.push({geometry, material, color: WHITE, matrix: null, box: geometry.boundingBox.clone(), own: true})
  }
  return out
}

export function piecesOf(b, census, y) {
  const record = census.of(b),
    place = placeOf(b, y),
    into = place.clone().invert(),
    clip = [-b.w / 2, b.w / 2],
    all = parts(record, into)
  if (b.of > 1) {
    // a section's own frame runs along x whichever way it faces, so its share of the long boards is a stretch of x
    all.push(...parts(census.along(b.run), into, clip))
  }
  const size = new T.Vector3(),
    frame = [],
    small = [],
    loners = b.what === 'display' && b.how !== 'bursts' ? apart(all) : []
  if (b.how === 'bursts') {
    for (const p of all) {
      if (!p.matrix) {
        frame.push(p)
        continue
      }
      for (const s of solids(p.geometry)) {
        const matrix = p.matrix.clone().multiply(new T.Matrix4().makeTranslation(s.at.x, s.at.y, s.at.z)),
          q = {...p, geometry: s.geometry, matrix, box: reach(s.geometry, matrix)}
        q.box.getSize(size)
        ;(Math.max(size.x, size.y, size.z) > 1.3 ? frame : small).push(q)
      }
    }
  } else
    for (const p of all) {
      p.box.getSize(size)
      const long = Math.max(size.x, size.y, size.z)
      ;(b.what === 'prop' || long > SMALL || (p.own && long > SMALL * 0.7) || p.box.min.y < 0.03 ? frame : small).push(p)
    }
  // Small things that touch are one lump: a figure, its feet and its hat.
  const groups = new Map()
  if (small.length) {
    const inner = small.map(p => p.box.clone().expandByScalar(-0.004)),
      of = b.how === 'bursts' ? inner.map((_, i) => i) : together(inner)
    small.forEach((p, i) => {
      let g = groups.get(of[i])
      if (!g) groups.set(of[i], (g = {parts: [], box: new T.Box3()}))
      g.parts.push(p)
      g.box.union(p.box)
    })
  }
  const lumps = loners.map(g => lump(g, g.box.getSize(size)))
  for (const g of [...groups.values()].sort((p, q) => volume(q.box) - volume(p.box))) {
    g.box.getSize(size)
    const long = Math.max(size.x, size.y, size.z)
    if (lumps.length >= LUMPS || long < CRUMB || size.y < 0.035 || (b.how !== 'bursts' && long > 0.85)) frame.push(...g.parts)
    else lumps.push(lump(g, size))
  }
  const packs = []
  for (const q of record.packs) {
    if (!q.mesh.getVisibleAt(q.inst)) continue
    const home = new T.Matrix4()
    q.mesh.getMatrixAt(q.inst, home)
    const at = new T.Vector3(),
      turn = new T.Quaternion(),
      s = new T.Vector3()
    home.decompose(at, turn, s)
    // origin at the middle of the base; the body turns about the middle of the pack
    const middle = at.clone().add(new T.Vector3(0, s.y / 2, 0).applyQuaternion(turn)),
      shape = new T.Matrix4().compose(new T.Vector3(0, -s.y / 2, 0), new T.Quaternion(), s)
    packs.push({q, home, at: middle, turn, size: s, shape})
  }
  const boxes = plates(frame, b)
  if (b.what === 'prop') cover(frame, boxes[0])
  return {b, place, frame, lumps, packs, plates: boxes}
}
const volume = b => (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z)

/** A table and its chairs may be drawn as one model. What touches nothing else is taken out of `all`, to fall by itself. */
function apart(all) {
  const mine = all.filter(p => p.own && p.geometry.attributes.position.count < MERGED)
  if (!mine.length) return []
  const pieces = mine.flatMap(p => solids(p.geometry, 90, false).map(s => ({...p, geometry: s.geometry, box: s.box}))),
    rest = all.filter(p => !mine.includes(p)),
    every = [...pieces, ...rest],
    of = together(
      every.map(p => p.box),
      0.012,
    ),
    groups = new Map()
  every.forEach((p, i) => {
    const g = groups.get(of[i]) || {parts: [], box: new T.Box3()}
    groups.set(of[i], g)
    g.parts.push(p)
    g.box.union(p.box)
  })
  // the biggest stays the frame, and so does what is too small to matter or flat on the floor
  const big = [...groups.values()].sort((p, q) => volume(q.box) - volume(p.box)),
    size = new T.Vector3(),
    alone = big.slice(1, 9).filter(g => g.box.getSize(size) && Math.max(size.x, size.y, size.z) > 0.25 && size.y > 0.15)
  if (!alone.length) {
    for (const p of pieces) p.geometry.dispose()
    return []
  }
  const out = new Set(alone.flatMap(g => g.parts))
  for (const p of mine) p.geometry.dispose()
  all.splice(0, all.length, ...every.filter(p => !out.has(p)))
  return alone
}

const LID = new T.CylinderGeometry(0.5, 0.5, 1, 14),
  DARK = new T.Color(0.09, 0.07, 0.1)
/** Pots and stands are modeled open below, where nobody could look until now. */
function cover(frame, {box, at}) {
  if (Math.min(box[0], box[2]) < 0.4) return
  const matrix = new T.Matrix4().makeScale(box[0] * 0.98, 0.02, box[2] * 0.98).setPosition(at[0], at[1] - box[1] / 2 + 0.05, at[2])
  frame.push({geometry: LID, material: solid, color: DARK, matrix, box: reach(LID, matrix)})
}

function lump(g, size) {
  const at = g.box.getCenter(new T.Vector3()),
    back = new T.Matrix4().makeTranslation(-at.x, -at.y, -at.z)
  for (const p of g.parts) {
    if (p.own) p.geometry.applyMatrix4(back)
    else p.matrix.premultiply(back)
  }
  const shape = g.parts.length === 1 && g.parts[0].geometry,
    round = shape && /Sphere|Icosahedron/.test(shape.type) && Math.max(size.x, size.y, size.z) < 1.35 * Math.min(size.x, size.y, size.z)
  return {parts: g.parts, at, size: size.clone(), round}
}

/** The frame as a handful of boxes: the biggest boards and backs, or one box round all of it. */
function plates(frame, b) {
  const size = new T.Vector3(),
    at = new T.Vector3(),
    all = new T.Box3()
  const list = []
  for (const p of frame) {
    all.union(p.box)
    p.box.getSize(size)
    const flat = [size.x, size.y, size.z].sort((m, n) => n - m)
    // a finger's width less than drawn, so that neighbors do not wedge each other
    list.push({
      area: flat[0] * flat[1],
      box: [size.x > 0.3 ? size.x - 0.06 : size.x, size.y, size.z > 0.3 ? size.z - 0.03 : size.z],
      at: p.box.getCenter(at).toArray(),
    })
  }
  if (!list.length) return [{box: [b.w * 0.8, b.h * 0.2, b.d * 0.8], at: [0, b.h * 0.1, 0]}]
  if (b.what === 'prop' || list.length < 4) {
    return slabs(frame, all)
  }
  return list
    .filter(p => Math.max(...p.box) > 0.25)
    .sort((m, n) => n.area - m.area)
    .slice(0, PLATES)
}

/** One model as three boxes over each other, each as wide as what is drawn at that height: a tree gets a pot, a stem and a crown. */
function slabs(frame, all) {
  const n = 3,
    boxes = Array.from({length: n}, () => new T.Box3()),
    v = new T.Vector3(),
    tall = all.max.y - all.min.y || 1,
    size = new T.Vector3(),
    at = new T.Vector3()
  for (const p of frame) {
    const pos = p.geometry.attributes.position,
      each = Math.max(1, Math.floor(pos.count / 1500))
    for (let i = 0; i < pos.count; i += each) {
      v.fromBufferAttribute(pos, i)
      if (p.matrix) v.applyMatrix4(p.matrix)
      boxes[Math.min(n - 1, Math.floor(((v.y - all.min.y) / tall) * n))].expandByPoint(v)
    }
  }
  const out = []
  boxes.forEach((b, i) => {
    if (b.isEmpty()) return
    b.getSize(size)
    b.getCenter(at)
    const low = all.min.y + (tall * i) / n
    out.push({box: [Math.max(0.05, size.x * 0.88), (tall / n) * 0.98, Math.max(0.05, size.z * 0.88)], at: [at.x, low + tall / n / 2, at.z]})
  })
  return out
}
