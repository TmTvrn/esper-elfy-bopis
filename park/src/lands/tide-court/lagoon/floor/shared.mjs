// Looks that the ground and the post share (each look is one mesh), and small shapes of this piece.
import {T} from '../../../../style/pbr/kit.mjs'

export const CURB = {a: '#4c8090', b: '#2f5868', c: '#4c8090', rough: 0.35, k: [0], wear: 0, smooth: 60}
// dark and wet: the seal round a stone, the joints of the strip, what shows between the boards of the post
export const SEAL = {a: '#232b3f', b: '#151a28', c: '#232b3f', rough: 0.25, k: [0], wear: 0}
// pale and weathered: the stones, the sand in the porthole, the batten of the post
export const STONE = {a: '#c4b09c', b: '#66503f', c: '#dac8b6', wear: 0.35}
export const BEAD = {a: '#d8f4fc', b: '#9cc8d8', c: '#f0fcff', rough: 0.06, k: [0], wear: 0}
const ring = (a, b = a, c = a, rough = 0.2) => ({a, b, c, rough, k: [0], wear: 0})
export const RING = [
  ring('#b8fffc', '#8af2ee', '#ebffff', 0.16), // pale turquoise core
  ring('#3ca2be', '#22728e', '#68cce0', 0.22), // darker turquoise edge
  ring('#9864cc', '#522c84', '#e0b8ff', 0.12), // rich wet violet: outer ring, puddle & chips
]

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
/** The foot of the crew that lives here: three joined elongated toes, no pad, 16 cm long, one closed outline [x, z].
 *  Toes toward `head` (radians, 0 = away from you). */
export function print(cx, cz, head, n = 42) {
  // Three overlapping elongated oval toes joined at the base, total length ~16 cm, no heel pad
  const toes = [
    [-0.031, -0.008, 0.022, 0.068],
    [0, 0.006, 0.023, 0.074],
    [0.031, -0.008, 0.022, 0.068],
  ]
  const [c, q] = [Math.cos(head), Math.sin(head)],
    oy = -0.02
  return Array.from({length: n + 1}, (_, i) => {
    const t = ((i % n) / n) * 2 * Math.PI,
      [dx, dz] = [Math.sin(t), Math.cos(t)]
    let r = 0
    for (const [tx, tf, rx, rf] of toes) {
      const ox = -tx,
        of = oy - tf,
        A = (dx / rx) ** 2 + (dz / rf) ** 2,
        B = 2 * ((ox * dx) / (rx * rx) + (of * dz) / (rf * rf)),
        C = (ox / rx) ** 2 + (of / rf) ** 2 - 1,
        D = B * B - 4 * A * C
      if (D > 0) {
        const hit = (-B + Math.sqrt(D)) / (2 * A)
        if (hit > r) r = hit
      }
    }
    const [x, f] = [r * dx, oy + r * dz]
    return [cx + x * c + f * q, cz + x * q - f * c]
  })
}
