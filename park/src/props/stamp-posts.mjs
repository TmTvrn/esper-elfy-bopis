// The visitor's passport has a post in every land: a slim pedestal, an ink pad on its slanted top and a brass stamp on a
// sprung arm whose head carries the land's crest. Post and arm are two parts, placed on the same spot (plan_front.py),
// so touch.mjs can bring the arm down without rebuilding anything. Front is -z here, as for every kit part.
import {define, PI} from '../core/prop-kit.mjs'
import {LANDS} from '../core/lands.mjs'
import {crest} from '../style/crests.mjs'

const PAD = '#4a3a8c'
for (const k of Object.keys(LANDS)) {
  const L = LANDS[k]
  define('stamp_' + k, b => {
    b.cyl(0.2, 0.06, 0, 0.03, 0, {c: L.metal[1], n: 10})
    b.cyl(0.14, 0.05, 0, 0.085, 0, {c: L.metal[0], n: 10})
    b.chamfer(0.17, 0.68, 0.17, 0, 0.45, 0, {c: L.wall[1], r: 0.035})
    b.chamfer(0.11, 0.46, 0.012, 0, 0.45, -0.087, {c: L.wall[0], r: 0.004})
    b.ring(0.115, 0.018, 0, 0.78, 0, {c: L.metal[0], rx: PI / 2, m: 4, n: 10})
    b.at(0, 0.84, -0.01, 0, () => {
      // the slanted top, leaning to the reader
      b.chamfer(0.46, 0.06, 0.36, 0, 0, 0, {c: L.wall[2], r: 0.02})
      b.chamfer(0.48, 0.022, 0.38, 0, -0.03, 0, {c: L.metal[0], r: 0.006})
      b.chamfer(0.24, 0.03, 0.18, 0, 0.04, -0.055, {c: L.metal[1], r: 0.008})
      b.box(0.2, 0.012, 0.14, 0, 0.058, -0.055, {c: PAD})
      for (const s of [-1, 1]) b.chamfer(0.04, 0.09, 0.05, s * 0.085, 0.06, 0.12, {c: L.metal[1], r: 0.01}) // the hinge cheeks
    })
    // a little lamp in the land's own light
    b.bar([[0.2, 0.82, 0.1], [0.235, 0.98, 0.1]], 0.011, {c: L.metal[1], n: 5, smooth: false})
    b.ball(0.042, 0.235, 1.01, 0.1, {c: L.glow, glow: true, detail: 1})
    b.cyl(0.032, 0.015, 0.235, 1.05, 0.1, {c: L.metal[0], n: 8})
  })
  define(
    'stamparm_' + k,
    b => {
      // hinged at (0, .91, .11); it rests just off the pad
      b.cyl(0.022, 0.2, 0, 0.91, 0.11, {c: L.metal[0], rz: PI / 2, n: 8})
      for (const s of [-1, 1])
        b.bar([[s * 0.06, 0.91, 0.11], [s * 0.045, 1.0, 0.03], [s * 0.02, 0.985, -0.065]], 0.012, {c: L.metal[0], n: 5, seg: 6})
      for (let i = 0; i < 4; i++) b.ring(0.026, 0.006, 0, 0.93 + i * 0.012, 0.075 - i * 0.008, {c: '#d9dee4', rx: PI / 2, m: 3, n: 8}) // the spring
      b.cyl(0.068, 0.035, 0, 0.945, -0.065, {c: L.metal[1], n: 12})
      b.cyl(0.06, 0.03, 0, 0.975, -0.065, {c: '#f2c25a', n: 12})
      b.cyl(0.026, 0.04, 0, 1.005, -0.065, {c: '#f2c25a', n: 8})
      crest(b, k, 0, 1.03, -0.065, 0.34)
    },
    {ground: false},
  )
}
