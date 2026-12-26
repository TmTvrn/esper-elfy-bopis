// The measures of the Crystal Choir and small things that come back in it.
import {T, turned, PI, TAU} from '../../../style/pbr/kit.mjs'
import {cut as cutOf} from '../../../style/pbr/parts.mjs'
import {RICH, BULB} from './looks.mjs'
export * from '../../../style/pbr/parts.mjs'

const CAMERA = {at: [0, 1.62, 0], look: [0, 3.01, -8.8], fov: 70}
export const cut = (left, top, scale) => cutOf(CAMERA, left, top, scale)
/** The wall on the left, and the ring of brass the choir hangs from: middle, half sizes, height. */
export const WEST = -4.86, RING = {x: -0.5, z: -3.5, rx: 3.59, rz: 5.28}
export const onRing = (t, k = 1) => [RING.x + RING.rx * k * Math.cos(t), 5.5 + 0.1 * Math.sin(3 * t) * k + 0.2 * (1 - k * k), RING.z + RING.rz * k * Math.sin(t)]
/** The sign of the Choir: eight thin rays, four long and four short. Front +z. */
export const ray = (R, thin = 0.13) => {
  const pos = []
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, r = R * (i % 2 ? 0.55 : i % 4 ? 0.85 : 1), q = R * thin, p = [r * Math.sin(a), r * Math.cos(a), 0], b = d => [q * Math.sin(a + d * PI / 8), q * Math.cos(a + d * PI / 8), 0], top = [0, 0, R * 0.16]
    pos.push(...top, ...p, ...b(-1), ...top, ...b(1), ...p)
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** A round lamp set in brass that looks along +y of `matrix`. */
export function button(s, o, r, power = 1.4) {
  s.add('brass', turned([[r * 1.0, -r * 0.4], [r * 1.35, -r * 0.3], [r * 1.35, r * 0.15], [r * 1.0, r * 0.35]], 14), {...o, smooth: 30, ...RICH})
  s.add('lamp', turned([[r * 1.0, r * 0.2], [r * 0.7, r * 0.5], [0, r * 0.62]], 14), {...o, smooth: 50, ...BULB, k: [power]})
}
