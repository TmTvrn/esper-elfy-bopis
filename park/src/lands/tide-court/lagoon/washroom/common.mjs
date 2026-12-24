// Shapes and looks that the shelf and the basins of the washroom share.
import {T, V, turned, slab, TAU, PI} from '../../../../style/pbr/kit.mjs'

// one set of options is one mesh, so every color of the piece is named once, here
export const BLUE = {a: '#4c596e', c: '#3e495d', b: '#a89070', k: [0], along: 'y', wear: 0.2}
export const TEAL = {a: '#3f7f7e', c: '#336b70', b: '#b09468', k: [0], along: 'y', wear: 0.2}
export const DECK = {a: '#7d8f88', c: '#667a76', b: '#bda277', k: [0], along: 'z', wear: 0.4}
export const PALE = {a: '#b98a58', b: '#6d4c30', c: '#bcae92', along: 'z', wear: 0.35}
export const DARK = {a: '#2c4a52', c: '#233d45', b: '#7d6a50', k: [0.14], along: 'y', wear: 0.15}
export const FOOT = {a: '#76893a', b: '#27301d', c: '#8a6a44', k: [0.07, 0.6]}
export const STONE = {a: '#a38a70', b: '#55463c', c: '#c4ab8a', wear: 0.45}
export const GOLD = {a: '#b87a30', b: '#3c220e'}
export const CORD = {a: '#b8905c', b: '#634628', c: '#d8bc8c'}
export const PANE = {a: '#d8fbff', k: [0.05], smooth: 50}
export const FLOAT = {a: '#2f9c8a', c: '#9df0e2', k: [0.78], smooth: 35}
export const DEEP = {a: '#27628c', c: '#8fd0f0', k: [0.82], smooth: 35}
export const AMBER = {a: '#c08a5a', b: '#7a4a30', c: '#ecd2ac', k: [0]}
export const MIRROR = {a: '#5f7785', b: '#3c505e', rough: 0.05, wear: 0}
export const GLINT = {a: '#8fa3ae', b: '#6c808c', rough: 0.3, wear: 0}
export const FOG = {a: '#9fb4bd', b: '#86a0ab', rough: 0.55, wear: 0}
export const WARM = {a: '#ff9a14', b: '#c0600a', c: '#ffc02e', k: [1.6]}
export const PORT = {a: '#1590b4', b: '#0c5672', c: '#8fe6f4', k: [0], rough: 0.25, wear: 0}
export const SOAP = {a: '#b9c9a4', b: '#71886a', c: '#e8e4c4', k: [0]}
export const CREAM = {a: '#b99f7c', b: '#7c6647', c: '#d8c4a0', k: [220, 1]}
export const WAVE = {a: '#3f6f9c', b: '#2a4a72', c: '#7fa4c0', k: [220, 0.4]}
export const PLUM = {a: '#75588f', b: '#46325c', c: '#a88cc4', k: [220, 1]}
export const MAT = {a: '#4f9c92', b: '#2f6e66', c: '#8ccfbd', k: [120, 1]}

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
/** The blue border of the towels: one unbroken wave between two straight lines, a ring in every second swell. put(u, v): u across, v up in meters. */
export function border(put, {swells = 4, high = 0.04, wide = 0.02} = {}) {
  const N = swells * 12,
    line = (w, f) => ribbon(Array.from({length: N + 1}, (_, i) => put(0.03 + (0.94 * i) / N, f(i / N))), w)
  const out = [line(wide, t => high * 0.5 * Math.sin(t * swells * TAU))]
  for (const e of [-1, 1]) out.push(line(wide * 0.45, () => e * (high * 0.5 + wide * 1.15)))
  for (let k = 0; k < swells; k += 2) {
    const u = 0.03 + (0.94 * (k + 0.75)) / swells
    out.push(ribbon(Array.from({length: 9}, (_, i) => put(u + (0.2 / swells) * Math.cos((i / 8) * TAU), high * 0.08 + high * 0.28 * Math.sin((i / 8) * TAU))), wide * 0.4))
  }
  return out
}
/** A bolt or knob: a low six-sided dome that faces +y until turned. */
export const stud = (r, h = r * 0.8, n = 6) => turned([[r, 0], [r, h * 0.4], [r * 0.6, h], [0, h]], n)
export {TAU, PI}
