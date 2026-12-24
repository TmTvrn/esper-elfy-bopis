// The back of the lagoon: the turquoise plank wall, the long shelf against it, the island shelf in front, and what stands on the roof.
// Board tops are fixed, because the game puts the real packs there: island 0.10 0.45 0.80 1.15, wall 0.10 0.55 1.00 1.60.
// The toys and signs on top are in shelves/top.mjs.
import {Set3, block, turned, slab, tube, ring, PI} from '../../../style/pbr/kit.mjs'
import {dress} from './shelves/top.mjs'
import {LOOK} from './shelves/looks.mjs'
import {waterLight} from './shelves/water.mjs'

export const ready = true

/** A wall bracket: a wedge under a board, its long side along the board's depth, reaching back from the front. */
const wedge = slab([[0, 0], [0.15, 0], [0.15, -0.025], [0.115, -0.04], [0.05, -0.06], [0.028, -0.13], [0, -0.14]], 0.028, 0.006)

/** One run of boards with a lip at the front and, here and there, a card holder. front: +1 the lip looks at the guest, -1 away. */
function board(s, x0, x1, top, z, deep, n, front = 1) {
  const w = x1 - x0,
    x = (x0 + x1) / 2,
    edge = z + (front * deep) / 2
  s.add('wood', block(w - 0.008, 0.03, deep, 0.008), {at: [x, top - 0.015, z], ...(n % 3 === 1 ? LOOK.woodDark : LOOK.wood)})
  s.add('wood', block(w - 0.03, 0.046, 0.022, 0.008), {at: [x, top - 0.025, edge + front * 0.004], ...(n % 3 === 1 ? LOOK.wood : LOOK.woodPale)})
  if (n % 2) return
  const cx = x + (((n * 7) % 5) - 2) * 0.11 * w * 0.5
  s.add('brass', block(0.13, 0.042, 0.006, 0.002), {at: [cx, top - 0.028, edge + front * 0.018], ...LOOK.brass})
  s.add('vinyl', block(0.108, 0.028, 0.004, 0.001), {at: [cx, top - 0.028, edge + front * 0.022], ...LOOK.pale})
}

function wallCase(s) {
  // seven broad panels of the back wall; its face is at z -11.55
  for (let i = 0; i < 7; i++) {
    const w = 9.3 / 7
    s.add('paintedWood', block(w - 0.016, 4.7, 0.1, 0.018), {at: [-4.85 + (i + 0.5) * w, 2.35, -11.6], ...(i % 2 ? LOOK.wallB : LOOK.wallA)})
  }
  s.add('paintedWood', block(9.3, 4.7, 0.02, 0), {at: [-0.2, 2.35, -11.66], ...LOOK.wallB}) // so no gap looks through
  s.add('paintedWood', block(7.9, 1.98, 0.02, 0), {at: [-0.25, 1.05, -11.535], ...LOOK.back}) // the wall shelf's own back, or it reads as a wire rack
  const posts = [-4.22, -1.9, 0.14, 2.2, 3.72],
    ends = [-4.25, -1.9, 0.14, 2.2, 3.75]
  for (const x of posts) {
    for (const [z, wide] of [[-11.075, 0.09], [-11.51, 0.062]]) {
      s.add('paintedWood', block(wide, 2.05, 0.062, 0.012), {at: [x, 1.025, z], ...LOOK.post})
      s.add('paintedWood', block(wide + 0.03, 0.06, 0.092, 0.016), {at: [x, 0.03, z], ...LOOK.dark})
    }
    // a collar and a head block where the roof rests
    s.add('paintedWood', block(0.125, 0.05, 0.11, 0.014), {at: [x, 2.02, -11.09], ...LOOK.dark})
    for (const top of [0.55, 1.0, 1.6, 2.04]) s.add('wood', wedge, {at: [x - 0.014, top - (top > 2 ? 0.02 : 0.03), -11.11], turn: [0, PI / 2, 0], ...LOOK.woodDark})
    s.add('brass', turned([[0.02, 0], [0.018, 0.008], [0.008, 0.015], [0, 0.016]], 8), {at: [x, 2.07, -11.05], turn: [PI / 2, 0, 0], ...LOOK.brass})
  }
  ;[0.1, 0.55, 1.0, 1.6].forEach((top, j) => {
    for (let i = 0; i < 4; i++) board(s, ends[i], ends[i + 1], top, -11.33, 0.55, i + j)
  })
  // the roof: one long plank, sagging a little between its posts
  const line = []
  for (let i = 0; i < 4; i++)
    for (let k = i ? 1 : 0; k <= 6; k++) line.push([ends[i] + ((ends[i + 1] - ends[i]) * k) / 6, 2.1 - 0.016 * Math.sin((k / 6) * PI)])
  s.add('wood', slab([...line, ...line.map(([x, y]) => [x, y - 0.066]).reverse()], 0.6, 0.014), {at: [0, 0, -11.65], ...LOOK.woodPale})
}

