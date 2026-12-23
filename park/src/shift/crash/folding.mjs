// Takes single copies and triangles out of the picture, and puts them back exactly as they were. The meshes stay where they are:
// a copy is folded to nothing in its batch, a triangle collapses to a point. The culling knows folded copies (userData.rev).
import {Matrix4} from 'three'
import {offset} from './census.mjs'

const M = new Matrix4(),
  NONE = new Matrix4().makeScale(0, 0, 0)

export function createFolding() {
  const shared = new Map() // geometry -> how many meshes draw it, counted when first asked
  /** Folds what a census record holds. Returns a function that unfolds it. */
  function fold({copies, faces, packs}, scene) {
    const undo = []
    const touched = new Set()
    for (const [mesh, i] of copies) {
      const was = new Matrix4()
      mesh.getMatrixAt(i, was)
      if (!was.elements[0] && !was.elements[1] && !was.elements[2]) continue // already folded by the game
      mesh.setMatrixAt(i, M.copy(was).multiply(NONE))
      touched.add(mesh)
      undo.push(() => {
        mesh.setMatrixAt(i, was)
        changed(mesh)
      })
    }
    for (const m of touched) changed(m)
    for (const [mesh, list] of faces) undo.push(flat(mesh, list, scene))
    for (const q of packs) {
      if (!q.mesh.getVisibleAt(q.inst)) continue
      const was = new Matrix4()
      q.mesh.getMatrixAt(q.inst, was)
      undo.push(() => q.mesh.setMatrixAt(q.inst, was))
    }
    return () =>
      undo.splice(0).reverse()
        .forEach(f => f())
  }
  const changed = mesh => {
    mesh.userData.rev ??= 0
    mesh.instanceMatrix.needsUpdate = true
  }
  const count = (g, scene) => {
    if (!shared.size)
      scene.traverse(o => {
        if (o.isMesh) shared.set(o.geometry, (shared.get(o.geometry) || 0) + 1)
      })
    return shared.get(g) || 1
  }
  function flat(mesh, list, scene) {
    const g = mesh.geometry,
      ix = g.index,
      pos = g.attributes.position,
      all = (ix ? ix.count : pos.count) / 3
    if (list.length === all) {
      mesh.visible = false
      return () => (mesh.visible = true)
    }
    if (count(g, scene) > 1) {
      // somebody else draws the same shape: this one gets its own
      const own = g.clone()
      shared.set(g, shared.get(g) - 1)
      shared.set(own, 1)
      mesh.geometry = own
      return flat(mesh, list, scene)
    }
    if (ix) {
      const was = Array.from(list, t => [ix.getX(3 * t), ix.getX(3 * t + 1), ix.getX(3 * t + 2)])
      for (const t of list) ix.setXYZ(3 * t, 0, 0, 0)
      send(ix, list, 3)
      return () => {
        list.forEach((t, i) => ix.setXYZ(3 * t, ...was[i]))
        send(ix, list, 3)
      }
    }
    const n = pos.itemSize,
      was = Array.from(list, t => pos.array.slice(3 * n * t, 3 * n * (t + 1)))
    for (const t of list) for (let k = 1; k < 3; k++) pos.setXYZ(3 * t + k, pos.getX(3 * t), pos.getY(3 * t), pos.getZ(3 * t))
    send(pos, list, 3 * n)
    return () => {
      list.forEach((t, i) => pos.array.set(was[i], 3 * n * t))
      send(pos, list, 3 * n)
    }
  }
  return {fold}
}

/** Sends only the stretches that changed to the graphics card; triangles close to each other go together. */
function send(a, list, size) {
  let from = -1,
    to = -1
  const out = () => from >= 0 && a.addUpdateRange(from * size, (to - from) * size)
  for (const t of [...list].sort((p, q) => p - q)) {
    if (from >= 0 && t - to < 200) to = t + 1
    else {
      out()
      from = t
      to = t + 1
    }
  }
  out()
  a.needsUpdate = true
}

/**
 * The renderer skips what stands behind big faces, and a shelf that has fallen has big faces too. unhide(b) takes those of one
 * breakable out of its list; the returned function puts them back. look() gives the renderer's list, or nothing.
 */
export function createSight(look, levels) {
  return b => {
    const list = look?.()?.occluders
    if (!list) return () => {}
    const y = levels[b.l],
      mine = w => {
        const q = w.box
        return q[1] > y - 0.2 && q[1] < y + b.h + 0.3 && q[4] < y + b.h + 1 && offset(b, (q[0] + q[3]) / 2, -(q[2] + q[5]) / 2).out < 0.15
      },
      gone = list.filter(mine)
    for (const w of gone) list.splice(list.indexOf(w), 1)
    return () => {
      if (look()?.occluders === list) list.push(...gone)
    }
  }
}
