// Every finished room was modelled at fixed plan coordinates. authored.json keeps that old plan, so the room modules still
// draw where they always did. The new plan (layout.json) lists where each room stands now, and this file carries the work there:
// whole rooms and named clusters are shifted, turned in quarter turns, or taken away. Nothing is stretched or mirrored.
import * as T from 'three'
import {ctx} from './scene-context.mjs'

// A region is one authored box and its new place. to:[level,x,z,turn] gives the new south-west corner; turn counts quarter
// turns anticlockwise seen from above (a south front turned once faces east, twice north, three times west). to:null drops it.
function region({id, l, b, to, y, cluster}) {
  const [x, z, w, d] = b,
    Y = ctx.D.levels,
    r = {id, l, b, y, cluster, drop: to === null}
  if (r.drop) {
    r.key = 'drop'
    return r
  }
  const [tl, tx, tz, turn = 0] = to ?? [l, x, z, 0],
    [tw, td] = turn % 2 ? [d, w] : [w, d]
  r.to = tl
  r.box = [tx, tz, tw, td]
  r.still = tl === l && turn % 4 === 0 && Math.abs(tx - x) < 1e-6 && Math.abs(tz - z) < 1e-6
  r.m = new T.Matrix4().makeTranslation(tx + tw / 2, Y[tl] - Y[l], -(tz + td / 2))
    .multiply(new T.Matrix4().makeRotationY((turn * Math.PI) / 2))
    .multiply(new T.Matrix4().makeTranslation(-(x + w / 2), 0, z + d / 2))
  r.key = [tl === l ? '' : tl, turn % 4, ...r.m.elements.slice(12, 15).map(v => v.toFixed(3))].join()
  if (r.still) r.key = 'still'
  return r
}
const PAD = 0.6,
  CORE = 0.3
const inset = ([x, z, w, d], u, v) => Math.min(u - x, x + w - u, v - z, z + d - v)
export const levelOf = name => /([012BG])$/.exec(name)?.[1]
let table = [],
  byId = {},
  still = true
const report = {moved: 0, dropped: 0, loose: new Map(), split: 0, left: new Map()}
// Things inside a cluster's box, but so near its edge that the room round it kept them: [count, x0, z0, x1, z1, y0, y1, sources].
const left = (r, e) => {
  const v = report.left.get(r.id) || [0, 1 / 0, 1 / 0, -1 / 0, -1 / 0, 1 / 0, -1 / 0, {}]
  v[0]++
  v[1] = Math.min(v[1], e.x)
  v[2] = Math.min(v[2], e.z)
  v[3] = Math.max(v[3], e.x)
  v[4] = Math.max(v[4], e.z)
  v[5] = Math.min(v[5], e.y)
  v[6] = Math.max(v[6], e.y)
  const k = e.src || e.o?.name || 'mesh part'
  v[7][k] = (v[7][k] || 0) + 1
  report.left.set(r.id, v)
}

export function setRegions(list) {
  ctx.moved = report
  table = list.map(region)
  floors.clear()
  byId = Object.fromEntries(table.map(r => [r.id, r]))
  still = table.every(r => r.still)
}
export const regionById = id => byId[id]
// Which regions could own a point: the cluster or room it stands well inside, or every one within 0.6 m of it.
// (this is asked for every triangle of a split mesh, so each floor's regions are picked out once)
const floors = new Map()

function claims(l, x, y, z) {
  let core = null
  const near = []
  let floor = floors.get(l)
  if (!floor) floors.set(l, (floor = table.filter(r => r.l === l)))
  for (const r of floor) {
    if (r.y && (y < r.y[0] || y > r.y[1])) continue
    const t = inset(r.b, x, z)
    if (t < -PAD) continue
    near.push([r, t])
    // Clusters may lie inside rooms; the smaller box wins, and a cluster owns everything in its box, right up to the edge.
    if (t >= (r.cluster ? 0 : CORE) && (!core || r.b[2] * r.b[3] < core.b[2] * core.b[3])) core = r
  }
  return {core, near}
}

