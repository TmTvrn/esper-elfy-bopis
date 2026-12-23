// The driving model: plain numbers, the same with or without a page.
import {walk} from '../sim/walker.mjs'

/** step() moves `me` and returns what it touched. */
export function createDriver(world) {
  return {
    step(me, input, dt, {vehicle}) {
      walk(world, me, input, dt, vehicle === 'cart')
      return []
    },
  }
}
