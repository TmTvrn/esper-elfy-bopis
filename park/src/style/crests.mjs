// Each land's crest (about 0.38 wide and 0.36 tall, standing on y), the map panel size and the darker wall tone of board frames.
import {WATER, WHITE, fan, rod, star, disc, DARK, run, quad, chamferBox, box} from '../core/solid-shapes.mjs'
import {mix, PI, cos, sin, tau} from '../core/prop-kit.mjs'
import {LANDS} from '../core/lands.mjs'

// ---------- crests: about 0.38 wide and 0.36 tall, standing on y
export const CREST = {
  tide(b, L) {
    b.lathe([[0.03, 0], [0.09, 0.06], [0.1, 0.12], [0.07, 0.2], [0.001, 0.33]], 0, 0.02, 0, {c: [WATER, mix(WATER, WHITE, 0.5)], n: 8})
    for (const s of [-1, 1]) {
      fan(b, [[0, 0], [s * 0.13, 0.02], [s * 0.2, 0.17], [s * 0.07, 0.11]], 0, 0, -0.005, L.pop)
      fan(b, [[0, 0], [s * 0.13, 0.02], [s * 0.2, 0.17], [s * 0.07, 0.11]], 0, 0, 0.005, L.pop, {ry: 0})
    }
    b.cyl(0.07, 0.035, 0, 0.018, 0, {c: L.metal[0], n: 8})
  },
  star(b, L) {
    rod(b, [0, 0, 0], [0, 0.09, 0], 0.022, L.metal[1])
    b.slab(star(8, 0.155, 0.066), 0.05, 0, 0.22, 0, {c: L.metal[0]})
    b.ball(0.045, 0, 0.22, -0.03, {c: L.glow, gem: true, glow: true})
    for (const s of [-1, 1])
      b.slab(
        [[s * 0.04, 0.06], [s * 0.24, 0.13], [s * 0.19, 0.09], [s * 0.21, 0.07], [s * 0.15, 0.05], [s * 0.04, 0.03]],
        0.035,
        0,
        0.02,
        0,
        {c: L.seat[0]},
      )
  },
  pipe(b, L) {
    rod(b, [0, 0, 0], [0, 0.17, 0], 0.038, L.metal[1], 7)
    b.cyl(0.065, 0.03, 0, 0.03, 0, {c: L.metal[0], n: 8})
    b.ring(0.135, 0.028, 0, 0.21, 0, {c: L.pop, m: 5, n: 12})
    for (const a of [0, PI / 2]) {
      rod(b, [-0.13 * cos(a), 0.21 - 0.13 * sin(a), 0], [0.13 * cos(a), 0.21 + 0.13 * sin(a), 0], 0.016, L.metal[0], 4)
    }
    disc(b, 0.04, 0.08, 0, 0.21, 0, L.metal[0], {n: 8})
  },
  dig(b, L) {
    b.cyl(0.1, 0.05, 0, 0.025, 0, {c: L.metal[0], n: 7, r2: 0.08})
    const gem = (x, h, r, rz, c) =>
      b.at(x, 0.03, 0, 0, () =>
        b.lathe([[r * 0.7, 0], [r, h * 0.68], [0.001, h]], 0, 0, 0, {c, n: 5, rz}),
      )
    gem(0, 0.34, 0.065, 0, [L.wall[1], L.wall[2]])
    gem(-0.06, 0.23, 0.045, 0.5, [L.wall[1], L.pop])
    gem(0.065, 0.19, 0.042, -0.62, [L.wall[2], '#f0dcff'])
  },
  yard(b, L) {
    rod(b, [0, 0, 0], [0, 0.08, 0], 0.026, L.metal[1])
    disc(b, 0.125, 0.09, 0, 0.19, 0, L.metal[0], {n: 12})
    disc(b, 0.078, 0.11, 0, 0.19, 0, L.glow, {n: 10, glow: true})
    b.ring(0.098, 0.018, 0, 0.19, -0.05, {c: DARK, m: 4, n: 12})
    for (const s of [-1, 1]) {
      b.tri([s * 0.12, 0.24, 0], [s * 0.27, 0.3, 0], [s * 0.12, 0.14, 0], {c: L.pop})
      b.tri([s * 0.12, 0.14, 0.004], [s * 0.27, 0.3, 0.004], [s * 0.12, 0.24, 0.004], {c: L.pop})
    }
  },
  market(b, L) {
    // scalloped parasol in alternating colours
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10,
        a2 = a + tau / 10,
        m = a + tau / 20,
        P = (t, r, y) => [r * sin(t), y, r * cos(t)],
        c = i & 1 ? L.pop : L.wall[1]
      b.tri([0, 0.21, 0], P(a2, 0.21, 0.08), P(a, 0.21, 0.08), {c})
      b.tri(P(a, 0.21, 0.08), P(a2, 0.21, 0.08), P(m, 0.2, 0.035), {c})
      b.tri([0, 0.09, 0], P(a, 0.21, 0.08), P(a2, 0.21, 0.08), {c: L.seat[1]})
    }
    rod(b, [0, 0, 0], [0, 0.22, 0], 0.022, L.metal[1])
    b.ball(0.055, 0, 0.26, 0, {c: L.metal[0], detail: 0})
  },
  clock(b, L) {
    rod(b, [0, 0, 0], [0, 0.08, 0], 0.022, L.metal[1])
    b.at(0, 0.19, 0, 0, () => {
      const n = 9,
        v = []
      for (let i = 0; i < n; i++) {
        const a = (i * tau) / n
        v.push(
          [0.105 * cos(a - 0.2), 0.105 * sin(a - 0.2)],
          [0.145 * cos(a - 0.1), 0.145 * sin(a - 0.1)],
          [0.145 * cos(a + 0.14), 0.145 * sin(a + 0.14)],
          [0.105 * cos(a + 0.24), 0.105 * sin(a + 0.24)],
        )
      }
      b.slab(v, 0.05, 0, 0, 0, {c: L.metal[0]})
      disc(b, 0.065, 0.06, 0, 0, 0, L.seat[0], {n: 10})
      disc(b, 0.022, 0.08, 0, 0, 0, L.pop, {n: 6})
    })
  },
  collect(b, L) {
    // lobed lantern under a turned brass cap
    b.lathe([[0.06, 0], [0.03, 0.04], [0.04, 0.07]], 0, 0, 0, {c: L.metal[0], n: 8})
    b.lathe([[0.04, 0.07], [0.11, 0.11], [0.12, 0.18], [0.09, 0.24], [0.04, 0.26]], 0, 0, 0, {c: L.glow, n: 6, glow: true})
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6,
        s = sin(a),
        k = cos(a)
      run(b, [[0.04 * s, 0.07, 0.04 * k], [0.123 * s, 0.155, 0.123 * k], [0.04 * s, 0.262, 0.04 * k]], 0.009, L.metal[1], 3)
    }
    b.lathe([[0.085, 0.25], [0.05, 0.28], [0.015, 0.3], [0.03, 0.33], [0.001, 0.36]], 0, 0, 0, {c: L.metal[0], n: 8})
  },
  midway(b, L) {
    b.cyl(0.14, 0.09, 0, 0.05, 0, {c: L.seat[0], n: 10})
    b.cyl(0.15, 0.015, 0, 0.102, 0, {c: L.metal[0], n: 10})
    b.lathe([[0.155, 0.11], [0.09, 0.19], [0.02, 0.3]], 0, 0, 0, {c: L.wall[2], n: 10})
    b.ball(0.035, 0, 0.325, 0, {c: L.glow, glow: true, gem: true})
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8 + 0.2
      b.ball(0.026, 0.147 * sin(a), 0.05, 0.147 * cos(a), {c: L.glow, glow: true, gem: true})
    }
  },
  paper(b, L) {
    rod(b, [0, 0, 0], [0, 0.09, 0], 0.018, L.metal[1], 4)
    // folded five-point star: ridges rise from the outline to the centre
    const P = star(5, 0.175, 0.075),
      y = 0.23,
      v = []
    P.forEach((p, i) => {
      const q = P[(i + 1) % 10],
        c = i & 1 ? L.wall[2] : L.pop
      b.tri([0, y, -0.05], [p[0], y + p[1], 0], [q[0], y + q[1], 0], {c})
      b.tri([0, y, 0.05], [q[0], y + q[1], 0], [p[0], y + p[1], 0], {c: i & 1 ? L.pop : L.wall[2]})
    })
  },
  cloud(b, L) {
    for (const [x, r, y] of [[0, 0.085, 0.06], [-0.11, 0.062, 0.045], [0.11, 0.062, 0.045]])
      b.ball(r, x, y, 0, {c: L.seat[0], s: [1.05, 0.85, 0.8], detail: 0})
    const v = []
    for (let i = 0; i <= 9; i++) {
      const a = 0.62 + (i * (tau - 1.6)) / 9
      v.push([0.13 * cos(a), 0.13 * sin(a)])
    }
    for (let i = 8; i >= 1; i--) {
      const a = 0.62 + (i * (tau - 1.6)) / 9,
        k = 1 - 0.45 * sin((PI * i) / 9)
      v.push([0.13 * cos(a) * k + 0.012 * sin((PI * i) / 9), 0.13 * sin(a) * k])
    }
    b.slab(v, 0.05, 0, 0.25, 0, {c: L.metal[0]})
  },
  orchard(b, L) {
    b.lathe(
      [[0.025, 0], [0.09, 0.07], [0.11, 0.15], [0.075, 0.25], [0.001, 0.34]],
      0,
      0.015,
      0,
      {c: [L.leaf[2], mix(L.leaf[2], WHITE, 0.35)], n: 7},
    )
    b.cyl(0.065, 0.03, 0, 0.016, 0, {c: L.metal[0], n: 7})
    for (const s of [-1, 1]) {
      const p = [0, 0.03, 0],
        q = [s * 0.13, 0.05, -0.05],
        r = [s * 0.23, 0.21, 0],
        t = [s * 0.1, 0.17, 0.04]
      quad(b, p, q, r, t, L.leaf[1])
      quad(b, p, t, r, q, L.leaf[0])
    }
  },
  crew(b, L) {
    chamferBox(b, 0.24, 0.07, 0.16, 0, 0.035, 0, L.metal[1])
    chamferBox(b, 0.3, 0.17, 0.14, 0, 0.155, 0, L.seat[0], {r: 0.045})
    disc(b, 0.045, 0.16, 0, 0.155, 0, L.glow, {n: 10, glow: true})
    chamferBox(b, 0.12, 0.05, 0.1, 0, 0.265, 0, L.pop, {r: 0.015})
  },
  under(b, L) {
    // vault rib with a lamp hung in it
    const P = []
    for (let i = 0; i <= 6; i++) {
      const a = (PI * i) / 6
      P.push([-0.17 * cos(a), 0.1 + 0.19 * sin(a), 0])
    }
    run(b, [[-0.17, 0, 0], ...P, [0.17, 0, 0]], 0.028, L.metal[0], 4)
    box(b, 0.4, 0.03, 0.09, 0, 0.015, 0, L.metal[1])
    b.lathe([[0.001, 0.13], [0.06, 0.15], [0.07, 0.2], [0.02, 0.24]], 0, 0, 0, {c: L.glow, n: 8, glow: true})
    rod(b, [0, 0.23, 0], [0, 0.29, 0], 0.012, L.metal[1], 4)
  },
}
export const crest = (b, k, x, y, z, s = 1, ry = 0) => b.at(x, y, z, ry, () => CREST[k](b, LANDS[k]), s)
export const MAP_PANEL = {w: 1.44, h: 1.2, y: 1.56, z: -0.041}
// Posts, frames and backs of boards are the land's wall colour one step darker, so they never stand pale in a view.
export const shade = c =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(c.slice(i, i + 2), 16) * 0.72).toString(16).padStart(2, '0'),
    )
    .join('')
