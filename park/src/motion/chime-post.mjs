// The chime post of the Clock Garden. One strike, then marbles: both runs of the garden wait for it.
//   strike()     ring it now (E at the post). It answers false while marbles are still on their way.
//   chime.at     when it was last rung, on the park's clock; -1 before the first time
import {ctx} from '../core/scene-context.mjs'
import {every, time} from '../core/clock.mjs'
import {cueAt} from '../sound/index.mjs'
export const CHIME = [-33.6, 40.5]
export const chime = {at: -1}
const EVERY = 48,
  BUSY = 16

export function strike() {
  if (chime.at >= 0 && time.value - chime.at < BUSY) return false
  chime.at = time.value
  cueAt('strike', CHIME[0], 7.6, CHIME[1], 26, 0.9)
  cueAt('marble', CHIME[0], 8.6, CHIME[1], 20, 0.6)
  return true
}

export function chimes() {
  // by itself it rings a few seconds in and then every 48 seconds
  let next = 5
  every(t => {
    if (t >= next) {
      strike()
      next = t + EVERY
    }
  })
  ctx.chime = {strike, chime}
}
