// What the kitchen sends out. Everything stands on 0. put(material, shape, look) sets it down.
import {tube, turned, ball, leaf, hull, block, PI, TAU} from '../../../style/pbr/kit.mjs'
import {WHITE, RICH, GOLD, LEAF, BERRY, GLOW} from './looks.mjs'
import {warpBall, some, sheet} from './parts.mjs'

const {sin, cos} = Math
const BUN = {a: '#d8883c', b: '#7c3c14', c: '#ffcf8c', smooth: 60, rough: 0.3, coat: 0.45}
/** A wavy round leaf or slice, r wide. */
const slice = (r, wave, n = 30, thick = 0.006) => sheet((u, v) => { const a = u * TAU, q = r * v * (1 + 0.06 * sin(a * 5)); return [q * cos(a), thick + wave * v * v * sin(a * 9 + v), q * sin(a)] }, n, 4)
export const plate = (put, r = 0.15) => put('ceramic', turned([[r * 0.5, 0], [r * 0.6, 0.004], [r, 0.02], [r, 0.026], [r * 0.62, 0.011], [0, 0.009]], 36), {smooth: 40, ...WHITE, k: [0.3]})
/** Two buns with everything between them; 0.2 wide. */
export function burger(put) {
  put('vinyl', turned([[0.0, 0], [0.085, 0.002], [0.1, 0.014], [0.1, 0.03], [0.09, 0.036], [0, 0.036]], 30), {at: [0, 0.01, 0], ...BUN})
  put('leaf', slice(0.118, 0.008, 40), {at: [0, 0.045, 0], side: 'both', smooth: 60, ...LEAF, a: '#7cc84c', b: '#2c7c34', c: '#d8f48c'})
  put('stone', warpBall(0.1, [0, 0, 0], [1, 0.2, 1], 3), {at: [0, 0.064, 0], smooth: 60, a: '#6c3c24', b: '#2c140c', c: '#9c6038', rough: 0.5, coat: 0.3})
  put('vinyl', block(0.17, 0.006, 0.17, 0.002), {at: [0, 0.084, 0], turn: [0, 0.6, 0], a: '#ffb838', b: '#d07c18', c: '#ffe49c'})
  for (const [a, y] of [[0.2, 0.09], [2.4, 0.092], [4.2, 0.094]]) put('resin', turned([[0, 0], [0.052, 0], [0.055, 0.006], [0.05, 0.012], [0, 0.012]], 18), {at: [0.045 * cos(a), y, 0.045 * sin(a)], smooth: 40, a: '#d03c6c', b: '#7c1438', c: '#ff94b4'})
  put('leaf', slice(0.11, 0.009, 36), {at: [0, 0.106, 0], side: 'both', smooth: 60, a: '#c04c90', b: '#6c1c54', c: '#f8b8e0', k: [0, 0.2]})
  put('vinyl', turned([[0.09, 0], [0.104, 0.012], [0.104, 0.035], [0.088, 0.068], [0.055, 0.09], [0.02, 0.098], [0, 0.099]], 36), {at: [0, 0.11, 0], ...BUN})
  for (let i = 0; i < 34; i++) { const a = i * 2.4, r = 0.083 * Math.sqrt((i + 0.5) / 34), y = 0.11 + 0.099 * Math.sqrt(1 - (r / 0.112) ** 2) - 0.0005; put('ivory', warpBall(0.0048, [0, 0, 0], [0.7, 0.5, 1.2], 1), {at: [r * cos(a), y, r * sin(a)], turn: [0, a * 3, 0], smooth: 60, a: '#fff0cc', b: '#d8b070', c: '#ffffff', k: [0, 0, 0, 0]}) }
}
/** A tall glass of something pink with cream, a striped straw and a berry. */
export function shake(put) {
  put('resin', turned([[0, 0.012], [0.032, 0.014], [0.04, 0.06], [0.052, 0.19], [0, 0.19]], 26), {smooth: 50, a: '#f07ca4', b: '#b83c6c', c: '#ffc4d8', rough: 0.3})
  put('glass', turned([[0.036, 0], [0.04, 0.006], [0.036, 0.014], [0.046, 0.06], [0.058, 0.205], [0.055, 0.205]], 28), {smooth: 50, k: [0.12]})
  for (let i = 0; i < 5; i++) put('vinyl', warpBall(0.05 - 0.008 * i, [0, 0, 0], [1, 0.5, 1], 2), {at: [0.006 * sin(i * 2), 0.205 + i * 0.02, 0.006 * cos(i * 2)], turn: [0, i, 0.2], smooth: 60, a: '#fff4ec', b: '#e0b8b8', c: '#ffffff'})
  put('crystal', ball(0.018, 2), {at: [-0.01, 0.305, 0.01], smooth: 60, ...BERRY, a: '#e02848'})
  const P = t => [0.02 + 0.05 * t, 0.12 + 0.27 * t, -0.01]
  put('vinyl', tube([P(0), P(1), [0.105, 0.4, -0.01]], 0.0085, {n: 9, steps: 30}), {smooth: 50, tint: (x, y) => ((y * 42 + x * 8) % 1 > 0.5 ? '#e03c5c' : '#fff8f0'), a: '#ffffff', b: '#c0a0a8', c: '#ffffff'})
}
/** Fried sun roots in a purple tub with a little face. */
export function fries(put) {
  put('paper', turned([[0.056, 0], [0.06, 0.002], [0.078, 0.11], [0.073, 0.11], [0.05, 0.02], [0, 0.02]], 24), {smooth: 40, a: '#6c2c74', b: '#38123c', c: '#c878cc'})
  for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 0.056 * Math.sqrt((i + 0.4) / 30), l = 0.12 + 0.08 * some(i, 41), q = 0.35 * (r / 0.056) * some(i, 42) + 0.05, p = [r * cos(a), 0.05, r * sin(a)]; put('vinyl', tube([p, [p[0] + l * 0.5 * q * cos(a), 0.05 + l * 0.55, p[2] + l * 0.5 * q * sin(a)], [p[0] + l * q * 1.2 * cos(a), 0.05 + l, p[2] + l * q * 1.2 * sin(a)]], 0.0075, {n: 4, steps: 6}), {smooth: 20, a: i % 4 ? '#f4b040' : '#e08c28', b: '#a05c14', c: '#fff0a0', rough: 0.5}) }
  put('enamel', turned([[0.032, 0], [0.028, 0.008], [0, 0.011]], 20).rotateX(PI / 2), {at: [0, 0.05, 0.063], smooth: 50, a: '#f4b848', b: '#a86820'})
  for (const d of [-1, 1]) { put('enamel', ball(0.006, 1), {at: [d * 0.012, 0.054, 0.073], a: '#1c0c20'}); put('enamel', tube([[d * 0.012, 0.076, 0.066], [d * 0.02, 0.096, 0.07]], 0.0035, {n: 5, straight: true}), {a: '#f4b848', b: '#a86820'}); put('enamel', ball(0.0065, 1), {at: [d * 0.021, 0.098, 0.07], smooth: 50, a: '#f4b848', b: '#a86820'}) }
  put('enamel', tube([[-0.01, 0.043, 0.073], [0, 0.038, 0.074], [0.01, 0.043, 0.073]], 0.0025, {n: 4}), {a: '#1c0c20'})
}
/** A pink cake with berries. i > 1: under a dome of glass. */
export function cake(put, i = 1) {
  const pink = {smooth: 50, a: '#f088ac', b: '#a83c68', c: '#ffd0e0', rough: 0.35, coat: 0.3}
  put('vinyl', turned([[0, 0], [0.1, 0], [0.108, 0.01], [0.104, 0.05], [0.1, 0.055], [0, 0.055]], 32), {at: [0, 0.01, 0], ...pink})
  put('vinyl', turned([[0.084, 0], [0.088, 0.008], [0.086, 0.045], [0.08, 0.05], [0, 0.05]], 30), {at: [0, 0.064, 0], ...pink, a: '#e06c94'})
  for (let k = 0; k < 18; k++) { const a = (k / 18) * TAU; put('vinyl', ball(0.0135, 1), {at: [0.104 * cos(a), 0.066, 0.104 * sin(a)], smooth: 60, a: '#fff0e8', b: '#e0a8b0', c: '#ffffff'}) }
  for (let k = 0; k < 4; k++) put('vinyl', warpBall(0.04, [0, 0, 0], [1, 0.62, 1], 2), {at: [0.032 * cos(k * 1.6), 0.128, 0.032 * sin(k * 1.6)], smooth: 60, a: '#fff4ec', b: '#e0b8b8', c: '#ffffff'})
  for (const [a, r, y] of [[0.4, 0.03, 0.155], [2.6, 0.034, 0.15], [4.6, 0.028, 0.158]]) put('resin', turned([[0, 0], [0.016, 0.01], [0.024, 0.026], [0.018, 0.038], [0, 0.041]], 14), {at: [r * cos(a), y - 0.01, r * sin(a)], turn: [0.3, a, 0.3], smooth: 50, a: '#e02c48', b: '#7c0c20', c: '#ff9c94', rough: 0.15})
  for (let k = 0; k < 4; k++) put('leaf', leaf(0.06, 0.03, 0.5, 4), {at: [0, 0.17, 0], turn: [0.8, k * 1.7, 0], side: 'both', ...LEAF})
  if (i > 1) dome(put, 0.155, 0.23)
}
export function dome(put, r, h) {
  put('glass', turned([[r, 0], [r, h * 0.35], [r * 0.93, h * 0.62], [r * 0.7, h * 0.86], [r * 0.35, h * 0.98], [0, h]], 40), {smooth: 60, k: [0.05]})
  put('brass', turned([[r * 0.2, h - 0.006], [r * 0.16, h + 0.012], [0.012, h + 0.02], [0.012, h + 0.03], [0.026, h + 0.045], [0.022, h + 0.065], [0, h + 0.075]], 20), {smooth: 40, ...RICH})
  put('brass', turned([[r - 0.004, 0], [r + 0.008, 0.002], [r + 0.006, 0.014], [r - 0.004, 0.014]], 40), {smooth: 40, ...GOLD})
}
/** A stand of brass for a cake. Its top lies at 0.09. */
export function stand(put, r = 0.17) {
  put('brass', turned([[0.09, 0], [0.095, 0.008], [0.06, 0.02], [0.024, 0.034], [0.03, 0.045], [0.02, 0.056], [0.03, 0.072], [r - 0.02, 0.078], [r, 0.074], [r + 0.012, 0.084], [r, 0.094], [r - 0.015, 0.09], [0, 0.09]], 44), {smooth: 34, ...GOLD})
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; put('brass', ball(0.011, 1), {at: [(r + 0.006) * cos(a), 0.072, (r + 0.006) * sin(a)], smooth: 60, ...RICH}) }
}
/** Three glazed buns. */
export function buns(put) {
  for (const [x, z, y, c] of [[-0.06, 0.03, 0, '#e8743c'], [0.06, 0.03, 0, '#e09c3c'], [0, -0.055, 0, '#d85c50'], [0, 0.0, 0.055, '#f0843c']]) {
    put('vinyl', turned([[0, 0], [0.045, 0.002], [0.058, 0.02], [0.052, 0.045], [0.03, 0.06], [0, 0.062]], 20), {at: [x, 0.004 + y, z], ...BUN, a: c})
    for (let k = 0; k < 5; k++) put('vinyl', tube([0, 1, 2, 3].map(j => [x + 0.056 * sin((j / 3) * 1.5) * cos(k * 1.257), 0.007 + y + 0.062 * cos((j / 3) * 1.45), z + 0.056 * sin((j / 3) * 1.5) * sin(k * 1.257)]), 0.004, {n: 4, steps: 6}), {smooth: 50, a: '#fff0d8', b: '#e0b890'})
  }
  for (let k = 0; k < 5; k++) put('leaf', leaf(0.055, 0.028, 0.4, 3), {at: [0, 0.115, 0], turn: [0.9, k * 1.26, 0], side: 'both', ...LEAF})
}
/** A bowl of sugar with feet of brass. Someone lives in it. */
export function sugar(put) {
  const o = {smooth: 50, ...WHITE, k: [0.4]}
  put('ceramic', turned([[0.05, 0.018], [0.085, 0.03], [0.108, 0.062], [0.104, 0.092], [0.09, 0.105], [0.098, 0.115], [0.092, 0.117], [0.08, 0.104], [0.08, 0.09], [0, 0.088]], 40), o)
  put('brass', turned([[0.09, 0.106], [0.101, 0.11], [0.1, 0.119], [0.091, 0.119]], 40), {smooth: 40, ...RICH})
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; for (const [d, l, q] of [[0, 0.05, {a: '#e87c98', b: '#a03c5c'}], [0.24, 0.045, {a: '#4c9c5c', b: '#1f5c38'}], [-0.24, 0.045, {a: '#4c9c5c', b: '#1f5c38'}]]) put('ceramic', warpBall(l * 0.5, [0, 0, 0], [0.42, 1, 0.12], 2), {at: [0.107 * sin(a + d), 0.066, 0.107 * cos(a + d)], turn: [0.1, a + d, d * 2.6], smooth: 50, ...q, c: '#ffffff'}) }
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; put('brass', tube([[0.065 * sin(a), 0.03, 0.065 * cos(a)], [0.088 * sin(a), 0.016, 0.088 * cos(a)], [0.096 * sin(a), 0.004, 0.096 * cos(a)]], t => 0.011 - 0.003 * t, {n: 7, steps: 10}), {smooth: 50, ...RICH}) }
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.072 * Math.sqrt((i + 0.3) / 26); put('crystal', block(0.024, 0.024, 0.024, 0.002), {at: [r * cos(a), 0.098 + 0.02 * some(i, 51) + 0.02 * (1 - r / 0.072), r * sin(a)], turn: [some(i, 52) * 3, a, some(i, 53) * 3], a: '#fffaf4', b: '#e0d0d8', c: '#ffffff', k: [0.12, 1, 1], rough: 0.5, coat: 0.2}) }
  for (const [x, z, t] of [[0.02, 0.145, 0.4], [0.13, 0.11, 1.0]]) put('crystal', block(0.026, 0.026, 0.026, 0.002), {at: [x, 0.013, z], turn: [0, t, 0], a: '#fffaf4', b: '#e0d0d8', c: '#ffffff', k: [0.12, 1, 1], rough: 0.5, coat: 0.2})
  put('brass', tube([[0.03, 0.12, 0.02], [0.08, 0.145, 0.03], [0.14, 0.175, 0.05]], 0.005, {n: 6}), {smooth: 50, ...RICH})
  put('brass', warpBall(0.016, [0, 0, 0], [1.3, 0.4, 0.9], 2), {at: [0.147, 0.178, 0.052], turn: [0, 0, 0.5], smooth: 50, ...RICH})
  // the lodger, with the lid for a hat
  const L = [-0.02, 0.15, 0.01], pink = {smooth: 70, a: '#f08c94', b: '#a84858', c: '#ffd0cc', k: [0, 0, 0, 0]}
  put('skin', warpBall(0.046, [0, 0, 0], [1.1, 0.95, 0.95], 3), {at: L, ...pink})
  for (const d of [-1, 1]) { put('eye', ball(0.011, 2), {at: [L[0] + d * 0.018, L[1] + 0.004, L[2] + 0.039], smooth: 60, a: '#140a18', b: '#140a18'}); put('eye', ball(0.0036, 1), {at: [L[0] + d * 0.018 - 0.003, L[1] + 0.009, L[2] + 0.049], a: '#ffffff'}); put('skin', ball(0.009, 1), {at: [L[0] + d * 0.032, L[1] - 0.012, L[2] + 0.032], ...pink, a: '#e05c78'}); put('skin', warpBall(0.012, [0, 0, 0], [1.3, 0.7, 0.8], 2), {at: [L[0] + d * 0.036, L[1] - 0.03, L[2] + 0.04], ...pink}) }
  put('eye', tube([[L[0] - 0.008, L[1] - 0.013, L[2] + 0.044], [L[0], L[1] - 0.018, L[2] + 0.044], [L[0] + 0.008, L[1] - 0.013, L[2] + 0.044]], 0.0022, {n: 4}), {a: '#5c1830', b: '#5c1830'})
  const lid = {turn: [-0.25, 0, 0.35], at: [L[0] - 0.012, L[1] + 0.03, L[2] - 0.006]}
  put('ceramic', turned([[0.088, 0], [0.09, 0.008], [0.07, 0.034], [0.03, 0.052], [0, 0.055]], 34), {...lid, side: 'both', ...o, a: '#e8f0e4'})
  put('brass', turned([[0.086, -0.004], [0.094, 0.0], [0.092, 0.009], [0.086, 0.009]], 36), {...lid, smooth: 40, ...RICH})
  put('ceramic', turned([[0.02, 0.05], [0.01, 0.06], [0.02, 0.074], [0.014, 0.088], [0, 0.092]], 16), {...lid, smooth: 50, a: '#58a0a8', b: '#28586c'})
}
/** A napkin rolled through a ring, or one that stands like a tent. */
export function napkin(put, tent = false) {
  const N = {a: '#f4ead4', b: '#b8a488', c: '#fffaf0', side: 'both'}
  if (tent) return put('cloth', hull([[-0.06, 0, -0.045], [0.06, 0, -0.045], [-0.05, 0, 0.05], [0.05, 0, 0.05], [0, 0.13, 0], [0.004, 0.125, 0.012]]), N)
  put('cloth', tube([[-0.17, 0.02, 0.01], [-0.08, 0.026, 0], [0, 0.024, 0], [0.08, 0.026, 0], [0.17, 0.016, 0.02]], t => 0.024 + 0.026 * Math.abs(t - 0.5) * 2, {n: 12, steps: 22}).scale(1, 0.7, 1), {smooth: 50, ...N})
  for (const [x, z, t] of [[-0.19, 0.03, 0.3], [0.19, 0.02, 2.9]]) put('cloth', sheet((u, v) => [(-0.08 + 0.09 * v) , 0.006 + 0.014 * sin(u * 9) * (1 - v) + 0.01 * v, (u - 0.5) * (0.17 - 0.1 * v)], 14, 5), {at: [x, 0.004, z], turn: [0, t, 0], smooth: 60, ...N})
  put('brass', turned([[0.028, -0.024], [0.034, -0.026], [0.037, 0], [0.034, 0.026], [0.028, 0.024]], 26).rotateZ(PI / 2), {at: [0, 0.03, 0], smooth: 40, ...RICH})
  for (let k = 0; k < 5; k++) put('cloth', leaf(0.026, 0.018, 0.1, 2), {at: [-0.12, 0.046, 0.0], turn: [1.4, k * 1.257, 0], side: 'both', a: '#e07c98', b: '#a04060'})
}
/** A little lotus of gold with a flame inside. */
export function lotus(put) {
  put('brass', turned([[0.03, 0], [0.034, 0.006], [0.02, 0.014], [0.03, 0.02]], 18), {smooth: 40, ...GOLD})
  for (const [n, t, l] of [[7, 0.62, 0.07], [6, 0.28, 0.075]]) for (let k = 0; k < n; k++) put('brass', leaf(l, 0.05, -0.55, 4), {at: [0, 0.014, 0], turn: [t, (k / n) * TAU + t, 0], side: 'both', smooth: 60, ...RICH, a: '#f4c468'})
  put('lamp', ball(0.02, 2), {at: [0, 0.055, 0], smooth: 60, ...GLOW})
}
