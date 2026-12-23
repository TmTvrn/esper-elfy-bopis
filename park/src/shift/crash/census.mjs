// Which drawn things belong to which breakable. Boards, frames and props are copies in big batches, or triangles in merged
// meshes, and nothing says whose they are. So the scene is read once, a little in every frame, and each copy and triangle that
// stands inside a breakable's box is written down. A hit then only has to look: nothing is searched while something falls.
import {Matrix4, Vector3} from 'three'

const CELL = 0.25,
  LEAVE = /^(lid|slab|roof|shafts|night|doors|horizon|people|shift|quick)/,
  LIVING = /^(walkers|guest_|crew_)/,
  FLOOR = 0.08 // the finished floor lies this far above the plan's level

/** A coarse map of one level: which breakables may stand in each quarter-meter cell. */
function rasters(list, levels) {
  const maps = new Map()
  for (const b of list) {
    let m = maps.get(b.l)
    if (!m) maps.set(b.l, (m = {l: b.l, y: levels[b.l] + FLOOR, cells: new Map()}))
    const r = Math.hypot(b.w, b.d) / 2 + 0.15
    for (let i = Math.floor((b.x - r) / CELL); i <= Math.floor((b.x + r) / CELL); i++)
      for (let j = Math.floor((b.z - r) / CELL); j <= Math.floor((b.z + r) / CELL); j++) {
        if (offset(b, (i + 0.5) * CELL, (j + 0.5) * CELL).out > 0.3) continue
        const k = (i + 4096) * 8192 + j + 4096
        const c = m.cells.get(k)
        if (c) c.push(b)
        else m.cells.set(k, [b])
      }
  }
  return [...maps.values()]
}

const O = {u: 0, v: 0, out: 0}
/** Where a point lies in a breakable's own frame: u along its front, v towards its back, out how far outside. */
export function offset(b, x, z) {
  const c = Math.cos(b.turn),
    s = Math.sin(b.turn),
    dx = x - b.x,
    dz = z - b.z
  O.u = dx * c + dz * s
  O.v = -dx * s + dz * c
  O.out = Math.max(Math.abs(O.u) - b.w / 2, Math.abs(O.v) - b.d / 2)
  return O
}

/**
 * of(breakable) is {copies: [[mesh, i]...], faces: Map(mesh -> [triangle...]), packs: [...]}, and along(run) the same for what
 * is longer than one section: boards, strips and backs that run through and are cut when one of its sections falls.
 */
