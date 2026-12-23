// A spree without a page: the park's floors from the plan, and the packs baked from the running park.
import {readFileSync} from 'node:fs'
import {world} from '../../sim/test/load.mjs'
import {Spree} from '../spree-rules.mjs'
import {price} from '../catalog.mjs'

const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
export const W = world()
const products = read('../../../../data/shelf-fill.json').products
const items = price(
  read('./store.json').map(([key, l, x, y, z, ang, w, h, d], i) => ({id: 'p' + i, key, l, x, y, z, ang, w, h, d})),
  products,
  W.levels,
)
export function spree(options = {}) {
  const s = new Spree(W, {seed: 1, ...options})
  s.fill(items)
  return s
}
