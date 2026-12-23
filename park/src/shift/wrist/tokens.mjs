// The numbers of the device's language: colors by the hour, the four totes, and how things move. README.md says what they are for.
import {TOTES} from '../work-tools.mjs'
import {mixHex} from './mix.mjs'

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

/** Glass by the hour. ink: words. dim: quiet words. a, b, c: the body from top to bottom. rim: its edge. deep: shade below it. */
const NOON = {
    ink: '#0f324d',
    dim: '#3b5b74',
    a: '#ffffff',
    b: '#dff1f8',
    c: '#a8e0ee',
    rimA: '#ffffff',
    rimB: '#4fb6d2',
    deep: '#0b3c58',
    well: '#c4e2ee',
  },
  GOLD = {
    ink: '#3a2440',
    dim: '#694c66',
    a: '#fff8ea',
    b: '#ffe3cc',
    c: '#ffb886',
    rimA: '#ffffff',
    rimB: '#e58f6e',
    deep: '#5a2440',
    well: '#f2cdbd',
  },
  DUSK = {
    ink: '#fff6fb',
    dim: '#d6c5ea',
    a: '#6a5199',
    b: '#38296b',
    c: '#d879ac',
    rimA: '#ffe0ee',
    rimB: '#ff9ec4',
    deep: '#150a30',
    well: '#241a4e',
  },
  NIGHT = {
    ink: '#f0f8ff',
    dim: '#b3c9ea',
    a: '#43569f',
    b: '#1b265c',
    c: '#2fb4cc',
    rimA: '#d5ecff',
    rimB: '#52dcea',
    deep: '#040920',
    well: '#111a45',
  }
// Between two rows the glass changes slowly. Words change from dark to light at once, at half past six.
const HOURS = [
  [0, NIGHT],
  [5.8, NIGHT],
  [6.5, DUSK],
  [6.501, GOLD],
  [8.5, NOON],
  // Blue and peach make mud halfway, so the glass turns quickly.
  [16.1, NOON],
  [16.7, GOLD],
  [18.4, GOLD],
  // Dark words on light glass and light words on dark glass have nothing readable between them: it turns at once.
  [18.401, DUSK],
  [20.5, NIGHT],
  [24, NIGHT],
]
/** The colors of the glass at an hour from 0 to 24. */
export function glassAt(hour) {
  const h = ((hour % 24) + 24) % 24,
    i = Math.max(
      1,
      HOURS.findIndex(r => r[0] >= h),
    ),
    [h0, p] = HOURS[i - 1],
    [h1, q] = HOURS[i],
    k = (h - h0) / (h1 - h0 || 1)
  return {night: h < 6.501 || h >= 18.45, ...Object.fromEntries(Object.keys(NOON).map(n => [n, mixHex(p[n], q[n], k)]))}
}

/** The few accents. They stay the same all day, so that a color always means one thing. */
export const ACCENT = {
  sap: ['#ffe08a', '#ffb52e', '#8a4b00'], // do it: light, body, words on glass by day
  focus: ['#d6fbff', '#19c6df', '#006478'], // you are here
  good: ['#c9f8df', '#35c795', '#00603f'],
  alarm: ['#ffd0c4', '#ff6450', '#a81c10'],
  frost: ['#e6f6ff', '#6fbcff', '#0a4f91'],
}

/**
 * How things move. [stiffness, damping] of a spring that starts at rest with mass 1.
 * focus   the ring runs to the next thing: quick, one small overshoot
 * trail   the back of the ring, which arrives a moment later
 * open    a pane unfolds   close   it folds: no overshoot, faster   pop   a small thing appears   press   it is squeezed
 * settle  a value moves to its new place   drift   the slow sway of a thing at rest
 */
export const MOTION = {
  focus: [620, 38],
  trail: [250, 24],
  open: [210, 19],
  close: [520, 46],
  pop: [430, 19],
  press: [900, 34],
  settle: [120, 18],
  drift: [18, 5],
}
/** Seconds between one thing and the next when a group arrives. */
export const STAGGER = 0.035
