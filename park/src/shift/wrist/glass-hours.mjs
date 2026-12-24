// The colors of the glass: one palette for each time of day, and the accents that stay the same all day.
import {mixHex} from './mix.mjs'

/**
 * Glass by the hour. ink: words. dim: quiet words. a, b, c: the body from top to bottom. rim: its edge. deep: shade below it.
 * Words must reach 4.5 to 1 on all of a, b and c, so the glow of the evening sits in the rim and never in the floor under the words.
 */
const NOON = {
    ink: '#0b1f3c',
    dim: '#27435f',
    a: '#eefaff',
    b: '#cdeaf7',
    c: '#9be2f4',
    rimA: '#d9fbff',
    rimB: '#25b4d2',
    deep: '#0b3c58',
    well: '#c4e2ee',
  },
  GOLD = {
    ink: '#3a2440',
    dim: '#5f4260',
    a: '#fff1e6',
    b: '#ffd9c6',
    c: '#ffb98c',
    rimA: '#ffffff',
    rimB: '#e58f6e',
    deep: '#5a2440',
    well: '#f2cdbd',
  },
  DUSK = {
    ink: '#fff6fb',
    dim: '#ecdff8',
    a: '#634a92',
    b: '#38296b',
    c: '#99508a',
    rimA: '#ffe0ee',
    rimB: '#ff9ec4',
    deep: '#150a30',
    well: '#241a4e',
  },
  NIGHT = {
    ink: '#f0f8ff',
    dim: '#cfe0f7',
    a: '#3d5096',
    b: '#1b265c',
    c: '#1d6f92',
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
  // Blue and peach make mud halfway, so the glass turns quickly, morning and afternoon.
  [6.9, GOLD],
  [7.4, NOON],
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
  return {night: h < 6.501 || h > 18.4, ...Object.fromEntries(Object.keys(NOON).map(n => [n, mixHex(p[n], q[n], k)]))}
}

/** The few accents. They stay the same all day, so that a color always means one thing. */
export const ACCENT = {
  sap: ['#ffe08a', '#ffb52e', '#8a4b00'], // do it: light, body, words on glass by day
  focus: ['#d6fbff', '#19c6df', '#006478'], // you are here
  good: ['#c9f8df', '#35c795', '#00603f'],
  alarm: ['#ffd0c4', '#ff6450', '#a81c10'],
  frost: ['#e6f6ff', '#6fbcff', '#0a4f91'],
}
