// The models of this folder, made with the park's kit so they take its light: tube station, capsule, dock rail.
// The kit's +z is the open side here; the kit mirrors it into the scene once.
import {define} from '../../../core/prop-kit.mjs'
import {PI} from '../../../core/math.mjs'

const TEAL = '#14808a',
  DEEP = '#123e52',
  CREAM = '#fff0cc',
  BRASS = '#d7a04a',
  CORAL = '#ff8a68',
  INK = '#1c1530'

export const PIPE = {from: 1.05, to: 3.7} // the glass, over the floor

// Base drum, glass riser with brass collars, and a hatch that faces you.
define('ways_tube', b => {
  b.cyl(0.27, 0.1, 0, 0.05, 0, {c: INK, n: 16})
  b.cyl(0.22, 0.86, 0, 0.53, 0, {c: [DEEP, TEAL], n: 16, r2: 0.2})
  for (const y of [0.16, 0.96, 1.05]) b.cyl(0.235, 0.035, 0, y, 0, {c: BRASS, n: 16})
  b.cyl(0.14, PIPE.to - PIPE.from, 0, (PIPE.from + PIPE.to) / 2, 0, {c: '#bfefff', glass: true, open: true, n: 14})
  for (const y of [1.95, 2.85, PIPE.to]) b.cyl(0.16, 0.06, 0, y, 0, {c: BRASS, n: 14})
  b.cyl(0.21, 0.16, 0, PIPE.to + 0.1, 0, {c: [TEAL, DEEP], n: 14})
  b.box(0.27, 0.3, 0.05, 0, 0.66, 0.2, {c: CREAM, bevel: 0.02})
  b.box(0.21, 0.035, 0.05, 0, 0.74, 0.228, {c: BRASS})
  b.box(0.15, 0.015, 0.01, 0, 0.62, 0.23, {c: INK})
  b.ball(0.032, 0.09, 0.56, 0.23, {c: CORAL, glow: true})
})

define('ways_capsule', b => {
  b.cyl(0.095, 0.24, 0, 0, 0, {c: CREAM, n: 12})
  b.cyl(0.105, 0.05, 0, 0, 0, {c: CORAL, glow: true, n: 12})
  for (const s of [-1, 1]) {
    b.cyl(0.108, 0.035, 0, s * 0.12, 0, {c: BRASS, n: 12})
    b.ball(0.09, 0, s * 0.135, 0, {c: BRASS, s: [1, 0.55, 1]})
  }
})

// A wall of one: a post with a charging rail and a lamp for each bay. Scooters stand in front of it, noses out.
define('ways_dock', b => {
  b.box(2.5, 0.025, 1.15, 0, 0.012, 0.05, {c: DEEP})
  for (const s of [-1, 1]) {
    b.box(0.05, 0.03, 1.15, s * 1.25, 0.025, 0.05, {c: '#ffd54a'})
    b.cyl(0.04, 1.2, s * 1.18, 0.6, -0.48, {c: BRASS, n: 8})
    b.ball(0.065, s * 1.18, 1.24, -0.48, {c: CREAM, glow: true})
  }
  b.box(2.4, 0.16, 0.08, 0, 0.62, -0.5, {c: [DEEP, TEAL], bevel: 0.02})
  b.box(2.4, 0.03, 0.02, 0, 0.72, -0.455, {c: BRASS})
  for (const x of [-0.8, 0, 0.8]) b.cyl(0.07, 0.06, x, 0.5, -0.45, {c: INK, rx: PI / 2, n: 10})
})

// A board on two legs, and the wide one the map stands on.
for (const [name, w, h, y] of [['ways_easel', 0.74, 0.58, 0.62], ['ways_easel_wide', 1.14, 0.81, 1.12]])
  define(name, b => {
    const z = name === 'ways_easel' ? 0.07 : 0.02
    b.box(w, h, 0.05, 0, y, z, {c: '#8a5b3a', bevel: 0.02})
    b.box(w + 0.02, 0.04, 0.09, 0, y - h / 2 - 0.01, z + 0.03, {c: BRASS})
    for (const s of [-1, 1]) {
      b.box(0.05, y + h / 2, 0.05, s * (w / 2 - 0.05), (y + h / 2) / 2, z - 0.04, {c: '#6d4430'})
      b.box(0.05, 0.05, 0.46, s * (w / 2 - 0.05), 0.025, z - 0.06, {c: '#6d4430'})
    }
    for (const s of [-1, 1]) b.ball(0.035, s * (w / 2), y + h / 2 + 0.03, z, {c: CORAL})
  })
