// ROUGH from the planner: the head of the goo monster in its true place, turned 27 degrees toward the way in, and its shoulder.
import {Set3, block, hull, ball} from '../../../style/pbr/kit.mjs'
import {HIDE, HIDE_DEEP, CLAW, GOO, BULB} from './looks.mjs'
export const ready = true
/** The head's own frame: 0 is between the eyes on its face, x to the right in the picture, y up, z out of the face. */
export const HEAD = {at: [-5.3, 3.75, -4.75], turn: [0, 0.47, 0]}
export function build() {
  const s = new Set3('monster')
  const g = new Set3('head')
  g.add('skin', hull([[-1.0, 0.7, -0.4], [1.0, 0.7, -0.4], [-1.15, -0.5, -0.4], [1.15, -0.5, -0.4], [-0.75, -1.2, -0.3], [0.75, -1.2, -0.3], [0, 1.45, -0.5], [-0.5, 0.8, 0], [0.5, 0.8, 0], [-0.7, -0.9, 0.15], [0.7, -0.9, 0.15], [0, 0.2, 0.15], [-0.8, 0, -1.8], [0.8, 0, -1.8]]), HIDE)
  for (const e of [-1, 1]) {
    g.add('skin', hull([[0.1 * e, 0.22, 0.1], [0.12 * e, 0.02, 0.38], [1.0 * e, 0.75, 0.0], [1.05 * e, 0.45, 0.1], [0.5 * e, 0.6, 0.0], [0.6 * e, 0.22, 0.4], [0.2 * e, 0.4, 0.3]]), HIDE)
    g.add('lamp', ball(0.17, 1), {at: [0.42 * e, 0.0, 0.2], size: [1.2, 0.75, 0.6], turn: [0, 0, 0.35 * e], ...BULB, a: '#ff6a18'})
    g.add('skin', hull([[0.5 * e, -0.2, 0.25], [1.35 * e, -0.05, 0], [1.1 * e, -0.55, 0], [0.55 * e, -0.5, 0.35], [0.9 * e, -0.2, 0.3]]), HIDE)
    for (let i = 0; i < 4; i++) for (const up of [0, 1])
      g.add('brass', block(0.15, 0.17, 0.12, 0.03), {at: [e * (0.09 + i * 0.18), up ? -0.55 + 0.03 * i : -0.86 + 0.01 * i, 0.34 - 0.03 * i], ...CLAW})
  }
  g.add('skin', block(0.5, 0.24, 0.3, 0.08), {at: [0, -0.24, 0.35], ...HIDE})
  g.add('skin', block(1.5, 0.52, 0.2, 0.08), {at: [0, -0.7, 0.16], ...HIDE_DEEP, a: '#12030c'})
  g.add('skin', block(1.5, 0.22, 0.34, 0.08), {at: [0, -1.1, 0.2], ...HIDE})
  const h = g.finish()
  h.position.set(...HEAD.at)
  h.rotation.set(...HEAD.turn)
  s.own(h)
  s.add('skin', hull([[-7.4, 1.4, -8.8], [-7.4, 4.6, -8.6], [-5.0, 1.8, -8.4], [-5.0, 4.1, -8.2], [-5.6, 5.0, -7.6], [-5.0, 2.2, -6.4], [-6.9, 3.2, -6.0], [-5.2, 1.5, -6.2], [-7.0, 1.5, -6.2]]), HIDE_DEEP)
  s.add('goo', hull([[-5.3, 2.75, -4.35], [-4.6, 2.75, -4.7], [-5.2, 2.6, -4.2], [-4.6, 2.6, -4.5], [-4.95, 1.4, -4.3], [-4.8, 1.4, -4.4], [-5.0, 2.0, -4.2]]), GOO)
  return {group: s.finish()}
}
