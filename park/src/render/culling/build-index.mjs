// Sorts the finished scene into what culling asks for: things by where they stand, the faces that hide, pools and joined meshes.
import * as T from 'three'
import {solid, M, turns, still, drifts, ordinary, BOX} from './what-moves.mjs'
import {versions, pool} from './pools.mjs'
import {pieces, likeness, join} from './pieces.mjs'
import {ground} from './under-the-floor.mjs'

const CELL = 6,
  TALL = 3
const OCCLUDER = 0.3
const BROAD = 2.5
const BIG = 3000,
  SMALL = 4000
const DETAIL = new Map([
  // kit shapes by name: the coarser one to use while every copy is under so many pixels
  ['seed', [[4, new T.SphereGeometry(1, 8, 6)], [12, new T.SphereGeometry(1, 12, 8)]]],
  ['band', [[10, new T.TorusGeometry(1, 0.034, 4, 16)], [32, new T.TorusGeometry(1, 0.034, 5, 28)]]],
  ['post', [[3, new T.CylinderGeometry(1, 1, 1, 6)]]],
  ['round', [[2, new T.IcosahedronGeometry(1, 0)]]],
])
const POOLED = 600

export function build(scene, moving, split) {
  let since = performance.now()
  const lap = k => {
    const v = performance.now()
    split[k] = Math.round(v - since)
    since = v
  }
  const recs = [],
    cells = new Map(),
    big = [],
    alike = new Map(),
    kin = new Map(),
    walls = new Map(),
    va = new T.Vector3(),
    vb = new T.Vector3(),
    vc = new T.Vector3(),
    e1 = new T.Vector3(),
    e2 = new T.Vector3()
  const cellOf = (x, y, z) => Math.floor(x / CELL) + ',' + Math.floor(y / TALL) + ',' + Math.floor(z / CELL)
  const grow = (box, x0, y0, z0, x1, y1, z1) => {
    if (x0 < box[0]) box[0] = x0
    if (y0 < box[1]) box[1] = y0
    if (z0 < box[2]) box[2] = z0
    if (x1 > box[3]) box[3] = x1
    if (y1 > box[4]) box[4] = y1
    if (z1 > box[5]) box[5] = z1
  }
  const empty = () => [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
  // one occluding face: corners a,b,c, which side of it hides, and the object it belongs to
  function face(o, a, b, c, side) {
    e1.subVectors(b, a)
    e2.subVectors(c, a)
    const area = e1.cross(e2).length() / 2
    if (area < OCCLUDER) return
    const wide = area > BROAD,
      key = cellOf((a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3, (a.z + b.z + c.z) / 3) + (wide ? 'w' : '')
    let mine = walls.get(o)
    if (!mine) walls.set(o, (mine = new Map()))
    let w = mine.get(key)
    if (!w) mine.set(key, (w = {o, box: empty(), v: [], wide}))
    w.v.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, side)
    grow(
      w.box,
      Math.min(a.x, b.x, c.x),
      Math.min(a.y, b.y, c.y),
      Math.min(a.z, b.z, c.z),
      Math.max(a.x, b.x, c.x),
      Math.max(a.y, b.y, c.y),
      Math.max(a.z, b.z, c.z),
    )
  }
  function occlude(o, count) {
    const u = o.userData,
      m = o.material
    if (u.slab) {
      // floors cut round the atrium by a shader: take their solid rectangles
      const y = o.position.y + 0.18
      for (const [x, z, w, d] of u.slab)
        if (w > 0.1 && d > 0.1) {
          const p = (X, Z) => new T.Vector3(X, y, -Z),
            a = p(x + 0.01, z + 0.01),
            b = p(x + w - 0.01, z + 0.01),
            c = p(x + w - 0.01, z + d - 0.01),
            e = p(x + 0.01, z + d - 0.01)
          face(o, a, b, c, 0)
          face(o, a, c, e, 0)
        }
      return
    }
    if (Array.isArray(m) || !solid(m, o.geometry)) return
    const g = o.geometry,
      pos = g.attributes.position,
      ix = g.index,
      n = (ix ? ix.count : pos.count) / 3
    // pick the faces that could ever be big enough, in the shape's own space, before visiting every instance
    let largest = 0
    const faces = []
    if (o.isInstancedMesh)
      for (let i = 0; i < count; i++) {
        o.getMatrixAt(i, M)
        M.premultiply(o.matrixWorld)
        largest = Math.max(largest, M.getMaxScaleOnAxis())
      }
    else largest = o.matrixWorld.getMaxScaleOnAxis()
    for (let t = 0; t < n; t++) {
      const i = ix ? ix.getX(3 * t) : 3 * t,
        j = ix ? ix.getX(3 * t + 1) : 3 * t + 1,
        k = ix ? ix.getX(3 * t + 2) : 3 * t + 2
      va.fromBufferAttribute(pos, i)
      vb.fromBufferAttribute(pos, j)
      vc.fromBufferAttribute(pos, k)
      e1.subVectors(vb, va)
      e2.subVectors(vc, va)
      if ((e1.cross(e2).length() / 2) * largest * largest >= OCCLUDER) faces.push(i, j, k)
    }
    if (!faces.length) return
    const flip = o.matrixWorld.determinant() < 0
    for (let inst = 0; inst < count; inst++) {
      if (o.isInstancedMesh) {
        o.getMatrixAt(inst, M)
        M.premultiply(o.matrixWorld)
      } else M.copy(o.matrixWorld)
      // three turns the winding over for a mirrored object, not for a mirrored instance
      const mirrored = M.determinant() < 0 !== flip
      let side = m.side === T.DoubleSide ? 0 : m.side === T.FrontSide ? 1 : -1
      if (mirrored) side = -side
      for (let f = 0; f < faces.length; f += 3) {
        face(
          o,
          va.fromBufferAttribute(pos, faces[f]).applyMatrix4(M),
          vb.fromBufferAttribute(pos, faces[f + 1]).applyMatrix4(M),
          vc.fromBufferAttribute(pos, faces[f + 2]).applyMatrix4(M),
          side,
        )
      }
    }
  }
  const loose = [] // things that move: tested every frame where they are then
  const walk = (o, moves) => {
    moves = moves || !!o.userData.moving
    for (const c of o.children) walk(c, moves)
    if (!o.isMesh) return
    const spin = turns(o)
    if (spin)
      o.userData.rev ??= 0 // its matrices are rewritten: copy them again (current)
    else {
      if (!still(o)) {
        if (drifts(o)) loose.push(o)
        return
      }
      if (moves || moving.has(o)) {
        loose.push(o)
        return
      }
    }
    const g = o.geometry,
      count = o.isInstancedMesh ? o.count : 1,
      m = o.material
    if (!count) return
    if (!g.boundingBox) g.computeBoundingBox()
    const custom = [].concat(m).some(q => !ordinary(q, g) || q.isShaderMaterial),
      pad = spin ? 0.5 : custom ? 0.3 : 0
    const rec = {
      o,
      count,
      at: new Float32Array(6 * count),
      mark: new Uint32Array(count),
      on: new Uint8Array(count),
      glint: [].concat(m).some(q => q.isMeshBasicMaterial),
      inst: o.isInstancedMesh,
      ids: new Uint32Array(count),
      n: -1,
      home: o.matrixWorld.elements.slice(),
      shape: g,
      edits: versions(g),
      dead: false,
      seen: 0,
      shown: false,
      tris: (g.index ? g.index.count : g.attributes.position.count) / 3,
    }
    const parts = new Map()
    for (let i = 0; i < count; i++) {
      if (rec.inst) {
        o.getMatrixAt(i, M)
        M.premultiply(o.matrixWorld)
      } else M.copy(o.matrixWorld)
      BOX.copy(g.boundingBox).applyMatrix4(M).expandByScalar(pad + 0.002)
      const {min: a, max: b} = BOX,
        k = 6 * i
      rec.at[k] = (a.x + b.x) / 2
      rec.at[k + 1] = (a.y + b.y) / 2
      rec.at[k + 2] = (a.z + b.z) / 2
      rec.at[k + 3] = (b.x - a.x) / 2
      rec.at[k + 4] = (b.y - a.y) / 2
      rec.at[k + 5] = (b.z - a.z) / 2
      const r = Math.hypot(rec.at[k + 3], rec.at[k + 4], rec.at[k + 5])
      const key = r > CELL * 0.75 ? 'big' : cellOf(rec.at[k], rec.at[k + 1], rec.at[k + 2])
      let p = parts.get(key)
      if (!p) parts.set(key, (p = {rec, key, ids: [], box: empty(), r: 0, small: 1e9}))
      p.ids.push(i)
      p.r = Math.max(p.r, r)
      p.small = Math.min(p.small, r)
      grow(p.box, a.x, a.y, a.z, b.x, b.y, b.z)
    }
    for (const p of parts.values()) {
      if (p.key === 'big') {
        for (const i of p.ids) {
          const k = 6 * i,
            x = rec.at[k],
            y = rec.at[k + 1],
            z = rec.at[k + 2],
            u = rec.at[k + 3],
            v = rec.at[k + 4],
            w = rec.at[k + 5],
            r = Math.hypot(u, v, w)
          big.push({rec, ids: [i], box: [x - u, y - v, z - w, x + u, y + v, z + w], r, small: r})
        }
        continue
      }
      let c = cells.get(p.key)
      if (!c) cells.set(p.key, (c = {box: empty(), parts: []}))
      c.parts.push(p)
      grow(c.box, ...p.box)
    }
    // three would otherwise take the whole batch's bounds from whatever subset it first draws
    if (rec.inst) o.computeBoundingSphere()
    if (rec.inst) {
      rec.matrix = o.instanceMatrix
      rec.color = o.instanceColor
      rec.m = o.instanceMatrix.clone().setUsage(T.DynamicDrawUsage)
      rec.c = o.instanceColor?.clone().setUsage(T.DynamicDrawUsage)
      rec.version = o.instanceMatrix.version
      rec.geometry = g
    }
    recs.push(rec)
    if (spin) return
    occlude(o, count)
    if (rec.inst && DETAIL.has(o.name)) {
      rec.detail = DETAIL.get(o.name)
      rec.level = new Uint8Array(count)
    }
    const fits = !Array.isArray(m) && !m.transparent && !m.isShaderMaterial && !o.userData.slab
    if (rec.inst && fits && !custom && count <= POOLED) {
      const key = [
        g.uuid,
        m.uuid,
        !!o.instanceColor,
        o.receiveShadow,
        o.renderOrder,
        o.layers.mask,
        o.matrixWorld.determinant() < 0,
        o.name,
      ].join()
      let list = kin.get(key)
      if (!list) kin.set(key, (list = []))
      list.push(rec)
    }
    if (
      !rec.inst &&
      fits &&
      custom &&
      rec.tris > BIG &&
      g.drawRange.start === 0 &&
      g.drawRange.count === Infinity &&
      !Object.values(g.attributes).some(a => a.isInterleavedBufferAttribute)
    )
      rec.cut = pieces(o, 0.3)
    const one =
      !rec.inst &&
      !Array.isArray(m) &&
      !m.transparent &&
      !custom &&
      !o.userData.slab &&
      g.drawRange.start === 0 &&
      g.drawRange.count === Infinity &&
      !Object.values(g.attributes).some(a => a.isInterleavedBufferAttribute)
    if (!one) return
    if (rec.tris > BIG) rec.cut = pieces(o, 0)
    else if (rec.tris <= SMALL && !g.attributes.tangent) {
      const key =
        likeness(m) +
        '/' +
        Object.entries(g.attributes)
          .map(([n, a]) => n + a.itemSize)
          .join() +
        '/' +
        o.renderOrder +
        '/' +
        o.layers.mask +
        '/' +
        o.receiveShadow +
        '/' +
        !!m.color
      let list = alike.get(key)
      if (!list) alike.set(key, (list = []))
      list.push(rec)
    }
  }
  walk(scene)
  lap('walk')
  const occluders = []
  for (const mine of walls.values())
    for (const w of mine.values()) {
      w.v = new Float32Array(w.v)
      occluders.push(w)
    }
  const blocks = new Map()
  for (const [key, c] of cells) {
    const [x, y, z] = key.split(',').map(Number),
      k = (x >> 2) + ',' + (z >> 2) + ',' + (y >> 1)
    let b = blocks.get(k)
    if (!b) blocks.set(k, (b = {box: empty(), cells: []}))
    b.cells.push(c)
    grow(b.box, ...c.box)
  }
  const joins = [...alike.values()].filter(l => l.length > 1).map(join)
  lap('join')
  const pools = [...kin.values()].filter(l => l.length > 1).map(pool)
  lap('pool')
  const under = ground(scene) ?? (() => false)
  lap('ground')
  // the middle of everything built: half the things lie to either side of it on each axis
  const middle = new T.Vector3()
  for (let k = 0; k < 3; k++) {
    const all = recs.map(r => r.at[k]).sort((a, b) => a - b)
    middle.setComponent(k, all[all.length >> 1] ?? 0)
  }
  return {middle, recs, blocks: [...blocks.values()], big, occluders, joins, pools, loose, under}
}
