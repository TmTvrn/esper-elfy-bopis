// Street furniture of Star Post at station level: bins, seats, lights, planting, rails, queue posts and the vendor cart, in that
// land's own silhouettes and colours (L is its entry in style/lands.mjs).
import {shade, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {disc, flat, rod, curl, gem, star, leaf, openFlap, sorting, cartBase} from './kit.mjs'

export function starFurniture(L) {
  const [gold, bronze] = L.metal,
    [teal, deep] = L.seat,
    [dk, mid, lt] = L.wall,
    glow = L.glow,
    pop = L.pop,
    [lf, lf2, bloom] = L.leaf,
    cream = '#f6e6c0'
  const wing = (b, x, y, z, s, c) => {
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const l = s * (1 - i * 0.22)
        b.slab([[0, 0], [d * l, 0.02 * s], [d * (l - 0.08 * s), -0.07 * s], [0, -0.07 * s]], 0.03, x, y - i * 0.075 * s, z, {c})
      }
  }
  return {
    bin(b) {
      b.box(1.5, 0.09, 0.55, 0, 0.045, 0, {c: gold, bevel: 0.02})
      b.box(1.42, 0.9, 0.48, 0, 0.54, 0, {c: [dk, mid], bevel: 0.04})
      b.box(1.5, 0.07, 0.55, 0, 1.02, 0, {c: gold, bevel: 0.02})
      b.box(1.0, 0.08, 0.4, 0, 1.09, 0, {c: teal, bevel: 0.02})
      b.box(0.56, 0.07, 0.3, 0, 1.16, 0, {c: gold, bevel: 0.02})
      for (const x of [-0.72, -0.245, 0.245, 0.72]) {
        b.box(0.05, 0.9, 0.05, x, 0.54, -0.245, {c: gold})
      }
      sorting(b, [-0.48, 0, 0.48], 0.74, -0.245, gold, lt)
      for (const x of [-0.48, 0, 0.48]) for (const d of [-0.05, 0.05]) b.box(0.022, 0.2, 0.015, x + d, 0.26, -0.245, {c: gold, rz: -d * 3})
      star(b, 0, 1.19, -0.17, 0.13, 0.03, cream)
    },
    bin1(b) {
      b.lathe(
        [[0.27, 0], [0.28, 0.07], [0.23, 0.1], [0.25, 0.86], [0.28, 0.9], [0.28, 0.96], [0.2, 0.98], [0.18, 1.05], [0.08, 1.08], [0, 1.1]],
        0,
        0,
        0,
        {n: 8, c: [dk, mid]},
      )
      for (const [r, y] of [[0.27, 0.08], [0.275, 0.93]])
        flat(b, r, 0.022, 0, y, 0, {c: gold, n: 8})
      openFlap(b, 0, 0.7, -0.235, gold, lt, 0.25)
      star(b, 0, 0.36, -0.235, 0.13, 0.025, gold)
      star(b, 0, 1.17, 0, 0.08, 0.04, gold)
    },
    bench(b) {
      for (const x of [-0.69, 0, 0.69]) {
        const w = 0.66
        b.box(w, 0.09, 0.52, x - 0.02, 0.455, -0.05, {c: teal, bevel: 0.025})
        const fan = (r, c, z, d) =>
          b.slab(
            Array.from({length: 7}, (_, i) => [cos((PI * i) / 6) * r, sin((PI * i) / 6) * r * 1.12]),
            d,
            x - 0.02,
            0.49,
            z,
            {c},
          )
        fan(0.34, gold, 0.25, 0.06)
        fan(0.29, deep, 0.215, 0.03)
        for (const a of [0.6, PI / 2, 2.54])
          rod(b, [x - 0.02, 0.5, 0.19], [x - 0.02 + cos(a) * 0.27, 0.5 + sin(a) * 0.3, 0.19], 0.011, gold, 3)
      }
      b.box(2.06, 0.1, 0.54, -0.02, 0.36, -0.03, {c: gold, bevel: 0.02})
      for (const x of [-0.96, 0, 0.92]) {
        b.box(0.14, 0.2, 0.42, x, 0.21, 0, {c: deep})
        b.box(0.2, 0.11, 0.52, x, 0.055, 0, {c: bronze, bevel: 0.02})
      }
      b.box(0.09, 0.34, 0.1, 1.05, 0.52, -0.24, {c: teal})
      b.box(0.12, 0.06, 0.5, 1.05, 0.71, -0.03, {c: gold, bevel: 0.02})
      star(b, 1.05, 0.53, -0.3, 0.08, 0.025, gold)
    },
    perch(b) {
      b.lathe([[0.22, 0], [0.22, 0.07], [0.13, 0.13], [0.13, 0.33], [0.22, 0.4]], 0, 0, 0, {n: 8, c: [deep, teal]})
      flat(b, 0.215, 0.02, 0, 0.38, 0, {c: gold, n: 8})
      b.lathe([[0.22, 0.39], [0.22, 0.43], [0.19, 0.455], [0, 0.46]], 0, 0, 0, {n: 8, c: cream})
      star(b, 0, 0.462, 0, 0.16, 0.008, gold, {rx: -PI / 2})
    },
    lamp(b) {
      b.lathe([[0.22, 0], [0.22, 0.14], [0.17, 0.16], [0.17, 0.28], [0.11, 0.3], [0.1, 0.55]], 0, 0, 0, {n: 8, c: [dk, mid]})
      flat(b, 0.215, 0.022, 0, 0.15, 0, {c: gold, n: 8})
      b.lathe([[0.075, 0.5], [0.055, 2.6], [0.09, 2.64], [0.09, 2.7], [0, 2.72]], 0, 0, 0, {n: 8, c: [teal, mid]})
      for (const y of [0.55, 1.6, 2.55]) flat(b, 0.082, 0.022, 0, y, 0, {c: gold, n: 8})
      wing(b, 0, 2.7, 0, 0.4, gold)
      rod(b, [0, 2.7, 0], [0, 2.86, 0], 0.03, gold)
      star(b, 0, 3.04, 0, 0.27, 0.09, glow, {glow: true})
      star(b, 0, 3.04, 0, 0.27, 0.09, glow, {glow: true, ry: PI / 2})
      b.ring(0.17, 0.014, 0, 3.04, 0, {c: gold, n: 12, m: 3})
      gem(b, 0.035, 0.07, 0, 3.34, 0, {c: gold})
    },
    pendant(b) {
      b.lathe([[0.14, -0.04], [0.05, 0]], 0, 0, 0, {n: 8, c: gold})
      rod(b, [0, -0.02, 0], [0, -0.6, 0], 0.02, gold)
      for (const y of [-0.25, -0.45]) gem(b, 0.04, 0.05, 0, y, 0, {c: bronze})
      star(b, 0, -0.9, 0, 0.4, 0.07, gold)
      star(b, 0, -0.9, 0, 0.4, 0.07, gold, {ry: PI / 2})
      shade(
        b,
        0,
        0,
        0,
        [[0.31, -1.02], [0.27, -0.8], [0.09, -0.58]],
        [teal, gold],
        glow,
        {up: -0.63, r: 0.11, n: 10},
      ) // the light sits high up in the hood
      flat(b, 0.31, 0.022, 0, -1.02, 0, {c: gold, n: 10})
      for (let i = 0; i < 4; i++) {
        const a = PI / 4 + (i * PI) / 2
        gem(b, 0.03, 0.06, cos(a) * 0.31, -1.08, sin(a) * 0.31, {c: cream})
      }
    },
    sconce(b) {
      b.box(0.14, 0.42, 0.035, 0, -0.04, -0.018, {c: teal, bevel: 0.012})
      star(b, 0, -0.14, -0.05, 0.09, 0.02, gold)
      b.lathe([[0, -0.04], [0.08, 0], [0.14, 0.08], [0.16, 0.14]], 0, 0, -0.17, {n: 8, c: [bronze, gold], arc: tau})
      rod(b, [0, 0, -0.02], [0, -0.01, -0.17], 0.025, gold)
      b.lathe([[0, 0.05], [0.1, 0.05]], 0, 0, -0.17, {n: 8, c: glow, glow: true, rx: PI})
      for (const d of [-0.9, -0.45, 0, 0.45, 0.9])
        b.slab([[-0.012, 0], [0.012, 0], [0.03, 0.2], [0, 0.25], [-0.03, 0.2]], 0.012, d * 0.08, 0.06, -0.03, {c: gold, rz: -d})
    },
    planter(b) {
      b.box(1.8, 0.09, 0.7, 0, 0.045, 0, {c: gold, bevel: 0.02})
      b.box(1.68, 0.38, 0.6, 0, 0.27, 0, {c: [dk, mid], bevel: 0.03})
      b.box(1.8, 0.08, 0.7, 0, 0.5, 0, {c: gold, bevel: 0.025})
      b.box(1.66, 0.04, 0.56, 0, 0.535, 0, {c: '#24162f'})
      for (const x of [-0.82, 0, 0.82]) b.box(0.1, 0.46, 0.66, x, 0.28, 0, {c: teal, bevel: 0.02})
      for (const x of [-0.41, 0.41]) {
        star(b, x, 0.28, -0.315, 0.16, 0.025, gold)
        for (const s of [-1, 1])
          for (const d of [0, 1]) b.box(0.13, 0.02, 0.015, x + s * 0.25, 0.31 - d * 0.07, -0.305, {c: gold, rz: s * 0.5})
      }
      for (const [x, h, n] of [[-0.5, 1.2, 7], [0.05, 1.45, 9], [0.58, 1.05, 7]]) {
        for (let i = 0; i < n; i++) {
          const a = (i / (n - 1) - 0.5) * 2.5
          leaf(
            b,
            [x, 0.52, 0],
            [x + sin(a) * (h - 0.5) * 0.65, 0.52 + cos(a) * (h - 0.55), ((i % 2) - 0.5) * 0.22],
            0.055,
            i % 2 ? lf2 : lf,
            0,
          )
        }
        rod(b, [x, 0.52, 0], [x, h - 0.1, 0], 0.012, bronze, 3)
        star(b, x, h, -0.01, 0.13, 0.04, bloom)
      }
    },
    tree(b) {
      b.lathe(
        [[0.66, 0], [0.66, 0.1], [0.6, 0.12], [0.6, 0.34], [0.75, 0.38], [0.75, 0.46], [0.56, 0.46], [0.54, 0.4], [0, 0.42]],
        0,
        0,
        0,
        {n: 8, c: [dk, mid]},
      )
      for (const [r, y] of [[0.66, 0.1], [0.75, 0.42]])
        flat(b, r, 0.022, 0, y, 0, {c: gold, n: 8})
      b.around(4, () => star(b, 0, 0.23, -0.575, 0.1, 0.02, gold), PI / 8)
      b.lathe(
        [[0.2, 0.4], [0.2, 0.62], [0.11, 0.7], [0.085, 2.3], [0.15, 2.4], [0.11, 2.9], [0.19, 3.0], [0, 3.04]],
        0,
        0,
        0,
        {n: 8, c: [deep, mid]},
      )
      for (const [r, y] of [[0.2, 0.62], [0.11, 1.5], [0.18, 2.98]])
        flat(b, r, 0.025, 0, y, 0, {c: gold, n: 8})
      wing(b, 0, 2.35, -0.1, 0.9, gold)
      wing(b, 0, 2.88, -0.14, 0.6, teal)
      disc(b, 0.2, 0.1, 0, 2.66, -0.1, {c: gold, n: 12})
      disc(b, 0.13, 0.12, 0, 2.66, -0.1, {c: cream, n: 12})
      star(b, 0, 3.42, 0, 0.42, 0.09, gold)
      star(b, 0, 3.42, 0, 0.3, 0.13, cream, {rz: PI / 8})
      flat(b, 0.46, 0.016, 0, 3.1, 0, {c: gold, n: 16})
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2
        rod(b, [cos(a) * 0.46, 3.1, sin(a) * 0.46], [cos(a) * 0.46, 2.93, sin(a) * 0.46], 0.005, gold, 3)
        star(b, cos(a) * 0.46, 2.85, sin(a) * 0.46, 0.09, 0.025, bloom)
      }
      for (let i = 0; i < 7; i++) {
        const a = (i * tau) / 7
        leaf(b, [cos(a) * 0.14, 0.5, sin(a) * 0.14], [cos(a) * 0.52, 0.78, sin(a) * 0.52], 0.09, i % 2 ? lf : lf2)
      }
    },
    rail(b) {
      b.box(2, 0.82, 0.05, 0, 0.52, 0.01, {c: dk})
      b.box(2, 0.09, 0.11, 0, 0.09, 0, {c: gold})
      b.box(2, 0.07, 0.09, 0, 0.96, 0, {c: bronze})
      b.box(2, 0.05, 0.12, 0, 1.075, 0, {c: gold})
      for (const x of [-0.5, 0.5]) {
        disc(b, 0.13, 0.04, x, 0.15, -0.02, {c: gold, n: 6})
        for (let i = 0; i < 3; i++) {
          const a = (i - 1) * 0.8
          b.box(0.045, 0.6, 0.03, x + sin(a) * 0.35, 0.18 + cos(a) * 0.34, -0.025, {c: gold, rz: -a})
        }
      }
      star(b, 0, 0.78, -0.035, 0.13, 0.02, cream)
      this.railpost(b, -1)
    },
    railpost(b, x = 0) {
      b.box(0.15, 0.1, 0.15, x, 0.05, 0, {c: gold})
      b.box(0.11, 1.0, 0.11, x, 0.58, 0, {c: teal})
      b.box(0.16, 0.06, 0.16, x, 1.09, 0, {c: gold})
      star(b, x, 1.22, 0, 0.11, 0.04, gold)
    },
    queue(b) {
      b.lathe([[0.18, 0], [0.17, 0.06], [0.04, 0.12], [0.03, 0.84], [0.055, 0.88], [0, 0.91]], 0, 0, 0, {n: 8, c: [bronze, gold]})
      star(b, 0, 0.97, 0, 0.09, 0.035, gold)
      curl(b, [[0, 0.85, 0], [0.75, 0.68, 0], [1.5, 0.85, 0]], 0.026, '#8a2450', 7, 4)
    },
    stall(b) {
      cartBase(b, [dk, mid], gold, cream, bronze, 'petal')
      star(b, 0, 0.56, -0.595, 0.22, 0.03, gold)
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) b.box(0.03, 0.22, 0.02, s * (0.55 + i * 0.13), 0.56, -0.585, {c: gold, rz: -0.55})
      for (const x of [-1.14, 1.14])
        for (const z of [-0.55, 0.55]) {
          b.lathe([[0.06, 0.85], [0.04, 0.95], [0.035, 2.56], [0.065, 2.6]], x, 0, z, {n: 6, c: teal})
          flat(b, 0.05, 0.015, x, 1.7, z, {c: gold, n: 6})
        }
      b.box(2.6, 0.1, 1.4, 0, 2.63, 0, {c: gold, bevel: 0.03})
      b.box(2.3, 0.12, 1.15, 0, 2.73, 0, {c: teal, bevel: 0.03})
      b.box(1.6, 0.08, 0.85, 0, 2.83, 0, {c: gold, bevel: 0.025})
      b.box(2.5, 0.16, 0.04, 0, 2.52, -0.68, {c: deep})
      for (let i = 0; i < 9; i++) {
        const x = -1.12 + i * 0.28
        b.tri([x - 0.11, 2.45, -0.705], [x + 0.11, 2.45, -0.705], [x, 2.33, -0.705], {c: gold})
        b.tri([x + 0.11, 2.45, -0.7], [x - 0.11, 2.45, -0.7], [x, 2.33, -0.7], {c: gold})
      }
      disc(b, 0.2, 0.06, 0, 2.93, -0.6, {c: gold, n: 12})
      star(b, 0, 2.93, -0.65, 0.17, 0.03, cream)
      wing(b, 0, 2.98, -0.6, 0.75, gold)
      for (const x of [-0.8, 0.8]) b.ball(0.08, x, 2.5, -0.55, {c: glow, glow: true, detail: 0})
    },
  }
}
