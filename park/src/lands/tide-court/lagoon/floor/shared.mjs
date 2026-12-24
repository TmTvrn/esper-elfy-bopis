// Looks that the ground and the post share (each look is one mesh), and small shapes of this piece.
import {T} from '../../../../style/pbr/kit.mjs'

export const CURB = {a: '#4c8090', b: '#2f5868', c: '#4c8090', rough: 0.35, k: [0], wear: 0, smooth: 60}
// dark and wet: the seal round a stone, the joints of the strip, what shows between the boards of the post
export const SEAL = {a: '#232b3f', b: '#151a28', c: '#232b3f', rough: 0.25, k: [0], wear: 0}
// pale and weathered: the stones, the sand in the porthole, the batten of the post
export const STONE = {a: '#c4b09c', b: '#66503f', c: '#dac8b6', wear: 0.35}
export const BEAD = {a: '#c4e4ec', b: '#8fb8c4', c: '#c4e4ec', rough: 0.08, k: [0], wear: 0}
const ring = a => ({a, b: a, c: a, rough: 0.2, k: [0], wear: 0})
export const RING = [ring('#90fff8'), ring('#80d8ff'), ring('#e0acff')]

/** Triangles from a list of corners. Faces turn up, away from the floor. */
export function sheet(tris) {
  const p = []
  for (const [a, b, c] of tris) {
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
    p.push(...a, ...(up > 0 ? b : c), ...(up > 0 ? c : b))
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3))
}
/** A flat band between two closed or open rows of [x, z], at height y. */
export function band(inner, outer, y) {
  const t = []
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, b, c, d] = [inner[i], inner[i + 1], outer[i + 1], outer[i]].map(([x, z]) => [x, y, z])
    t.push([a, b, c], [a, c, d])
  }
  return sheet(t)
}
/** The foot of the crew that lives here: three equal round toes side by side in a slight arc and nothing else, 16 by 8 cm, one closed
 *  outline [x, z]. Toes toward `head` (radians, 0 = away from you). */
export function print(cx, cz, head, n = 48) {
  const R = 0.0295,
    toes = [[-0.052, -0.008], [0, 0.008], [0.052, -0.008]],
    [c, q] = [Math.cos(head), Math.sin(head)]
  return Array.from({length: n + 1}, (_, i) => {
    const t = ((i % n) / n) * 2 * Math.PI,
      [dx, dz] = [Math.sin(t), Math.cos(t)]
    let r = 0
    for (const [x, f] of toes) {
      const along = x * dx + (f + 0.008) * dz,
        off = x * x + (f + 0.008) ** 2 - along * along
      if (off < R * R) r = Math.max(r, along + Math.sqrt(R * R - off))
    }
    const [x, f] = [r * dx, r * dz - 0.008]
    return [cx + x * c + f * q, cz + x * q - f * c]
  })
}
