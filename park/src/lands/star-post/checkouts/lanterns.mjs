// The lantern of the Star Post. One shape for the walls and for the ceiling, so that all of them are of one make: six panes that lean outward,
// brass bars on the corners, a stepped hood with a hook, and a drop below.
import {T, turned, tube, ring, PI} from '../../../style/pbr/kit.mjs'
import {DARK_GOLD} from './looks.mjs'

// So close to the flame brass would shine white, so it is older and darker here than on the signs.
const GOLD = {...DARK_GOLD, a: '#94662c', b: '#3a2410', rough: 0.17, wear: 0.3},
  HOODS = {...DARK_GOLD, a: '#5a4030', b: '#20160f'},
  BULB = {a: '#ff8e2c', b: '#c8641c', c: '#ffdc94', k: [1.25]}

const hex = (r, y, k) => [r * Math.sin((k * PI) / 3), y, r * Math.cos((k * PI) / 3)]
const PANES = [[0.17, 0.255], [0.205, 0.3], [0.245, 0.585], [0.225, 0.615]],
  FOOT = turned([[0, 0.0], [0.03, 0.02], [0.04, 0.05], [0.022, 0.085], [0.05, 0.11], [0.12, 0.15], [0.15, 0.185], [0.15, 0.205]], 8),
  SEAT = turned([[0.13, 0.19], [0.225, 0.2], [0.232, 0.215], [0.232, 0.245], [0.2, 0.265], [0.1, 0.265]], 6),
  RIM = turned([[0.2, 0.595], [0.285, 0.6], [0.295, 0.615], [0.295, 0.645], [0.27, 0.66]], 6),
  HOOD = turned([[0.275, 0.655], [0.235, 0.7], [0.17, 0.745], [0.125, 0.8], [0.122, 0.815]], 6),
  CAP = turned([[0.1, 0.81], [0.135, 0.815], [0.135, 0.84], [0.075, 0.87], [0.04, 0.885], [0.052, 0.905], [0.036, 0.93], [0, 0.935]], 8)
/** at: the middle of its light. size: the height without the hook, in meters. */
export function lantern(s, at, size = 0.5, {turn = 0, into, lit = BULB, hook = true} = {}) {
  const m = new T.Matrix4().makeRotationY(turn).scale(new T.Vector3(size * 0.88, size, size * 0.88)).setPosition(at[0], at[1] - 0.43 * size, at[2]),
    o = {matrix: m, into}
  s.add('lamp', turned(PANES, 6), {...o, ...lit, smooth: 75})
  for (let k = 0; k < 6; k++) s.add('brass', tube([hex(0.2, 0.25, k), hex(0.258, 0.62, k)], 0.017, {n: 4, straight: true}), {...o, ...GOLD})
  for (const y of [0.505]) s.add('brass', turned([[0.236, y], [0.25, y + 0.005], [0.252, y + 0.02], [0.24, y + 0.026]], 6), {...o, ...GOLD})
  s.add('brass', SEAT, {...o, ...GOLD}).add('brass', RIM, {...o, ...GOLD})
  s.add('brass', FOOT, {...o, ...GOLD, smooth: 40}).add('brass', CAP, {...o, ...GOLD, smooth: 40})
  s.add('brass', HOOD, {...o, ...HOODS})
  if (hook) s.add('brass', ring(0.06, 0.016, {n: 12, m: 5}), {...o, at: [0, 0.99, 0], ...GOLD, smooth: 60})
  return s
}
/** Where the hook of such a lantern hangs. */
export const top = (at, size) => [at[0], at[1] + 0.62 * size, at[2]]
