// The bell lamp of the dig: brass knuckle, stepped brass neck, smoke-gray hood with a rolled rim, wire cage and bulb. Used by the west wall and the gantry.
import {turned, ring, tube, block, PI, TAU} from '../../../style/pbr/kit.mjs'
import {BRASS, IRON, BULB} from './looks.mjs'
export const HOOD = {...IRON, a: '#8d879a', b: '#2c2634', rough: 0.3, wear: 0.3}
/** at: the middle of the bulb. arm: points of the pipe that carries it, the last one just over the lamp at y + 0.52. R: radius of the hood. */
export function bell(s, at, {arm, R = 0.3, light = true} = {}) {
  const k = R / 0.3,
    put = o => ({at, size: k, ...o})
  s.add('steel', turned([[0.262, -0.005], [0.3, -0.02], [0.305, 0.0], [0.285, 0.075], [0.235, 0.16], [0.155, 0.225], [0.1, 0.25], [0.1, 0.24], [0.15, 0.21], [0.225, 0.145], [0.262, -0.005]], 22), put({smooth: 60, along: 'uv', ...HOOD}))
  s.add('brass', ring(0.3, 0.014, {n: 26, m: 6}), put({at: [at[0], at[1] - 0.012 * k, at[2]], turn: [PI / 2, 0, 0], smooth: 60, ...BRASS}))
  s.add('brass', turned([[0.125, 0.235], [0.125, 0.27], [0.1, 0.285], [0.085, 0.29], [0.085, 0.34], [0.06, 0.355], [0.05, 0.36], [0.05, 0.42], [0.035, 0.43], [0, 0.43]], 14), put({smooth: 60, ...BRASS}))
  s.add('brass', turned([[0.118, 0.0], [0.13, 0.02], [0.118, 0.045], [0.1, 0.06], [0, 0.06]], 14), put({smooth: 60, ...BRASS}))
  if (light) s.add('lamp', turned([[0, -0.115], [0.05, -0.1], [0.088, -0.05], [0.095, 0.0], [0.06, 0.06], [0.04, 0.1]], 12), put({smooth: 60, ...BULB}))
  // the cage: four bent wires and two hoops
  for (let i = 0; i < 4; i++) {
    const a = (i / 8) * TAU + 0.2,
      [c, d] = [Math.cos(a), Math.sin(a)]
    s.add('brass', tube([[c * 0.122, 0.03, d * 0.122], [c * 0.128, -0.05, d * 0.128], [c * 0.09, -0.125, d * 0.09], [0, -0.15, 0], [-c * 0.09, -0.125, -d * 0.09], [-c * 0.128, -0.05, -d * 0.128], [-c * 0.122, 0.03, -d * 0.122]], 0.0065, {n: 5, steps: 14}), put({smooth: 60, ...BRASS}))
  }
  s.add('brass', ring(0.129, 0.007, {n: 16, m: 5}), put({at: [at[0], at[1] - 0.045 * k, at[2]], turn: [PI / 2, 0, 0], smooth: 60, ...BRASS}))
  s.add('brass', turned([[0, -0.165], [0.016, -0.16], [0.016, -0.145], [0, -0.14]], 8), put({smooth: 60, ...BRASS}))
  // the knuckle with its pin, and the pipe
  const top = [at[0], at[1] + 0.47 * k, at[2]]
  s.add('brass', block(0.085, 0.12, 0.07, 0.016), {at: top, size: k, ...BRASS})
  s.add('brass', turned([[0.026, -0.055], [0.026, 0.055], [0.014, 0.066], [0, 0.066]], 8), {at: top, turn: [PI / 2, 0, 0], size: k, smooth: 60, ...BRASS})
  if (arm) s.add('brass', tube(arm, 0.028 * k, {n: 8, steps: 6 * (arm.length - 1)}), {smooth: 60, ...BRASS})
}
