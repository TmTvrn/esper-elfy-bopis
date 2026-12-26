// The Nightsilk cabinet: a claret case with two lit bays, the ten goo explorers who live in it, six hatches with their portraits, and the sign that melts.
// Everything is made as if you stood right in front of it: x to the right, y up, z out toward you. FRONT turns that into the room.
import {Set3, block, hull, turned, slab, tube, ring, ball, warp, T, V, PI, TAU} from '../../../style/pbr/kit.mjs'
import {CLARET, PLUM, COPPER, GOLD, YELLOW, SOOT, SLOT, BULB, TIMBER} from './looks.mjs'
import {aim, bolt, rivet, put, join, roundRect, splat, drip} from './parts.mjs'
export const ready = true
const FRONT = new T.Matrix4().makeBasis(V(0, 0, 1), V(0, 1, 0), V(-1, 0, 0)).setPosition(3.345, 0, -4.205), W = 3.13, BAYS = [-0.785, 0.785],
  CASE = {...CLARET, a: '#8a1238', b: '#2a0a10', c: '#7a1c50', smooth: 40}, EDGE = {...GOLD, smooth: 40}, DARK = {...SOOT, a: '#241318', smooth: 40}, BAR = {...SLOT, a: '#ffae48', c: '#fff0c0', k: [1.7, 0, 0, 1], smooth: 40},
  GEL = {a: '#ffffff', b: '#d8c8e0', c: '#ffffff', wear: 0, rough: 0.12, coat: 1, smooth: 62}, EYE = {a: '#0c0612', b: '#050208', smooth: 62},
  PINK = ['#ff2ca0', '#a80c62', '#ff9ad4'], TEAL = ['#2fdcb2', '#0a6452', '#8af0cc'], AMBER = ['#ffa234', '#a84c12', '#ffd070'], IVORY = '#f4e6c4', BRASS = '#d8963a', INK = '#2a1420', VIOLET = '#6a2ab0', SKY = '#4aa8e8', RED = '#d23a34'

