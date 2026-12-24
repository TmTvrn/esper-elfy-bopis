// The floor of the lagoon: poured resin with water light in it, five stepping stones in their ripples, a pearl curb, and the post at the right.
// First draft by the lead, as an example of how a piece is written.
import {Set3, T, block, hull, turned, slab, rope, ring, TAU} from '../../../style/pbr/kit.mjs'

export const ready = true
// middle of each stone and its radius, along the way in
const STONES = [[-0.97, -2.18, 0.15], [-0.67, -2.39, 0.18], [-0.22, -2.69, 0.185], [0.25, -2.99, 0.16], [0.56, -3.31, 0.115]]

/** A stone worn round: seven to nine sides, no two alike. */
function stone(r, seed) {
  const n = 11,
    pts = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.12 * Math.sin(seed * 7 + i * 2.3),
      k = r * (0.97 + 0.03 * Math.sin(seed * 3.1 + i * 4.7))
    pts.push([k * Math.cos(a), 0, k * Math.sin(a)], [k * Math.cos(a), 0.016, k * Math.sin(a)], [0.86 * k * Math.cos(a), 0.03, 0.86 * k * Math.sin(a)])
  }
  return hull(pts)
}
/** A ring laid flat into the floor, broken where the mold was joined. */
function ripple(r, wide, gaps, turn) {
  const outline = (a, b) => {
    const p = []
    for (let i = 0; i <= 10; i++) p.push([(r + wide) * Math.cos(a + ((b - a) * i) / 10), (r + wide) * Math.sin(a + ((b - a) * i) / 10)])
    for (let i = 10; i >= 0; i--) p.push([r * Math.cos(a + ((b - a) * i) / 10), r * Math.sin(a + ((b - a) * i) / 10)])
    return p
  }
  return Array.from({length: gaps}, (_, i) => slab(outline(turn + (i / gaps) * TAU, turn + ((i + 0.93) / gaps) * TAU), 0.004, 0))
}

export function build() {
  const s = new Set3('floor'),
    flat = [-Math.PI / 2, 0, 0]
  s.add('resin', new T.PlaneGeometry(14.5, 10.2), {at: [1.75, 0, -7.1], turn: flat})
  // the curb between the lagoon and the walk, and the walk itself
  s.add('ceramic', block(14.5, 0.05, 0.17, 0.012), {at: [1.75, -0.02, -1.92], a: '#8fd8cf', b: '#3b8f92', c: '#f1fbf4', rough: 0.24})
  s.add('stone', block(14.5, 0.05, 2.4, 0.01), {at: [1.75, -0.045, -0.63], a: '#cdbb9c', b: '#7c6f60', c: '#e6d8bd'})
  STONES.forEach(([x, z, r], i) => {
    s.add('stone', stone(r, i + 1), {at: [x, 0, z], a: '#f1e8d2', b: '#a79f8a', c: '#fff9ea', wear: 0.3})
    for (const [k, look] of [[1.75, {a: '#7fe9e6'}], [2.3, {a: '#4fc4dc'}], [2.85, {a: '#7fe9e6'}], [3.4, i % 2 ? {a: '#e79ad0'} : {a: '#a98cf0'}]])
      for (const g of ripple(r * k, 0.013, 3, i * 1.3 + k)) s.add('ceramic', g, {at: [x, 0.0005, z], turn: flat, b: '#2a7f98', wear: 0, coat: 0, rough: 0.5, k: [0], ...look})
  })
  // the post at the right, where the lagoon begins
  s.add('paintedWood', block(0.34, 4.9, 1.75, 0.03), {at: [2.53, 2.45, -1.1], along: 'y', a: '#2d4f7d', c: '#223b63', b: '#a07a52', k: [0.13], wear: 0.45})
  s.add('wood', block(0.42, 0.2, 1.83, 0.02), {at: [2.53, 0.1, -1.1], along: 'z', a: '#b08a5c', b: '#4e3a28', c: '#7f8f6a'})
  const eye = {at: [2.35, 1.42, -1.62], turn: [0, -Math.PI / 2, 0]}
  s.add('brass', ring(0.2, 0.032), {...eye, smooth: 50})
  s.add('brass', ring(0.155, 0.014), {...eye, smooth: 50})
  for (let i = 0; i < 8; i++) s.add('brass', turned([[0.014, 0], [0.014, 0.006], [0.008, 0.012], [0, 0.013]], 8), {at: [2.322, 1.42 + 0.2 * Math.sin((i / 8) * TAU), -1.62 + 0.2 * Math.cos((i / 8) * TAU)], turn: [0, 0, Math.PI / 2]})
  s.add('ceramic', new T.CircleGeometry(0.16, 20), {...eye, at: [2.352, 1.42, -1.62], a: '#1c8fa4', b: '#0c4a68', c: '#9ff0ea', k: [0]})
  s.add('rope', rope([2.34, 2.6, -1.9], [2.34, 1.9, -1.3], 0.12, 0.02))
  s.add('rope', rope([2.34, 1.24, -1.75], [2.34, 1.2, -1.45], 0.3, 0.012))
  return {group: s.finish()}
}
