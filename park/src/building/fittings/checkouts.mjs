// The checkout lanes with their lit numbers.
import {ctx} from '../../core/scene-context.mjs'
import {ink, ivory, jewel} from './shared.mjs'

// Star Post lane beacons use the same seven bars at both ends. Geometry keeps
// single digits full width and the tenth lane readable from either approach.
const digits = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg']

function laneNumber(x, y, z, tag, trim) {
  const {box, put} = ctx
  box(x, y, z, 0.674, 0.638, 0.142, ink)
  for (const s of [-1, 1]) {
    box(x + s * 0.324, y, z, 0.043, 0.56, 0.166, trim)
    box(x, y + s * 0.299, z, 0.643, 0.039, 0.161, trim)
    Array.from(tag).forEach((digit, k) => {
      const cx = x + s * (k - (tag.length - 1) / 2) * 0.25
      for (const bar of digits[digit]) {
        const h = 'agd'.indexOf(bar)
        if (h >= 0) box(cx, y + 0.193 * (1 - h), z - s * 0.077, 0.19, 0.039, 0.014, ivory, 0, 0, 0, true)
        else
          box(
            cx + s * ('bc'.includes(bar) ? 0.089 : -0.089),
            y + ('bf'.includes(bar) ? 0.096 : -0.096),
            z - s * 0.077,
            0.039,
            0.177,
            0.014,
            ivory,
            0,
            0,
            0,
            true,
          )
      }
    })
  }
  put('round', x, y + 0.399, z, 0.084, 0.084, 0.084, trim, 0, 0, 0, true)
}

export function checkout([x, z, w, d], y, h, tag, body, trim) {
  const {pad, box, beam} = ctx,
    u = x + w / 2,
    v = z + d / 2
  pad([x, z, w, 0.18], y, h, body)
  pad([x, z + d - 0.18, w, 0.18], y, h, body)
  pad([x, z + 0.18, w, d - 0.36], y, 0.32, body)
  pad([x, z + 0.18, w, d - 0.36], y + h - 0.16, 0.16, body)
  box(u, y + 0.595, v, 0.09, 0.56, d - 0.36, ink)
  // Recess the five original impulse blocks into each till. They remain
  // abstract facings, separate from the stock manifest on the adjacent runs.
  for (let j = 0; j < 5; j++) {
    const t = v + (j - 2) * 0.51,
      c = jewel[(j + Number(tag)) % jewel.length]
    box(u, y + 0.596, t, 0.636, 0.49, 0.443, c)
    for (const s of [-1, 1]) {
      box(u + s * 0.321, y + 0.663, t, 0.012, 0.072, 0.396, ivory)
      box(u + s * 0.321, y + 0.521, t, 0.012, 0.089, 0.244, ink)
    }
  }
  for (const s of [-1, 1]) box(u + s * 0.32, y + 0.36, v, 0.051, 0.082, d - 0.36, trim)
  // Dark scan bed, amber rollers and the receipt slot face the arriving cart.
  box(u, y + h + 0.07, v, 0.555, 0.024, d - 0.16, ink)
  for (let j = 0; j < 7; j++) box(u, y + h + 0.087, z + 0.22 + j * 0.16, 0.488, 0.014, 0.113, '#46405a')
  box(u, y + h + 0.092, v + 0.461, 0.364, 0.02, 0.398, '#167b80')
  box(u, y + h + 0.104, v + 0.461, 0.324, 0.009, 0.026, '#8effe6', 0, 0, 0, true)
  box(u, y + h + 0.19, v, 0.236, 0.218, 0.14, ink)
  box(u, y + h + 0.176, v + 0.076, 0.163, 0.025, 0.019, ivory)
  beam([u, y + h, v + 0.956], [u, y + 2.58, v + 0.956], 0.048, ink)
  laneNumber(u, y + 2.45, v + 0.956, tag === '8' ? '6' : tag, trim) // till 8 now stands sixth
}