// ---------------------------------------------------------------- the word. Letters 1 high, as outlines; S and G follow a line whose width swells
const brush = p => { const c = new T.CatmullRomCurve3(p.map(([x, y]) => V(x, y, 0)), false, 'centripetal'), n = 11, L = [], R = []; for (let i = 0; i <= n; i++) { const t = i / n, a = c.getPoint(t), d = c.getTangent(t), q = t * (p.length - 1), k = Math.min(p.length - 2, Math.floor(q)), w = p[k][2] + (p[k + 1][2] - p[k][2]) * (q - k); L.push([a.x - d.y * w, a.y + d.x * w]), R.push([a.x + d.y * w, a.y - d.x * w]) } return [...L, ...R.reverse()] }
const LETTERS = {
  I: [0.5, [[0, 0], [0.5, 0], [0.5, 0.11], [0.38, 0.16], [0.38, 0.84], [0.5, 0.89], [0.5, 1], [0, 1], [0, 0.89], [0.12, 0.84], [0.12, 0.16], [0, 0.11]]],
  H: [0.95, [[0, 0], [0.42, 0], [0.42, 0.11], [0.33, 0.16], [0.33, 0.42], [0.62, 0.42], [0.62, 0.16], [0.53, 0.11], [0.53, 0], [0.95, 0], [0.95, 0.11], [0.86, 0.16], [0.86, 0.84], [0.95, 0.89], [0.95, 1], [0.53, 1], [0.53, 0.89], [0.62, 0.84], [0.62, 0.58], [0.33, 0.58], [0.33, 0.84], [0.42, 0.89], [0.42, 1], [0, 1], [0, 0.89], [0.09, 0.84], [0.09, 0.16], [0, 0.11]]],
  N: [0.95, [[0, 0], [0.36, 0], [0.36, 0.11], [0.27, 0.16], [0.27, 0.6], [0.67, 0], [0.86, 0], [0.86, 0.84], [0.95, 0.89], [0.95, 1], [0.59, 1], [0.59, 0.89], [0.68, 0.84], [0.68, 0.44], [0.31, 1], [0, 1], [0, 0.89], [0.09, 0.84], [0.09, 0.16], [0, 0.11]]],
  T: [0.85, [[0.2, 0], [0.65, 0], [0.65, 0.11], [0.54, 0.16], [0.54, 0.86], [0.66, 0.86], [0.73, 0.68], [0.85, 0.68], [0.83, 1], [0.02, 1], [0, 0.68], [0.12, 0.68], [0.19, 0.86], [0.31, 0.86], [0.31, 0.16], [0.2, 0.11]]],
  L: [0.78, [[0, 0], [0.76, 0], [0.78, 0.36], [0.66, 0.36], [0.58, 0.14], [0.33, 0.14], [0.33, 0.84], [0.44, 0.89], [0.44, 1], [0, 1], [0, 0.89], [0.1, 0.84], [0.1, 0.16], [0, 0.11]]],
  K: [0.96, [[0, 0], [0.42, 0], [0.42, 0.11], [0.33, 0.16], [0.33, 0.34], [0.42, 0.44], [0.59, 0.16], [0.53, 0.11], [0.53, 0], [0.96, 0], [0.96, 0.11], [0.87, 0.16], [0.58, 0.61], [0.8, 0.84], [0.9, 0.89], [0.9, 1], [0.5, 1], [0.5, 0.89], [0.57, 0.84], [0.33, 0.58], [0.33, 0.84], [0.42, 0.89], [0.42, 1], [0, 1], [0, 0.89], [0.1, 0.84], [0.1, 0.16], [0, 0.11]]],
  S: [0.74, brush([[0.66, 0.68, 0.05], [0.6, 0.88, 0.08], [0.37, 0.935, 0.065], [0.17, 0.79, 0.12], [0.3, 0.58, 0.135], [0.5, 0.43, 0.135], [0.58, 0.22, 0.12], [0.36, 0.065, 0.065], [0.12, 0.12, 0.08], [0.07, 0.33, 0.05]])],
  G: [0.92, [...brush([[0.8, 0.68, 0.05], [0.74, 0.88, 0.08], [0.5, 0.935, 0.065], [0.22, 0.78, 0.12], [0.13, 0.5, 0.135], [0.22, 0.2, 0.12], [0.48, 0.065, 0.065], [0.72, 0.14, 0.09], [0.74, 0.44, 0.115]])]],
}
function word(s, text, wide, high, at) {
  const gap = 0.11, all = [...text].reduce((a, c) => a + LETTERS[c][0] + gap, -gap), k = wide / all, face = new T.Color('#fff6dc').multiplyScalar(1.7), mid = new T.Color('#b8f0dc').multiplyScalar(1.4), low = new T.Color('#0cb4a8').multiplyScalar(1.5), melt = y => (y > 0.5 ? mid.clone().lerp(face, Math.min(1, (y - 0.5) * 2.6)) : low.clone().lerp(mid, Math.max(0, y) * 2))
  let x = -wide / 2
  ;[...text].forEach((c, i) => {
    const [w, o] = LETTERS[c], bend = u => 0.05 * (1 - ((x + u * k) / (wide / 2)) ** 2), lay = (dx, dy, dz) => ({matrix: at.clone().multiply(new T.Matrix4().makeTranslation(x + dx, bend(w / 2) - high / 2 + dy, dz)).multiply(new T.Matrix4().makeScale(k, high, 1))})
    const shapes = c === 'G' ? [o, [[0.46, 0.4], [0.9, 0.4], [0.9, 0.52], [0.46, 0.52]]] : [o]
    for (const q of shapes) {
      s.add('enamel', slab(q, 0.03, 0.007), {...lay(0, 0, 0.022), ...GEL, k: [], tint: (a, y) => melt(y)})
      s.add('enamel', slab(q, 0.03, 0), {...lay(-0.008, -0.014, 0.0), ...GEL, tint: '#0c5a5c'})
    }
    // the feet of the letters melt
    const run = {N: [[0.2, 0.16, 1]], I: [[0.25, 0.26, 1.1]], G: [[0.45, 0.13, 0.8]], H: [[0.2, 0.1, 0.8], [0.76, 0.24, 1.1]], T: [[0.42, 0.17, 0.9]], S: [[0.34, 0.27, 1.1]], L: [[0.22, 0.14, 0.9], [0.6, 0.24, 1]], K: [[0.2, 0.2, 1]]}[c]
    for (const [u, l, r] of run) s.add('enamel', drip(l * high * (1 + 0.25 * Math.sin(i * 2.3)), 0.014 * r, {n: 8, wide: 1.5}), {matrix: lay(0, 0, 0).matrix.clone().multiply(new T.Matrix4().makeScale(1 / k, 1 / high, 1)), at: [u * k, 0.012, 0.034], ...GEL, tint: '#1fb6a4'})
    x += (w + gap) * k
  })
}