// Elements arrive in drawing order. A sign that hangs 4 cm over a neighbour's line belongs to whatever was drawn beside it.
export function assign(elements) {
  const open = []
  for (const e of elements) {
    if (e.fixed) {
      // A cluster may lift a group of things out of its room; otherwise a pinned thing stays with the room that drew it.
      const own = byId[e.fixed]
      e.r = own
      for (const r of table)
        if (
          r.cluster &&
          r.l === e.l &&
          (!r.y || (e.y >= r.y[0] && e.y <= r.y[1])) &&
          inset(r.b, e.x, e.z) >= -0.05 &&
          (e.r === own || r.b[2] * r.b[3] < e.r.b[2] * e.r.b[3])
        )
          e.r = r
      continue
    }
    const {core, near} = claims(e.l, e.x, e.y, e.z)
    if (core) {
      e.r = core
      for (const [r, t] of near) if (r.cluster && t >= 0 && r.key !== core.key && r.b[2] * r.b[3] < core.b[2] * core.b[3]) left(r, e)
    } else if (!near.length) e.r = null
    else if (near.every(([r]) => r.key === near[0][0].key)) e.r = near[0][0]
    else {
      e.near = near
      open.push(e)
    }
  }
  if (!open.length) return elements
  const order = [...elements].sort((a, b) => a.seq - b.seq)
  for (let i = 0; i < order.length; i++) order[i].nth = i
  for (const e of open) {
    const i = e.nth,
      ok = o => o && !o.near && o.r && e.near.some(([r]) => r === o.r)
    let pick = null
    for (let k = 1; k < 400 && !pick; k++) {
      const a = order[i - k],
        b = order[i + k]
      if (ok(a) && a.sec === e.sec) pick = a.r
      else if (ok(b) && b.sec === e.sec) pick = b.r
    }
    e.pick = pick || e.near.sort((p, q) => q[1] - p[1])[0][0]
  }
  for (const e of open) {
    e.r = e.pick
    delete e.near
    delete e.pick
  }
  return elements
}
const swap = (name, l) => name.replace(/[012BG]$/, l)
const note = (name, e) => {
  const k = name + ' · ' + (e.src || '?')
  const v = report.loose.get(k) || [0, Infinity, Infinity, -Infinity, -Infinity]
  v[0]++
  v[1] = Math.min(v[1], e.x)
  v[2] = Math.min(v[2], e.z)
  v[3] = Math.max(v[3], e.x)
  v[4] = Math.max(v[4], e.z)
  report.loose.set(k, v)
}

// ---- Kit boxes ------------------------------------------------------------------------------------------------------
// rows: {g:group name, m:Matrix4, c, sec, seq, src, plan}. Returns nothing; sets row.g to its new group, or null when dropped.
export function moveRows(rows) {
  if (still) return
  const list = []
  for (const r of rows) {
    const l = levelOf(r.g)
    if (r.plan || !l || ctx.halls?.[r.g]) continue
    const e = r.m.elements
    list.push({row: r, l, x: e[12], y: e[13], z: -e[14], sec: r.sec, seq: r.seq, src: r.src, fixed: r.own})
  }
  for (const e of assign(list)) {
    if (!e.r) {
      note(e.row.g, e)
      continue
    }
    if (e.r.drop) {
      e.row.g = null
      report.dropped++
      continue
    }
    if (e.r.still) continue
    e.row.m.premultiply(e.r.m)
    report.moved++
    if (e.r.to !== e.l) e.row.g = swap(e.row.g, e.r.to)
  }
}
// ---- Meshes, lights and sprites -------------------------------------------------------------------------------------
const box = new T.Box3(),
  at = new T.Vector3(),
  M = new T.Matrix4()

function shift(o, m) {
  o.updateMatrix()
  M.multiplyMatrices(m, o.matrix)
  M.decompose(o.position, o.quaternion, o.scale)
  if (!o.matrixAutoUpdate) o.matrix.copy(M)
}

function settle(o, name, l, r) {
  if (r.drop) {
    o.removeFromParent()
    report.dropped++
    return
  }
  if (!r.still) {
    shift(o, r.m)
    report.moved++
  }
  if (r.to !== l) ctx.group(swap(name, r.to)).attach(o)
}

// Keep only the listed triangles (or instances) of a mesh, sharing its material.
export function part(mesh, keep) {
  if (mesh.isInstancedMesh) {
    const im = new T.InstancedMesh(mesh.geometry, mesh.material, keep.length),
      c = new T.Color()
    keep.forEach((j, i) => {
      mesh.getMatrixAt(j, M)
      im.setMatrixAt(i, M)
      if (mesh.instanceColor) {
        mesh.getColorAt(j, c)
        im.setColorAt(i, c)
      }
    })
    im.name = mesh.name
    im.userData = {...mesh.userData}
    im.position.copy(mesh.position)
    im.quaternion.copy(mesh.quaternion)
    im.scale.copy(mesh.scale)
    return im
  }
  const g = mesh.geometry,
    idx = g.index,
    out = new T.BufferGeometry(),
    pick = []
  for (const t of keep) for (let k = 0; k < 3; k++) pick.push(idx ? idx.getX(3 * t + k) : 3 * t + k)
  for (const [n, a] of Object.entries(g.attributes)) {
    const v = new a.array.constructor(pick.length * a.itemSize)
    pick.forEach((s, i) => {
      for (let k = 0; k < a.itemSize; k++) v[i * a.itemSize + k] = a.array[s * a.itemSize + k]
    })
    out.setAttribute(n, new T.BufferAttribute(v, a.itemSize, a.normalized))
  }
  const m = new T.Mesh(out, mesh.material)
  m.name = mesh.name
  m.userData = {...mesh.userData}
  m.position.copy(mesh.position)
  m.quaternion.copy(mesh.quaternion)
  m.scale.copy(mesh.scale)
  m.renderOrder = mesh.renderOrder
  return m
}

