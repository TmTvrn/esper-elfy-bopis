// What can be grabbed, as plain data, and what each thing is worth. In the park the list is read off the real shelves;
// runs without a page read a baked copy (test/store.json).
import {SPREE} from './plan.mjs'

/** stock: the park's ctx.stock; products: data/shelf-fill.json products. z is north, y the base of the pack. */
export function itemsFromShelves(stock, products) {
  const items = []
  for (const [key, p] of Object.entries(products))
    for (const q of stock.where(key))
      items.push({id: q.id, key, l: String(q.level), x: q.x, y: q.y, z: q.z, ang: q.ang, w: p.w / 1000, h: p.h / 1000, d: p.d / 1000})
  return items
}

/** Gives each item its name, liters and value. levels: the height of each floor. */
export function price(items, products, levels) {
  const V = SPREE.value,
    count = new Map()
  for (const it of items) count.set(it.key, (count.get(it.key) || 0) + 1)
  return items.map(it => {
    const p = products[it.key],
      liters = Math.max(0.5, it.w * it.h * it.d * 1000),
      up = it.y - levels[it.l],
      n = count.get(it.key),
      rare = n <= V.few ? V.rare : n <= V.some ? V.uncommon : 1,
      reach = (up > 1.5 ? V.high : up < 0.35 ? V.low : 1) * (it.l === '0' ? 1 : V.upstairs)
    return {
      ...it,
      name: p.name,
      shape: p.shape,
      liters,
      up,
      rare: rare > 1,
      value: Math.round(((p.price || V.plain) + liters * V.perLiter) * rare * reach),
    }
  })
}
