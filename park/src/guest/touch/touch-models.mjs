// Small parts for what happens on a touch, built like any prop: front is -z in the builder, +z in the scene. Each is built once.
import * as T from 'three'
import {builder, solid, lit, glass} from '../../core/prop-kit.mjs'

const made = new Map()

export function part(key, build) {
  if (!made.has(key)) {
    const b = builder()
    build(b)
    made.set(key, b.done(false))
  }
  const g = new T.Group(),
    geo = made.get(key),
    white = new T.Color('#ffffff')
  for (const [kind, mat] of [['solid', solid], ['glow', lit], ['glass', glass]])
    if (geo[kind]) {
      const im = new T.InstancedMesh(geo[kind], mat, 1)
      im.setMatrixAt(0, new T.Matrix4())
      im.setColorAt(0, white)
      im.frustumCulled = false
      g.add(im)
    }
  return g
}
export const at = (o, x, y, z) => (o.position.set(x, y, z), o)
export const P = ['#ff8f6b', '#ffd166', '#6fd6c4', '#9b7ede', '#f06ca8', '#8ccf5c', '#79b8ff', '#fff1cc'],
  INK = '#2b2740',
  WATER = '#8fe4f5'
export const drop = (b, r, c, o = {}) => b.ball(r, 0, 0, 0, {c, detail: 0, ...o})
export const creature = () =>
  part('creature', b => {
    b.ball(0.085, 0, 0, 0, {c: P[3], detail: 1, s: [1, 0.85, 0.9]})
    for (const [x, y] of [[-0.052, 0.085], [0, 0.115], [0.052, 0.085]]) {
      b.bar([[x * 0.5, 0.04, 0], [x, y, -0.02]], 0.008, {c: P[3], n: 4, seg: 3})
      b.ball(0.024, x, y, -0.022, {c: '#fff8e8', detail: 1})
      b.ball(0.011, x, y, -0.043, {c: INK, detail: 0})
    }
    b.ball(0.014, 0, 0.005, -0.082, {c: INK, detail: 0, s: [1.6, 0.6, 0.6]})
    for (const s of [-1, 1]) b.ball(0.03, s * 0.065, -0.035, -0.04, {c: P[4], detail: 0})
  })