function island(s) {
  // the middle wall of upright planks, its cap rail and the plinth
  for (let i = 0; i < 9; i++) s.add('paintedWood', block(0.427, 1.38, 0.04, 0.008), {at: [-2.18 + (i + 0.5) * 0.43, 0.75, -7.0], ...LOOK.dark})
  s.add('wood', block(3.98, 0.055, 0.15, 0.016), {at: [-0.25, 1.466, -7.0], ...LOOK.woodPale})
  s.add('paintedWood', block(3.84, 0.072, 0.72, 0.012), {at: [-0.25, 0.036, -7.0], ...LOOK.dark})
  ;[0.1, 0.45, 0.8, 1.15].forEach((top, j) => {
    for (const [k, z, front] of [[0, -6.766, 1], [1, -7.234, -1]])
      for (const i of [0, 1]) board(s, -2.18 + i * 1.93, -0.25 + i * 1.93, top, z, 0.425, i + j + k, front)
  })
  for (const [z, front] of [[-6.585, 1], [-7.415, -1]]) {
    s.add('paintedWood', block(0.05, 1.12, 0.05, 0.01), {at: [-0.25, 0.56, z], ...LOOK.post})
    s.add('brass', turned([[0.027, 0], [0.034, 0.012], [0.022, 0.028], [0.028, 0.04], [0, 0.056]], 8), {at: [-0.25, 1.12, z], ...LOOK.brass})
    for (const top of [0.45, 0.8, 1.15])
      for (const x of [-2.17, -0.264, 1.642]) s.add('wood', wedge, {at: [x, top - 0.03, z - front * 0.02], turn: [0, front * (PI / 2), 0], size: [1, 0.8, front], ...LOOK.woodDark})
  }
  // the two ends: a shaped board with a frame, a brass porthole and a rope to pull the island by
  const shape = [[-0.45, 0], [-0.3, 0], [-0.24, 0.09], [0.24, 0.09], [0.3, 0], [0.45, 0], [0.45, 1.42], [0.39, 1.49], [0.17, 1.5], [0.1, 1.56], [0, 1.585], [-0.1, 1.56], [-0.17, 1.5], [-0.39, 1.49], [-0.45, 1.42]]
  for (const [x, out] of [[-2.19, -1], [1.69, 1]]) {
    const face = x + out * 0.028
    s.add('paintedWood', slab(shape, 0.056, 0.012), {at: [x - 0.028, 0, -7.0], turn: [0, PI / 2, 0], ...LOOK.post})
    for (const dz of [-0.39, 0.39]) s.add('paintedWood', block(0.016, 1.3, 0.085, 0.006), {at: [face + out * 0.006, 0.75, -7 + dz], ...LOOK.dark})
    for (const y of [0.17, 0.62, 1.37]) s.add('paintedWood', block(0.016, 0.085, 0.7, 0.006), {at: [face + out * 0.006, y, -7.0], ...LOOK.dark})
    const eye = {at: [face + out * 0.006, 1.0, -7.0], turn: [0, (out * PI) / 2, 0]}
    s.add('brass', ring(0.17, 0.022, {n: 20, m: 6}), {...eye, smooth: 50, ...LOOK.brass})
    s.add('ceramic', turned([[0.165, 0], [0.12, 0.012], [0, 0.016]], 20), {at: eye.at, turn: [PI / 2, (out * PI) / 2, 0], ...LOOK.field})
    for (let i = 0; i < 6; i++) s.add('brass', turned([[0.012, 0], [0.008, 0.01], [0, 0.012]], 6), {at: [face + out * 0.026, 1 + 0.17 * Math.sin((i / 6) * 2 * PI), -7 + 0.17 * Math.cos((i / 6) * 2 * PI)], turn: [0, 0, (-out * PI) / 2], ...LOOK.brass})
    const grip = face + out * 0.02
    s.add('rope', tube([[face, 0.52, -6.8], [grip, 0.49, -6.83], [grip, 0.39, -7.0], [grip, 0.49, -7.17], [face, 0.52, -7.2]], 0.015, {n: 6, steps: 20}), LOOK.rope)
    for (const dz of [-0.2, 0.2]) s.add('brass', ring(0.022, 0.008, {n: 10, m: 4}), {at: [face + out * 0.01, 0.52, -7 + dz], turn: [0, PI / 2, 0], ...LOOK.brass})
    for (const dz of [-0.415, 0.415]) s.add('brass', block(0.012, 0.1, 0.07, 0.004), {at: [face + out * 0.004, 0.06, -7 + dz], ...LOOK.brass})
  }
}

export function build() {
  const s = new Set3('shelves')
  wallCase(s)
  island(s)
  dress(s)
  const tick = waterLight(s)
  return {group: s.finish(), tick}
}
