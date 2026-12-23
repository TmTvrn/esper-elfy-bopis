// Every sound by name, brought to its place in the mix. The trims come from measure.mjs, not from anybody's ears yet.
import {DEVICE} from './device-voice.mjs'
import {gain} from './synth.mjs'
import {TROUBLE} from './trouble-voice.mjs'
import {speak} from './voices.mjs'
import {WORLD} from './world-voice.mjs'

const TRIM = {
  tick: 1.4,
  stop: 1.9,
  barrel: 2.2,
  mud: 2.2,
  close: 1.4,
  back: 1.5,
  toggle: 1.4,
  deny: 1.3,
  empty: 1.4,
  stamp: 1.3,
  door: 4,
  tube: 3.2,
  tier: 2.2,
  count: 2.2,
  grab: 1.8,
  step: 6,
  boost: 1.3,
  brush: 4,
  thud: 1.6,
  crunch: 1.7,
  rattle: 1.7,
  creak: 1.8,
  land: 1.6,
  bounce: 1.8,
  oof: 1.8,
  dizzy: 1.7,
  camera: 3,
  gasp: 1.2,
}

export const RECIPES = Object.fromEntries(
  Object.entries({...DEVICE, ...WORLD, ...TROUBLE, speak}).map(([name, recipe]) => {
    const k = TRIM[name]
    return [
      name,
      k
        ? (ac, out, t, options = {}) => recipe(ac, gain(ac, out, k), t, options)
        : (ac, out, t, options = {}) => recipe(ac, out, t, options),
    ]
  }),
)
/** Which bus a name plays through. */
export const busOf = name => (name === 'speak' ? 'voice' : DEVICE[name] ? 'ui' : 'fx')
