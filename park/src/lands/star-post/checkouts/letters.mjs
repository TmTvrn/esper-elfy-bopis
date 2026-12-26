// The lettering of the Star Post, drawn for this place: broad strokes with a star cut into their ends. Only the signs that stand in the
// brief may use it: STAR POST, EXIT and the numbers 1 to 6.
//   word('STAR POST', {size: 0.3, depth: 0.04})  →  {solid, wide, bulbs}   middle at 0, front +z, back at z 0. size is the height
//   bend(solid, 1.5)                             →  the same word laid round a cylinder of that radius, middle still at 0
//   bulbs                                        →  [[x, y], …] along the strokes, for the bulbs in a number
import {T, slab, join, warp, PI} from '../../../style/pbr/kit.mjs'

const arc = (x, y, rx, ry, from, to, n = 10) => Array.from({length: n + 1}, (_, i) => {
  const a = ((from + ((to - from) * i) / n) * PI) / 180
  return [x + rx * Math.cos(a), y + ry * Math.sin(a)]
})
const FAT = 0.19,
  THIN = 0.13
// Height 1, foot at 0. Strokes: [points of the middle line, width]. The first number is how wide the letter is.
const GLYPHS = {
  S: [0.62, [[...arc(0.31, 0.71, 0.2, 0.2, 25, 270, 12), ...arc(0.31, 0.29, 0.21, 0.2, 90, -155, 12)], FAT * 0.92]],
  T: [0.72, [[[0.36, 0], [0.36, 0.95]], FAT], [[[0.02, 0.92], [0.7, 0.92]], THIN], [[[0.05, 0.95], [0.05, 0.72]], THIN * 0.7], [[[0.67, 0.95], [0.67, 0.72]], THIN * 0.7], [[[0.2, 0.05], [0.52, 0.05]], THIN * 0.8]],
  A: [0.8, [[[0.13, 0.02], [0.4, 0.98]], THIN], [[[0.4, 0.98], [0.67, 0.02]], FAT], [[[0.22, 0.32], [0.58, 0.32]], THIN * 0.8], [[[0.0, 0.05], [0.26, 0.05]], THIN * 0.8], [[[0.5, 0.05], [0.8, 0.05]], THIN * 0.8]],
  R: [0.76, [[[0.17, 0], [0.17, 1]], FAT], [[[0.05, 0.93], [0.36, 0.93], ...arc(0.38, 0.7, 0.21, 0.23, 90, -90, 10), [0.17, 0.47]], THIN], [[[0.4, 0.47], [0.7, 0.03]], FAT], [[[0.02, 0.05], [0.32, 0.05]], THIN * 0.8]],
  P: [0.68, [[[0.17, 0], [0.17, 1]], FAT], [[[0.05, 0.93], [0.36, 0.93], ...arc(0.38, 0.68, 0.22, 0.25, 90, -90, 10), [0.17, 0.43]], THIN], [[[0.02, 0.05], [0.34, 0.05]], THIN * 0.8]],
  O: [0.8, [arc(0.4, 0.5, 0.29, 0.41, 90, 450, 24), FAT * 0.92, true]],
  E: [0.66, [[[0.17, 0], [0.17, 1]], FAT], [[[0.05, 0.93], [0.6, 0.93]], THIN], [[[0.17, 0.5], [0.5, 0.5]], THIN], [[[0.05, 0.07], [0.62, 0.07]], THIN], [[[0.59, 0.95], [0.59, 0.74]], THIN * 0.6], [[[0.61, 0.05], [0.61, 0.28]], THIN * 0.6]],
  X: [0.78, [[[0.12, 0.98], [0.66, 0.02]], FAT], [[[0.64, 0.98], [0.13, 0.02]], THIN], [[[0.0, 0.05], [0.27, 0.05]], THIN * 0.7], [[[0.5, 0.95], [0.77, 0.95]], THIN * 0.7]],
  I: [0.36, [[[0.18, 0], [0.18, 1]], FAT], [[[0.03, 0.05], [0.33, 0.05]], THIN * 0.8], [[[0.03, 0.95], [0.33, 0.95]], THIN * 0.8]],
  ' ': [0.36],
  1: [0.5, [[[0.1, 0.76], [0.3, 0.9], [0.3, 0.1]], 0.2]],
  2: [0.66, [[...arc(0.33, 0.68, 0.22, 0.22, 160, -30, 10), [0.12, 0.1], [0.56, 0.1]], 0.2]],
  3: [0.66, [arc(0.31, 0.7, 0.21, 0.2, 155, -70, 10), 0.18], [arc(0.31, 0.3, 0.23, 0.21, 70, -155, 11), 0.18], [[[0.2, 0.505], [0.38, 0.505]], 0.17]],
  4: [0.7, [[[0.47, 0.02], [0.47, 0.98]], 0.18], [[[0.4, 0.96], [0.08, 0.36]], 0.16], [[[0.02, 0.33], [0.66, 0.33]], 0.16]],
  5: [0.66, [[[0.54, 0.9], [0.18, 0.9], [0.14, 0.52], ...arc(0.32, 0.33, 0.23, 0.23, 105, -145, 11)], 0.2]],
  6: [0.68, [[[0.5, 0.9], [0.24, 0.62], [0.13, 0.4], ...arc(0.34, 0.31, 0.21, 0.21, 165, 510, 15)], 0.2]],
}
/** Both sides of a line, as one outline. */
function ribbon(line, wide, closed) {
  const p = line.filter((q, i) => !i || Math.hypot(q[0] - line[i - 1][0], q[1] - line[i - 1][1]) > 1e-4),
    n = p.length,
    left = [],
    right = []
  for (let i = 0; i < n; i++) {
    const a = p[i ? i - 1 : closed ? n - 2 : 0],
      b = p[i],
      c = p[i < n - 1 ? i + 1 : closed ? 1 : n - 1],
      u = new T.Vector2(b[0] - a[0], b[1] - a[1]).normalize(),
      v = new T.Vector2(c[0] - b[0], c[1] - b[1]).normalize()
    if (!u.lengthSq()) u.copy(v)
    if (!v.lengthSq()) v.copy(u)
    const m = u.clone().add(v).normalize(),
      k = wide / 2 / Math.max(0.45, m.dot(u))
    left.push([b[0] - m.y * k, b[1] + m.x * k])
    right.push([b[0] + m.y * k, b[1] - m.x * k])
  }
  return closed ? {outline: right.slice(0, -1), holes: [left.slice(0, -1)]} : {outline: [...right, ...left.reverse()], holes: []}
}
/** Points every `step` along a line. */
function along(line, step) {
  const out = []
  let rest = step / 2
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1])
    while (rest <= l) {
      out.push([a[0] + ((b[0] - a[0]) * rest) / l, a[1] + ((b[1] - a[1]) * rest) / l])
      rest += step
    }
    rest -= l
  }
  return out
}
export function word(text, {size = 0.3, depth = 0.04, bevel = Math.min(0.01, depth * 0.3), gap = 0.1, fat = 1, step = 0.17} = {}) {
  const parts = [],
    bulbs = []
  let x = 0,
    k = 0
  for (const ch of text) {
    const [wide, ...strokes] = GLYPHS[ch]
    for (const [line, w, closed] of strokes) {
      const at = q => [(q[0] + x) * size, (q[1] - 0.5) * size],
        {outline, holes} = ribbon(line.map(at), w * size * fat, closed)
      parts.push(slab(outline, depth + 0.0012 * (k++ % 4), bevel, {holes})) // strokes that cross end at slightly different depths, so they do not flicker
      bulbs.push(...along(line, step).map(at))
    }
    x += wide + gap
  }
  const wide = (x - gap) * size,
    solid = join(parts)
  solid.translate(-wide / 2, 0, 0)
  // where two strokes meet, one bulb is enough
  const apart = bulbs.filter(([a, b], i) => !bulbs.slice(0, i).some(([c, d]) => Math.hypot(a - c, b - d) < Math.min(0.105, step * 0.8) * size))
  return {solid, wide, bulbs: apart.map(([a, b]) => [a - wide / 2, b])}
}
export const bend = (g, r) => warp(g.clone(), (x, y, z) => [(r + z) * Math.sin(x / r), y, (r + z) * Math.cos(x / r) - r])
