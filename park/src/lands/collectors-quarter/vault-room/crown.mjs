// The crown under the ceiling: a lacquered clockwork of three round plates with light grooves, a faceted lamp and seven pipes, one to each figure.
import {Set3, turned, tube} from '../../../style/pbr/kit.mjs'
import {BRASS, OLD_BRASS, NIGHT, BULB, MINT, JEWELS, BAYS} from './looks.mjs'
export const ready = false
export const MIDDLE = [1.5, -4.15] // x and z of the crown
/** The pipe to bay i: from the middle to its hood. Its last point is the mouth of the hood. */
export function pipe(i) {
  const X = BAYS[i] - 1.5,
    y = i === 3 ? 4.36 : 3.96
  return [[1.5, 4.2, -4.15], [1.5 + 0.67 * X, 4.36, -5.56], [1.5 + 0.947 * X, 4.36, -6.24], [1.5 + X, 4.3, -6.5], [1.5 + X, y + 0.1, -6.56], [1.5 + X, y, -6.56]]
}
export function build() {
  const s = new Set3('crown') // rough boxes, to be replaced
  const plate = (x, z, rx, rz, y) => s.add('enamel', turned([[0, 0], [0.92, 0], [1, 0.05], [1, 0.12], [0.94, 0.16]], 40), {at: [x, y, z], size: [rx, 1, rz], smooth: 40, ...NIGHT})
  plate(1.5, -4.15, 2.12, 1.34, 4.5)
  plate(0, -4.55, 1.35, 1.0, 4.46)
  plate(3, -4.55, 1.35, 1.0, 4.46)
  for (const [x, z, r] of [[1.5, -4.15, 1.5], [0, -4.55, 0.95], [3, -4.55, 0.95]]) s.add('lamp', tube(Array.from({length: 25}, (_, k) => [r * Math.cos((k / 24) * 6.283), 0, 0.68 * r * Math.sin((k / 24) * 6.283)]), 0.025, {n: 5, steps: 48}), {at: [x, 4.45, z], ...MINT})
  s.add('brass', turned([[0.36, 0], [0.6, 0.06], [0.66, 0.18], [0.5, 0.3]], 24), {at: [1.5, 4.18, -4.15], smooth: 40, ...BRASS})
  s.add('lamp', turned([[0, 0], [0.08, 0.1], [0.3, 0.22], [0.42, 0.42], [0.4, 0.5]], 12), {at: [1.5, 3.7, -4.15], ...BULB})
  for (let i = 0; i < 7; i++) {
    const p = pipe(i),
      [x, y, z] = p.at(-1)
    s.add('brass', tube(p, 0.055, {n: 10}), {smooth: 50, along: 'uv', ...OLD_BRASS})
    s.add('enamel', tube([p[1], p[2]], 0.075, {n: 10, straight: true}), {smooth: 50, a: JEWELS[i]})
    s.add('brass', turned([[0.19, 0], [0.18, 0.05], [0.11, 0.1], [0.08, 0.2]], 18), {at: [x, y - 0.1, z], smooth: 40, ...BRASS})
    s.add('lamp', turned([[0, 0], [0.15, 0.01], [0.15, 0.03]], 14), {at: [x, y - 0.11, z], ...BULB})
  }
  return {group: s.finish()}
}
