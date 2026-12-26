// The oval sign with the lotus, on a bracket of brass that a branch has grown around.
import {Set3, slab, tube, turned, ball, leaf, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {GOLD, RICH, OLD_GOLD, LEAF, PETAL, GLOW} from './looks.mjs'

export const ready = true
const {sin, cos} = Math, AT = [5.55, 2.05, 2.5], TURN = -2.02
const oval = (a, b, n = 60) => Array.from({length: n}, (_, i) => { const t = (i / n) * TAU; return [a * cos(t), b * sin(t)] })

export function build() {
  const s = new Set3('sign'), W = 0.86, H = 0.47, o = {at: AT, turn: [0, TURN, 0]}
  s.add('enamel', slab(oval(W - 0.03, H - 0.03), 0.05, 0.006), {...o, smooth: 30, a: '#17503c', b: '#0a2c22', c: '#3c8c68', wear: 0.25})
  for (const [r, w, z, l] of [[0, 0.036, 0.02, RICH], [0.055, 0.013, 0.045, GOLD], [0.02, 0.018, 0.05, OLD_GOLD]]) s.add('brass', tube(oval(W - r, H - r).map(([x, y]) => [x, y, z]), w, {n: 8, closed: true, steps: 110}), {...o, smooth: 50, ...l})
  for (const [word, y, h] of [['CANOPY', 0.1, 0.23], ['DINING', -0.17, 0.21]]) {
    const {geo, wide} = lettering(word, h, 0.03, {thick: 0.24, thin: 0.12, gap: 0.13}), k = Math.min(1, 1.16 / wide)
    s.add('brass', geo.scale(k, 1, 1).translate(0, y - h * 0.5 + 0.03, 0.034), {...o, a: '#ffd88c', b: '#7c4c18', c: '#a88040', wear: 0.15})
  }
  // sprigs in relief beside the words
  for (const e of [-1, 1]) {
    s.add('brass', tube([[e * 0.64, -0.2, 0.034], [e * 0.72, -0.05, 0.036], [e * 0.7, 0.14, 0.034]], 0.007, {n: 5}), {...o, smooth: 50, ...GOLD})
    for (let i = 0; i < 6; i++) s.add('leaf', leaf(0.1, 0.05, 0.3, 3).rotateZ(e * (i % 2 ? 1.0 : -0.8)).translate(e * (0.66 + 0.05 * sin(i)), -0.18 + i * 0.055, 0.036), {...o, side: 'both', ...LEAF})
    // scrolls at both ends
    s.add('brass', tube(Array.from({length: 18}, (_, i) => { const t = i / 17, a = t * 4.6, r = 0.11 * (1 - t * 0.75); return [e * (W + 0.05 + r * sin(a)), 0.02 - 0.11 + 0.11 * (1 - Math.cos(a) * (1 - t * 0.6)) * 1, 0.02] }), t => 0.016 - 0.007 * t, {n: 7, steps: 40}), {...o, smooth: 50, ...RICH})
  }
  s.add('brass', leaf(0.12, 0.05, 0.1, 4).rotateZ(PI / 2 + 0.2).translate(0.02, -0.37, 0.04), {...o, side: 'both', smooth: 50, ...RICH})
  s.add('brass', leaf(0.12, 0.05, 0.1, 4).rotateZ(-PI / 2 - 0.2).translate(-0.02, -0.37, 0.04), {...o, side: 'both', smooth: 50, ...RICH})
  // the lotus on top, lit from its heart
  for (const [n, l, w, t, z] of [[7, 0.25, 0.11, 1.15, 0], [6, 0.21, 0.1, 0.8, 0.035], [3, 0.15, 0.09, 0.4, 0.06]]) for (let i = 0; i < n; i++) { const a = n > 1 ? (i / (n - 1) - 0.5) * 2 * t : 0; s.add('leaf', leaf(l, w, 0.12, 5).rotateX(0.12).rotateZ(-a).translate(0.03 * sin(a), H - 0.01, z), {...o, side: 'both', smooth: 60, ...PETAL, a: '#ffa07c', b: '#d85c5c', c: '#ffe8b8', k: [0, 0.7]}) }
  s.add('lamp', ball(0.04, 2).translate(0, H + 0.03, 0.09), {...o, smooth: 60, ...GLOW})
  // the bracket
  s.add('brass', tube([[0, H + 0.02, -0.03], [0.05, H + 0.3, -0.12], [0.3, H + 0.55, -0.4], [0.7, H + 0.6, -0.8]], 0.022, {n: 8, steps: 24}), {...o, smooth: 50, ...OLD_GOLD})
  s.add('brass', turned([[0.05, 0], [0.06, 0.02], [0.03, 0.06], [0, 0.06]], 14).translate(0, H + 0.01, -0.02), {...o, smooth: 40, ...GOLD})
  return {group: s.finish()}
}
