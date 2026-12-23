// The numbers of the device's language: colors by the hour, the four totes, and how things move. README.md says what they are for.
import {TOTES} from '../work-tools.mjs'

/** The four totes: the colors of the boxes on the cart, each with a mark that works without color. */
export const TOTE = [
  {name: 'Drop', color: TOTES[0], deep: '#8a5600', mark: 'M12 2.6C15 7 19 10.4 19 14.6a7 7 0 0 1-14 0C5 10.4 9 7 12 2.6Z'},
  {
    name: 'Trio',
    color: TOTES[1],
    deep: '#07564c',
    mark: 'M12 3.2a4.7 4.7 0 0 1 4.6 5.7 4.8 4.8 0 1 1-4.6 8 4.8 4.8 0 1 1-4.6-8A4.7 4.7 0 0 1 12 3.2Z',
  },
  {name: 'Pebble', color: TOTES[2], deep: '#8a2c08', mark: 'M6.4 4.4C10 2.8 17.8 3.4 19.8 6.6s1 10.2-2 12.8-10.4 2-12.8-1S2.8 6 6.4 4.4Z'},
  {name: 'Moon', color: TOTES[3], deep: '#46288f', mark: 'M15.8 3.4a9 9 0 1 0 4.8 11.6 7.2 7.2 0 0 1-4.8-11.6Z'},
]

export {glassAt, ACCENT} from './glass-hours.mjs'
export {SPACE, TYPE, TONE, LAYER, FADE} from './scale.mjs'

/**
 * How things move. [stiffness, damping] of a spring that starts at rest with mass 1.
 * focus   the ring runs to the next thing: quick, one small overshoot
 * trail   the back of the ring, which arrives a moment later
 * open    a pane unfolds   close   it folds: no overshoot, faster   pop   a thing appears   jelly   something tiny and glad: a count, a stamp
 * press   it is squeezed
 * settle  a value moves to its new place   drift   the slow sway of a thing at rest
 */
export const MOTION = {
  focus: [620, 38],
  trail: [250, 24],
  open: [210, 19],
  close: [900, 60],
  pop: [430, 26],
  jelly: [430, 19],
  press: [900, 34],
  settle: [120, 18],
  drift: [18, 5],
}
/** Seconds between one thing and the next when a group arrives. */
export const STAGGER = 0.035
