// Finds what a visitor can touch: reads every built prop batch once, then answers with the nearest thing ahead.
import * as T from 'three'
import {insidePolygon} from '../../core/polygon.mjs'
import {touchables} from '../../core/touchables.mjs'
import {FAMILIES, SEATS, NAMES, figureSlug} from './touch-kinds.mjs'

const REACH = 2.2,
  AHEAD = Math.cos(1.1),
  CELL = 3,
  EYE = 1.6

/** Call when the park is built. player(): the walker, or null for the camera. */
export function createTouchFinder({ctx, cam, world, work, player}) {
  const things = [],
    grid = new Map()
  const crewRoom = /CREW|WORK|BRIEF|CAFE|PLAY|PERF/
  const crewArea = (x, z, l) =>
    l === 'B' ||
    (ctx.P.lands || []).some(a => a.land === 'crew' && String(a.level) === l && a.outline && insidePolygon(a.outline, x, z)) ||
    Object.values(ctx.P.rooms || {}).some(
      r => String(r.level) === l && crewRoom.test(r.p) && x >= r.b[0] && x <= r.b[0] + r.b[2] && z >= r.b[1] && z <= r.b[1] + r.b[3],
    )
  // a group's key ends in its level
  const keys = new Map()
  for (const [k, g] of Object.entries(ctx.groups)) if (!keys.has(g)) keys.set(g, k)
  const levelOf = o => {
    if (o.userData.level) return o.userData.level // a finished room does not stand in one of the groups
    for (; o; o = o.parent) if (keys.has(o)) return keys.get(o).at(-1)
    return ''
  }
  world.updateMatrixWorld(true)
  const seen = new Map(),
    m = new T.Matrix4(),
    p = new T.Vector3()
  world.traverse(o => {
    if (!o.isInstancedMesh || !o.name || o.userData.touch) return
    const family = FAMILIES.find(f => f[0].test(o.name))
    if (!family) return
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m)
      m.premultiply(o.matrixWorld)
      if (!m.determinant()) continue
      p.setFromMatrixPosition(m)
      const key = `${o.name}|${p.x.toFixed(2)}|${p.y.toFixed(2)}|${p.z.toFixed(2)}`
      let t = seen.get(key)
      if (!t) {
        const [, kind, name, verb, crewOnly] = family
        t = {
          kind,
          name,
          verb,
          crewOnly,
          prop: o.name,
          parts: [],
          matrix: m.clone(),
          inverse: m.clone().invert(),
          local: new T.Box3(),
          level: levelOf(o),
        }
        seen.set(key, t)
      }
      t.parts.push([o, i])
      t.local.union(o.geometry.boundingBox)
    }
  })
  const all = [...seen.values()]
  for (const t of all) {
    t.box = t.local.clone().applyMatrix4(t.matrix)
    t.mid = t.box.getCenter(new T.Vector3())
    t.pos = new T.Vector3().setFromMatrixPosition(t.matrix)
  }
  const arms = all.filter(t => t.kind === 'stamparm')
  for (const t of arms) {
    t.silent = true
    const post = all.find(q => q.kind === 'stamp' && q.pos.distanceTo(t.pos) < 0.1)
    if (post) post.arm = t
  }
  const figs = all.filter(t => t.kind === 'fig')
  for (const t of figs) {
    const s = figureSlug(t.prop)
    t.slug = s
    t.name = NAMES[s] || 'Friend'
  }
  for (const t of all) {
    if (t.crewOnly && !crewArea(t.pos.x, -t.pos.z, t.level)) continue
    if (t.kind === 'aid') {
      t.crew = crewArea(t.pos.x, -t.pos.z, t.level)
      if (!t.crew) t.verb = 'Have a look'
    } // guests may peek
    if (t.kind === 'seat') {
      const k = Object.keys(SEATS).find(k => t.prop.startsWith(k)) || 'bench'
      ;[t.name, t.eye] = SEATS[k]
    }
    if (t.kind === 'label') {
      // who stands here; a figure on an open stand speaks for itself, so the stand stays silent
      const on = figs.filter(
        f => Math.hypot(f.pos.x - t.pos.x, f.pos.z - t.pos.z) < 1.1 && f.pos.y > t.pos.y + 0.15 && f.pos.y < t.pos.y + 2,
      )
      const sign = (ctx.P.signs || []).find(
        q => q.kind === 'name' && q.text && Math.hypot(q.x - t.pos.x, q.z + t.pos.z) < 1.3 && String(q.level) === t.level,
      )
      const open = /^(plinth_|podium)/.test(t.prop)
      if (open && on.length) continue
      if (!on.length && !sign) continue
      if (!open) for (const f of on) f.silent = true
      t.name = sign?.text || on.map(f => f.name).join(', ')
      t.words = on.length ? on.map(f => f.name).join(', ') : ''
      t.title = t.prop.startsWith('case_') ? 'Display case' : t.prop.startsWith('dome_') ? 'Glass dome' : 'Plinth'
    }
    things.push(t)
  }
  // Things that are not kit props say so themselves: addTouchable() in core/touchables.mjs.
  for (const q of touchables) {
    const box = new T.Box3(new T.Vector3(q.x - q.r, q.y, -q.z - q.r), new T.Vector3(q.x + q.r, q.y + q.h, -q.z + q.r)),
      mid = box.getCenter(new T.Vector3())
    things.push({
      kind: 'own',
      name: q.name,
      verb: q.verb,
      prop: q.name,
      level: String(q.level),
      parts: [[q.mesh]],
      local: box.clone(),
      matrix: new T.Matrix4(),
      box,
      mid,
      pos: mid.clone(),
      act: q.act,
      aim: q.aim,
    })
  }
  for (const t of things) {
    if (t.silent) continue
    const b = t.box
    for (let x = Math.floor((b.min.x - REACH) / CELL); x <= Math.floor((b.max.x + REACH) / CELL); x++)
      for (let z = Math.floor((b.min.z - REACH) / CELL); z <= Math.floor((b.max.z + REACH) / CELL); z++) {
        const k = x + ',' + z
        if (!grid.has(k)) grid.set(k, [])
        grid.get(k).push(t)
      }
  }

  const eye = new T.Vector3(),
    gaze = new T.Vector3(),
    line = new T.Vector3(),
    q = new T.Vector3()
  // how squarely the visitor looks at a point: 1 is straight ahead
  const facing = (v, flat) => {
    const x = v.x - eye.x,
      z = v.z - eye.z,
      n = Math.hypot(x, z)
    return n < 0.05 ? 1 : (x * gaze.x + z * gaze.z) / (n * flat)
  }
  const shown = o => {
    for (o = o.parent; o; o = o.parent) if (!o.visible) return false
    return true
  }
  function find() {
    const p = player()
    let floor
    if (p) {
      eye.set(p.x, p.y + EYE, -p.z)
      gaze.set(Math.sin(p.yaw), 0, -Math.cos(p.yaw))
      floor = p.y
    } else {
      cam.getWorldDirection(gaze)
      eye.copy(cam.position)
    }
    const flat = Math.hypot(gaze.x, gaze.z)
    if (flat < 0.2) return null
    const low = p ? floor - 0.4 : eye.y - 1.9,
      high = p ? floor + 1.9 : eye.y + 0.5
    let best = null,
      score = 1e9
    for (const t of grid.get(Math.floor(eye.x / CELL) + ',' + Math.floor(eye.z / CELL)) || []) {
      const b = t.box
      if (b.max.y < low || b.min.y > high || !shown(t.parts[0][0])) continue
      if (t.kind === 'seat' && work?.on && !work.strolling) continue // a shift places its own camera
      b.clampPoint(eye, q)
      const d = Math.hypot(q.x - eye.x, q.z - eye.z)
      if (d > REACH) continue
      // ahead means the nearest point or the middle lies within about 63 degrees of the gaze
      const cos = Math.max(facing(q, flat), facing(t.mid, flat))
      if (cos < AHEAD) continue
      let s = d + (1 - cos) * 1.5 + Math.hypot(t.mid.x - eye.x, t.mid.z - eye.z) * 0.1
      if (t.aim) {
        cam.getWorldDirection(line)
        const v = q.copy(t.mid).sub(cam.position).normalize()
        s = 0.6 + (1 - v.dot(line)) * 20
      } // several within reach, one over the other: the one you look at
      if (s < score) {
        score = s
        best = t
      }
    }
    return best
  }
  return {things, find}
}
