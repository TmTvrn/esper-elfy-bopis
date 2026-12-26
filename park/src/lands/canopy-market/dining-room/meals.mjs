// What stands on the eighteen tables.
import {Set3, tube} from '../../../style/pbr/kit.mjs'
import {RICH} from './looks.mjs'
import {BAYS, SIDE, DESK, some} from './parts.mjs'
import {burger, shake, fries, cake, stand, plate, buns, sugar, napkin, lotus} from './food.mjs'

export const ready = true
export function build() {
  const s = new Set3('meals')
  const set = (what, x, z, {y = 0, turn = 0, size = 1} = {}, ...more) => {
    what((m, g, o = {}) => s.add(m, turn ? rotated(g, o) : g, turn ? {...o, at: [x, DESK + y, z], turn: [0, turn, 0], size} : {...o, at: (o.at ?? [0, 0, 0]).map((v, i) => v * size + [x, DESK + y, z][i]), size}), ...more)
  }
  // the two tables at the entrance
  set(stand, 1.98, -1.86, {size: 1.1}); set(cake, 1.98, -1.86, {y: 0.1, size: 1.08}, 2); set(napkin, 1.5, -1.9, {turn: 0.5}); set(fork, 1.66, -1.72, {turn: 0.3})
  set(plate, 1.86, 1.92, {size: 1.15}); set(burger, 1.86, 1.92, {y: 0.013, size: 1.32}); set(fries, 2.13, 1.76, {turn: -1.9, size: 1.3}); set(shake, 1.98, 2.2, {size: 1.2}); set(sugar, 1.44, 1.8, {turn: -2.0, size: 1.2}); set(napkin, 1.5, 2.2, {turn: 0.35, size: 1.1}); set(fork, 1.2, 2.2, {turn: 1.4})
  BAYS.forEach((x, i) => { if (i) for (const e of [-1, 1]) {
    const z = e * SIDE, q = some(i, e + 60), p = some(i, e + 61)
    set(lotus, x + 0.02, z, {size: 1.25})
    if (i > 5 && q > 0.5) return
    set(plate, x + 0.42, z + 0.17 * (q > 0.5 ? 1 : -1)); set(q > 0.6 ? cake : q > 0.3 ? buns : burger, x + 0.42, z + 0.17 * (q > 0.5 ? 1 : -1), {y: 0.012, size: 0.85}, 1)
    if (i < 6) { set(shake, x - 0.22, z + 0.14 * (p > 0.5 ? 1 : -1), {size: 0.95}); set(plate, x - 0.45, z - 0.17 * (p > 0.5 ? 1 : -1)); set(napkin, x + 0.28, z - 0.2 * (q > 0.5 ? 1 : -1), {turn: p * 3}, true) }
    if (i < 4) set(fries, x - 0.46, z - 0.17 * (p > 0.5 ? 1 : -1), {turn: -1.5, y: 0.01, size: 0.8})
  } })
  return {group: s.finish()}
}
/** Moves a shape to its place before the whole thing is turned. */
function rotated(g, o) {
  const h = g.clone()
  h.userData = g.userData
  if (o.turn) h.rotateZ(o.turn[2]).rotateX(o.turn[0]).rotateY(o.turn[1])
  return o.at ? h.translate(...o.at) : h
}
function fork(put) {
  put('brass', tube([[0, 0.004, 0.09], [0, 0.008, 0], [0, 0.004, -0.05]], 0.004, {n: 5}), {smooth: 50, ...RICH})
  for (const x of [-0.009, 0, 0.009]) put('brass', tube([[0, 0.004, -0.05], [x, 0.004, -0.062], [x, 0.009, -0.1]], 0.0026, {n: 4}), {smooth: 50, ...RICH})
}