export function createCensus({scene, ctx, list, levels}) {
  const blank = () => ({copies: [], faces: new Map(), packs: []}),
    found = new Map(list.map(b => [b, blank()])),
    runs = new Map(list.filter(b => b.of > 1).map(b => [b.run, blank()])),
    maps = rasters(list, levels),
    names = new Map(Object.entries(ctx.groups).map(([k, g]) => [g, k])),
    m = new Matrix4(),
    v = new Vector3()
  const EMPTY = []
  const at = (map, x, z) => map.cells.get((Math.floor(x / CELL) + 4096) * 8192 + Math.floor(z / CELL) + 4096) || EMPTY

  // A copy belongs where its middle stands, if it does not reach far out of the box. Boards longer than a section belong to
  // the whole run and are cut when one of its sections falls.
  function copy(o, i, box, model) {
    let x0 = Infinity,
      x1 = -Infinity,
      y0 = Infinity,
      y1 = -Infinity,
      z0 = Infinity,
      z1 = -Infinity
    for (let k = 0; k < 8; k++) {
      v.set(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z).applyMatrix4(m)
      x0 = Math.min(x0, v.x)
      x1 = Math.max(x1, v.x)
      y0 = Math.min(y0, v.y)
      y1 = Math.max(y1, v.y)
      z0 = Math.min(z0, -v.z)
      z1 = Math.max(z1, -v.z)
    }
    const x = (x0 + x1) / 2,
      z = (z0 + z1) / 2,
      long = Math.max(x1 - x0, z1 - z0)
    for (const map of maps) {
      if (y0 < map.y - 0.12 || y1 < map.y + 0.03 || y0 > map.y + 3.4) continue
      let best = null,
        room = 0.09
      for (const b of at(map, x, z)) {
        if (y0 > map.y + b.h + 0.5 || y1 > map.y + b.h + 1.4) continue
        if (model && b.what === 'prop') continue // settled above
        const out = offset(b, x, z).out
        if (out < room) {
          best = b
          room = out
        }
      }
      if (!best) continue
      // a prop is one model, and a tree is wider than its pot
      if (long < Math.max(best.w, best.d) + (best.what === 'prop' ? 1.7 : 0.6)) found.get(best).copies.push([o, i])
      else if (best.of > 1 && Math.min(x1 - x0, z1 - z0) < 1.2) runs.get(best.run).copies.push([o, i])
      return
    }
  }
  /** A prop is exactly its own model: the same name at the same spot, on a lawn or a step as well as on the floor. */
  function own(o, i) {
    const [x, y, z] = [m.elements[12], m.elements[13], -m.elements[14]]
    for (const map of maps) {
      if (Math.abs(y - map.y) > 1.5) continue
      const b = at(map, x, z).find(b => b.what === 'prop' && b.name === o.name && Math.hypot(x - b.x, z - b.z) < 0.3)
      if (b) return found.get(b).copies.push([o, i])
    }
  }
  function* copies(o) {
    o.geometry.boundingBox || o.geometry.computeBoundingBox()
    const model = /^props/.test(names.get(o.parent) || '')
    for (let i = 0; i < o.count; i++) {
      if ((i & 63) === 0) yield
      o.getMatrixAt(i, m)
      if (!m.elements[0] && !m.elements[1] && !m.elements[2]) continue
      m.premultiply(o.matrixWorld)
      if (!model || !own(o, i)) copy(o, i, o.geometry.boundingBox, model)
    }
  }
  function* faces(o) {
    const pos = o.geometry.attributes.position,
      ix = o.geometry.index?.array,
      n = (ix ? ix.length : pos.count) / 3,
      e = o.matrixWorld.elements,
      P = new Float64Array(9)
    for (let t = 0; t < n; t++) {
      if ((t & 255) === 0) yield
      let y0 = Infinity,
        y1 = -Infinity
      for (let k = 0; k < 3; k++) {
        const i = ix ? ix[3 * t + k] : 3 * t + k,
          x = pos.getX(i),
          y = pos.getY(i),
          z = pos.getZ(i)
        P[3 * k] = e[0] * x + e[4] * y + e[8] * z + e[12]
        const h = (P[3 * k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13])
        P[3 * k + 2] = -(e[2] * x + e[6] * y + e[10] * z + e[14])
        if (h < y0) y0 = h
        if (h > y1) y1 = h
      }
      const x = (P[0] + P[3] + P[6]) / 3,
        z = (P[2] + P[5] + P[8]) / 3
      for (const map of maps) {
        if (y0 < map.y - 0.05 || y1 < map.y + 0.02 || y0 > map.y + 3.4) continue
        for (const b of at(map, x, z)) {
          if (y1 > map.y + b.h + 0.7) continue
          if (offset(b, x, z).out > 0.06) continue
          let into = found.get(b)
          if (Math.max(offset(b, P[0], P[2]).out, offset(b, P[3], P[5]).out, offset(b, P[6], P[8]).out) > 0.16) {
            // a strip along the run is cut; anything else that reaches out is a wall or a floor
            if (!(b.of > 1 && [0, 3, 6].every(k => Math.abs(offset(b, P[k], P[k + 2]).v) < b.d / 2 + 0.12))) continue
            into = runs.get(b.run)
          }
          const F = into.faces
          let list = F.get(o)
          if (!list) F.set(o, (list = []))
          list.push(t)
          break
        }
      }
    }
  }
  function* read() {
    scene.updateMatrixWorld(true)
    const meshes = []
    scene.traverse(o => {
      if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || !o.geometry?.attributes.position || LIVING.test(o.name)) return
      for (let q = o; q; q = q.parent) if (LEAVE.test(names.get(q) || q.name) || q.userData.moving) return
      const g = o.geometry
      if (g.isInstancedBufferGeometry || Object.values(g.attributes).some(a => a.isInstancedBufferAttribute)) return
      meshes.push(o)
    })
    yield
    for (const q of ctx.stock?.every || [])
      for (const map of maps) {
        if (map.l !== String(q.level)) continue
        let best = null,
          room = 0.12
        for (const b of at(map, q.x, q.z)) {
          const out = offset(b, q.x, q.z).out
          if (out < room) {
            best = b
            room = out
          }
        }
        if (best) found.get(best).packs.push(q)
      }
    yield
    // Copies first: they are quick, and most of what stands about.
    for (const o of meshes) if (o.isInstancedMesh) yield* copies(o)
    for (const o of meshes) if (!o.isInstancedMesh) yield* faces(o)
  }
  const work = read()
  const census = {
    done: false,
    found,
    ms: 0,
    /** Reads on for about `budget` milliseconds. */
    read(budget) {
      if (census.done) return
      const t = performance.now()
      let now = t
      while (now - t < budget) {
        if (work.next().done) {
          // half a million triangle numbers: kept as plain ints
          for (const {faces} of [...found.values(), ...runs.values()]) for (const [o, list] of faces) faces.set(o, Int32Array.from(list))
          maps.length = 0
          census.done = true
          break
        }
        now = performance.now()
      }
      census.ms += performance.now() - t
    },
    of: b => found.get(b),
    along: run => runs.get(run),
  }
  return census
}
