// The ceiling over the spring: twelve painted petals round the glass eye, open to the sky, washed by brass bowls hung below.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {solid, lit, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {builder} from '../core/lean-builder.mjs'
const GOLD = '#e8ae48',
  PALE = '#ffe3a6',
  CZ = 28
const at = (a, r, y) => [r * cos(a), y, CZ + r * sin(a)]
// Each petal takes the colour of the land it opens over: [deep, mid, light]. East is the orchard, west the choir.
const INK = [
  ['#4a9a93', '#5bc2af', '#b1f8c6'],
  ['#6f7fbc', '#93a9e8', '#c7f0ff'],
  ['#bc6598', '#e984af', '#ffcbd9'],
  ['#9d65b8', '#c786de', '#ffc4fc'],
  ['#7f6cbe', '#a28ce4', '#e1caff'],
  ['#726fc6', '#8f9aec', '#cbe4ff'],
  ['#7f6cbe', '#a28ce4', '#e1caff'],
  ['#ad6aa3', '#da86bc', '#ffc8e1'],
  ['#ca7565', '#f99d77', '#ffe1a6'],
  ['#d18655', '#ffb66f', '#fff6af'],
  ['#ca7565', '#f99d77', '#ffe1a6'],
  ['#918e62', '#a0ca81', '#e8ffad'],
]

export function buildSpringCeiling() {
  const b = builder(),
    n = 12,
    step = tau / n,
    down = (p, q, r, c) => {
      b.tri(p, q, r, {c})
    }
  // Backing: a ring of deep violet scales, two tones, from the outer rim to the round opening.
  for (let i = 0; i < 72; i++) {
    const a0 = (tau * i) / 72,
      a1 = (tau * (i + 1)) / 72,
      am = (a0 + a1) / 2
    for (const [r0, r1, y0, y1, c, d] of [
      [8.9, 11.6, 19.6, 19.58, '#7a62ba', '#8c74cc'],
      [11.6, 14.5, 19.58, 19.5, '#6450a4', '#7560b8'],
    ]) {
      const A = at(a0, r0, y0),
        D = at(a1, r0, y0),
        F = at(a1, r1, y1),
        E = at(a0, r1, y1),
        M = at(am, r1 - 0.3, y1 - 0.02)
      down(A, D, M, d)
      down(D, F, M, c)
      down(F, E, M, c)
      down(E, A, M, c)
    }
  }
  for (let i = 0; i < n; i++) {
    const c = (i + 0.5) * step,
      [deep, mid, light] = INK[i],
      p = (u, r, y) => at(c + u / r, r, y)
    const L = [p(-1.1, 14.3, 19.42), p(-2.75, 12.6, 19.36), p(-1.75, 10.6, 19.4), p(0, 9.05, 19.44)],
      R = [p(1.1, 14.3, 19.42), p(2.75, 12.6, 19.36), p(1.75, 10.6, 19.4), L[3]]
    const S = [p(0, 14.3, 19.1), p(0, 12.7, 18.8), p(0, 10.8, 18.98), L[3]]
    const T = [[deep, deep], [mid, mid], [light, light]]
    for (let k = 0; k < 3; k++) {
      const cl = k === 1 ? mid : T[k][0],
        cr = k === 1 ? deep : T[k][1]
      down(L[k], S[k + 1], S[k], cl)
      if (k < 2) down(L[k], L[k + 1], S[k + 1], k ? light : mid)
      down(R[k], S[k], S[k + 1], cr)
      if (k < 2) down(R[k], S[k + 1], R[k + 1], k ? mid : deep)
    }
    // gold hem, centre vein and side veins
    b.bar([...L, ...R.slice(0, 3).reverse()], 0.05, {c: GOLD, n: 4, smooth: false})
    b.bar(
      S.map(([x, y, z]) => [x, y - 0.02, z]),
      0.045,
      {c: PALE, n: 4, smooth: false},
    )
    for (const Q of [L, R])
      for (const k of [0, 1])
        b.bar(
          [Q[k], S[k + 1]].map(([x, y, z]) => [x, y - 0.02, z]),
          0.028,
          {c: GOLD, n: 4, smooth: false},
        )
    for (let k = 0; k < 5; k++)
      b.ball(0.055, ...p(0, 9.9 + k * 0.95, 18.82 + Math.abs(k - 2.4) * 0.06), {c: '#fff0c0', glow: true, detail: 0})
    // small star between two petals
    const g = i * step
    b.ball(0.17, ...at(g, 10.3, 19.3), {c: PALE, gem: true, glow: true, s: [1, 0.7, 1]})
    for (let k = 0; k < 6; k++) {
      const w = (tau * k) / 6,
        [x, y, z] = at(g, 10.3, 19.42)
      b.ball(0.13, x + 0.3 * cos(w), y, z + 0.3 * sin(w), {c: GOLD, gem: true, s: [1, 0.5, 1]})
    }
    // up-light: a brass shell bowl on three chains; the lit bed faces the ceiling
    b.at(...at(g, 12.7, 0), -g, () => {
      b.lathe([[0.02, 17.62], [0.16, 17.68], [0.44, 17.9], [0.56, 18.12], [0.52, 18.14]], 0, 0, 0, {n: 12, c: ['#8d5a2b', '#e8ae48']})
      b.lathe([[0.5, 18.08], [0.02, 18.11]], 0, 0, 0, {n: 12, c: '#ffcf8a', glow: true})
      b.ring(0.55, 0.032, 0, 18.13, 0, {c: PALE, rx: PI / 2, n: 12, m: 4})
      b.ball(0.09, 0, 17.56, 0, {c: '#7ff2ee', gem: true, glow: true, s: [1, 1.5, 1]})
      for (let k = 0; k < 3; k++) {
        const w = (tau * k) / 3
        b.bar(
          [[0.5 * cos(w), 18.12, 0.5 * sin(w)], [0.05 * cos(w), 18.95, 0.05 * sin(w)], [0, 19.5, 0]],
          0.016,
          {c: GOLD, n: 3, smooth: false},
        )
      }
      for (let k = 0; k < 6; k++) {
        const w = (tau * (k + 0.5)) / 6
        b.ball(0.045, 0.5 * cos(w), 17.97, 0.5 * sin(w), {c: '#ffe2a0', glow: true, detail: 0})
      }
    })
  }
  // The lid of the eye: a stepped gold collar with a cove, so the sky ends in a clean round edge.
  b.lathe([[9.12, 19.5], [9.05, 19.36], [8.86, 19.36], [8.82, 19.62], [8.72, 19.64], [8.7, 20.1]], 0, 0, CZ, {n: 48, c: GOLD})
  b.lathe([[8.68, 20.1], [8.72, 19.62]], 0, 0, CZ, {n: 48, c: '#7a5fc0'})
  b.ring(14.3, 0.09, 0, 19.36, CZ, {c: GOLD, rx: PI / 2, n: 72, m: 5})
  for (let i = 0; i < 72; i++) b.ball(0.06, ...at((tau * i) / 72, 8.95, 19.33), {c: i % 3 ? '#ffe2a0' : '#8ff3ee', glow: true, detail: 0})
  const g = b.done(false)
  for (const [k, m] of [['solid', solid], ['glow', lit]]) {
    const o = new T.Mesh(g[k], m)
    o.name = 'eye-ceiling'
    o.receiveShadow = true
    ctx.group('roof').add(o)
  }
}
