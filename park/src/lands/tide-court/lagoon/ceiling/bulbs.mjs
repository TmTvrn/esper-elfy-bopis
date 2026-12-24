// Three hanging bulbs: a collar, a rod, a ribbed brass cap, a pear of glass around its bright core.
import {turned, ring} from '../../../../style/pbr/kit.mjs'
import {bolt, block} from './shapes.mjs'

const BRASS = {a: '#b87a38', b: '#35190a', smooth: 40}
const SMALL = {k: 3.5, a: '#ffc46a', clear: 0.06}
/** at: middle of the glass. h: height of the glass. top: where the rod is fixed. */
function bulb(s, [x, y, z], h, top, {k = 1.5, a = '#ffb24a', clear = 0.16} = {}) {
  const w = h * 0.78, foot = y - h / 2, neck = y + h / 2
  const pear = (k, lift) => [[0, 0], [0.22, 0.02], [0.4, 0.1], [0.5, 0.27], [0.49, 0.42], [0.41, 0.58], [0.28, 0.74], [0.19, 0.87], [0.17, 1]].map(([r, v]) => [r * w * k, lift + v * h * k])
  s.add('lamp', turned(pear(0.86, h * 0.07), 11), {at: [x, foot, z], k: [k], a, b: '#d98428', c: '#fff0c4', smooth: 60})
  s.add('glass', turned(pear(1, 0), 11), {at: [x, foot, z], a: '#ffe9bc', b: '#d9a860', c: '#fffaf0', k: [clear], smooth: 60})
  const r = w * 0.2, c = h * 0.36
  s.add('brass', turned([[r * 0.92, -0.008], [r * 1.22, 0], [r * 1.22, c * 0.16], [r, c * 0.2], [r * 0.96, c * 0.62], [r * 1.05, c * 0.68], [r * 0.62, c * 0.96], [r * 0.3, c], [0, c * 1.02]], 10), {at: [x, neck - 0.008, z], ...BRASS})
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    s.add('brass', block(0.007, c * 0.4, 0.007, 0.002), {at: [x + Math.sin(a) * r * 0.98, neck - 0.008 + c * 0.41, z + Math.cos(a) * r * 0.98], turn: [0, a, 0], ...BRASS})
  }
  const from = neck + c - 0.012, long = top - from
  s.add('brass', turned([[0.009, 0], [0.009, long * 0.4], [0.019, long * 0.45], [0.019, long * 0.55], [0.009, long * 0.6], [0.009, long]], 8), {at: [x, from, z], ...BRASS})
}
export function bulbs(s) {
  // the big one hangs through the window, exactly in the middle of the rings
  bulb(s, [0.28, 2.86, -4.22], 0.25, 3.19)
  const tilt = [Math.atan(0.376) * -1, 0, 0] // flat against the glass
  s.add('brass', turned([[0, -0.03], [0.05, -0.028], [0.06, -0.016], [0.11, -0.014], [0.12, 0], [0.11, 0.004]], 16), {at: [0.28, 3.178, -4.22], turn: tilt, ...BRASS})
  s.add('brass', ring(0.098, 0.011, {n: 20, m: 6}).rotateX(Math.PI / 2), {at: [0.28, 3.165, -4.215], turn: tilt, ...BRASS})
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.6
    s.add('brass', bolt(0.011).rotateX(Math.PI / 2), {at: [0.28 + 0.078 * Math.sin(a), 3.162 + 0.027 * Math.cos(a), -4.22 + 0.073 * Math.cos(a)], turn: tilt, ...BRASS})
  }
  // left one: from the roof
  bulb(s, [-1.44, 2.86, -4.6], 0.19, 3.2, SMALL)
  s.add('brass', turned([[0, -0.03], [0.04, -0.02], [0.06, 0], [0.05, 0.02]], 12), {at: [-1.44, 3.19, -4.6], ...BRASS})
  // far one: on a bracket behind the far beam
  bulb(s, [0.5, 2.73, -5.04], 0.18, 2.93, SMALL)
  s.add('brass', block(0.07, 0.03, 0.15, 0.008), {at: [0.5, 2.935, -4.985], ...BRASS})
}