export function moveObjects() {
  if (still) return
  for (const [name, g] of Object.entries(ctx.groups)) {
    const l = levelOf(name)
    if (!l) continue
    if (ctx.halls?.[name]) {
      const r = byId[ctx.halls[name]]
      if (r && !r.still && !g.userData.moved) {
        g.userData.moved = true
        r.drop ? (g.visible = false) : shift(g, r.m)
      }
      continue
    }
    const list = [],
      targets = new Set()
    for (const o of g.children) if (o.isSpotLight) targets.add(o.target)
    for (const o of [...g.children]) {
      const u = o.userData
      if (u.settled || u.plan || targets.has(o)) continue
      u.settled = true
      o.updateMatrixWorld(true)
      if (o.isLight || o.isSprite) {
        ;(o.isSpotLight ? o.target : o).updateMatrixWorld(true)
        at.setFromMatrixPosition((o.isSpotLight ? o.target : o).matrixWorld)
        list.push({o, l, x: at.x, y: at.y, z: -at.z, sec: u.sec, seq: u.seq, src: u.src, fixed: u.own})
        continue
      }
      if (o.isInstancedMesh) {
        box.makeEmpty()
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, M)
          M.premultiply(o.matrixWorld)
          box.expandByPoint(at.setFromMatrixPosition(M))
        }
      } else box.setFromObject(o)
      if (box.isEmpty()) continue
      const x0 = box.min.x,
        x1 = box.max.x,
        z0 = -box.max.z,
        z1 = -box.min.z,
        y = (box.min.y + box.max.y) / 2
      const touch = table.filter(
        r =>
          r.l === l &&
          (!r.y || (y >= r.y[0] && y <= r.y[1])) &&
          x1 > r.b[0] + 0.35 &&
          x0 < r.b[0] + r.b[2] - 0.35 &&
          z1 > r.b[1] + 0.35 &&
          z0 < r.b[1] + r.b[3] - 0.35,
      )
      const e = {o, l, x: (x0 + x1) / 2, y, z: (z0 + z1) / 2, sec: u.sec, seq: u.seq, src: u.src, fixed: u.own}
      if (!u.own && o.isMesh && touch.length && new Set(touch.map(r => r.key)).size > 1) {
        // One mesh, several rooms that part ways: divide it triangle by triangle (or instance by instance).
        const n = o.isInstancedMesh ? o.count : (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3,
          bits = []
        const pos = o.geometry.attributes.position,
          ix = o.geometry.index
        for (let t = 0; t < n; t++) {
          if (o.isInstancedMesh) {
            o.getMatrixAt(t, M)
            M.premultiply(o.matrixWorld)
            at.setFromMatrixPosition(M)
          } else {
            let a = 0,
              b = 0,
              c = 0
            for (let k = 0; k < 3; k++) {
              const i = ix ? ix.getX(3 * t + k) : 3 * t + k
              a += pos.getX(i) / 3
              b += pos.getY(i) / 3
              c += pos.getZ(i) / 3
            }
            at.set(a, b, c).applyMatrix4(o.matrixWorld)
          }
          bits.push({t, l, x: at.x, y: at.y, z: -at.z, sec: 0, seq: t})
        }
        assign(bits)
        const sets = new Map()
        for (const b of bits) {
          const k = b.r ? b.r.id : ''
          if (!sets.has(k)) sets.set(k, {r: b.r, keep: []})
          sets.get(k).keep.push(b.t)
        }
        if (new Set([...sets.values()].map(s => (s.r ? s.r.key : 'still'))).size > 1) {
          report.split++
          for (const {r, keep} of sets.values()) {
            const p = part(o, keep)
            p.userData.settled = true
            g.add(p)
            p.userData.settled = true
            if (ctx.instances.includes(o)) ctx.instances.push(p)
            if (r) settle(p, name, l, r)
          }
          if (ctx.instances.includes(o)) ctx.instances.splice(ctx.instances.indexOf(o), 1)
          o.removeFromParent()
          continue
        }
      }
      list.push(e)
    }
    for (const e of assign(list)) {
      if (!e.r) {
        note(name, e)
        continue
      }
      const t = e.o.isSpotLight && e.o.target.parent ? e.o.target : null
      settle(e.o, name, l, e.r)
      if (t) {
        t.userData.settled = true
        settle(t, name, l, e.r)
      }
    }
  }
}

// Cameras and other loose points follow the room they look at.
export function movePoint(l, focus, ...pts) {
  const [e] = assign([{l, x: focus[0], y: focus[1], z: focus[2], sec: 0, seq: 0}])
  if (still || !e.r || e.r.still || e.r.drop) return {l, pts: [focus, ...pts], r: e.r}
  return {
    l: e.r.to,
    r: e.r,
    pts: [focus, ...pts].map(([x, y, z]) => {
      at.set(x, y, -z).applyMatrix4(e.r.m)
      return [at.x, at.y, -at.z]
    }),
  }
}
