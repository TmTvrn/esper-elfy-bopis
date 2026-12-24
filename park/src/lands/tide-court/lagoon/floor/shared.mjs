// Looks that the ground and the post share (each look is one mesh), and small shapes of this piece.
import {T} from '../../../../style/pbr/kit.mjs'

export const CURB = {a: '#5f9dab', b: '#2f6577', c: '#b9dcdc', rough: 0.2, k: [0]}
export const TEAL = {a: '#2f7f78', b: '#154a52', c: '#8fd0c4', rough: 0.1, k: [0], wear: 0.2, smooth: 60}
export const BEAD = {a: '#bfe4ea', b: '#6fa8bc', c: '#ffffff', rough: 0.08, k: [0], wear: 0}
const ring = a => ({a, b: a, c: '#d8fbf6', rough: 0.2, k: [0], wear: 0})
export const RING = [ring('#76f4ec'), ring('#66ccf4'), ring('#d29aee')]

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
/** The foot of the crew that lives here: a soft pad and three round toes, each apart. Four closed outlines [x, z], `long` meters in all,
 *  toes toward `head` (radians, 0 = away from you). */
export function print(cx, cz, long, head, n = 16) {
  const [c, q] = [Math.cos(head), Math.sin(head)],
    blob = (bx, bf, rx, rf) =>
      Array.from({length: n + 1}, (_, i) => {
        const t = ((i % n) / n) * 2 * Math.PI,
          x = bx + rx * long * Math.sin(t),
          f = bf + rf * long * Math.cos(t)
        return [cx + x * c + f * q, cz + x * q - f * c]
      })
  return [blob(0, -0.19 * long, 0.27, 0.25), ...[-0.8, 0, 0.8].map(a => blob(Math.sin(a) * 0.4 * long, -0.08 * long + Math.cos(a) * 0.4 * long, 0.135, 0.155))]
}
