// The colors of the front menu's sky by the hour, and the words that can be read on it. Plain numbers, so that a test can look at every hour.

/** [hour, top, middle, horizon, sea, sun] */
const HOURS = [
  [0, '#0b1140', '#273a86', '#5a6cc0', '#0d2a63', '#8fa8ff'],
  [5.5, '#22306e', '#7b6bb8', '#ffb0a0', '#234a86', '#ffb27a'],
  [6.45, '#12428c', '#6a72ca', '#ffb29c', '#1b4a88', '#ffb887'],
  [8, '#58b7ea', '#a9e0f6', '#fff1dc', '#2fa9c4', '#fff0c0'],
  [13, '#3fa9ea', '#9adcf8', '#eefbff', '#1fa3c4', '#fffbe8'],
  [17, '#6aa6e6', '#ffd9b0', '#fff0c8', '#3b9dba', '#ffdf98'],
  [19.5, '#3b3a8c', '#e07fa6', '#ffc08a', '#3f4f9a', '#ffa66a'],
  [21.5, '#0f1650', '#34439a', '#7a7fd0', '#12306e', '#a8b6ff'],
  [24, '#0b1140', '#273a86', '#5a6cc0', '#0d2a63', '#8fa8ff'],
]
const parts = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const light = c => c.map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0)
/** How well one color can be read on another, 1 to 21. */
export const contrast = (a, b) => {
  const [x, y] = [light(a), light(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
const LINE = 0.06 // what the lines of light on the water add behind words
const DAY = parts('#0f324d'),
  WHITE = [1, 1, 1],
  GLINT = 0.42 // the most that a ribbon of light adds to the sky

/**
 * top, mid, low, sea, sun: the colors, each three numbers from 0 to 1.
 * deep: the dark water under the lowest lines. Words on it are white.
 * day: 0 at night to 1 at noon, for edges that need a darker line on a pale sky.
 * words: the color of the clock, dark or white; veil: what the top of the sky is mixed with, and how much, until the clock can be read
 * wherever the ribbons of light happen to be.
 */
export function skyAt(hour) {
  const h = ((hour % 24) + 24) % 24,
    i = Math.max(
      1,
      HOURS.findIndex(r => r[0] >= h),
    ),
    [a, b] = [HOURS[i - 1], HOURS[i]],
    k = (h - a[0]) / (b[0] - a[0]),
    [top, mid, low, sea, sun] = [1, 2, 3, 4, 5].map(j => mix(parts(a[j]), parts(b[j]), k)),
    // Clock and date hang between seven and nine tenths of the height; the shader draws the sky the same way.
    grounds = [0.8, 0.95].flatMap(y => {
      const s = (y - 0.5) / 0.55,
        c = mix(mid, top, s * s * (3 - 2 * s))
      return [c, c.map(v => Math.min(1, v + GLINT))]
    }),
    dark = light(grounds[0]) + light(grounds[2]) > 0.52,
    words = dark ? DAY : WHITE,
    to = dark ? WHITE : top.map(v => v * 0.35)
  // Words on the deep water are white. It is as blue as they allow, with a line of light behind them.
  let deep = sea.map((v, i) => v * [0.5, 0.82, 0.92][i])
  while (contrast(WHITE, deep.map(v => v + LINE)) < 6.6) deep = deep.map(v => v * 0.96)
  let much = 0
  while (much < 0.95 && grounds.some(g => contrast(words, mix(g, to, much)) < 5)) much += 0.02
  return {
    top,
    mid,
    low,
    sea,
    sun,
    deep,
    day: Math.min(1, Math.max(0, (light(mid) - 0.35) / 0.3)),
    words,
    veil: [...to, much],
    grounds: grounds.map(g => mix(g, to, much)),
  }
}
export const css = c => `rgb(${c.map(v => Math.round(v * 255)).join(' ')})`
