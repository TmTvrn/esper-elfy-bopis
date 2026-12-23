// A guest who can move: one of the park's own travellers, cut into head, body and legs, with two new arms that bend
// at the elbow. The front looks along +z, the feet stand on y = 0. poses.mjs says where the hands go.
import * as T from 'three'
import {sculptFigure} from '../../people/traveller-figures.mjs'
import {glass} from '../../core/prop-kit.mjs'
import {buildFace} from './face.mjs'
import {createArmMesh} from './arm-mesh.mjs'

export const skinned = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.58, metalness: 0.06, flatShading: true})
const glowing = new T.MeshBasicMaterial({vertexColors: true})
const sculpted = new Map() // species -> the cut pieces, shared by every guest of that kind

/** The triangles of `ranges` (or, with keep false, all the others) as a geometry of their own. */
function cut(geo, ranges, keep = true) {
  const n = geo.attributes.position.count / 3,
    pick = []
  for (let t = 0; t < n; t++) if (ranges.some(r => t >= r.from && t < r.to) === keep) pick.push(t)
  const g = new T.BufferGeometry()
  for (const name of ['position', 'color', 'normal']) {
    const src = geo.attributes[name].array,
      out = new Float32Array(pick.length * 9)
    pick.forEach((t, i) => out.set(src.subarray(t * 9, t * 9 + 9), i * 9))
    g.setAttribute(name, new T.BufferAttribute(out, 3))
  }
  return g
}
function pieces(species) {
  let q = sculpted.get(species)
  if (q) return q
  const f = sculptFigure(species),
    of = (type, side) => f.list.filter(t => t.type === type && (side == null || t.side === side))
  const solid = f.solid,
    head = cut(solid, of('head')),
    legs = [-1, 1].map(s => cut(solid, of('leg', s))),
    body = cut(solid, [...of('head'), ...of('leg'), ...of('arm')], false)
  const B = f.body,
    neck = B.neck,
    z = of('head')[0].pivot
  head.translate(0, -neck, -z)
  for (const g of legs) g.translate(0, -B.hip * 0.82, 0)
  q = {head, legs: legs[0].attributes.position.count ? (meanX(legs[0]) < 0 ? legs : [legs[1], legs[0]]) : legs, body}
  q.glow = f.glow
  q.glass = f.glass
  q.B = B
  q.look = f.look
  q.neck = [0, neck, z]
  sculpted.set(species, q)
  return q
}
function meanX(g) {
  const p = g.attributes.position
  let s = 0
  for (let i = 0; i < p.count; i++) s += p.getX(i)
  return s / p.count
}
/** Cloth is painted in pure grays and takes the tint; skin, eyes and trim keep their color. */
function tinted(geo, tint) {
  const g = geo.clone(),
    c = g.attributes.color.array,
    k = new T.Color(tint)
  for (let i = 0; i < c.length; i += 3)
    if (Math.abs(c[i] - c[i + 1]) < 1e-4 && Math.abs(c[i + 1] - c[i + 2]) < 1e-4) {
      c[i] *= k.r
      c[i + 1] *= k.g
      c[i + 2] *= k.b
    }
  return g
}

const UP = new T.Vector3(0, 1, 0),
  a = new T.Vector3(),
  b = new T.Vector3()
/** A tapering bar of length 1 along y, stood between two points by span(). */
const limb = (r0, r1) => new T.CylinderGeometry(r1, r0, 1, 7).translate(0, 0.5, 0)
function span(node, from, to) {
  a.subVectors(to, from)
  const L = a.length() || 1e-3
  node.position.copy(from)
  node.quaternion.setFromUnitVectors(UP, a.divideScalar(L))
  node.scale.y = L
}

