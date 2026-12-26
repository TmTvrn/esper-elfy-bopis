// ROUGH: only the large shapes, in their right places. studio/scene/fossil-dig/brief.md says what it becomes.
import {Set3, T, slab, tube, PI} from '../../../style/pbr/kit.mjs'
import {BRASS, SLIDE, ROCK} from './looks.mjs'
export const ready = true
/** What a guest says hello to. The old figure was an instanced mesh with this name; the park looks for one (guest/touch/touch-finder.mjs). Keep it. */
export function greeter() {
  const m = new T.InstancedMesh(new T.BoxGeometry(1.32, 2.6, 2.66).translate(0, 1.3, 0), new T.MeshBasicMaterial({visible: false}), 1)
  m.setMatrixAt(0, new T.Matrix4().makeTranslation(2.8, 0, -6.2))
  m.name = 'fig_the_forgotten_dig'
  Object.assign(m.userData, {moving: true, level: '0'})
  return m
}
// [z, y] of the curl: outside from the tail round to the lip, inside back again
const OUT = [[-4.9, 0.02], [-7.2, 0.02], [-7.5, 0.8], [-7.48, 1.7], [-7.1, 2.3], [-6.5, 2.6], [-5.85, 2.5], [-5.45, 2.1], [-5.38, 1.6], [-5.5, 1.3]],
  IN = [[-5.72, 1.32], [-5.72, 1.75], [-6.0, 2.12], [-6.45, 2.22], [-6.9, 1.98], [-7.08, 1.5], [-6.98, 1.05], [-6.6, 0.65], [-6.1, 0.38], [-5.5, 0.2], [-4.92, 0.14]]
export function build() {
  const s = new Set3('forgotten')
  s.add('stone', slab([...OUT, ...IN], 1.26, 0.04), {at: [3.44, 0, 0], turn: [0, -PI / 2, 0], ...ROCK.plum})
  for (const x of [2.16, 3.4]) s.add('brass', tube(IN.map(([z, y]) => [x, y, z]), 0.05, {n: 8}), {smooth: 60, ...BRASS})
  s.add('steel', slab([...IN, ...IN.map(([z, y]) => [z, y]).reverse().map(([z, y], i) => { const [cz, cy] = [-6.35, 1.25], d = Math.hypot(z - cz, y - cy); return [z + ((cz - z) / d) * 0.03, y + ((cy - y) / d) * 0.03] })], 1.2, 0.004), {at: [3.4, 0, 0], turn: [0, -PI / 2, 0], smooth: 60, ...SLIDE, along: 'z'})
  s.own(greeter())
  return {group: s.finish()}
}
