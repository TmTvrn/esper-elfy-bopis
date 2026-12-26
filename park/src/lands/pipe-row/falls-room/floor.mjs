// The walkway: a woven steel grating over a sump where the goo collects and shines, amber arrows bolted on top, curbs with a light in every frame. Guests and carts roll here, so nothing stands higher than 7 cm.
import {Set3} from '../../../style/pbr/kit.mjs'
import {DARK_IRON, AMBER, SLOT, GOO, GOO_TANK, COPPER, GOLD} from './looks.mjs'
import {T, PI, dice, block, slab, roundRect, bolt, rivet, puddle, put, ball, join, turned} from './parts.mjs'
export const ready = true
const FLAT = [-PI / 2, 0, 0], // lays a shape of the xy plane on the floor, its +y away from the guest
  BAR = {...DARK_IRON, a: '#8d867f', b: '#38332e', c: '#7a4526', wear: 0.6, rough: 0.24} // rubbed bright by a thousand carts
/** A flat bar that lies along x, its lower side left out because nobody ever sees it. */
function flat(w, h, d, b) {
  const [x, y, z] = [w / 2, h / 2, d / 2], rim = [[-y, z], [y - b, z], [y, z - b], [y, b - z], [y - b, -z], [-y, -z]], pos = []
  for (let i = 0; i < 5; i++) { const [[a, c], [e, f]] = [rim[i], rim[i + 1]]; pos.push(-x, a, c, x, a, c, x, e, f, -x, a, c, x, e, f, -x, e, f) }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
const flatZ = (w, h, d, b) => flat(d, h, w, b).rotateY(PI / 2)
export function build() {
  const s = new Set3('floor'), d = dice(8)
  // ---- the sump under the grating: a black wet floor, and pools of goo that light the bars from below
  s.add('resin', new T.PlaneGeometry(4.3, 16.1), {at: [-1.6, 0.004, -8.4], turn: FLAT, a: '#0c100a', b: '#050705', c: '#2c5212', k: [0.7]})
  for (const [x, z, r, n] of [[-2.55, -2.1, 0.62, 1], [-0.7, -3.0, 0.4, 2], [-2.5, -4.3, 0.75, 3], [-0.95, -4.55, 0.5, 4], [-1.75, -3.6, 0.3, 11], [-2.35, -6.5, 0.8, 5], [-0.55, -6.9, 0.34, 6], [-2.7, -8.9, 0.6, 7], [-1.2, -9.4, 0.45, 8], [-2.3, -11.6, 0.7, 9], [-1.0, -13.2, 0.5, 10], [-2.6, -14.3, 0.5, 12]])
  {
    // the pool fades out: a dark thin skin around a bright deep middle
    s.add('goo', puddle(r * 1.5, n + 40, 0.004), {at: [x, 0.005, z], ...GOO, a: '#2f6a0c', b: '#0c2404', c: '#5a9a1c', k: [0.5, 0.5, 0]})
    s.add('goo', puddle(r * 0.86, n, 0.007), {at: [x, 0.0065, z], ...GOO_TANK, k: [1.8, 1, 0]})
  }
  const foam = []
  for (let i = 0; i < 26; i++) foam.push(put(ball(d(0.006, 0.011), 1), [d(-3.1, -0.4), 0.011, d(-2, -9)], [0, 0, 0], [1.6, 0.8, 1.6]))
  s.add('goo', join(foam), {...GOO})
  // ---- grating in eight frames of 2 m: flat bars along, twisted bars across, worn at the crossings
  for (let i = 0; i < 115; i++) {
    const z = -0.45 - i * 0.14
    s.add('steel', flat(3.46, 0.018, i % 2 ? 0.044 : 0.052, 0.007), {at: [-1.6, 0.031, z], ...BAR, ...(i % 3 ? {} : {a: '#9a928a'})})
  }
  for (let i = 0; i < 25; i++) s.add('steel', flatZ(0.05, 0.026, 16, 0.009), {at: [-3.3 + i * 0.1417, 0.034, -8.4], ...BAR, along: 'z'})
  for (let i = 0; i <= 8; i++) {
    const z = -0.42 - i * 1.995
    s.add('steel', block(3.5, 0.03, 0.075, 0.008), {at: [-1.6, 0.034, z], ...DARK_IRON})
    if (i && i < 8) for (let k = 0; k < 8; k++) s.add('steel', rivet(0.012), {at: [-3.2 + k * 0.457, 0.048, z], ...BAR, smooth: 40})
  }
  // a mended spot: one plate of tread steel where the bars once rusted through
  s.add('steel', slab(roundRect(0.44, 0.3, 0.03, 2), 0.012, 0.004), {at: [-0.32, 0.044, -6.05], turn: [-PI / 2, 0, 0.06], ...DARK_IRON, a: '#8a7d70'})
  for (const [x, z] of [[-0.5, -5.94], [-0.14, -5.92], [-0.5, -6.17], [-0.13, -6.16]]) s.add('brass', bolt(0.011), {at: [x, 0.055, z], ...GOLD, smooth: 30})

  // ---- curbs: a bolted plate with a lamp in a frame every 0.79 m, a copper lip outside
  for (const e of [-1, 1]) {
    const x = -1.6 + e * 1.86
    s.add('steel', block(0.3, 0.034, 16, 0.01), {at: [x, 0.018, -8.4], ...DARK_IRON, along: 'z'})
    s.add('brass', block(0.06, 0.05, 15.95, 0.014), {at: [-1.6 + e * 2.04, 0.032, -8.4], ...COPPER, along: 'z'})
    s.add('steel', block(0.03, 0.05, 15.95, 0.008), {at: [-1.6 + e * 1.73, 0.03, -8.4], ...BAR, along: 'z'})
    for (let i = 0; i < 20; i++) {
      const z = -0.85 - i * 0.79
for (const k of [-1, 1]) { s.add('brass', flatZ(0.036, 0.02, 0.47, 0.006), {at: [x + k * 0.082, 0.044, z], ...COPPER, along: 'z'}); s.add('brass', flat(0.2, 0.019, 0.036, 0.006), {at: [x, 0.044, z + k * 0.217], ...COPPER}) }
      s.add('lamp', flatZ(0.13, 0.01, 0.4, 0.004), {at: [x, 0.04, z], ...SLOT})
      s.add('steel', flat(0.29, 0.012, 0.035, 0.004), {at: [x, 0.037, z - 0.395], ...BAR})
      for (const k of [-1, 1]) s.add('steel', rivet(0.011), {at: [x + k * 0.115, 0.042, z - 0.395], ...BAR, smooth: 40})
    }
  }
  // ---- arrows: thick plates, their paint rubbed off where wheels cross them
  const V = (o, w) => [[0, o], [1.0 - o, 1.24 + o * 0.2], [0.76, 1.5 - o * 1.2], [0, 0.47 - o * 1.3], [-0.76, 1.5 - o * 1.2], [-1.0 + o, 1.24 + o * 0.2]]
  for (let i = 0; i < 5; i++) {
    const at = [-1.55, 0.043, -0.86 - 3.25 * i]
    s.add('steel', slab(V(0), 0.014, 0.004), {at, turn: FLAT, ...DARK_IRON, a: '#5a4030'})
    s.add('enamel', slab(V(0.03), 0.012, 0.004), {at: [at[0], at[1] + 0.012, at[2]], turn: FLAT, ...AMBER, a: '#f09a22', wear: 0.48})
    for (const [x, y] of [[0, 0.22], [0.4, 0.76], [-0.4, 0.76], [0.83, 1.26], [-0.83, 1.26]]) s.add('brass', turned([[0.02, 0], [0.018, 0.004], [0, 0.007]], 8), {at: [at[0] + x, 0.066, at[2] - y], ...GOLD, smooth: 40})
  }
  // ---- goo that dripped here, flat enough to roll through
  for (const [x, z, r, n] of [[-3.02, -4.55, 0.13, 21], [-2.86, -4.72, 0.05, 22], [-1.95, -4.62, 0.09, 23], [-2.75, -7.3, 0.12, 24], [-0.62, -5.0, 0.07, 25], [-3.05, -9.75, 0.14, 26]])
    s.add('goo', puddle(r, n, 0.006), {at: [x, 0.044, z], ...GOO})
  return {group: s.finish()}
}
