// ROUGH: only the large shapes, in their right places. studio/scene/fossil-dig/brief.md says what it becomes.
import {Set3, hull, ring, tube, turned, T} from '../../../style/pbr/kit.mjs'
import {BONE, MARROW_BONE, BRASS, MARROW, onSkull} from './looks.mjs'
export const ready = true
/** Puts a shape made in the skull's own frame (u, v, d) into the room. */
export const skullFrame = () => {
  const o = onSkull(0, 0, 0),
    [u, v, d] = [onSkull(1, 0, 0), onSkull(0, 1, 0), onSkull(0, 0, 1)].map(p => p.map((c, i) => c - o[i]))
  return new T.Matrix4().set(u[0], v[0], -d[0], o[0], u[1], v[1], -d[1], o[1], u[2], v[2], -d[2], o[2], 0, 0, 0, 1) // local x right, y up, z out of the face
}
export function build() {
  const s = new Set3('skull'),
    matrix = skullFrame()
  s.add('stone', hull([[-0.7, 0.05, 0.1], [0.7, 0.05, 0.1], [-0.55, -0.12, 0.28], [0.55, -0.12, 0.28], [-0.3, 0.5, 0.0], [0.3, 0.5, 0], [-0.72, 0.3, -0.1], [0.72, 0.3, -0.1], [0.6, 0, -0.5], [-0.6, 0, -0.5], [0, 0.42, -0.6]]), {matrix, ...BONE})
  for (const x of [-0.477, 0, 0.477]) s.add('stone', ring(x ? 0.24 : 0.16, 0.055, {n: 18, m: 7}), {matrix: matrix.clone().multiply(new T.Matrix4().makeTranslation(x, x ? 0.22 : 0.38, 0.2)), smooth: 50, ...MARROW_BONE}) // ringed eye sockets, three of them
  s.add('stone', tube([[-0.73, -0.06, 0.05], [-0.6, -0.36, 0.14], [0, -0.42, 0.26], [0.6, -0.36, 0.14], [0.73, -0.06, 0.05]], 0.075, {n: 8}), {matrix, smooth: 60, ...BONE})
  for (const e of [-1, 1]) {
    s.add('stone', tube([[e * 0.6, -0.35, 0.1], [e * 0.44, -0.516, 0.14], [e * 0.08, -0.69, 0.18]], k => 0.1 - 0.08 * k, {n: 7}), {matrix, smooth: 60, ...BONE})
    s.add('stone', hull([[0.65, -0.08, 0], [1.51, 0.31, -0.2], [1.26, -0.255, -0.1], [0.69, -0.15, 0], [0.65, -0.08, 0.1], [1.51, 0.31, -0.1], [1.26, -0.255, 0], [0.69, -0.15, 0.1]].map(([a, b, c]) => [e * a, b, c])), {matrix, ...BONE})
    for (const [a, b, c] of [[0.729, -0.066, 0.12], [0.607, -0.351, 0.17]]) s.add('brass', turned([[0.09, -0.04], [0.09, 0.02], [0.05, 0.04], [0, 0.045]], 12), {matrix: matrix.clone().multiply(new T.Matrix4().makeTranslation(e * a, b, c)).multiply(new T.Matrix4().makeRotationX(Math.PI / 2)), ...BRASS})
  }
  return {group: s.finish()}
}
