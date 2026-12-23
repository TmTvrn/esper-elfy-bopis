// Takes finished, static geometry out of the park and hands it to a mover, so no module has to be edited for it to move.
// Boxes are plan metres: box [x,z,w,d] (east, north) and y [lo,hi] up. `from` names a relocate region: the box is then
// given in that room's original drawing coordinates and follows the room when it moves. src and own pin the module and room.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {part, regionById, levelOf} from '../core/relocation.mjs'

const M = new T.Matrix4(),
  v = new T.Vector3(),
  c = new T.Vector3(),
  zero = new T.Matrix4().makeScale(0, 0, 0)
const report = {lifts: 0, instances: 0, triangles: 0, empty: []}

// Three.js test boxes for one lift.
function regions({box, boxes, y, from}) {
  const list = (boxes ?? [{box, y}]).map(
    b => new T.Box3(new T.Vector3(b.box[0], b.y[0], -b.box[1] - b.box[3]), new T.Vector3(b.box[0] + b.box[2], b.y[1], -b.box[1])),
  )
  const r = from && regionById(from)
  if (r && !r.still && !r.drop) for (const b of list) b.applyMatrix4(r.m)
  return list
}

export function lift(o) {
  const {level, src, own, name = '', keep = true} = o
  const boxes = regions(o),
    all = boxes.reduce((a, b) => a.union(b), new T.Box3()),
    inside = p => boxes.some(b => b.containsPoint(p))
  const out = new T.Group()
  out.name = name
  out.userData.rig = true
  out.position.copy(o.pivot ? V(o.pivot) : all.getCenter(new T.Vector3()))
  const meshes = []
  for (const [key, g] of Object.entries(ctx.groups)) {
    if (level !== undefined && levelOf(key) !== level) continue
    g.updateMatrixWorld(true)
    g.traverse(m => {
      if (!m.isMesh || m.isSkinnedMesh || m.userData.rig || (o.instanced && !m.isInstancedMesh)) return
      if ((src !== undefined && m.userData.src !== src) || (own !== undefined && m.userData.own !== own)) return
      meshes.push(m)
    })
  }
  // whole: a triangle moves only if all of it is in the box, so long trim passing through stays put.
  const near = o.whole && boxes.map(b => b.clone().expandByScalar(0.05)),
    held = p => near.some(b => b.containsPoint(p))
  let home = null
  for (const m of meshes) {
    const g = m.geometry,
      take = [],
      rest = []
    if (!g.boundingBox) g.computeBoundingBox()
    if (m.isInstancedMesh) {
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, M)
        if (M.elements[0] === 0 && M.elements[5] === 0 && M.elements[10] === 0 && M.elements[1] === 0 && M.elements[4] === 0) continue
        g.boundingBox.getCenter(v).applyMatrix4(M).applyMatrix4(m.matrixWorld)
        if (inside(v)) take.push(i)
      }
    } else {
      if (!all.intersectsBox(new T.Box3().copy(g.boundingBox).applyMatrix4(m.matrixWorld))) continue
      const p = g.attributes.position,
        ix = g.index,
        n = (ix ? ix.count : p.count) / 3
      for (let t = 0; t < n; t++) {
        c.set(0, 0, 0)
        let all3 = true
        for (let k = 0; k < 3; k++) {
          v.fromBufferAttribute(p, ix ? ix.getX(3 * t + k) : 3 * t + k)
          c.add(v)
          if (near && !held(v.applyMatrix4(m.matrixWorld))) all3 = false
        }
        ;(all3 && inside(c.divideScalar(3).applyMatrix4(m.matrixWorld)) ? take : rest).push(t)
      }
    }
    if (!take.length) continue
    let piece
    if (!m.isInstancedMesh && !rest.length) {
      piece = m
    } else {
      piece = part(m, take)
      if (m.isInstancedMesh) {
        // Hidden in place: the batch keeps its length, which the instance culler counts on.
        for (const i of take) m.setMatrixAt(i, zero)
        m.instanceMatrix.needsUpdate = true
        report.instances += take.length
      } else {
        m.geometry = part(m, rest).geometry
        report.triangles += take.length
      }
      piece.applyMatrix4(m.matrixWorld)
    }
    home ??= m.parent
    piece.userData.rig = true
    if (piece === m) {
      m.updateWorldMatrix(true, false)
      m.matrixWorld.decompose(m.position, m.quaternion, m.scale)
      m.removeFromParent()
    }
    piece.position.sub(out.position)
    out.add(piece)
  }
  report.lifts++
  if (!out.children.length) {
    report.empty.push(name || src || '?')
    return out
  }
  if (keep) {
    home.add(out)
    out.updateMatrixWorld(true)
  }
  return out
}
const V = ([x, y, z]) => new T.Vector3(x, y, -z)
