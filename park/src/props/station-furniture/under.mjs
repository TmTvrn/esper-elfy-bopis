// Street furniture of the Underway at station level: bins, seats, lights, planting, rails, queue posts and the vendor cart, in that
// land's own silhouettes and colours (L is its entry in style/lands.mjs).
import {shade, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {disc, flat, rod, curl, leaf, vault, pips, openSlot, sorting, cartBase} from './kit.mjs'

export function underFurniture(L) {
  const [amb, iron] = L.metal,
    [seat, seatd] = L.seat,
    [navy, steel, pale] = L.wall,
    glow = L.glow,
    pink = L.pop,
    [lf, lf2, purp] = L.leaf,
    mint = '#4cd6c5'
  const bracket = (b, x, y, z, c = iron) => b.box(0.09, 0.05, 0.09, x, y, z, {c})
  const bulk = (b, x, y, z, r, o = {}) => {
    disc(b, r * 1.3, 0.05, x, y, z, {c: iron, n: 10})
    disc(b, r, 0.07, x, y, z - 0.03, {c: glow, glow: true, n: 10})
    rod(b, [x - r * 1.1, y, z - 0.08], [x + r * 1.1, y, z - 0.08], 0.009, amb, 3)
    rod(b, [x, y - r * 1.1, z - 0.08], [x, y + r * 1.1, z - 0.08], 0.009, amb, 3)
  }
  return {
    bin(b) {
      b.box(1.5, 0.11, 0.55, 0, 0.055, 0, {c: iron, bevel: 0.02})
      b.box(1.42, 0.82, 0.46, 0, 0.52, 0, {c: [navy, steel]})
      vault(b, 1.46, 0.52, 0, 0.93, 0, 0.3, 0.26, pale, 6)
      for (const x of [-0.73, -0.245, 0.245, 0.73]) {
        b.box(0.055, 0.83, 0.06, x, 0.52, -0.235, {c: iron})
        vault(b, 0.07, 0.56, x, 0.93, 0, 0.32, 0.06, amb, 5)
      }
      sorting(b, [-0.485, 0, 0.485], 0.74, -0.235, pale, seat)
      for (const [i, x] of [-0.485, 0, 0.485].entries()) {
        b.box(0.4, 0.17, 0.015, x, 0.29, -0.235, {c: amb})
        pips(b, i + 1, x, 0.29, -0.25, iron, 0.028)
      }
      b.box(1.46, 0.07, 0.5, 0, 0.96, 0, {c: iron})
    },
    bin1(b) {
      b.lathe([[0.27, 0], [0.245, 0.1], [0.245, 0.82], [0.27, 0.9], [0, 0.9]], 0, 0, 0, {n: 10, c: [navy, steel]})
      b.lathe([[0.26, 0.9], [0.22, 1.03], [0, 1.12]], 0, 0, 0, {n: 10, c: pale})
      b.lathe([[0.253, 0.3], [0.253, 0.44]], 0, 0, 0, {n: 10, c: amb})
      flat(b, 0.262, 0.02, 0, 0.87, 0, {c: iron})
      openSlot(b, 0, 0.7, -0.25, pale, 0.3)
      pips(b, 2, 0, 0.37, -0.262, iron, 0.028)
      b.ring(0.09, 0.018, 0, 1.12, 0, {c: iron, arc: PI, n: 5, m: 3})
    },
    bench(b) {
      for (const x of [-1.0, 0.98]) {
        b.slab(
          [
            [-0.27, 0],
            [-0.17, 0],
            [-0.17, 0.24],
            [0, 0.33],
            [0.15, 0.24],
            [0.17, 0],
            [0.29, 0],
            [0.25, 0.3],
            [0.1, 0.42],
            [-0.2, 0.42],
            [-0.27, 0.33],
          ],
          0.09,
          x,
          0,
          0,
          {c: iron, ry: -PI / 2, bevel: 0.01},
        )
        rod(b, [x, 0.36, 0.18], [x, 0.83, 0.29], 0.038, iron, 6)
        for (const z of [-0.22, 0.23]) b.box(0.16, 0.03, 0.14, x, 0.015, z, {c: amb})
      }
      for (let i = 0; i < 4; i++) b.box(2.06, 0.055, 0.11, 0, 0.433, -0.24 + i * 0.135, {c: i % 2 ? seatd : seat, bevel: 0.012})
      for (const [y, z] of [[0.61, 0.245], [0.77, 0.28]])
        b.box(2.06, 0.125, 0.045, 0, y, z, {c: seat, bevel: 0.015, rx: -0.2})
      b.box(2.08, 0.035, 0.05, 0, 0.855, 0.3, {c: amb})
      rod(b, [-1, 0.2, 0], [0.98, 0.2, 0], 0.035, pale, 6)
      for (const x of [-0.35, 0.35]) b.cyl(0.05, 0.08, x, 0.2, 0, {c: amb, rz: PI / 2, n: 8})
      curl(b, [[1.04, 0.4, -0.22], [1.05, 0.64, -0.24], [1.05, 0.7, -0.14], [1.05, 0.7, 0.14], [1.0, 0.66, 0.24]], 0.034, amb, 8, 5)
      pips(b, 2, -1.06, 0.33, -0.1, pale)
    },
    perch(b) {
      b.lathe([[0.21, 0], [0.18, 0.07], [0.18, 0.33], [0.23, 0.41]], 0, 0, 0, {n: 8, c: [navy, steel]})
      b.lathe([[0.19, 0.17], [0.19, 0.25]], 0, 0, 0, {n: 8, c: amb})
      b.lathe([[0.23, 0.405], [0.2, 0.455], [0, 0.465]], 0, 0, 0, {n: 8, c: seat})
      pips(b, 3, 0, 0.21, -0.195, iron, 0.016)
    },
    lamp(b) {
      b.box(0.4, 0.07, 0.4, 0, 0.035, 0, {c: iron, bevel: 0.015})
      for (const x of [-0.15, 0.15]) b.box(0.05, 0.03, 0.34, x, 0.085, 0, {c: amb})
      b.box(0.14, 2.78, 0.14, 0, 1.46, 0, {c: [navy, steel], bevel: 0.02})
      b.box(0.155, 0.34, 0.155, 0, 0.55, 0, {c: amb})
      for (let i = 0; i < 2; i++) b.box(0.165, 0.06, 0.165, 0, 0.48 + i * 0.14, 0, {c: iron})
      curl(b, [[0.1, 0.1, 0], [0.11, 1.4, 0], [0.11, 2.5, 0], [0.05, 2.75, 0]], 0.028, pink, 6, 4)
      for (const y of [0.9, 1.8]) bracket(b, 0.09, y, 0)
      // Vaulted hood over a caged tube lamp.
      b.box(0.5, 0.07, 0.3, 0, 2.85, 0, {c: iron, bevel: 0.015})
      b.box(0.42, 0.19, 0.21, 0, 2.96, 0, {c: glow, glow: true, bevel: 0.05})
      vault(b, 0.54, 0.4, 0, 3.06, 0, 0.24, 0.05, steel, 6)
      for (const x of [-0.12, 0.12]) b.box(0.022, 0.21, 0.23, x, 2.955, 0, {c: amb})
      for (const x of [-0.245, 0.245]) b.box(0.03, 0.28, 0.24, x, 2.98, 0, {c: iron})
      disc(b, 0.09, 0.025, 0, 2.35, -0.08, {c: pale, n: 10})
      pips(b, 3, 0, 2.35, -0.1, iron, 0.017)
    },
    pendant(b) {
      for (const x of [-0.3, 0.3]) {
        bracket(b, x, -0.03, 0)
        rod(b, [x, -0.03, 0], [x, -0.78, 0], 0.018, iron, 5)
      }
      rod(b, [-0.4, -0.4, 0], [0.4, -0.4, 0], 0.035, pink, 6)
      for (const x of [-0.3, 0.3]) b.cyl(0.05, 0.07, x, -0.4, 0, {c: iron, rz: PI / 2, n: 8})
      b.box(0.82, 0.1, 0.3, 0, -0.82, 0, {c: steel, bevel: 0.03})
      b.box(0.7, 0.06, 0.16, 0, -0.75, 0, {c: amb, bevel: 0.015})
      b.box(0.6, 0.03, 0.14, 0, -0.875, 0, {c: glow, glow: true})
      for (const z of [-0.15, 0.15]) b.box(0.78, 0.24, 0.025, 0, -0.95, z, {c: steel})
      for (const x of [-0.17, 0, 0.17]) b.box(0.02, 0.15, 0.28, x, -0.985, 0, {c: amb})
      for (const x of [-0.37, 0.37]) b.box(0.08, 0.24, 0.26, x, -0.95, 0, {c: iron, bevel: 0.025})
    },
    sconce(b) {
      b.slab(
        Array.from({length: 8}, (_, i) => [cos(PI / 8 + (i * PI) / 4) * 0.2, sin(PI / 8 + (i * PI) / 4) * 0.2]),
        0.04,
        0,
        0,
        -0.02,
        {c: amb, bevel: 0.006},
      )
      disc(b, 0.14, 0.1, 0, 0, -0.08, {c: iron, n: 12})
      shade(b, 0, 0.04, -0.19, [[0.15, -0.16], [0.13, 0.02], [0.05, 0.1]], [amb, iron], glow, {n: 10, up: 0.05, r: 0.06})
      rod(b, [0, 0.18, -0.03], [0, 0.32, -0.03], 0.022, pink, 5)
    },
    planter(b) {
      for (const x of [-0.72, 0.72]) {
        b.box(0.16, 0.12, 0.68, x, 0.06, 0, {c: iron, bevel: 0.02})
      }
      b.box(1.74, 0.4, 0.64, 0, 0.31, 0, {c: [navy, steel], bevel: 0.025})
      b.box(1.8, 0.06, 0.7, 0, 0.53, 0, {c: pale, bevel: 0.015})
      b.box(1.64, 0.02, 0.54, 0, 0.562, 0, {c: '#2c2430'})
      b.box(1.75, 0.11, 0.01, 0, 0.34, -0.325, {c: amb})
      for (const x of [-0.82, -0.28, 0.28, 0.82]) {
        b.box(0.06, 0.42, 0.67, x, 0.31, 0, {c: iron, bevel: 0.012})
      }
      pips(b, 2, -0.55, 0.34, -0.34, iron, 0.028)
      // Grow lamp on a bent pipe.
      curl(
        b,
        [
          [-0.82, 0.55, 0.24],
          [-0.82, 1.3, 0.24],
          [-0.7, 1.48, 0.18],
          [0, 1.5, 0.1],
          [0.7, 1.48, 0.18],
          [0.82, 1.3, 0.24],
          [0.82, 0.55, 0.24],
        ],
        0.028,
        pink,
        18,
        5,
      )
      b.box(0.7, 0.07, 0.16, 0, 1.45, 0.08, {c: iron, bevel: 0.02})
      b.box(0.6, 0.035, 0.11, 0, 1.4, 0.08, {c: glow, glow: true})
      for (const [x, z, h, r] of [
        [-0.55, -0.04, 1.1, 0.17],
        [-0.3, -0.12, 0.85, 0.11],
        [0.45, -0.02, 1.18, 0.19],
        [0.68, -0.12, 0.82, 0.1],
      ]) {
        rod(b, [x, 0.56, z], [x, h - 0.02, z], 0.028, pale, 5)
        b.lathe([[0, -0.03], [r, -0.02], [r * 0.75, r * 0.55], [0, r * 0.75]], x, h - 0.04, z, {n: 8, c: purp})
      }
      for (const x of [-0.1, 0.14])
        for (let i = 0; i < 6; i++) {
          const a = (i / 5 - 0.5) * 2.4
          leaf(b, [x, 0.56, -0.06], [x + sin(a) * 0.34, 0.6 + cos(a) * 0.52, -0.06 + ((i % 2) - 0.5) * 0.26], 0.055, i % 2 ? lf2 : lf, 0.03)
        }
    },
    tree(b) {
      b.lathe(
        [[0.68, 0], [0.7, 0.08], [0.66, 0.1], [0.66, 0.34], [0.75, 0.37], [0.75, 0.46], [0.57, 0.46], [0.55, 0.4], [0, 0.43]],
        0,
        0,
        0,
        {n: 8, c: [navy, steel]},
      )
      b.lathe([[0.665, 0.16], [0.665, 0.28]], 0, 0, 0, {n: 8, c: amb})
      flat(b, 0.75, 0.02, 0, 0.41, 0, {c: iron, n: 8})
      b.around(8, i => pips(b, 1, 0, 0.22, -0.63, iron, 0.03), PI / 8)
      // A riser stack that feeds a crown of vault ribs and fungus.
      b.cyl(0.12, 2.35, 0, 1.55, 0, {c: steel, n: 8})
      for (const y of [0.55, 1.55, 2.65]) b.cyl(0.17, 0.1, 0, y, 0, {c: iron, n: 8})
      b.cyl(0.135, 0.2, 0, 1.15, 0, {c: amb, n: 10})
      curl(b, [[0.19, 0.45, 0], [0.19, 1.6, 0], [0.17, 2.5, 0]], 0.035, pink, 6, 6)
      for (const y of [0.9, 2.1]) bracket(b, 0.15, y, 0)
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6,
          p = (r, y) => [cos(a) * r, y, sin(a) * r]
        curl(b, [p(0.08, 2.65), p(0.3, 3.15), p(0.62, 3.2), p(0.8, 2.9)], 0.028, amb, 6, 3)
        b.lathe([[0, -0.02], [0.2, -0.05], [0.16, 0.07], [0, 0.12]], cos(a) * 0.62, 3.23, sin(a) * 0.62, {n: 6, c: i % 2 ? purp : mint})
        b.ball(0.065, cos(a) * 0.8, 2.83, sin(a) * 0.8, {c: glow, glow: true, detail: 0})
      }
      b.lathe([[0, -0.05], [0.42, -0.02], [0.38, 0.18], [0.2, 0.38], [0, 0.45]], 0, 3.25, 0, {n: 10, c: purp})
      flat(b, 0.4, 0.025, 0, 3.25, 0, {c: pale, n: 10})
      for (let i = 0; i < 9; i++) {
        const a = (i * tau) / 9
        leaf(b, [cos(a) * 0.15, 0.46, sin(a) * 0.15], [cos(a) * 0.55, 0.72 + (i % 3) * 0.08, sin(a) * 0.55], 0.08, i % 2 ? lf : lf2)
      }
    },
    rail(b) {
      b.box(2, 0.74, 0.03, 0, 0.52, 0.01, {c: steel})
      for (let i = 0; i < 7; i++) b.box(0.12, 0.74, 0.03, -0.82 + i * 0.273, 0.52, -0.015, {c: pale})
      b.box(2, 0.18, 0.02, 0, 0.5, -0.035, {c: amb})
      for (let i = 0; i < 3; i++) disc(b, 0.028, 0.02, -0.07 + i * 0.07, 0.5, -0.05, {c: iron, n: 4})
      b.box(2, 0.12, 0.09, 0, 0.09, 0, {c: iron})
      b.box(2, 0.07, 0.09, 0, 0.91, 0, {c: iron})
      rod(b, [-1, 1.065, 0], [1, 1.065, 0], 0.04, pink, 6)
      for (const x of [-0.5, 0.5]) {
        rod(b, [x, 0.93, 0], [x, 1.05, 0], 0.022, iron, 5)
      }
      this.railpost(b, -1)
    },
    railpost(b, x = 0) {
      b.box(0.18, 0.04, 0.18, x, 0.02, 0, {c: amb})
      b.box(0.1, 1.06, 0.1, x, 0.56, 0, {c: iron, bevel: 0.015})
      b.box(0.14, 0.09, 0.14, x, 1.065, 0, {c: amb, bevel: 0.022})
    },
    queue(b) {
      b.box(0.34, 0.06, 0.34, 0, 0.03, 0, {c: iron})
      b.cyl(0.038, 0.86, 0, 0.49, 0, {c: steel, n: 6})
      b.cyl(0.052, 0.16, 0, 0.55, 0, {c: amb, n: 6})
      b.cyl(0.06, 0.06, 0, 0.92, 0, {c: iron, n: 6})
      rod(b, [0, 0.87, 0], [1.5, 0.87, 0], 0.03, pink, 6)
      for (const x of [0.45, 0.75, 1.05]) b.cyl(0.036, 0.09, x, 0.87, 0, {c: pale, rz: PI / 2, n: 5})
      b.cyl(0.045, 0.05, 1.48, 0.87, 0, {c: iron, rz: PI / 2, n: 6})
    },
    stall(b) {
      cartBase(b, [navy, steel], amb, pale, iron, 'trolley')
      b.box(2.31, 0.18, 0.015, 0, 0.55, -0.585, {c: amb})
      for (const [n, x] of [[1, -0.7], [2, 0], [3, 0.7]]) {
        disc(b, 0.14, 0.03, x, 0.55, -0.595, {c: pale, n: 12})
        pips(b, n, x, 0.55, -0.615, iron, 0.028)
      }
      for (const x of [-1.18, 1.18]) {
        for (const z of [-0.55, 0.55]) {
          b.box(0.08, 1.75, 0.08, x, 1.72, z, {c: iron, bevel: 0.012})
          b.box(0.095, 0.2, 0.095, x, 1.35, z, {c: amb})
        }
      }
      vault(b, 2.56, 1.44, 0, 2.58, 0, 0.32, 0.05, steel, 9)
      for (const x of [-1.28, -0.43, 0.43, 1.28]) vault(b, 0.1, 1.5, x, 2.58, 0, 0.35, 0.08, amb, 9)
      for (const z of [-0.71, 0.71]) b.box(2.66, 0.08, 0.07, 0, 2.6, z, {c: iron, bevel: 0.015})
      rod(b, [-1.2, 2.5, -0.6], [1.2, 2.5, -0.6], 0.028, pink, 6)
      for (const x of [-0.6, 0.6]) {
        bulk(b, x, 2.4, -0.62, 0.07)
      }
    },
  }
}
