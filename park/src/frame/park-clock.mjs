// Everything that moves runs on one clock. ?still holds it at zero for captures and proofs.
import {STILL} from '../core/page-options.mjs'
import {run} from '../core/clock.mjs'
import {skyTime} from '../render/sky.mjs'

export function makeParkClock({cam, view, lighting}) {
  const button = document.getElementById('motion')
  const clock = {
    time: 0,
    moving: !STILL && !matchMedia('(prefers-reduced-motion: reduce)').matches,
    step(t) {
      t = Math.max(0, t)
      const dt = Math.max(0, t - clock.time)
      clock.time = t
      skyTime(t)
      run(t, dt, {cam, deck: view.deck, night: lighting.options.night, cut: view.cut})
    },
    move(on = !clock.moving) {
      clock.moving = on
      button.classList.toggle('active', on)
    },
  }
  clock.move(clock.moving)
  button.onclick = () => clock.move()
  return clock
}