/** species: a key of the park's SPECIES; tint: the color of the cloth. */
export function createPuppet({species, tint}) {
  const q = pieces(species),
    B = q.B,
    group = new T.Group(),
    lean = new T.Group(), // everything above the feet, so a guest can lean and slump
    own = [] // what was made for this one guest and must be freed with it
  group.add(lean)
  const mesh = (geo, mat = skinned) => {
    const m = new T.Mesh(geo, mat)
    m.castShadow = false
    return m
  }
  const body = tinted(q.body, tint)
  own.push(body)
  lean.add(mesh(body))
  if (q.glow) lean.add(mesh(q.glow, glowing))
  if (q.glass) lean.add(mesh(q.glass, glass))
  const legs = q.legs.map(g => {
    const m = mesh(g)
    m.position.y = B.hip * 0.82
    group.add(m)
    return m
  })
  const head = new T.Group(),
    skull = tinted(q.head, tint)
  own.push(skull)
  head.position.set(...q.neck)
  head.add(mesh(skull))
  lean.add(head)
  const face = buildFace(q.head, q.look, own)
  head.add(face.group)

  // Arms. Sizes follow the park's own figure so the new ones read as theirs.
  const thick = 0.066 * (species === 'plume' ? 0.82 : species === 'pod' ? 1.12 : 1),
    reach = (B.sh - B.hip) * 1.12 + 0.08,
    shoulderX = species === 'pod' ? B.top * 1.02 : B.top * 0.9
  const cloth = new T.Color(tint),
    fold = new T.Color(tint).multiplyScalar(0.78),
    trim = new T.Color('#f2bb4c'),
    skin = new T.Color(q.look.skin)
  const parts = []
  const part = (geo, color, under) => {
    const node = new T.Object3D()
    parts.push({node, geo, color, under})
    return node
  }
  const arms = [-1, 1].map(side => {
    const shoulder = new T.Vector3(side * shoulderX, B.sh - 0.07, 0),
      first = parts.length,
      upper = part(limb(thick * 1.1, thick * 1.02), cloth),
      fore = part(limb(thick * 1.0, thick * 1.4), fold),
      cuff = part(limb(thick * 1.55, thick * 1.55), trim),
      hand = new T.Object3D(),
      palm = part(new T.IcosahedronGeometry(thick * 0.92, 1), skin, hand),
      thumb = part(new T.IcosahedronGeometry(thick * 0.42, 0), skin, hand),
      knob = part(new T.IcosahedronGeometry(thick * 1.12, 1), cloth)
    palm.scale.set(1, 1.05, 1.1)
    thumb.position.set(-side * thick * 0.75, thick * 0.45, thick * 0.2)
    knob.position.copy(shoulder)
    const last = parts.length
    const elbow = new T.Vector3(),
      at = new T.Vector3(side * B.hem * 0.82, B.hip * 0.95, 0.03)
    return {side, shoulder, upper, fore, cuff, hand, elbow, at, first, last}
  })
  const sleeves = createArmMesh(parts, skinned, new T.Vector3(0, B.sh, 0), reach + 0.4)
  lean.add(sleeves.mesh)
  own.push({dispose: sleeves.free})

  /** Put an arm's hand at its place (`arm.at`), the elbow out and back. */
  function solve(arm) {
    const {shoulder, at, elbow, side} = arm,
      half = reach / 2
    b.subVectors(at, shoulder)
    let d = b.length()
    if (d > reach * 0.995) {
      at.copy(shoulder).addScaledVector(b, (reach * 0.995) / d)
      d = reach * 0.995
    }
    b.copy(shoulder).add(at).multiplyScalar(0.5)
    const bend = Math.sqrt(Math.max(0, half * half - (d * d) / 4))
    a.set(side * 0.8, -0.35, -0.5).normalize()
    elbow.copy(b).addScaledVector(a, bend)
    span(arm.upper, shoulder, elbow)
    b.copy(elbow).lerp(at, 0.86)
    span(arm.fore, elbow, b)
    a.copy(b)
    b.copy(elbow).lerp(at, 0.98)
    span(arm.cuff, a.clone().lerp(b, -0.1), b)
    arm.hand.position.copy(at)
    for (let i = arm.first; i < arm.last; i++) sleeves.write(i)
  }
  for (const arm of arms) solve(arm)

  return {
    group,
    lean,
    head,
    face,
    legs,
    arms,
    solve,
    species,
    size: {...B, reach, shoulderX}, // what poses.mjs measures from
    top: B.hy + B.r[1] + 0.12,
    free() {
      group.removeFromParent()
      for (const o of own) o.dispose()
    },
  }
}
