// Small helpers and the one list of materials of the piece: a material with the same options is one mesh.
import {T, turned, PI} from '../../../../style/pbr/kit.mjs'

export const BRASS = ['brass', {smooth: 38}]
export const CAGE = ['brass', {a: '#8a5524', b: '#3a1c0c', smooth: 38}]
export const RED = ['enamel', {a: '#d01e20', c: '#8c1216', wear: 0.16}]
export const RED2 = ['enamel', {a: '#c41a1c', c: '#820f14', wear: 0.2}]
export const SKIN = ['skin', {a: '#7fa51c', b: '#4d7414', c: '#cfd94c', smooth: 55}]
export const EYE = ['eye', {a: '#fbf6ea', smooth: 60}]
export const PUPIL = ['eye', {a: '#2a2140', smooth: 60}]
export const WHITE = ['vinyl', {a: '#fdf7e8', smooth: 60}]
export const CREAM = ['cloth', {a: '#d8cfae', b: '#a59a78', smooth: 50, wear: 0.2}]
export const SEA = ['cloth', {a: '#3f8581', b: '#24575a', c: '#8fc8c0', k: [240, 0.5], smooth: 50}]
export const ORANGE = ['cloth', {a: '#d9682c', b: '#9a4418', c: '#ffb060', k: [240, 0.4], smooth: 50}]
export const CRIMSON = ['cloth', {a: '#b51d26', b: '#74101c', c: '#e0505a', k: [240, 0.4], smooth: 50}]
// the panes, from the dark edge to the lighter middle
export const PANES = ['#0b2250', '#1b4480', '#2f6fb0'].map(a => ['ceramic', {a, b: '#0b2250', c: a, k: [0], rough: 0.08, wear: 0, smooth: 50}])
export const LAMP = ['lamp', {a: '#ffb400', c: '#ffe04a', k: [1.2], smooth: 60}]
export const STEP = ['paintedWood', {a: '#bc4632', c: '#8e3222', b: '#c99a6a', k: [0], wear: 0.25}]
export const MOSS = ['moss', {a: '#66763a', b: '#3c3820', c: '#8a7a4a', k: [0.1, 0.62]}]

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
