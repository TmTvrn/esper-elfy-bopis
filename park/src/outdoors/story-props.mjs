// Small stories out of doors: somebody unloading, somebody lost, a balloon, old friends on a bench, a gardener,
// a crew member at a bin. The figures are the park's own; only the things they hold are made here.
import {define, PI} from '../core/prop-kit.mjs'
const G = '#f0bd55',
  TEAL = '#1a7f86',
  PLUM = '#432a66'
// An open map held in both hands, seen from either side.
define(
  'handmap_out',
  b => {
    for (const [x, y, ry] of [[-0.19, 1.06, 0.25], [0, 1.05, -0.2], [0.19, 1.06, 0.25]]) {
      b.box(0.2, 0.3, 0.012, x, y, 0, {c: '#fff1d6', ry})
      for (const z of [-0.012, 0.012]) {
        b.box(0.12, 0.03, 0.004, x, y + 0.05, z, {c: '#35b8d8', ry})
        b.box(0.03, 0.14, 0.004, x + 0.04, y - 0.03, z, {c: '#ff7a70', ry})
      }
    }
  },
  {ground: false},
)
// A balloon on its string; the foot of the string sits in the child's raised hand.
define(
  'balloon_out',
  b => {
    b.bar([[0, 0, 0], [0.06, 0.55, 0.02], [0.02, 1.05, 0]], 0.007, {c: '#fff1d6', n: 3, seg: 4})
    b.ball(0.26, 0.02, 1.36, 0, {detail: 1, c: '#ff6f91', s: [1, 1.18, 1]})
    b.cyl(0.05, 0.07, 0.02, 1.06, 0, {n: 5, r2: 0.01, c: '#d94a70'})
  },
  {ground: false},
)
define('barrow_out', b => {
  b.box(0.62, 0.3, 0.9, 0, 0.52, 0.05, {c: TEAL, bevel: 0.08})
  b.box(0.56, 0.06, 0.84, 0, 0.68, 0.05, {c: '#8a5a42'})
  for (const [x, z, c] of [[-0.12, 0.2, '#ff8fb0'], [0.14, 0, '#ffd257'], [0, -0.22, '#8fd06e'], [-0.14, -0.12, '#b48aff']])
    b.ball(0.13, x, 0.76, z, {detail: 0, c})
  b.cyl(0.22, 0.1, 0, 0.22, 0.55, {n: 10, rz: PI / 2, c: '#2c2348'})
  for (const s of [-1, 1]) {
    b.bar([[s * 0.26, 0.42, 0.45], [s * 0.3, 0.62, -0.72]], 0.026, {c: G, n: 4})
    b.bar([[s * 0.26, 0.42, -0.25], [s * 0.28, 0, -0.3]], 0.028, {c: PLUM, n: 4})
  }
})
// A guest's trolley with three parcels in it.
define('gcart_out', b => {
  for (const x of [-0.3, 0.3]) for (const z of [-0.34, 0.34]) b.cyl(0.075, 0.06, x, 0.075, z, {n: 8, rz: PI / 2, c: '#2c2348'})
  b.box(0.66, 0.06, 0.82, 0, 0.26, 0, {c: TEAL, bevel: 0.02})
  for (const s of [-1, 1]) {
    b.box(0.04, 0.3, 0.82, s * 0.31, 0.46, 0, {c: '#35c2b4'})
    b.bar([[s * 0.31, 0.28, -0.38], [s * 0.31, 0.98, -0.46]], 0.024, {c: G, n: 4})
  }
  b.box(0.66, 0.3, 0.04, 0, 0.46, 0.39, {c: '#35c2b4'})
  b.bar([[-0.32, 0.98, -0.46], [0.32, 0.98, -0.46]], 0.028, {c: G, n: 5})
  for (const [x, y, z, w, h, c] of [
    [-0.1, 0.46, 0.14, 0.34, 0.3, '#c98a4a'],
    [0.12, 0.44, -0.18, 0.3, 0.26, '#8a2560'],
    [0.02, 0.72, 0.08, 0.28, 0.2, '#e37a3a'],
  ]) {
    b.box(w, h, w, x, y, z, {c, ry: x * 2})
    b.box(w * 0.18, h + 0.01, w + 0.01, x, y, z, {c: '#35c2b4', ry: x * 2})
  }
})
define('parcels_out', b => {
  for (const [x, y, z, w, h, c, a] of [
    [0, 0.17, 0, 0.46, 0.34, '#c98a4a', 0.2],
    [0.04, 0.47, 0.02, 0.3, 0.24, '#1c5f6e', -0.3],
    [0.42, 0.13, 0.16, 0.28, 0.26, '#8a2560', 0.6],
  ]) {
    b.box(w, h, w * 0.8, x, y, z, {c, ry: a})
    b.box(w * 0.16, h + 0.008, w * 0.81, x, y, z, {c: '#ffd257', ry: a})
  }
})
define('binbag_out', b => {
  b.ball(0.22, 0, 0.2, 0, {detail: 0, c: '#2f6f6a', s: [1, 0.95, 1]})
  b.cyl(0.04, 0.12, 0, 0.45, 0, {n: 5, c: '#57e0c0'})
})
