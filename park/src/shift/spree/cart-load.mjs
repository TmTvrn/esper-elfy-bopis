// The pile in the cart: what fits, how heavy it is, how far above the rim it stands, and what falls off the top.
import {SPREE} from './plan.mjs'

const {rim, max} = SPREE.cart

export function createCartLoad() {
  const items = []
  let liters = 0
  return {
    items,
    get liters() {
      return liters
    },
    /** 0..1 for the driving model: how heavy the cart is. */
    get load() {
      return Math.min(1, liters / max)
    },
    /** 0 while everything is inside the basket, 1 when the pile is as tall as it can be. */
    get wobble() {
      return Math.max(0, Math.min(1, (liters - rim) / (max - rim)))
    },
    fits: it => liters + it.liters <= max,
    add(it) {
      items.push(it)
      liters += it.liters
    },
    /** The top `n` things fall off; a giant thing sits at the bottom of its own and stays. */
    shed(n) {
      const out = []
      for (let i = items.length - 1; i >= 0 && out.length < n; i--)
        if (items[i].special !== 'giant') {
          out.push(...items.splice(i, 1))
          liters -= out.at(-1).liters
        }
      return out
    },
    empty() {
      liters = 0
      return items.splice(0)
    },
  }
}
