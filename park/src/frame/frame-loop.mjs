// One frame after another: hear, power, move, walk, draw.
import {tickPower} from '../render/power.mjs'

/** Everything it gets is asked anew each frame. `drawn()` is true while somebody else, such as a shift, draws the frames. */
export function makeFrameLoop({picture, clock, hear, tour, controls, drawn}) {
  let before
  function frame(t) {
    const seconds = (t - before) / 1000 // a first frame can be stamped before `before`
    hear(t)
    if (tickPower(Math.min(0.1, seconds))) picture.changed()
    if (clock.moving) {
      clock.step(clock.time + Math.max(0, Math.min(0.1, seconds)))
      picture.changed()
    }
    before = t
    tour.step(t)
    controls.walk(Math.min(0.08, seconds))
    if (picture.dirty && !drawn()) picture.draw()
    requestAnimationFrame(frame)
  }
  return {
    start() {
      picture.draw()
      before = performance.now()
      requestAnimationFrame(frame)
    },
  }
}