// ---------------------------------------------------------------- the explorers
// they sit between the light strips of their case, closer than any lamp of the room can reach, so their colors are laid on brighter
const lit = tint => (typeof tint === 'function' ? (x, y, z) => new T.Color(tint(x, y, z)).multiplyScalar(2.7) : new T.Color(tint).multiplyScalar(2.7))
const dome = (r, n = 16) => put(turned([[r, -r * 0.5], [r, 0], [r * 0.87, r * 0.5], [r * 0.5, r * 0.87], [0, r]], n), [0, 0, 0], [PI / 2, 0, 0])
/** One goo explorer, standing at 0 and looking at you. who: which of the ten; into: a part that can move. */
function explorer(s, who, m, into) {
  const [c, deep, pale] = [PINK, TEAL, AMBER][who % 3], w = [0.185, 0.17, 0.165][who % 3], h = [0.27, 0.3, 0.31][who % 3], f = {matrix: m, into}
  const gel = (g, tint, o) => s.add('vinyl', g, {...f, ...GEL, tint: lit(tint), ...o}), round = (r, at, tint = c, size = 1, d = 1) => gel(ball(r, r < 0.0135 ? 0 : d), tint, {at, size}), bar = (p, r, tint, o = {}) => gel(tube(p, r, {n: 6, steps: p.length > 2 ? 6 : 1, ...o}), tint)
  const C = new T.Color(c), D = new T.Color(deep), P = new T.Color(pale)
  // the body sits in its own puddle, dark and thick below, thin and pale on the crown
  const side = [[0, 0.004], [1.18, 0.0], [1.26, 0.035], [1.1, 0.07], [0.88, 0.1], [0.92, 0.2], [1.02, 0.36], [1.03, 0.54], [0.93, 0.73], [0.72, 0.89], [0.4, 0.985], [0, 1.01]]
  gel(warp(turned(side.map(([r, y]) => [r * w, y * h]), 20), (x, y, z) => { const a = Math.atan2(x, z), k = 1 + (y < 0.1 * h ? 0.1 * Math.sin(a * 3 + who) + 0.05 * Math.sin(a * 5 + who * 2) : 0); return [x * k, y, z * k * 0.94] }), (x, y) => (y > 0.55 * h ? C.clone().lerp(P, ((y / h - 0.55) / 0.46) ** 2 * 0.55) : D.clone().lerp(C, Math.min(1, 0.35 + y / h / 0.55 * 0.65))))
  for (const e of [-1, 1]) {
    round(0.052, [e * w * 0.58, 0.032, w * 0.92], c, [1.1, 0.75, 1.15]) // feet
    const up = who % 2 ? 0.35 + 0.4 * (e > 0) : 0.3 + 0.12 * e, hand = [e * (w + 0.055), h * up + 0.02, 0.075]
    if (who !== 4) bar([[e * w * 0.8, h * 0.34, 0.03], [e * (w + 0.03), h * (0.2 + up * 0.4), 0.05], hand], 0.021, c), round(0.034, hand)
    if (who !== 5) { // feelers, one always a little crooked
      const lean = 0.07 + 0.02 * Math.sin(who * 3 + e), top = h + 0.085 + 0.02 * Math.sin(who * 5 + e * 2)
      bar([[e * 0.05, h * 0.92, 0], [e * lean, h + 0.04, 0.0], [e * (lean + 0.025), top, 0.015]], 0.0135, c), round(0.032, [e * (lean + 0.028), top + 0.012, 0.017], pale)
    }
  }
  // face
  const eyes = who === 5 ? [-0.075, 0, 0.075] : [-0.066, 0.066], R = who === 5 ? 0.03 : 0.038
  for (const x of eyes) {
    const y = h * 0.6 + (who === 5 && !x ? 0.035 : 0), a = Math.asin(Math.min(0.9, x / (w * 0.98))), z = Math.cos(a) * w * 0.96 * Math.sqrt(1 - ((y / h - 0.45) / 0.62) ** 2 * 0.42)
    s.add('eye', dome(R, 18), {...f, at: [x, y, z - 0.012], size: [0.92, 1.18, 0.6], ...EYE})
    round(R * 0.33, [x - R * 0.28, y + R * 0.52, z + 0.0125], '#ffffff', [1, 1.1, 0.4]), round(R * 0.17, [x + R * 0.32, y - R * 0.45, z + 0.0125], pale, [1, 1, 0.4])
  }
  if (who % 3 === 1) round(0.022, [0, h * 0.37, w * 0.945], INK, [1, 0.9, 0.5])
  else bar([[-0.028, h * 0.4, w * 0.95], [0, h * 0.355, w * 0.985], [0.028, h * 0.4, w * 0.95]], 0.0055, INK)
  // what each of them never leaves home without
  if (who === 0) { for (const e of [-1, 1]) gel(slab([[0, 0], [0.125, 0.022], [0.125, 0.142], [0, 0.12]].map(([x, y]) => (e > 0 ? [x, y] : [-x, y])).sort(() => 0), 0.008, 0.002), e > 0 ? IVORY : '#e8cf98', {at: [0, 0.015, w + 0.062], turn: [-0.15, -0.35 * e, 0]}); for (let i = 0; i < 4; i++) round(0.009, [-0.09 + i * 0.03, 0.07 + 0.022 * Math.sin(i * 2), w + 0.112 - 0.012 * i], i === 3 ? RED : TEAL[0], [1, 1, 0.4]) } // an atlas
  if (who === 1) { bar([[w * 0.86, 0.12, 0.08], [w * 1.0, 0.2, 0.09], [w * 1.03, h + 0.07, 0.05], [w * 0.9, h + 0.12, 0.05]], 0.016, VIOLET); round(0.02, [w * 0.88, h + 0.122, 0.05], IVORY); goggles(SKY) } // a snorkel
  if (who === 2) { gel(turned([[0.05, 0], [0.052, 0.022], [0.04, 0.03], [0.036, 0.018], [0, 0.02]], 16), BRASS, {at: [0, h * 0.86, w * 0.74], turn: [PI / 2 - 0.5, 0, 0]}); s.add('lamp', turned([[0.036, 0.018], [0.02, 0.03], [0, 0.033]], 12), {...f, at: [0, h * 0.86, w * 0.74], turn: [PI / 2 - 0.5, 0, 0], ...BAR, smooth: 60}); band2(0.86, 0.83, VIOLET) } // a lamp on a strap
  if (who === 3) { bar([[-w * 0.35, h * 0.6, w * 0.95], [-w * 0.62, h * 0.66, w * 1.4]], 0.03, BRASS), bar([[-w * 0.6, h * 0.655, w * 1.36], [-w * 0.82, h * 0.7, w * 1.75]], 0.038, '#8a3a1c'), bar([[-w * 0.8, h * 0.696, w * 1.7], [-w * 0.86, h * 0.708, w * 1.8]], 0.045, BRASS) } // a spyglass
  if (who === 4) { const g = ring(w * 1.16, 0.042, {n: 22, m: 8}); gel(g, x => RED, {at: [0, h * 0.27, 0], turn: [PI / 2, 0, 0]}); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3; gel(ring(w * 1.16, 0.0435, {n: 3, m: 8, arc: 0.42}), IVORY, {at: [0, h * 0.27, 0], turn: [PI / 2, a, 0]}) } } // a swimming ring
  if (who === 5) { round(0.09, [0, h + 0.005, -0.01], SKY, [1.15, 0.62, 1.15], 2); gel(turned([[0.0, 0], [0.13, 0.0], [0.128, 0.012], [0, 0.03]], 18), '#2a62c0', {at: [0, h * 0.95, 0.045]}); round(0.018, [0, h + 0.062, -0.01], IVORY); bar([[w + 0.055, 0.09, 0.075], [w + 0.085, 0.24, 0.1]], 0.009, '#b8c4d0'); gel(turned([[0, -0.02], [0.03, -0.016], [0.042, 0.012], [0.036, 0.012], [0, -0.008]], 14), '#b8c4d0', {at: [w + 0.09, 0.27, 0.105], turn: [0.9, 0, 0]}) } // a pilot with a ladle
  if (who === 6) { for (const e of [-1, 1]) gel(turned([[0, 0.05], [0.04, 0.046], [0.056, 0.026], [0.058, 0], [0, 0]], 16), SKY, {at: [e * w * 0.93, h * 0.62, 0], turn: [0, 0, -e * PI / 2]}); gel(ring(w * 1.08, 0.013, {n: 16, m: 6, arc: PI}), IVORY, {at: [0, h * 0.62, 0], size: [1, 1.02, 1]}) } // it listens to the pipes
  if (who === 7) goggles(BRASS, 0.052)
  if (who === 8) { gel(turned([[0, 0], [w * 1.32, -0.012], [w * 1.36, 0.0], [w * 0.8, 0.014], [w * 0.74, 0.09], [w * 0.6, 0.112], [0, 0.102]], 22), '#c98a3a', {at: [0, h * 0.86, 0], turn: [-0.08, 0, 0.05]}); gel(turned([[w * 0.8, 0.012], [w * 0.83, 0.016], [w * 0.8, 0.042], [w * 0.76, 0.042]], 22), VIOLET, {at: [0, h * 0.86, 0], turn: [-0.08, 0, 0.05]}) } // the one with the hat
  if (who === 9) { bar([[-w * 1.1, 0.1, 0.1], [w * 0.2, h + 0.1, -0.14]], 0.009, '#8a5a30', {straight: true}); round(0.07, [w * 0.3, h + 0.1, -0.16], VIOLET, [1, 0.95, 1], 2); for (const e of [-1, 1]) round(0.026, [w * 0.3 + e * 0.03, h + 0.18, -0.15], '#8a4ad0', [1.3, 0.8, 0.7]) } // off to see the world
  function goggles(tint, r = 0.055) { for (const e of [-1, 1]) gel(ring(r, 0.009, {n: 14, m: 5}), tint, {at: [e * 0.066, h * 0.6, w * 0.965], turn: [0, e * 0.36, 0]}); bar([[-0.02, h * 0.62, w * 1.02], [0.02, h * 0.62, w * 1.02]], 0.007, tint) }
  function band2(y, r, tint) { gel(turned([[w * r, h * y - 0.012], [w * (r + 0.05), h * y - 0.008], [w * (r + 0.02), h * y + 0.012], [w * (r - 0.06), h * y + 0.016]], 20), tint, {turn: [0.05, 0, 0]}) }
}

