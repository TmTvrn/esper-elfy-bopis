// Shapes and looks that the shelf and the basins of the washroom share.
import {T, V, turned, slab, TAU, PI} from '../../../../style/pbr/kit.mjs'

// one set of options is one mesh, so every color of the piece is named once, here
export const BLUE = {a: '#68798f', c: '#54657b', b: '#b79a74', k: [0], along: 'y', wear: 0.16}
export const TEAL = {a: '#67a8a2', c: '#538f91', b: '#c2a87c', k: [0], along: 'y', wear: 0.16}
export const DECK = {a: '#9bb0a4', c: '#829a93', b: '#cbb088', k: [0], along: 'z', wear: 0.4}
export const PALE = {a: '#d8a86c', b: '#8a6540', c: '#d3c5a8', along: 'z', wear: 0.3}
export const DAMP = {a: '#bd9358', b: '#66502e', c: '#7c976c', along: 'x', wear: 0.55}
export const STONE = {a: '#cbb594', b: '#7e6e5e', c: '#e6d6b8', wear: 0.45}
export const GOLD = {a: '#e8b260', b: '#704522'}
export const CORD = {a: '#dcb57e', b: '#806038', c: '#f4deb4'}
export const PANE = {a: '#d8fbff', k: [0.05], smooth: 50}
export const FLOAT = {a: '#1f9a8e', c: '#9df0e2', k: [0.72], smooth: 35}
export const DEEP = {a: '#2668a8', c: '#8fd0f0', k: [0.76], smooth: 35}
export const MIRROR = {a: '#ffffff', b: '#d5e6ea', rough: 0.05, wear: 0}
export const FOG = {a: '#d8e8ea', b: '#bfd2d6', rough: 0.55, wear: 0}
export const WARM = {a: '#ffb448', b: '#d08a2a', c: '#ffefc0', k: [3.4]}
export const PORT = {a: '#27a9cc', b: '#247f98', c: '#c8f8ff', k: [2.6]}
export const SOAP = {a: '#e6edc6', b: '#829a78', c: '#fbf6dc', k: [0]}
export const CREAM = {a: '#d9c3a0', b: '#9a8462', c: '#f3e3c4', k: [220, 1]}
export const WAVE = {a: '#3f72a6', b: '#2a4a72', c: '#8fb4cc', k: [220, 0.4]}
export const PLUM = {a: '#85629f', b: '#4c3766', c: '#bb98de', k: [220, 1]}
export const MAT = {a: '#4fa89a', b: '#2f6e66', c: '#8ccfbd', k: [120, 1]}

/** A flat outline [[z, y], …] in the room, thick along x from x0 to x0 + wide. */
export const across = (outline, wide, bevel = 0.01) => {
  const g = slab(outline.map(([z, y]) => [-z, y]), wide, bevel)
  g.rotateY(PI / 2)
  return g
}
const soup = pos => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
/** A four-cornered face that looks toward `out`. */
function quad(pos, a, b, c, d, out) {
  const n = b.clone().sub(a).cross(c.clone().sub(a)).add(c.clone().sub(a).cross(d.clone().sub(a)))
  const list = n.dot(out) >= 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]
  for (const p of list) pos.push(p.x, p.y, p.z)
}
/**
 * A towel folded over a rail that runs along x. It hangs `front` below the rail toward you and `back` behind it.
 * Returns the cloth and on(u, down, lift): a point on the front face, u 0..1 across, down in meters under the rail.
 */
export function drape({x, y, z, wide, front, back, r = 0.03, t = 0.022, fold = 0.014, lean = 0, seed = 1}) {
  const NU = 10,
    path = []
  for (let i = 0; i <= 4; i++) path.push({z: -r, y: -back + (back * i) / 4, nz: -1, ny: 0, hang: back * (1 - i / 4)})
  for (let i = 1; i < 6; i++) {
    const a = PI - (i / 6) * PI
    path.push({z: r * Math.cos(a), y: r * Math.sin(a), nz: Math.cos(a), ny: Math.sin(a), hang: 0})
  }
  for (let i = 0; i <= 7; i++) path.push({z: r, y: (-front * i) / 7, nz: 1, ny: 0, hang: (front * i) / 7})
  const wave = (u, h) => fold * Math.min(1, h * 4) * (Math.sin(u * 9 + seed) + 0.5 * Math.sin(u * 19 + seed * 3))
  const at = (u, p, side) =>
    V(
      x + (u - 0.5) * wide * (1 + 0.05 * p.hang) + lean * p.hang,
      y + p.y + p.ny * side * t * 0.5 - (p.hang > 0.01 ? (u - 0.5) * lean * 0.5 : 0),
      z + p.z + p.nz * side * t * 0.5 + wave(u, p.hang),
    )
  const pos = []
  for (let i = 0; i < path.length - 1; i++) {
    const [p, q] = [path[i], path[i + 1]],
      n = V(0, p.ny + q.ny, p.nz + q.nz)
    for (let j = 0; j < NU; j++) {
      const [u, v] = [j / NU, (j + 1) / NU]
      quad(pos, at(u, p, 1), at(v, p, 1), at(v, q, 1), at(u, q, 1), n)
      quad(pos, at(u, p, -1), at(v, p, -1), at(v, q, -1), at(u, q, -1), n.clone().negate())
    }
    for (const [u, s] of [[0, -1], [1, 1]]) quad(pos, at(u, p, -1), at(u, p, 1), at(u, q, 1), at(u, q, -1), V(s, 0, 0))
  }
  for (const p of [path[0], path.at(-1)]) for (let j = 0; j < NU; j++) quad(pos, at(j / NU, p, -1), at((j + 1) / NU, p, -1), at((j + 1) / NU, p, 1), at(j / NU, p, 1), V(0, -1, 0))
  const on = (u, down, lift = 0.0025) => at(u, {z: r, y: -down, nz: 1, ny: 0, hang: down}, 1).add(V(0, 0, lift))
  return {cloth: soup(pos), on}
}
/** A flat band along points, facing +z: strokes, stripes, spirals. up: the way it faces. */
export function ribbon(points, wide, up = [0, 0, 1]) {
  const P = points.map(p => (p.isVector3 ? p : V(p))),
    n = V(up),
    pos = [],
    side = P.map((p, i) =>
      n.clone().cross(P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)])).normalize().multiplyScalar(wide / 2),
    )
  for (let i = 0; i < P.length - 1; i++)
    quad(pos, P[i].clone().sub(side[i]), P[i + 1].clone().sub(side[i + 1]), P[i + 1].clone().add(side[i + 1]), P[i].clone().add(side[i]), n)
  return soup(pos)
}
/** The blue wave of the towels, two swells and a line under them. put(u, v) gives the point on the cloth: u across, v up in meters. */
export function waves(put, {swells = 3, high = 0.022, wide = 0.014} = {}) {
  const line = (lift, amp) =>
    Array.from({length: swells * 8 + 1}, (_, i) => {
      const u = 0.03 + (0.94 * i) / (swells * 8)
      return put(u, lift + amp * Math.abs(Math.sin((i / 8) * PI)) ** 0.7)
    })
  return [ribbon(line(0, high), wide), ribbon(line(-wide * 1.7, high * 0.25), wide * 0.55)]
}
/** A bolt or knob: a low six-sided dome that faces +y until turned. */
export const stud = (r, h = r * 0.8, n = 6) => turned([[r, 0], [r, h * 0.4], [r * 0.6, h], [0, h]], n)
export {TAU, PI}
