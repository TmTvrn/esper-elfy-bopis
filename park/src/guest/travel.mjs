// Going somewhere: to a point, a named view, a room, a land or a train stop. Walkers are put there on foot; otherwise the camera goes.
import {placeName} from '../style/place-names.mjs'
import {polygonArea} from '../core/polygon.mjs'
import {STORIES} from './land-stories.mjs'
import {byId} from './html.mjs'
import {heart, inBox} from './park-plan.mjs'

export const stopTitle = s => s[0] + s.slice(1).toLowerCase()

export function createTravel({park, views, levels, choose, walker, plan: {P, D, Y, lands, rooms, spring, stopLevel}}) {
  let aim = null // while set, going somewhere only says where that would be
  function go(name, level, x, z, tx, tz, note = '') {
    if (aim) return aim({name, l: level, x, z})
    // real walking, where there is some: this puts the visitor there, on foot
    const put = park.work?.go
    if (put) {
      if (put.call(park.work, level, x, z, Math.atan2(tx - x, tz - z)) !== false) return
      park.work.stroll?.(false)
    } // no floor there: show it instead
    const h = Y[level]
    views.here = [name, level, [x, h + 1.62, z], [tx, h + 1.7, tz], 68, note]
    choose('here')
    byId('tag').textContent = `${levels[level]}    /    Standing`
  }
  // A view by name: walkers are put where it stands, unless it looks down on the whole park or a floor.
  function visit(id, onFoot = !!walker()) {
    const [label, level, at, to] = views[id]
    if (aim) return level in Y && !id.startsWith('deck') ? aim({name: label.split(' · ').at(-1), l: level, x: at[0], z: at[2]}) : null
    if (
      onFoot &&
      park.work?.go &&
      level in Y &&
      !id.startsWith('deck') &&
      park.work.go(level, at[0], at[2], Math.atan2(to[0] - at[0], to[2] - at[2])) !== false
    )
      return
    if (walker()) park.work?.stroll?.(false) // a walker's camera would hide the view
    choose(id)
  }
  const floorAt = (level, x, z) =>
    (D.floors?.[level] || []).some(b => inBox(b, x, z, -0.4)) && !(D.holes?.[level] || []).some(b => inBox(b, x, z, 0.3))
  const clearAt = (level, x, z, own) =>
    floorAt(level, x, z) &&
    !rooms.some(r => r.id !== own && r.level === level && inBox(r.b, x, z, 0.2)) &&
    !(P.cores || []).some(c => String(c.level) === level && inBox(c.box, x, z, 0.4))
  // Stand just outside the open side of a room, looking in. An authored view named for the room wins.
  function goRoom(r) {
    const [x, z, w, d] = r.b,
      cx = x + w / 2,
      cz = z + d / 2
    const match = Object.entries(views).find(
      ([k, v]) =>
        !k.startsWith('deck') &&
        k !== 'here' &&
        v[1] === r.level &&
        v[0].toLowerCase().startsWith(r.name.toLowerCase()) &&
        inBox(r.b, v[3][0], v[3][2], 1) &&
        Math.hypot(v[2][0] - cx, v[2][2] - cz) < Math.max(w, d) + 5,
    )
    if (match) return visit(match[0], true)
    const turn = ((P.moves || []).find(m => m.id === r.id)?.to?.[3] || 0) % 4
    const sides = [[cx, z, 0, -1], [x + w, cz, 1, 0], [cx, z + d, 0, 1], [x, cz, -1, 0]]
    for (const [ex, ez, nx, nz] of [sides[turn], ...sides.filter((_, i) => i !== turn)])
      for (const out of [2.6, 1.6]) {
        const px = ex + nx * out,
          pz = ez + nz * out
        if (clearAt(r.level, px, pz, r.id)) return go(r.name, r.level, px, pz, cx, cz)
      }
    const [ex, ez, nx, nz] = sides[turn]
    go(r.name, r.level, ex - nx * 0.8, ez - nz * 0.8, cx, cz)
  }
  function goLand(land, level) {
    const q = lands
      .filter(l => l.land === land && String(l.level) === level)
      .sort((a, b) => polygonArea(b.outline) - polygonArea(a.outline))[0]
    if (!q) return
    const h = heart(q.outline),
      dx = spring.x - h.x,
      dz = spring.z - h.z,
      l = Math.hypot(dx, dz) || 1
    go(placeName(land, level), level, h.x, h.z, h.x + (dx / l) * 8, h.z + (dz / l) * 8, STORIES[land])
  }
  function goStop(name) {
    const [sx, sz, sy] = P.stops[name],
      level = stopLevel(sy),
      [x0, x1, z0, z1] = P.platforms?.[name] || [sx - 3, sx + 3, sz - 3, sz + 3]
    go(stopTitle(name) + ' stop', level, (x0 + x1) / 2, (z0 + z1) / 2, sx, sz)
  }
  /** Where a trip would lead, without going: {name,l,x,z} or null. */
  function destinationOf(trip) {
    let found = null
    aim = g => {
      found = g
    }
    trip()
    aim = null
    return found
  }
  return {go, visit, goRoom, goLand, goStop, destinationOf}
}
