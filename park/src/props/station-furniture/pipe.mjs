// Street furniture of Pipe Row at station level: bins, seats, lights, planting, rails, queue posts and the vendor cart, in that
// land's own silhouettes and colours (L is its entry in style/lands.mjs).
import {mix, shade, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {HOLE, HOLE, disc, flat, rod, curl, gem, leaf, vault, openFlap, sorting, cartBase} from './kit.mjs'

export function pipeFurniture(L) {
  const [cop, dk2] = L.metal,
    [wood, wood2] = L.seat.map(c => mix(c, '#f0c79a', 0.38)),
    [dk, brown, rust] = L.wall,
    glow = L.glow,
    goo = L.pop,
    [lf, lf2, bloom] = L.leaf,
    steel = '#6a6c7c',
    red = '#d9542f'
  const flange = (b, x, y, z, r, o = {}) => {
    b.cyl(r, 0.06, x, y, z, {c: dk2, n: 8, ...o})
  }
  const wheel = (b, x, y, z, R, c = red, o = {}) => {
    b.ring(R, R * 0.14, x, y, z, {c, n: 8, m: 3, ...o})
    const lv = o.rx
      ? [[R, 0, 0], [0, 0, R]]
      : [[R, 0, 0], [0, R, 0]]
    for (const [a, h, d] of lv) rod(b, [x - a, y - h, z - d], [x + a, y + h, z + d], R * 0.09, c, 3)
    b.ball(R * 0.2, x, y, z, {c: cop, detail: 0})
  }
  const cage = (b, x, y, z, r, h) => {
    const H = Math.max(h, r * 1.9)
    shade(
      b,
      x,
      y,
      z,
      [[r * 1.25, h / 2 - H], [r * 0.85, h / 2]],
      [steel, dk2],
      glow,
      {n: 8, up: h / 2 - 0.02, r: r * 0.5},
    ) // an upturned bucket
    flat(b, r * 1.25, 0.014, x, y + h / 2 - H, z, {c: cop, n: 8})
  }
  const drip = (b, x, y, z, l, c = goo) => {
    rod(b, [x, y, z], [x, y - l, z], 0.015, c, 3)
    gem(b, 0.033, 0.05, x, y - l, z, {c})
  }
  return {
    bin(b) {
      for (const x of [-0.6, 0.6]) b.box(0.14, 0.12, 0.55, x, 0.06, 0, {c: dk2})
      b.box(1.4, 0.07, 0.4, 0, 0.15, 0, {c: steel})
      for (const i of [-1, 0, 1]) {
        const x = i * 0.49
        b.lathe([[0.23, 0.17], [0.24, 0.98], [0.17, 1.1], [0, 1.14]], x, 0, 0, {n: 8, c: [brown, [cop, rust, brown][i + 1]]})
        flat(b, 0.243, 0.022, x, 0.99, 0, {c: dk2, n: 8})
        b.box(0.4, 0.55, 0.06, x, 0.71, -0.22, {c: steel})
        for (const sx of [-0.17, 0.17]) disc(b, 0.018, 0.02, x + sx, 0.95, -0.255, {c: cop, n: 4})
      }
      sorting(b, [-0.49, 0, 0.49], 0.78, -0.25, cop, rust)
      curl(b, [[-0.49, 1.1, 0], [-0.49, 1.2, 0], [-0.4, 1.23, 0], [0.4, 1.23, 0], [0.49, 1.2, 0], [0.49, 1.1, 0]], 0.04, cop, 7, 5)
      rod(b, [0, 1.1, 0], [0, 1.21, 0], 0.04, cop, 6)
      wheel(b, 0, 1.23, -0.07, 0.09)
      drip(b, -0.3, 1.22, -0.02, 0.12)
    },
    bin1(b) {
      b.lathe([[0.23, 0], [0.28, 0.45], [0.24, 0.9], [0, 0.9]], 0, 0, 0, {n: 10, c: [brown, rust]})
      for (const [r, y] of [[0.285, 0.45], [0.255, 0.83]])
        flat(b, r, 0.022, 0, y, 0, {c: dk2})
      curl(b, [[0, 0.88, 0.02], [0, 1.04, 0.02], [0, 1.1, -0.06], [0, 1.08, -0.17]], 0.1, cop, 5, 6)
      b.ring(0.1, 0.025, 0, 1.078, -0.175, {c: dk2, n: 8, m: 3, rx: -0.18})
      disc(b, 0.078, 0.01, 0, 1.078, -0.18, {c: HOLE})
      openFlap(b, 0, 0.62, -0.27, steel, cop, 0.23)
      drip(b, 0.16, 0.86, -0.2, 0.18)
    },
    bench(b) {
      for (const x of [-1, 1]) {
        curl(b, [[x, 0.02, -0.24], [x, 0.3, -0.25], [x, 0.38, -0.17], [x, 0.38, 0.18], [x, 0.46, 0.26], [x, 0.82, 0.3]], 0.055, cop, 8, 6)
        rod(b, [x, 0.02, 0.24], [x, 0.38, 0.18], 0.055, cop, 6)
        for (const z of [-0.24, 0.24]) flange(b, x, 0.025, z, 0.085, {n: 6})
        gem(b, 0.08, 0.08, x, 0.88, 0.3, {c: dk2})
      }
      rod(b, [-1, 0.88, 0.3], [1, 0.88, 0.3], 0.055, cop, 6)
      rod(b, [-1, 0.18, 0.2], [1, 0.18, 0.2], 0.032, dk2, 4)
      for (const x of [-0.34, 0.34]) b.cyl(0.075, 0.07, x, 0.88, 0.3, {c: dk2, rz: PI / 2, n: 6})
      for (const z of [-0.2, -0.03, 0.14]) b.box(2.12, 0.055, 0.155, 0, 0.435, z, {c: z === -0.03 ? wood2 : wood, bevel: 0.012})
      b.box(1.94, 0.2, 0.045, 0, 0.68, 0.27, {c: wood, bevel: 0.012, rx: -0.1})
      for (const x of [-0.85, 0.85]) disc(b, 0.022, 0.02, x, 0.68, 0.238, {c: steel, n: 4})
      curl(b, [[1.06, 0.4, -0.2], [1.08, 0.62, -0.24], [1.08, 0.69, -0.17], [1.08, 0.69, 0.2], [1.03, 0.66, 0.28]], 0.038, cop, 8, 5)
      wheel(b, 1.08, 0.55, -0.29, 0.085)
    },
    perch(b) {
      flange(b, 0, 0.035, 0, 0.19)
      b.cyl(0.075, 0.34, 0, 0.22, 0, {c: cop, n: 8})
      b.lathe([[0.08, 0.36], [0.2, 0.4], [0.17, 0.455], [0, 0.46]], 0, 0, 0, {n: 8, c: wood})
      wheel(b, 0, 0.385, 0, 0.235, red, {rx: PI / 2})
    },
    lamp(b) {
      flange(b, 0, 0.04, 0, 0.22)
      flange(b, 0, 0.11, 0, 0.16)
      curl(b, [[0, 0.05, 0], [0, 1.2, 0], [0, 2.6, 0], [0, 3.1, 0], [0.12, 3.28, 0], [0.34, 3.3, 0], [0.42, 3.18, 0]], 0.065, cop, 13, 5)
      for (const y of [0.62, 1.9, 2.75]) flange(b, 0, y, 0, 0.1)
      wheel(b, 0, 1.25, -0.12, 0.11)
      rod(b, [0, 1.25, 0], [0, 1.25, -0.12], 0.02, dk2, 4)
      rod(b, [0, 2.45, 0], [0.33, 3.24, 0], 0.018, dk2, 4)
      b.lathe([[0.2, -0.03], [0.13, 0.07], [0.04, 0.11]], 0.42, 3.11, 0, {n: 8, c: dk2})
      cage(b, 0.42, 2.96, 0, 0.13, 0.22)
      drip(b, 0.42, 2.83, 0, 0.1)
    },
    pendant(b) {
      flange(b, 0, -0.03, 0, 0.13)
      rod(b, [0, -0.03, 0], [0, -0.45, 0], 0.05, cop, 7)
      flange(b, 0, -0.45, 0, 0.085)
      curl(b, [[-0.3, -0.72, 0], [-0.26, -0.55, 0], [0, -0.5, 0], [0.26, -0.55, 0], [0.3, -0.72, 0]], 0.038, cop, 7, 5)
      for (const x of [-0.3, 0.3]) {
        b.lathe([[0.13, -0.02], [0.08, 0.06], [0.03, 0.08]], x, -0.76, 0, {n: 8, c: dk2})
        cage(b, x, -0.91, 0, 0.11, 0.2)
      }
      rod(b, [0, -0.5, 0], [0, -0.74, 0], 0.02, dk2, 4)
      gem(b, 0.07, 0.07, 0, -0.74, 0, {c: red})
      drip(b, 0, -0.82, 0, 0.2)
    },
    sconce(b) {
      disc(b, 0.13, 0.035, 0, -0.08, -0.018, {c: dk2, n: 8})
      for (const x of [-0.085, 0.085]) disc(b, 0.018, 0.02, x, -0.08, -0.04, {c: cop, n: 4})
      curl(b, [[0, -0.08, -0.02], [0, -0.08, -0.14], [0, -0.04, -0.2], [0, 0.03, -0.21]], 0.035, cop, 5, 5)
      cage(b, 0, 0.15, -0.21, 0.11, 0.2)
      gem(b, 0.03, 0.04, 0, 0.3, -0.21, {c: dk2})
    },
    planter(b) {
      for (const x of [-0.6, 0.6]) {
        b.box(0.2, 0.2, 0.62, x, 0.1, 0, {c: dk2, bevel: 0.04})
      }
      const half = Array.from({length: 9}, (_, i) => [cos(PI + (PI * i) / 8) * 0.33, sin(PI + (PI * i) / 8) * 0.38])
      b.slab(half, 1.64, 0, 0.53, 0, {c: rust, ry: PI / 2})
      for (const x of [-0.84, -0.28, 0.28, 0.84])
        b.slab(
          half.map(([x, y]) => [x * 1.07, y * 1.07]),
          0.07,
          x,
          0.54,
          0,
          {c: x * x > 0.5 ? cop : dk2, ry: PI / 2},
        )
      for (const z of [-0.335, 0.335]) rod(b, [-0.88, 0.54, z], [0.88, 0.54, z], 0.03, cop, 6)
      b.box(1.64, 0.03, 0.6, 0, 0.525, 0, {c: '#1d1420'})
      for (const [x, z, h, r, c] of [
        [-0.55, 0, 1.15, 0.24, bloom],
        [0.08, 0.04, 1.42, 0.29, lf2],
        [0.6, -0.03, 0.98, 0.2, bloom],
        [-0.2, -0.13, 0.8, 0.12, lf2],
        [0.35, 0.12, 0.75, 0.11, bloom],
      ]) {
        curl(b, [[x, 0.5, z], [x + 0.05, h * 0.75, z], [x, h - 0.04, z]], 0.035, lf, 5, 5)
        b.lathe([[0, -0.02], [r * 0.8, -0.04], [r, 0.0], [r * 0.72, r * 0.45], [0, r * 0.6]], x, h - 0.04, z, {n: 8, c: c})
        for (const a of [-1, 0.9, 2.6]) {
          rod(
            b,
            [x + sin(a) * r * 0.85, h - 0.06, z - cos(a) * r * 0.85],
            [x + sin(a) * r * 0.85, h - 0.14 - r * 0.2, z - cos(a) * r * 0.85],
            0.012,
            goo,
            3,
          )
        }
      }
      drip(b, 0.28, 0.55, -0.35, 0.2)
      drip(b, -0.34, 0.55, -0.35, 0.1)
    },
    tree(b) {
      b.lathe(
        [[0.68, 0], [0.68, 0.36], [0.75, 0.39], [0.75, 0.46], [0.58, 0.46], [0.56, 0.4], [0, 0.42]],
        0,
        0,
        0,
        {n: 12, c: [brown, rust]},
      )
      for (const y of [0.07, 0.3]) flat(b, 0.69, 0.03, 0, y, 0, {c: dk2})
      flat(b, 0.75, 0.025, 0, 0.43, 0, {c: cop})
      b.lathe([[0.55, 0.425], [0, 0.45]], 0, 0, 0, {n: 8, c: mix(goo, dk, 0.55)})
      b.around(6, () => disc(b, 0.024, 0.025, 0, 0.18, -0.67, {c: cop, n: 5}), PI / 12)
      b.cyl(0.13, 2.1, 0, 1.45, 0, {c: cop, n: 9})
      for (const y of [0.5, 1.4, 2.45]) flange(b, 0, y, 0, 0.19)
      wheel(b, 0, 1.4, -0.2, 0.17)
      for (const [dx, dz, y, r, c] of [
        [0, 0, 3.55, 0.5, bloom],
        [-0.72, 0.05, 2.95, 0.38, lf2],
        [0.74, -0.05, 3.15, 0.4, lf2],
        [0.05, -0.5, 2.8, 0.26, bloom],
        [-0.05, 0.55, 2.9, 0.28, bloom],
      ]) {
        curl(
          b,
          dx || dz
            ? [[0, 2.2, 0], [dx * 0.4, 2.42, dz * 0.4], [dx * 0.9, 2.55, dz * 0.9], [dx, y - 0.05, dz]]
            : [[0, 2.4, 0], [0, y, 0]],
          0.07,
          cop,
          5,
          5,
        )
        b.lathe([[0, -0.06], [r * 0.82, -0.09], [r, -0.02], [r * 0.7, r * 0.42], [0, r * 0.55]], dx, y, dz, {n: 8, c: c})
        flat(b, r * 0.93, 0.02, dx, y - 0.03, dz, {c: goo, n: 8})
        for (const a of [-0.8, 0.9]) drip(b, dx + sin(a) * r * 0.9, y - 0.05, dz - cos(a) * r * 0.9, 0.12 + r * 0.25 * (1 + sin(a * 3)))
      }
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8
        leaf(b, [cos(a) * 0.2, 0.45, sin(a) * 0.2], [cos(a) * 0.55, 0.62, sin(a) * 0.55], 0.1, lf)
      }
    },
    rail(b) {
      for (let i = 0; i < 11; i++) b.cyl(0.036, 0.9, -0.83 + i * 0.168, 0.55, 0, {c: i % 4 === 2 ? cop : steel, n: 5, open: true})
      b.box(2, 0.16, 0.07, 0, 0.1, 0, {c: dk2})
      for (let i = 0; i < 5; i++) b.box(0.11, 0.15, 0.015, -0.76 + i * 0.38, 0.1, -0.038, {c: '#f0a12b', rz: -0.6})
      rod(b, [-1, 1.05, 0], [1, 1.05, 0], 0.058, cop, 6)
      for (const x of [-0.34, 0.34]) b.cyl(0.078, 0.07, x, 1.05, 0, {c: dk2, rz: PI / 2, n: 6})
      this.railpost(b, -1)
    },
    railpost(b, x = 0) {
      flange(b, x, 0.03, 0, 0.1)
      b.cyl(0.065, 1.04, x, 0.55, 0, {c: cop, n: 8})
      flange(b, x, 0.92, 0, 0.085)
      b.ball(0.095, x, 1.08, 0, {c: dk2, detail: 0})
    },
    queue(b) {
      b.lathe([[0.19, 0], [0.19, 0.05], [0.07, 0.08], [0, 0.08]], 0, 0, 0, {n: 8, c: dk2})
      b.cyl(0.04, 0.82, 0, 0.48, 0, {c: cop, n: 7})
      b.ball(0.07, 0, 0.9, 0, {c: red, detail: 0})
      curl(b, [[0, 0.83, 0], [0.1, 0.86, 0], [1.4, 0.86, 0], [1.5, 0.78, 0], [1.5, 0.72, 0]], 0.028, steel, 8, 5)
      flange(b, 0.4, 0.86, 0, 0.042, {rz: PI / 2})
    },
    stall(b) {
      cartBase(b, [brown, rust], cop, steel, dk2, 'pipe')
      for (const x of [-0.55, 0.55]) {
        disc(b, 0.17, 0.04, x, 0.57, -0.59, {c: dk2, n: 12})
        wheel(b, x, 0.57, -0.63, 0.13)
      }
      for (const x of [-1.18, 1.18]) {
        for (const z of [-0.55, 0.55]) b.cyl(0.045, 1.72, x, 1.72, z, {c: cop, n: 7})
        curl(b, [[x, 2.56, -0.55], [x, 2.72, -0.3], [x, 2.78, 0], [x, 2.72, 0.3], [x, 2.56, 0.55]], 0.045, cop, 6, 5)
        flange(b, x, 1.7, -0.55, 0.07)
      }
      vault(b, 2.6, 1.44, 0, 2.6, 0, 0.3, 0.05, rust, 7)
      for (const x of [-0.78, 0, 0.78]) vault(b, 0.12, 1.5, x, 2.6, 0, 0.32, 0.05, dk2, 6)
      for (const z of [-0.71, 0.71]) rod(b, [-1.3, 2.6, z], [1.3, 2.6, z], 0.045, cop, 6)
      for (const [x, l] of [[-0.95, 0.14], [-0.4, 0.08], [0.5, 0.18], [1.05, 0.1]])
        drip(b, x, 2.58, -0.73, l)
      for (const x of [-0.55, 0.55]) {
        rod(b, [x, 2.6, -0.6], [x, 2.5, -0.6], 0.012, dk2, 3)
        cage(b, x, 2.39, -0.6, 0.09, 0.17)
      }
    },
  }
}
