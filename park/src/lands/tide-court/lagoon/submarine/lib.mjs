// Small helpers and the one list of materials of the piece: a material with the same options is one mesh.
import {T, turned, PI} from '../../../../style/pbr/kit.mjs'

export const BRASS = ['brass', {smooth: 38}]
export const CAGE = ['brass', {a: '#8a5524', b: '#3a1c0c', smooth: 38}]
export const RED = ['enamel', {a: '#ee4010', c: '#ae2408', wear: 0.16}]
export const RED2 = ['enamel', {a: '#da350c', c: '#9c1e08', wear: 0.2}]
export const SKIN = ['skin', {a: '#7fa51c', b: '#4d7414', c: '#cfd94c', smooth: 55}]
export const WHITE = ['vinyl', {a: '#fdf7e8', smooth: 60}]
export const BLACK = ['vinyl', {a: '#2a2140', smooth: 60}]
export const CREAM = ['cloth', {a: '#e4dcbc', b: '#a59a78', smooth: 50, wear: 0.2}]
export const SEA = ['cloth', {a: '#4fa49c', b: '#2f7072', c: '#a8ddd2', k: [240, 0.5], smooth: 50}]
export const ORANGE = ['cloth', {a: '#e2702c', b: '#9a4418', c: '#ffb060', k: [240, 0.4], smooth: 50}]
export const CRIMSON = ['cloth', {a: '#cc2410', b: '#7c1208', c: '#f26a40', k: [240, 0.4], smooth: 50}]
export const LAMP = ['lamp', {a: '#ff9a14', c: '#ffe27a', k: [2.1], smooth: 60}]
export const STEP = ['paintedWood', {a: '#c04a30', c: '#a03824', b: '#c99a6a', k: [0], wear: 0.55}]
export const DEEP = ['ceramic', {a: '#1c559a', b: '#0b2250', c: '#5aa8e0', smooth: 50}]
export const PANE = ['glass', {a: '#3f8fd8', b: '#1c4f9a', k: [0.14], smooth: 60}]

/** Adds a shape in the frame M, with a material from the list above. */
export const put = (s, M, [material, look], geometry, o = {}) => s.add(material, geometry, {...look, ...o, matrix: M})
/** A frame at pos whose +z looks out: yaw from the guest's side toward +x, pitch upward, in degrees. */
export const frame = (pos, yaw = 0, pitch = 0, roll = 0) => new T.Matrix4().compose(new T.Vector3(...pos), new T.Quaternion().setFromEuler(new T.Euler((-pitch * PI) / 180, (yaw * PI) / 180, (roll * PI) / 180, 'YXZ')), new T.Vector3(1, 1, 1))
export const AXIS = [PI / 2, 0, 0] // lays a turned shape so that it grows toward +z
export const rivet = r => turned([[r, -r * 0.3], [r * 0.9, r * 0.45], [0, r]], 6)
/** A closed surface from fn(u 0..1 around, v 0..1 from the bottom to the top). */
export function blob(nu, nv, fn) {
  const pos = [],
    P = (i, j) => fn((i % nu) / nu, j / nv)
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const [a, b, c, d] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]
      if (j > 0) pos.push(...a, ...b, ...c)
      if (j < nv - 1) pos.push(...a, ...c, ...d)
    }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
