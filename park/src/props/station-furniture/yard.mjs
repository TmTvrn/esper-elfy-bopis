// Street furniture of the Switchyard at station level: bins, seats, lights, planting, rails, queue posts and the vendor cart, in that
// land's own silhouettes and colours (L is its entry in style/lands.mjs).
import {mix, shade, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {disc, flat, rod, curl, leaf, vault, arch, openRound, sorting, cartBase} from './kit.mjs'

export function yardFurniture(L) {
  const [teal, teald] = L.metal,
    [org, orgd] = L.seat,
    [red, clay, sand] = L.wall,
    glow = L.glow,
    lime = L.pop,
    [lf, mustard, coral] = L.leaf,
    tyre = '#2e2a36',
    cream = '#f2e3cc',
    iron = '#514a55'
  const wheel = (b, x, y, z, r, w = 0.09) => {
    disc(b, r, w, x, y, z, {c: tyre, n: 10})
    disc(b, r * 0.55, w + 0.025, x, y, z, {c: mustard, n: 6})
  }
  const lens = (b, x, y, z, r, c, on = true) => {
    disc(b, r * 1.25, 0.08, x, y, z, {c: teald})
    disc(b, r, 0.03, x, y, z - 0.05, {c, glow: on})
    b.slab(
      [[-r * 1.3, 0], [-r * 0.8, r * 0.9], [0, r * 1.3], [r * 0.8, r * 0.9], [r * 1.3, 0], [r * 1.05, 0], [0, r * 1.05], [-r * 1.05, 0]],
      0.11,
      x,
      y,
      z - 0.08,
      {c: teald},
    )
  }
  const flags = (b, x0, x1, y, z, n, sag = 0.08) => {
    rod(b, [x0, y, z], [x1, y, z], 0.006, tyre, 3)
    for (let i = 0; i < n; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / n,
        w = ((x1 - x0) / n) * 0.42,
        c = i % 2 ? tyre : cream
      b.tri([x - w, y, z], [x + w, y, z], [x, y - w * 2, z], {c})
      b.tri([x + w, y, z], [x - w, y, z], [x, y - w * 2, z], {c})
    }
  }
  return {
    bin(b) {
      for (const x of [-0.56, 0.56]) {
        wheel(b, x, 0.14, -0.22, 0.14)
        disc(b, 0.14, 0.09, x, 0.14, 0.22, {c: tyre})
      }
      b.slab(
        [[-0.7, 0], [0.7, 0], [0.73, 0.62], [0.66, 0.82], [0.45, 0.94], [-0.45, 0.94], [-0.66, 0.82], [-0.73, 0.62]],
        0.46,
        0,
        0.18,
        0,
        {c: [red, clay], bevel: 0.02},
      )
      b.box(1.42, 0.1, 0.52, 0, 0.29, 0, {c: teal})
      for (const s of [-1, 1]) {
        disc(b, 0.07, 0.08, s * 0.66, 0.29, -0.27, {c: iron, n: 6})
        b.box(0.06, 0.6, 0.02, s * 0.245, 0.68, -0.245, {c: sand})
      }
      b.slab([[-0.5, 0], [0.5, 0], [0.42, 0.09], [0, 0.14], [-0.42, 0.09]], 0.5, 0, 1.1, 0, {c: teal})
      sorting(b, [-0.48, 0, 0.48], 0.79, -0.245, teal, org)
      for (let i = 0; i < 5; i++) b.box(0.09, 0.09, 0.012, -0.44 + i * 0.22, 0.29, -0.265, {c: cream, rz: -0.55})
      disc(b, 0.05, 0.03, 0, 1.17, -0.255, {c: lime, n: 6})
    },
    bin1(b) {
      b.lathe([[0.22, 0], [0.25, 0.05], [0.25, 0.86], [0, 0.86]], 0, 0, 0, {n: 10, c: [red, clay]})
      for (const y of [0.16, 0.8]) flat(b, 0.258, 0.026, 0, y, 0, {c: teal})
      flat(b, 0.256, 0.018, 0, 0.5, 0, {c: sand})
      b.lathe([[0.27, 0.86], [0.27, 0.91], [0.18, 1.04], [0, 1.1]], 0, 0, 0, {n: 10, c: teal})
      openRound(b, 0, 0.65, -0.255, teal, 0.1)
      b.ball(0.05, 0, 1.18, 0, {c: org, detail: 0})
    },
    bench(b) {
      for (const x of [-0.8, 0.8]) {
        wheel(b, x, 0.19, -0.2, 0.19)
        disc(b, 0.19, 0.09, x, 0.19, 0.2, {c: tyre})
        b.box(0.12, 0.18, 0.3, x, 0.31, 0, {c: teald})
      }
      b.box(2.06, 0.08, 0.3, 0, 0.36, 0, {c: teal, bevel: 0.02})
      for (const z of [-0.2, -0.02, 0.16]) b.box(2.06, 0.06, 0.165, -0.02, 0.43, z, {c: z === -0.02 ? orgd : org, bevel: 0.012})
      for (const x of [-0.94, 0, 0.92]) {
        curl(b, [[x, 0.38, 0.2], [x, 0.62, 0.27], [x, 0.82, 0.29]], 0.032, teal, 3, 4)
      }
      for (const [x, w] of [[-0.48, 0.9], [0.46, 0.9]])
        b.slab(
          [[-w / 2, 0], [w / 2, 0], [w / 2, 0.13], [w * 0.3, 0.22], [0, 0.25], [-w * 0.3, 0.22], [-w / 2, 0.13]],
          0.06,
          x,
          0.6,
          0.24,
          {c: org, bevel: 0.012, rx: -0.08},
        )
      for (const x of [-0.48, 0.46]) b.box(0.62, 0.05, 0.02, x, 0.69, 0.19, {c: cream, rx: -0.08})
      curl(b, [[1.02, 0.36, -0.22], [1.035, 0.6, -0.25], [1.035, 0.68, -0.18], [1.035, 0.68, 0.12], [0.96, 0.66, 0.27]], 0.034, teal, 8, 5)
      disc(b, 0.075, 0.09, 1.04, 0.36, -0.27, {c: tyre})
    },
    perch(b) {
      b.lathe([[0.18, 0], [0.24, 0.05], [0.24, 0.15], [0.18, 0.19], [0.23, 0.23], [0.23, 0.32], [0.18, 0.37]], 0, 0, 0, {n: 8, c: tyre})
      flat(b, 0.19, 0.025, 0, 0.19, 0, {c: mustard, n: 8})
      b.lathe([[0.18, 0.36], [0.21, 0.4], [0.17, 0.455], [0, 0.465]], 0, 0, 0, {n: 8, c: org})
    },
    lamp(b) {
      b.lathe([[0.22, 0], [0.22, 0.1], [0.15, 0.22], [0.09, 0.26]], 0, 0, 0, {n: 6, c: red})
      b.cyl(0.065, 2.55, 0, 1.5, 0, {c: teal, n: 8})
      for (let i = 0; i < 4; i++) b.cyl(0.078, 0.13, 0, 0.5 + i * 0.26, 0, {c: i % 2 ? cream : tyre, n: 8})
      // Canyon-arch head over a round lens.
      b.slab(
        [
          [-0.34, -0.26],
          [-0.24, -0.26],
          [-0.24, 0.05],
          [-0.12, 0.2],
          [0.12, 0.2],
          [0.24, 0.05],
          [0.24, -0.26],
          [0.34, -0.26],
          [0.34, 0.1],
          [0.17, 0.33],
          [-0.17, 0.33],
          [-0.34, 0.1],
        ],
        0.15,
        0,
        3.0,
        0,
        {c: clay, bevel: 0.012},
      )
      b.box(0.7, 0.08, 0.17, 0, 2.72, 0, {c: teald})
      for (const s of [1, -1]) {
        disc(b, 0.2, 0.05, 0, 2.96, -s * 0.04, {c: teal, n: 10})
        disc(b, 0.165, 0.03, 0, 2.96, -s * 0.075, {c: mix(glow, '#5a2a14', 0.62), n: 10, glow: true})
      }
      for (const s of [-1, 1]) b.box(0.2, 0.014, 0.13, s * 0.12, 2.674, 0, {c: glow, glow: true})
      for (const z of [-0.085, 0.085]) b.box(0.7, 0.13, 0.02, 0, 2.66, z, {c: teald})
      b.box(0.05, 0.06, 0.05, 0, 3.34, 0, {c: teald})
      lens(b, 0, 2.35, -0.07, 0.065, lime, false)
      rod(b, [0, 2.1, 0], [0.4, 2.1, 0], 0.015, teald, 4)
      flags(b, 0.07, 0.42, 2.09, 0, 3)
    },
    pendant(b) {
      b.cyl(0.09, 0.05, 0, -0.025, 0, {c: teald, n: 8})
      rod(b, [0, -0.03, 0], [0, -0.62, 0], 0.022, iron, 5)
      b.ring(0.38, 0.05, 0, -0.9, 0, {c: teal, n: 14, m: 5, rx: PI / 2})
      shade(b, 0, 0, 0, [[0.37, -1.14], [0.35, -0.92], [0.12, -0.66]], [clay, mustard], glow, {up: -0.72, r: 0.13, n: 8})
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2
        rod(b, [0, -0.62, 0], [cos(a) * 0.37, -0.87, sin(a) * 0.37], 0.012, iron, 4)
      }
      b.cyl(0.13, 0.07, 0, -0.66, 0, {c: red, n: 8})
      b.around(
        6,
        () => {
          b.tri([-0.06, -0.95, -0.39], [0.06, -0.95, -0.39], [0, -1.13, -0.39], {c: cream})
          b.tri([0.06, -0.95, -0.39], [-0.06, -0.95, -0.39], [0, -1.13, -0.39], {c: tyre})
        },
        PI / 6,
      )
    },
    sconce(b) {
      b.slab(arch(0.34, 0.44), 0.04, 0, -0.24, -0.02, {c: clay, bevel: 0.008})
      disc(b, 0.13, 0.14, 0, 0, -0.1, {c: teal, n: 12})
      lens(b, 0, 0, -0.18, 0.095, glow)
      for (const s of [-1, 1]) disc(b, 0.018, 0.02, s * 0.12, -0.18, -0.045, {c: mustard, n: 6})
    },
    planter(b) {
      for (const x of [-0.6, 0.6]) {
        wheel(b, x, 0.15, -0.27, 0.15)
        wheel(b, x, 0.15, 0.27, 0.15)
      }
      b.slab([[-0.76, 0], [0.76, 0], [0.9, 0.36], [-0.9, 0.36]], 0.56, 0, 0.18, 0, {c: [red, clay], bevel: 0.02})
      b.box(1.82, 0.07, 0.66, 0, 0.555, 0, {c: teal, bevel: 0.02})
      b.box(1.64, 0.02, 0.52, 0, 0.59, 0, {c: '#6a3a2a'})
      for (const x of [-0.5, 0, 0.5]) {
        b.box(0.09, 0.34, 0.02, x, 0.36, -0.31, {c: sand, rz: x * -0.35})
        disc(b, 0.022, 0.02, x, 0.56, -0.34, {c: mustard, n: 5})
      }
      for (const [x, n, h] of [[-0.55, 9, 0.45], [0.55, 8, 0.38]])
        for (let i = 0; i < n; i++) {
          const a = (i * tau) / n,
            r = i % 2 ? 0.3 : 0.17
          leaf(b, [x, 0.58, 0], [x + cos(a) * r, 0.6 + h * (i % 2 ? 0.6 : 1.05), sin(a) * r], 0.065, i % 2 ? lf : coral, 0.02)
        }
      // Ribbed column succulent with coral crown.
      for (const [x, z, h, r] of [[0.02, 0.05, 1.38, 0.13], [-0.2, -0.08, 0.98, 0.085], [0.22, -0.1, 0.86, 0.07]]) {
        b.lathe([[r * 0.8, 0.58], [r, h * 0.7], [r * 0.85, h - r * 0.5], [0, h]], x, 0, z, {n: 7, c: lf})
        for (let i = 0; i < 5; i++) {
          const a = (i * tau) / 5
          leaf(b, [x, h - 0.03, z], [x + cos(a) * r * 1.4, h + 0.1, z + sin(a) * r * 1.4], r * 0.35, coral, 0.02)
        }
      }
      for (const x of [-0.25, 0.3, 0.78]) b.ball(0.08, x, 0.62, -0.15, {c: sand, detail: 0, s: [1, 0.7, 1]})
    },
    tree(b) {
      b.lathe([[0.68, 0], [0.63, 0.14], [0.7, 0.24], [0.66, 0.36]], 0, 0, 0, {n: 9, c: [red, clay]})
      flat(b, 0.65, 0.02, 0, 0.16, 0, {c: sand, n: 9})
      b.lathe([[0.66, 0.35], [0.75, 0.38], [0.75, 0.46], [0.57, 0.46], [0.55, 0.4], [0, 0.43]], 0, 0, 0, {n: 12, c: teal})
      for (const a of [0.3, 2, 4.2]) b.ball(0.17, cos(a) * 0.3, 0.48, sin(a) * 0.3, {c: sand, detail: 0, s: [1, 0.8, 1]})
      b.lathe([[0.16, 0.42], [0.09, 0.62], [0.07, 3.25], [0.11, 3.28], [0, 3.36]], 0, 0, 0, {n: 8, c: [teald, teal]})
      for (let i = 0; i < 3; i++) b.cyl(0.098, 0.14, 0, 0.75 + i * 0.28, 0, {c: i % 2 ? cream : tyre, n: 8})
      // Wind wheel with canvas blades.
      const y = 3.05,
        R = 0.68
      b.ring(R, 0.04, 0, y, -0.12, {c: org, n: 16, m: 4})
      b.ring(R * 0.3, 0.03, 0, y, -0.12, {c: teal, n: 10, m: 4})
      disc(b, 0.11, 0.2, 0, y, -0.09, {c: mustard, n: 8})
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8,
          p = (a, r, z = -0.12) => [cos(a) * r, y + sin(a) * r, z],
          c = i % 2 ? cream : clay
        rod(b, p(a, 0.08), p(a, R), 0.016, teald, 3)
        b.tri(p(a, 0.2), p(a + 0.08, R), p(a + 0.55, R), {c})
        b.tri(p(a, 0.2), p(a + 0.55, R), p(a + 0.08, R), {c})
      }
      for (const [s, h] of [[-1, 2.22], [1, 1.98 + 0.2]]) {
        b.slab([[0, -0.07], [s * 0.5, -0.1], [s * 0.58, 0], [s * 0.5, 0.1], [0, 0.07]], 0.05, 0, h, 0, {c: s < 0 ? org : lime})
        disc(b, 0.05, 0.09, s * 0.42, h, 0, {c: cream, n: 8})
      }
      lens(b, 0, 1.9, -0.08, 0.07, glow)
      for (const s of [-1, 1]) {
        rod(b, [0, 2.12, 0], [s * 0.66, 0.46, 0], 0.006, tyre, 3)
        for (let i = 1; i < 3; i++) {
          const t = 0.04 + i * 0.05,
            x = s * 0.66 * t,
            yy = 2.12 - 1.66 * t
          b.tri([x, yy, 0], [x + s * 0.14, yy - 0.04, 0], [x + s * 0.02, yy - 0.14, 0], {c: i % 2 ? cream : tyre})
          b.tri([x + s * 0.14, yy - 0.04, 0], [x, yy, 0], [x + s * 0.02, yy - 0.14, 0], {c: i % 2 ? cream : tyre})
        }
      }
    },
    rail(b) {
      b.box(2, 0.7, 0.05, 0, 0.5, 0, {c: clay})
      for (let i = 0; i < 3; i++) {
        const x = -0.72 + i * 0.54
        b.slab([[0, 0], [0.2, 0], [0.42, 0.35], [0.25, 0.7], [0.05, 0.7], [0.22, 0.35]], 0.02, x, 0.15, -0.032, {c: i % 2 ? cream : org})
      }
      b.box(2, 0.09, 0.12, 0, 0.1, 0, {c: teald})
      b.box(2, 0.07, 0.1, 0, 0.88, 0, {c: teal})
      rod(b, [-1, 1.06, 0], [1, 1.06, 0], 0.045, teal, 6)
      for (const x of [-0.4, 0.4]) b.box(0.05, 0.13, 0.05, x, 0.97, 0, {c: teald})
      this.railpost(b, -1)
    },
    railpost(b, x = 0) {
      b.box(0.15, 0.09, 0.15, x, 0.045, 0, {c: red})
      b.box(0.1, 1.06, 0.1, x, 0.56, 0, {c: teal, bevel: 0.022})
      flat(b, 0.07, 0.016, x, 0.86, 0, {c: cream, n: 6})
      b.ball(0.075, x, 1.13, 0, {c: org, detail: 0})
    },
    queue(b) {
      wheel(b, 0, 0.17, 0, 0.17, 0.1)
      b.box(0.09, 0.66, 0.09, 0, 0.58, 0, {c: teal})
      b.box(0.13, 0.05, 0.13, 0, 0.91, 0, {c: mustard})
      b.ball(0.045, 0, 0.96, 0, {c: org, detail: 0})
      curl(b, [[0, 0.83, 0], [0.75, 0.66, 0], [1.5, 0.83, 0]], 0.028, '#e8cf9a', 8, 4)
    },
    stall(b) {
      cartBase(b, [red, clay], teal, cream, tyre, 'none')
      for (const x of [-0.82, 0.82])
        for (const z of [-0.7, 0.7]) {
          wheel(b, x, 0.3, z, 0.3, 0.12)
        }
      for (let i = 0; i < 6; i++)
        b.slab([[0, 0], [0.14, 0], [0.3, 0.42], [0.16, 0.42]], 0.02, -0.82 + i * 0.3, 0.38, -0.588, {c: i % 2 ? cream : org})
      for (const x of [-1.18, 1.18])
        for (const z of [-0.55, 0.55]) {
          b.box(0.07, 1.74, 0.07, x, 1.72, z, {c: teal, bevel: 0.012})
          b.box(0.11, 0.06, 0.11, x, 2.56, z, {c: mustard})
        }
      // Striped canvas roof on arched ribs.
      for (let i = 0; i < 8; i++) vault(b, 0.325, 1.46, -1.14 + i * 0.325, 2.6, 0, 0.3, 0.04, i % 2 ? cream : org, 5)
      for (const x of [-1.32, 1.32]) vault(b, 0.05, 1.52, x, 2.59, 0, 0.33, 0.07, teal, 6)
      for (const z of [-0.72, 0.72]) rod(b, [-1.34, 2.6, z], [1.34, 2.6, z], 0.035, teal, 5)
      flags(b, -1.28, 1.28, 2.57, -0.74, 7)
      for (const x of [-1.18, 1.18]) lens(b, x, 2.3, -0.62, 0.055, glow)
    },
  }
}
