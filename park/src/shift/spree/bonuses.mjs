// The three extra things of a run, chosen from the seed: a golden pack hidden somewhere, one giant thing that only
// just fits, and a shopping list of three.
import {SPREE} from './plan.mjs'

/** Where to stand in front of a pack, or nothing if there is no floor there. */
export const front = (it, world) => {
  const nx = Math.sin(it.ang),
    nz = -Math.cos(it.ang)
  return world.nav[it.l]?.easy(it.x + nx * 0.9, it.z + nz * 0.9, 0.7, (X, Z) => (X - it.x) * nx + (Z - it.z) * nz > 0.2)
}
/** Whether a pack is between these distances from the gate, on its floor: out of the way, but there and back in time. */
const within = (it, gate, [least, most]) => {
  const d = Math.hypot(it.x - gate.x, it.z - gate.z)
  return it.l === gate.l && d > least && d < most
}

/** Marks the golden pack among `items` and returns {golden, giant, list}. */
export function chooseBonuses(items, world, gate, rng) {
  const pick = (list, test) => {
    for (let i = 0; i < 60 && list.length; i++) {
      const it = list[Math.floor(rng.next() * list.length)]
      if (!test || test(it)) return it
    }
    return null
  }
  const room = it => world.rooms[world.roomAt(it.l, it.x, it.z)]?.name || 'the shop floor'
  // Golden: one pack far from the gate turns to gold.
  const golden = pick(
    items.filter(it => within(it, gate, SPREE.golden.reach) && it.liters < 25),
    it => front(it, world),
  )
  if (golden) Object.assign(golden, {special: 'golden', value: SPREE.golden.value, where: room(golden)})
  // Giant: a huge boxed thing standing by itself on the floor.
  const model = pick(items.filter(it => it.liters > 90))
  const spot = pick(
    items.filter(it => within(it, gate, SPREE.giant.reach) && it !== golden),
    it => front(it, world),
  )
  let giant = null
  if (model && spot) {
    const at = front(spot, world),
      k = Math.cbrt(SPREE.giant.liters / model.liters)
    giant = {
      ...model,
      id: 'giant',
      special: 'giant',
      loose: true,
      l: spot.l,
      x: at[0],
      z: at[1],
      y: world.levels[spot.l],
      ang: spot.ang,
      up: 0,
      w: model.w * k,
      h: model.h * k,
      d: model.d * k,
      scale: k,
      liters: SPREE.giant.liters,
      value: SPREE.giant.value,
      where: room(spot),
    }
  }
  // The list: three things that stand in numbers on the ground floor, so they can be found.
  const by = new Map()
  for (const it of items) if (it.l === gate.l && !it.special) (by.get(it.key) || by.set(it.key, []).get(it.key)).push(it)
  const common = [...by.values()].filter(v => v.length >= 6 && front(v[0], world)),
    list = []
  while (list.length < SPREE.list.count && common.length) {
    const [v] = common.splice(Math.floor(rng.next() * common.length), 1)
    list.push({key: v[0].key, name: v[0].name, where: room(v[0])})
  }
  return {golden, giant, list}
}
