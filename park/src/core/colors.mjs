// Colors, one function per formula. The cached ones are shared by everybody: never change what they return, clone it first.
import * as T from 'three'
import {clamp} from './math.mjs'
const colors = new Map(),
  triples = new Map()
/** A shared T.Color. */
export const cachedColor = c => {
  if (!colors.has(c)) colors.set(c, new T.Color(c))
  return colors.get(c)
}
/** A shared [r,g,b]. A color that is no text already is one and comes straight back. */
export const cachedTriple = c => {
  if (typeof c !== 'string') return c
  if (!triples.has(c)) triples.set(c, new T.Color(c).toArray())
  return triples.get(c)
}
/** A new color, t of the way (0 to 1) along a list of colors. */
export const ramp = (list, t) => {
  t = clamp(t, 0, 0.9999) * (list.length - 1)
  const i = Math.floor(t)
  return cachedColor(list[i]).clone().lerp(cachedColor(list[i + 1]), t - i)
}
const channels = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)),
  hex = v => '#' + v.map(n => Math.round(n).toString(16).padStart(2, '0')).join('')
/** '#rrggbb' between p and q, t of the way. */
export const mixHex = (p, q, t) => {
  const b = channels(q)
  return hex(channels(p).map((v, i) => v * (1 - t) + b[i] * t))
}

/** CIE L* of an sRGB color (D65). */
export function lightness(c) {
  const v = channels(c).map(i => {
    const c = i / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const Y = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]
  return Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y
}
