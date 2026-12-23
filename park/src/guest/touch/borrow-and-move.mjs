// Moves a thing for a moment without touching what was built: its batch is swapped for a copy that lacks that one instance, a single
// copy swings, and then the batch comes back. At most three things move at once.
import * as T from 'three'

const MOST = 3

export function createMover({world, moving, dirty}) {
  const running = [],
    gone = new Map()
  let raf = 0
  function standIn(mesh) {
    const g = gone.get(mesh)
    if (g.stand) {
      g.stand.removeFromParent()
      g.stand.dispose()
    }
    const keep = [...Array(mesh.count).keys()].filter(i => !g.set.has(i)),
      im = new T.InstancedMesh(mesh.geometry, mesh.material, Math.max(1, keep.length)),
      m = new T.Matrix4(),
      c = new T.Color()
    keep.forEach((j, i) => {
      mesh.getMatrixAt(j, m)
      im.setMatrixAt(i, m)
      if (mesh.instanceColor) {
        mesh.getColorAt(j, c)
        im.setColorAt(i, c)
      }
    })
    im.count = keep.length
    im.name = mesh.name
    im.userData = {touch: true}
    im.position.copy(mesh.position)
    im.quaternion.copy(mesh.quaternion)
    im.scale.copy(mesh.scale)
    im.renderOrder = mesh.renderOrder
    mesh.parent.add(im)
    im.updateMatrixWorld(true)
    g.stand = im
  }
  // A single copy of the thing, standing exactly where it was, inside a group that moves.
  function lift(t) {
    const copy = new T.Group(),
      m = new T.Matrix4(),
      c = new T.Color()
    for (const [mesh, i] of t.parts) {
      const im = new T.InstancedMesh(mesh.geometry, mesh.material, 1)
      mesh.getMatrixAt(i, m)
      m.premultiply(mesh.matrixWorld).premultiply(t.inverse)
      im.setMatrixAt(0, m)
      c.set('#ffffff')
      if (mesh.instanceColor) mesh.getColorAt(i, c)
      im.setColorAt(0, c)
      im.frustumCulled = false
      im.userData.touch = true
      copy.add(im)
      if (!gone.has(mesh)) gone.set(mesh, {set: new Set(), was: mesh.visible, stand: null})
      gone.get(mesh).set.add(i)
    }
    for (const [mesh] of t.parts) {
      standIn(mesh)
      mesh.visible = false
    }
    return copy
  }
  function putBack(t) {
    for (const [mesh, i] of t.parts) {
      const g = gone.get(mesh)
      if (!g) continue
      g.set.delete(i)
      if (g.set.size) {
        standIn(mesh)
        continue
      }
      g.stand.removeFromParent()
      g.stand.dispose()
      mesh.visible = g.was
      gone.delete(mesh)
    }
  }
  // run(t, seconds, (stage, copy) => frame(k 0..1, seconds)): the stage sits in the thing's own space.
  function run(t, secs, setup, copy = false) {
    if (!moving() || running.some(a => a.t === t)) return
    if (running.length >= MOST) end(running[0])
    const stage = new T.Group()
    stage.userData.touch = true
    t.matrix.decompose(stage.position, stage.quaternion, stage.scale)
    world.add(stage)
    const body = copy ? lift(t) : null
    if (body) stage.add(body)
    const a = {t, stage, body, secs, from: performance.now()}
    a.frame = setup(stage, body)
    running.push(a)
    a.frame(0, 0)
    dirty()
    if (!raf) raf = requestAnimationFrame(step)
  }
  function end(a) {
    running.splice(running.indexOf(a), 1)
    a.stage.removeFromParent()
    a.stage.traverse(o => {
      if (o.isInstancedMesh) o.dispose()
      else if (o.isMesh) {
        o.geometry.dispose()
        o.material.dispose()
      }
    })
    if (a.body) putBack(a.t)
    dirty()
  }
  function step() {
    const now = performance.now()
    for (const a of [...running]) {
      const s = Math.max(0, (now - a.from) / 1000)
      if (s >= a.secs) end(a)
      else a.frame(s / a.secs, s)
    }
    dirty()
    raf = running.length ? requestAnimationFrame(step) : 0
  }
  return {run, running, gone}
}
