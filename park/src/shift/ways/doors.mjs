// Crew doors: where they are, which key opens them, and what a locked one does. No page needed.
import {LevelNav} from '../sim/routes.mjs'
import {EARNED, WEEK} from '../day/day-plan.mjs'

/**
 * The doors that are worth a key. `saves` is what the door takes off a cart trip from the bench to the shelves it
 * helps, on average, at 5 m/s, measured with the floor of a running day. Doors run north to south; `ajar` doorways
 * are pairs of leaves of `w` meters.
 */
export const DOORS = [
  {id: 'tide', name: 'Tide Way door', key: 'crew', l: '0', x: -40.12, z: 17, w: 1.6, saves: 12, drawn: true},
  {id: 'dig', name: 'Diggings door', key: 'crew', l: '0', x: -40.12, z: 54, w: 2, saves: 9, drawn: true},
  {id: 'under-south', name: 'Underway gate', key: 'under', l: 'B', x: -37, z: 11.4, w: 2.7},
  {id: 'under-north', name: 'Underway gate', key: 'under', l: 'B', x: -37, z: 17, w: 1.6},
]

/** 'Locked. The crew key comes after Monday.' */
export function lockedWords(key) {
  const i = EARNED.findIndex(e => e.id === key),
    e = EARNED[i]
  return {verb: 'Locked', text: e ? `The ${e.name.toLowerCase()} comes after ${WEEK[i].name}` : 'It wants a key'}
}

/** Shuts every door there is no key for, until close() is called. Returns {locked: Set of ids, close}. */
export function lockDoors(world, keys) {
  const locked = new Set(),
    undo = [],
    levels = new Set()
  for (const d of DOORS) {
    const g = world.grids[d.l]
    if (!g || keys.has(d.key)) continue
    locked.add(d.id)
    levels.add(d.l)
    for (let x = d.x - 0.3; x <= d.x + 0.3; x += 0.125)
      for (let z = d.z - d.w / 2 - 0.4; z <= d.z + d.w / 2 + 0.4; z += 0.0625) {
        const c = g.cell(x, z)
        if (c < 0 || !g.open[c]) continue
        g.open[c] = 0
        undo.push([g, c])
      }
  }
  // The way-finding has to know, or it would send you through a shut door.
  const before = {}
  for (const l of levels) {
    before[l] = world.nav[l]
    world.nav[l] = new LevelNav(world.grids[l])
  }
  world.routes?.cache.clear()
  return {
    locked,
    close() {
      for (const [g, c] of undo) g.open[c] = 1
      undo.length = 0
      Object.assign(world.nav, before)
      world.routes?.cache.clear()
    },
  }
}