export function build() {
  const s = new Set3('cabinet'), at = (x, y, z) => ({at: [x, y, z], matrix: FRONT}), wood = (g, o) => s.add('enamel', g, {...CASE, ...o}), edge = (g, o) => s.add('brass', g, {...EDGE, ...o}), dark = (g, o) => s.add('enamel', g, {...DARK, ...o}), light = (g, o) => s.add('lamp', g, {...BAR, ...o})
  const place = (x, y, z, turn = 0) => FRONT.clone().multiply(new T.Matrix4().makeTranslation(x, y, z)).multiply(new T.Matrix4().makeRotationY(turn))
  /** A long light in a brass tray. */
  const strip = (x, y, w, h = 0.05, z = 0.03) => { edge(slab(roundRect(w, h, h * 0.4, 2), 0.022, 0.007, {holes: [roundRect(w - 0.026, h - 0.022, h * 0.22, 2).reverse()]}), at(x, y, z)); light(block(w - 0.024, h - 0.02, 0.026, 0.006), at(x, y, z + 0.014)) }
  // ---- the case
  wood(block(W, 2.32, 0.06, 0.02), at(0, 1.2, -0.68)) // back
  for (const e of [-1, 1]) wood(block(0.07, 2.32, 0.72, 0.022), at(e * (W / 2 - 0.035), 1.2, -0.34)), edge(block(0.02, 2.2, 0.03, 0.006), at(e * (W / 2 + 0.004), 1.2, -0.03))
  wood(block(W, 0.1, 0.74, 0.028), at(0, 2.36, -0.34))
  dark(block(W - 0.06, 0.08, 0.66, 0.012), at(0, 0.04, -0.36))
  wood(block(W - 0.04, 0.82, 0.62, 0.02), at(0, 0.49, -0.335))
  edge(block(W + 0.03, 0.035, 0.05, 0.012), at(0, 0.085, -0.03))
  // pillars: rounded, with a brass bead on both sides and small port lights
  for (const x of [-W / 2 + 0.075, 0, W / 2 - 0.075]) {
    const w = x ? 0.13 : 0.17
    wood(slab(roundRect(w, 2.28, 0.04, 3), 0.07, 0.022, {curve: 2}), at(x, 1.24, -0.03))
    for (const e of [-1, 1]) edge(block(0.012, 2.12, 0.014, 0.004), at(x + e * (w / 2 - 0.026), 1.24, 0.04))
    for (const y of [0.4, 1.12, 1.62, 2.1]) { edge(turned([[0.032, 0], [0.034, 0.012], [0.026, 0.02], [0.02, 0.012]], 14), {matrix: place(x, y, 0.036), turn: [PI / 2, 0, 0]}); light(turned([[0.022, 0.008], [0.012, 0.024], [0, 0.028]], 10), {matrix: place(x, y, 0.036), turn: [PI / 2, 0, 0], smooth: 60}) }
  }
  // rails with their light strips: over the glass, along the middle shelf, over the hatches
  for (const [y, h] of [[2.27, 0.13], [0.985, 0.17]]) wood(block(W - 0.1, h, 0.1, 0.03), at(0, y, -0.03))
  BAYS.forEach((X, b) => {
    const w = 1.36, y0 = 1.075, y1 = 2.205
    for (const i of [-1, 0, 1]) strip(X + i * 0.45, 2.275, 0.3), strip(X + i * 0.45, 0.985, 0.27, 0.05)
    // bezel of the window with cut corners, brass inside
    const cut = (w, h, c) => [[w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2 - c], [w / 2 - c, h / 2], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c], [-w / 2, -h / 2 + c], [-w / 2 + c, -h / 2]]
    const my = (y0 + y1) / 2, H = y1 - y0
    wood(slab(cut(w + 0.02, H + 0.02, 0.06), 0.05, 0.014, {holes: [cut(w - 0.08, H - 0.08, 0.05).reverse()]}), at(X, my, -0.012))
    edge(slab(cut(w - 0.07, H - 0.07, 0.05), 0.05, 0.008, {holes: [cut(w - 0.105, H - 0.105, 0.045).reverse()]}), at(X, my, -0.004))
    s.add('glass', block(w - 0.08, H - 0.08, 0.008, 0.002), {...at(X, my, 0.004), a: '#ffd8c0', b: '#a06a50', c: '#fff4e4', k: [0.008], wear: 0, scale: 0.12, smooth: 0})
    // inside: three niches with a warm back, a floor over the shelf below, the middle shelf
    for (const i of [-1, 0, 1]) for (const y of [1.28, 1.88]) s.add('enamel', slab(cut(0.43, 0.52, 0.09), 0.02, 0.008), {...at(X + i * 0.45, y, -0.645), a: '#c4562a', b: '#5a1c1c', c: '#e88a4a', wear: 0.15, rough: 0.3, smooth: 40})
    wood(block(w + 0.1, 0.09, 0.66, 0.012), at(X, 1.03, -0.345))
    wood(block(w + 0.06, 0.135, 0.63, 0.016), at(X, 1.545, -0.335))
    edge(block(w - 0.08, 0.03, 0.05, 0.01), at(X, 2.062, -0.156)), light(block(w - 0.14, 0.014, 0.03, 0.005), at(X, 2.044, -0.156)) // a rail with a light in it
    strip(X, 1.545, w - 0.14, 0.06, -0.022)
    light(block(w - 0.2, 0.02, 0.03, 0.006), at(X, 1.474, -0.08)), light(block(w - 0.2, 0.02, 0.03, 0.006), at(X, 2.2, -0.08))
    // hatches with portraits, drawers with a round lock
    for (const [i, u] of [-0.45, 0, 0.45].entries()) {
      const x = X + u, [c, deep, pale] = [PINK, TEAL, AMBER][i]
      wood(slab(roundRect(0.42, 0.56, 0.03, 2), 0.03, 0.01), at(x, 0.62, -0.035))
      edge(slab(cut(0.36, 0.48, 0.05), 0.026, 0.008, {holes: [cut(0.31, 0.43, 0.04).reverse()]}), at(x, 0.625, -0.01))
      s.add('paper', slab(cut(0.312, 0.432, 0.04), 0.012, 0.002), {...at(x, 0.625, -0.011), a: ['#6a2358', '#5a5230', '#4a2464'][i], b: '#2a1024', c: '#a86a4a', wear: 0.5, smooth: 40})
      const gel = (g, tint, a, b, z, size = 1) => s.add('vinyl', g, {at: [a, b, z], size, matrix: place(x, 0.6, 0.0), ...GEL, tint})
      gel(dome(0.1, 20), deep, 0, -0.105, 0, [1.12, 0.75, 0.24]), gel(dome(0.1, 20), c, 0, 0.0, 0.004, [1.05, 1, 0.34])
      for (const e of [-1, 1]) {
        gel(tube([[e * 0.03, 0.08, 0.006], [e * 0.05, 0.12, 0.01], [e * (0.066 + 0.008 * b), 0.145 + 0.012 * (i === 1 ? e : -e), 0.012]], 0.009, {n: 5, steps: 5}), c, 0, 0, 0), gel(ball(0.02, 1), pale, e * (0.066 + 0.008 * b), 0.155 + 0.012 * (i === 1 ? e : -e), 0.012)
        s.add('eye', dome(0.02, 10), {at: [e * 0.04, 0.012, 0.032], size: [0.9, 1.25, 0.5], matrix: place(x, 0.6, 0.0), ...EYE}), gel(dome(0.006, 6), '#ffffff', e * 0.04 - 0.005, 0.024, 0.042)
      }
      gel(tube([[-0.018, -0.035 - 0.012 * (i === 1), 0.034], [0, -0.04, 0.036], [0.018, -0.035 - 0.012 * (i === 1), 0.034]], 0.0035, {n: 4, steps: 4}), INK, 0, 0, 0)
      for (const [a, r] of [[-0.105, 0.17], [0.108, -0.165]]) gel(hull([[0, 0.022, 0], [0.014, 0, 0], [0, -0.022, 0], [-0.014, 0, 0], [0, 0, 0.006]]), pale, a, r, 0.002)
      wood(slab(roundRect(0.42, 0.2, 0.03, 2), 0.03, 0.01), at(x, 0.21, -0.033))
      strip(x, 0.262, 0.3, 0.042, -0.006)
      edge(turned([[0.036, 0], [0.038, 0.014], [0.028, 0.024], [0.024, 0.014]], 16), {matrix: place(x + 0.08, 0.182, -0.004), turn: [PI / 2, 0, 0]})
      light(turned([[0.026, 0.01], [0.014, 0.028], [0, 0.032]], 12), {matrix: place(x + 0.08, 0.182, -0.004), turn: [PI / 2, 0, 0], smooth: 60})
      edge(rivet(0.012), {matrix: place(x - 0.17, 0.182, -0.004), turn: [PI / 2, 0, 0]})
    }
  })
  // ---- who lives here: three upstairs in each bay, three and one below, and the box one of them came in
  const NESTS = [[0, 2, [3, 4, 5]], [0, 1, [6, 7, 8]], [1, 2, [0, 1, 2]], [1, 1, [9]]], stand = (b, row, i) => [BAYS[b] + (i - 1) * 0.45, row === 2 ? 1.613 : 1.078, -0.29]
  const scout = s.part('scout', V(...stand(0, 2, 0)).applyMatrix4(FRONT).toArray())
  for (const [b, row, list] of NESTS) list.forEach((who, i) => {
    const [x, y, z] = stand(b, row, i), k = row === 1 ? 0.88 : 1.05, lean = 0.22 * Math.sin(who * 1.7 + 0.6) + 0.42
    edge(turned([[0.225, 0], [0.225, 0.008], [0.21, 0.014], [0, 0.014]], 18), at(x, y, z))
    const m = new T.Matrix4().makeRotationY(lean).scale(V(k, k, k)).setPosition(0, 0.014, 0)
    if (who === 3) explorer(s, who, new T.Matrix4().extractRotation(FRONT).multiply(m), 'scout')
    else explorer(s, who, place(x, y, z).multiply(m))
  })
  {
    const [x, y, z] = stand(1, 1, 1.5), box = (g, o) => s.add('paper', g, {a: '#e2a02c', b: '#7a4412', c: '#ffd070', wear: 0.5, smooth: 40, ...o})
    box(block(0.6, 0.2, 0.34, 0.02), at(x, y + 0.1, z)), box(block(0.64, 0.05, 0.38, 0.014), {matrix: place(x, y + 0.226, z)})
    for (const u of [-0.2, 0.2]) s.add('cloth', block(0.05, 0.262, 0.39, 0.008), {...at(x + u, y + 0.125, z), a: VIOLET, b: '#2a0c4a', c: '#a86ae0', smooth: 40})
    s.add('paper', splat(0.15, 0.008), {...at(x, y + 0.098, z + 0.169), a: '#6a2a80', b: '#2a1028', wear: 0.3, smooth: 40})
  }
  // ---- the crown: the sign over the far bay, a lower ledge with bulbs over the near one, so that the park's round mark on the wall stays in view
  const X = -0.78, arch = (w, h, up, c, n = 12) => [[-w / 2, h - c], [-w / 2, c], [-w / 2 + c, 0], [w / 2 - c, 0], [w / 2, c], [w / 2, h - c], [w / 2 - c, h], ...Array.from({length: n - 1}, (_, i) => { const t = 1 - ((i + 1) / n) * 2; return [t * (w / 2 - c), h + up * (1 - t * t)] }), [-w / 2 + c, h]]
  const tilt = FRONT.clone().multiply(new T.Matrix4().makeTranslation(X, 2.4, 0.03)).multiply(new T.Matrix4().makeRotationX(-0.03)), SIGN = {matrix: tilt}
  wood(slab(arch(1.6, 0.6, 0.075, 0.07), 0.14, 0.034, {curve: 2}), {...SIGN, at: [0, 0, -0.12], ...CLARET, a: '#7a1c4c', smooth: 40})
  edge(slab(arch(1.48, 0.5, 0.07, 0.055), 0.03, 0.009, {holes: [arch(1.435, 0.455, 0.07, 0.045).reverse().map(([x, y]) => [x, y + 0.0225])]}), {...SIGN, at: [0, 0.05, 0.012]})
  s.add('enamel', slab(arch(1.45, 0.47, 0.07, 0.05), 0.016, 0.003), {...SIGN, at: [0, 0.065, 0.01], ...PLUM, a: '#33125e', b: '#12062a', rough: 0.14, smooth: 40})
  word(s, 'NIGHTSILK', 1.29, 0.33, tilt.clone().multiply(new T.Matrix4().makeTranslation(0, 0.325, 0.03)))
  for (const x of [-0.765, 0.765]) for (const y of [0.05, 0.55]) edge(put(bolt(0.017), [0, 0, 0], [PI / 2, 0, 0]), {...SIGN, at: [x, y, 0.018]})
  for (const x of [-0.6, -0.2, 0.2, 0.6]) dark(block(0.05, 0.12, 0.5, 0.012), at(X + x, 2.45, -0.3)) // what holds it up
  wood(slab(arch(1.4, 0.12, 0.03, 0.035), 0.5, 0.03, {curve: 2}), at(0.88, 2.41, -0.47))
  edge(block(1.2, 0.02, 0.02, 0.006), at(0.88, 2.44, 0.035))
  // small bulbs on brass arms
  const spot = (x, y, z, i) => { const p = V(x, y, z).applyMatrix4(FRONT), a = 0.25 * Math.sin(i * 2.1), at3 = (q, r, t) => V(q, r, t).applyMatrix4(FRONT).toArray(), end = [x + a * 0.1, y + 0.085, z + 0.1]
    edge(tube([p.toArray(), at3(x, y + 0.07, z + 0.01), at3(x + a * 0.06, y + 0.095, z + 0.05), at3(...end)], 0.0095, {n: 6, steps: 10}))
    edge(turned([[0.026, -0.03], [0.03, 0.0], [0.034, 0.012], [0.024, 0.016]], 12), {matrix: aim(at3(...end), V(a, -0.15, 1).transformDirection(FRONT).toArray())})
    s.add('lamp', ball(0.032, 1), {at: at3(end[0] + a * 0.03, end[1] - 0.004, end[2] + 0.034), ...BULB, k: [1.8], c: '#fff4d0', smooth: 60}) }
  ;[-0.62, -0.31, 0, 0.31, 0.62].forEach((x, i) => spot(X + x, 3.0 + 0.075 * (1 - (x / 0.8) ** 2) - 0.012, -0.03, i))
  ;[0.42, 0.88, 1.34].forEach((x, i) => spot(x, 2.545, -0.06, i + 5))
  // a glass drop under the sign, violet with a light in it
  const drop = turned([[0, -0.105], [0.03, -0.098], [0.05, -0.066], [0.048, -0.035], [0.028, 0.02], [0.01, 0.062], [0, 0.08]], 30)
  s.add('crystal', drop, {matrix: tilt, at: [0.28, 0.02, 0.075], a: '#7a22f0', b: '#220664', c: '#c890ff', k: [0.32, 1, 0], wear: 0, smooth: 60})
  edge(turned([[0.016, 0.0], [0.018, 0.014], [0.008, 0.024], [0, 0.026]], 10), {matrix: tilt, at: [0.28, 0.085, 0.075]})
  const group = s.finish(), one = group.getObjectByName('scout')
  // the pathfinder looks along the hall, waits, and looks back
  return {group, tick: t => { const q = Math.sin(t * 0.45), k = Math.sin(t * 2.2); one.rotation.y = 0.5 * Math.tanh(q * 3) * (t ? 1 : 0), one.scale.set(1 - 0.012 * k, 1 + 0.018 * k, 1 - 0.012 * k) }}
}
