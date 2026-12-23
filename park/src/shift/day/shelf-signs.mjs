// What is written on the shelves: every place has a letter for its shelf and a number along it, new in each land.
import {LANDS} from '../../core/lands.mjs'

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'

/** Adds {land, landName, sign} to each place. Places on one shelf front, close together, share a letter. */
export function nameShelves(world) {
  const signs = new Map(),
    lands = new Map()
  for (const a of world.addresses) {
    const land = world.landAt(a.l, a.x, a.z),
      key = land + a.l
    if (!lands.has(key)) lands.set(key, [])
    lands.get(key).push(a)
    signs.set(a.key, {land, landName: a.l === 'G' ? 'Grin Theatre' : LANDS[land].name})
  }
  for (const list of lands.values()) {
    const fronts = []
    for (const a of list.slice().sort((p, q) => q.z - p.z || p.x - q.x)) {
      const front = fronts.find(f => f.some(b => b.nx === a.nx && b.nz === a.nz && Math.hypot(b.x - a.x, b.z - a.z) < 2.6))
      if (front) front.push(a)
      else fronts.push([a])
    }
    fronts.forEach((front, i) => {
      const letter = LETTERS[i % LETTERS.length] + (i >= LETTERS.length ? LETTERS[Math.floor(i / LETTERS.length) - 1] : '')
      // left to right as you stand before it, top to bottom
      front.sort((a, b) => a.x * -a.nz + a.z * a.nx - (b.x * -b.nz + b.z * b.nx) || b.y - a.y)
      front.forEach((a, j) => (signs.get(a.key).sign = `${letter} ${j + 1}`))
    })
  }
  return signs
}
