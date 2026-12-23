// A sound rendered offline, through the same buses and limiter as in the game, so it can be measured.
import {createMixer} from './mixer.mjs'
import {createMusic} from './music.mjs'
import {createRide} from './ride.mjs'
import {busOf, RECIPES} from './recipes.mjs'
import {MOVING} from './voices.mjs'

export const RATE = 48000

/** `fill(ac, mix)` writes into the mix; returns the AudioBuffer. */
export async function render(seconds, fill) {
  const ac = new OfflineAudioContext(2, Math.ceil(RATE * seconds), RATE),
    mix = createMixer(ac)
  fill(ac, mix)
  return ac.startRendering()
}

export const renderCue = (name, options = {}, seconds = 2.6) =>
  render(seconds, (ac, mix) => {
    if (MOVING[name]) for (let t = 0.02; t < seconds - 1.3;) t += MOVING[name](ac, mix.bus[busOf(name)], t)
    else RECIPES[name](ac, mix.bus[busOf(name)], 0.02, options)
  })

/** state(t) is me.ride at second t. */
export const renderRide = (state, seconds = 4) =>
  render(seconds, (ac, mix) => {
    const ride = createRide(ac, mix.bus.ride)
    for (let t = 0; t < seconds - 0.4; t += 1 / 60) ride.update(state(t), t)
    ride.stop(seconds - 0.4)
  })

/** One mood for `seconds`; `only` mutes every layer but one. */
export const renderMusic = (mood, how = {}, seconds = 12, only = null) =>
  render(seconds, (ac, mix) => {
    const to = mix.bus.music,
      music = createMusic(ac, to, only)
    music.mood(mood, how)
    for (let t = 0; t < seconds - 1; t += 0.1) music.tick(t)
  })
