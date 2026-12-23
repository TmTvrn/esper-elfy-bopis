// Street furniture of the crew areas at station level: bins, seats, lights, planting, rails, queue posts and the vendor cart, in that
// land's own silhouettes and colours (L is its entry in style/lands.mjs).
import {mix, shade, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {disc, flat, rod, curl, pips, openFlap, sorting, cartBase} from './kit.mjs'

export function crewFurniture(L) {
  const [org, blue] = L.metal,
    [seat, seatd] = L.seat,
    [dk, mid, pale] = L.wall,
    glow = L.glow,
    yel = L.pop,
    [lf, lf2, peach] = L.leaf,
    rub = '#2b3444',
    cream = '#f4efe2',
    green = '#4fbf8a'
  const soft = (b, w, h, d, x, y, z, c, o = {}) => b.box(w, h, d, x, y, z, {c, bevel: Math.min(0.07, h * 0.4, w * 0.4, d * 0.4), ...o})
  const num = (b, n, x, y, z, r = 0.11) => {
    disc(b, r, 0.025, x, y, z, {c: cream})
    pips(b, n, x, y, z - 0.02, blue, r * 0.22)
  }
  return {
    bin(b) {
      for (const x of [-0.66, 0.66]) b.box(0.16, 0.1, 0.52, x, 0.05, 0, {c: rub, bevel: 0.03})
      const cs = ['#4fb6c8', yel, green]
      for (const i of [-1, 0, 1]) {
        const x = i * 0.5
        b.box(0.47, 0.92, 0.5, x, 0.56, 0, {c: [mix(cs[i + 1], dk, 0.45), cs[i + 1]]})
        soft(b, 0.49, 0.17, 0.54, x, 1.12, 0, blue)
        num(b, i + 2, x, 0.34, -0.255, 0.085)
      }
      sorting(b, [-0.5, 0, 0.5], 0.78, -0.25, cream, blue)
      rod(b, [-0.62, 1.22, 0.05], [0.62, 1.22, 0.05], 0.03, org, 5)
    },
    bin1(b) {
      b.box(0.5, 0.09, 0.5, 0, 0.045, 0, {c: rub, bevel: 0.03})
      soft(b, 0.52, 0.72, 0.52, 0, 0.45, 0, [blue, mid])
      soft(b, 0.55, 0.34, 0.55, 0, 0.98, 0, seat)
      openFlap(b, 0, 0.99, -0.275, cream, blue, 0.24)
      num(b, 1, 0, 0.5, -0.265)
      for (const s of [-1, 1]) b.box(0.06, 0.6, 0.06, s * 0.245, 0.44, -0.245, {c: rub, bevel: 0.022})
    },
    bench(b) {
      for (const x of [-0.86, 0.86]) {
        curl(b, [[x, 0.03, -0.24], [x, 0.3, -0.23], [x, 0.34, -0.1], [x, 0.34, 0.15], [x, 0.3, 0.26], [x, 0.03, 0.27]], 0.045, blue, 7, 5)
        for (const z of [-0.24, 0.27]) b.cyl(0.065, 0.05, x, 0.025, z, {c: rub, n: 6})
      }
      b.box(2.12, 0.08, 0.54, -0.02, 0.37, 0, {c: blue})
      for (const [x, c] of [[-0.72, seat], [-0.02, yel], [0.68, seat]]) {
        soft(b, 0.68, 0.11, 0.53, x, 0.45, -0.04, c)
        soft(b, 0.68, 0.28, 0.13, x, 0.71, 0.24, c, {rx: -0.1})
      }
      for (const x of [-0.86, 0.86]) rod(b, [x, 0.34, 0.2], [x, 0.72, 0.29], 0.035, blue, 6)
      soft(b, 0.16, 0.12, 0.56, 1.02, 0.67, -0.03, rub)
      rod(b, [1.02, 0.36, -0.22], [1.02, 0.64, -0.22], 0.04, blue, 6)
      num(b, 3, -0.72, 0.72, 0.16, 0.075)
    },
    perch(b) {
      b.box(0.46, 0.1, 0.46, 0, 0.05, 0, {c: rub})
      b.box(0.4, 0.27, 0.4, 0, 0.22, 0, {c: blue, bevel: 0.05})
      soft(b, 0.48, 0.13, 0.48, 0, 0.395, 0, seat)
      num(b, 1, 0, 0.22, -0.205, 0.07)
    },
    lamp(b) {
      soft(b, 0.42, 0.18, 0.42, 0, 0.09, 0, rub)
      soft(b, 0.26, 0.14, 0.26, 0, 0.23, 0, org)
      b.cyl(0.07, 2.5, 0, 1.52, 0, {c: blue, n: 10})
      for (const [y, c] of [[0.9, yel], [1.05, cream], [2.6, yel]])
        b.cyl(0.095, 0.1, 0, y, 0, {c, n: 10})
      soft(b, 0.3, 0.1, 0.3, 0, 2.78, 0, blue)
      shade(b, 0, 0, 0, [[0.31, 2.9], [0.27, 3.1], [0.14, 3.24], [0, 3.27]], org, glow, {n: 10, up: 3.17, r: 0.12})
      flat(b, 0.31, 0.022, 0, 2.9, 0, {c: cream, n: 10})
      for (let i = 0; i < 4; i++) {
        const a = PI / 4 + (i * PI) / 2
        rod(b, [cos(a) * 0.13, 2.8, sin(a) * 0.13], [cos(a) * 0.24, 3.08, sin(a) * 0.24], 0.018, blue, 4)
      }
      soft(b, 0.24, 0.3, 0.06, 0, 2.3, -0.09, org)
      num(b, 2, 0, 2.3, -0.13, 0.09)
    },
    pendant(b) {
      b.cyl(0.12, 0.06, 0, -0.03, 0, {c: blue, n: 10})
      rod(b, [0, -0.05, 0], [0, -0.7, 0], 0.03, blue, 6)
      b.cyl(0.055, 0.09, 0, -0.35, 0, {c: yel, n: 8})
      shade(b, 0, 0, 0, [[0.4, -1.12], [0.38, -0.9], [0.22, -0.72], [0.06, -0.66]], org, glow, {n: 12, up: -0.72, r: 0.17})
      flat(b, 0.4, 0.03, 0, -1.12, 0, {c: rub, n: 12})
    },
    sconce(b) {
      soft(b, 0.34, 0.42, 0.06, 0, 0, -0.03, blue)
      soft(b, 0.22, 0.28, 0.16, 0, 0, -0.13, glow, {glow: true})
      for (const y of [-0.16, 0.16]) soft(b, 0.28, 0.06, 0.2, 0, y, -0.14, org)
      rod(b, [0, -0.14, -0.24], [0, 0.14, -0.24], 0.012, rub, 4)
    },
    planter(b) {
      for (const x of [-0.72, 0.72]) soft(b, 0.24, 0.1, 0.6, x, 0.05, 0, rub)
      soft(b, 1.72, 0.42, 0.66, 0, 0.3, 0, [blue, mid])
      soft(b, 1.8, 0.1, 0.7, 0, 0.52, 0, org)
      b.box(1.62, 0.02, 0.52, 0, 0.575, 0, {c: '#3b2c28'})
      num(b, 2, -0.5, 0.3, -0.34, 0.1)
      for (const x of [0.1, 0.3, 0.5]) soft(b, 0.07, 0.24, 0.03, x, 0.3, -0.335, cream)
      for (const [x, y, z, r, c] of [
        [-0.58, 0.8, 0, 0.27, lf],
        [-0.2, 0.74, -0.1, 0.2, lf2],
        [0.25, 0.85, 0.03, 0.3, lf2],
        [0.66, 0.74, -0.05, 0.21, lf],
      ])
        b.ball(r, x, y, z, {c, s: [1, 0.95, 0.95], detail: x > 0.2 || x < -0.5 ? 1 : 0})
      for (const [x, h, r] of [[-0.38, 1.34, 0.13], [0.12, 1.42, 0.11], [0.55, 1.16, 0.12]]) {
        rod(b, [x, 0.6, 0.04], [x, h, 0.04], 0.018, lf, 3)
        b.ball(r, x, h, 0.04, {c: peach, detail: 0})
        for (let i = 0; i < 3; i++) {
          const a = (i * tau) / 3 + x
          b.ball(0.028, x + cos(a) * r * 0.9, h + 0.03, 0.04 + sin(a) * r * 0.9, {c: cream, detail: 0})
        }
      }
    },
    tree(b) {
      b.lathe([[0.66, 0], [0.7, 0.04], [0.7, 0.3], [0.66, 0.35], [0, 0.35]], 0, 0, 0, {n: 12, c: [blue, mid]})
      b.lathe([[0.64, 0.34], [0.75, 0.36], [0.75, 0.45], [0.71, 0.47], [0.58, 0.47], [0.55, 0.42], [0, 0.43]], 0, 0, 0, {n: 12, c: org})
      flat(b, 0.7, 0.03, 0, 0.06, 0, {c: rub})
      num(b, 3, 0, 0.2, -0.71, 0.1)
      b.lathe([[0.17, 0.4], [0.1, 0.62], [0.085, 2.4], [0.12, 2.6], [0, 2.62]], 0, 0, 0, {n: 9, c: '#9c6a4c'})
      for (const y of [1.2, 1.38]) b.cyl(0.108, 0.09, 0, y, 0, {c: y < 1.3 ? yel : cream, n: 9})
      for (const [x, y, z, r, c] of [
        [0, 3.25, 0, 0.55, lf2],
        [-0.62, 2.8, 0, 0.4, lf],
        [0.64, 2.9, 0.05, 0.42, lf],
        [0, 2.7, -0.42, 0.32, lf2],
        [0.05, 2.8, 0.5, 0.34, lf],
      ]) {
        if (x || z)
          curl(b, [[0, 2.1, 0], [x * 0.5, y - 0.4, z * 0.5], [x, y, z]], 0.045, '#9c6a4c', 5, 5)
        b.ball(r, x, y, z, {c, detail: 1, s: [1, 0.86, 1]})
      }
      for (const [x, y, z] of [
        [-0.3, 3.25, -0.45],
        [0.34, 3.55, -0.3],
        [-0.75, 2.72, -0.3],
        [0.8, 2.85, -0.27],
        [0.1, 2.62, -0.72],
        [0.35, 3.05, -0.45],
      ])
        b.ball(0.07, x, y, z, {c: peach, detail: 0})
      for (const s of [-1, 1]) {
        rod(b, [s * 0.3, 2.6, -0.1], [s * 0.3, 2.25, -0.1], 0.007, rub, 3)
        soft(b, 0.16, 0.16, 0.1, s * 0.3, 2.17, -0.1, glow, {glow: true, bevel: 0.04})
      }
    },
    rail(b) {
      b.box(1.92, 0.8, 0.08, 0.02, 0.52, 0, {c: mid})
      b.box(2, 0.12, 0.11, 0, 0.08, 0, {c: rub})
      for (const x of [-0.55, 0.05, 0.65]) {
        disc(b, 0.21, 0.1, x, 0.55, 0, {c: cream})
        disc(b, 0.15, 0.12, x, 0.55, 0, {c: blue})
      }
      for (const x of [-0.55, 0.05, 0.65]) b.box(0.3, 0.06, 0.015, x, 0.84, -0.045, {c: yel})
      rod(b, [-1, 1.05, 0], [1, 1.05, 0], 0.05, org, 6)
      for (const x of [-0.55, 0.65]) rod(b, [x, 0.9, 0], [x, 1.04, 0], 0.025, org, 4)
      this.railpost(b, -1)
    },
    railpost(b, x = 0) {
      b.box(0.18, 0.12, 0.18, x, 0.06, 0, {c: rub})
      b.box(0.13, 1.0, 0.13, x, 0.58, 0, {c: blue})
      soft(b, 0.17, 0.13, 0.17, x, 1.1, 0, org)
    },
    queue(b) {
      b.lathe([[0.19, 0], [0.19, 0.05], [0.15, 0.09], [0, 0.09]], 0, 0, 0, {n: 8, c: rub})
      b.cyl(0.04, 0.76, 0, 0.46, 0, {c: blue, n: 8})
      soft(b, 0.13, 0.13, 0.13, 0, 0.885, 0, org)
      b.box(1.42, 0.1, 0.025, 0.77, 0.87, 0, {c: yel})
      for (let i = 0; i < 5; i++) b.box(0.09, 0.102, 0.03, 0.25 + i * 0.27, 0.87, 0, {c: blue})
      b.box(0.08, 0.15, 0.08, 1.48, 0.87, 0, {c: rub})
    },
    stall(b) {
      cartBase(b, [blue, mid], org, cream, rub, 'block')
      for (const [n, x] of [[1, -0.7], [2, 0], [3, 0.7]]) {
        soft(b, 0.56, 0.34, 0.05, x, 0.56, -0.575, [seat, yel, green][n - 1])
        num(b, n, x, 0.56, -0.61, 0.09)
      }
      for (const x of [-1.17, 1.17])
        for (const z of [-0.55, 0.55]) {
          b.cyl(0.04, 1.72, x, 1.72, z, {c: blue, n: 7})
          b.cyl(0.065, 0.12, x, 1.3, z, {c: rub, n: 6})
        }
      soft(b, 2.6, 0.16, 1.45, 0, 2.66, 0, org)
      soft(b, 2.35, 0.14, 1.2, 0, 2.8, 0, cream)
      for (let i = 0; i < 7; i++) {
        const x = -1.08 + i * 0.36
        disc(b, 0.17, 0.07, x, 2.58, -0.68, {c: i % 2 ? cream : seatd})
      }
      num(b, 2, 0, 2.76, -0.74, 0.13)
      for (const x of [-0.65, 0.65]) soft(b, 0.34, 0.1, 0.16, x, 2.54, -0.45, glow, {glow: true, bevel: 0.03})
    },
  }
}
