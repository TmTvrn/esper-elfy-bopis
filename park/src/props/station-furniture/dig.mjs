// Street furniture of the Diggings at station level: bins, seats, lights, planting, rails, queue posts and the vendor cart, in that
// land's own silhouettes and colours (L is its entry in style/lands.mjs).
import {shade, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {HOLE, HOLE, disc, flat, rod, curl, crystal, leaf, openFlap, sorting, cartBase} from './kit.mjs'

export function digFurniture(L) {
  const [bz, bzd] = L.metal,
    [wood, wood2] = L.seat,
    [dk, pur, lilac] = L.wall,
    glow = L.glow,
    teal = L.pop,
    [lf, bloom, peach] = L.leaf,
    iron = '#4a3a48',
    agate = ['#6b43a5', '#c98bff', '#f0d4c8', '#ff9e6b', '#8a4fb8']
  const rock = (b, x, y, z, r, s, c, ry = 0) => b.ball(r, x, y, z, {c, detail: 0, s, ry})
  // Lantern hanging from the point (x,y,z).
  const lantern = (b, x, y, z, s = 1, hat = true) => {
    rod(b, [x, y, z], [x, y - 0.07 * s, z], 0.015 * s, bz, 3)
    if (hat) {
      const w = Math.min(1.35, 0.36 / s / 0.2)
      shade(
        b,
        x,
        y,
        z,
        [[0.2 * w * s, -0.38 * s], [0.16 * w * s, -0.2 * s], [0.05 * s, -0.06 * s]],
        [wood, bz],
        glow,
        {n: 8, up: -0.12 * s, r: 0.06 * s},
      )
      flat(b, 0.2 * w * s, 0.014 * s, x, y - 0.38 * s, z, {c: bz, n: 8})
      b.box(0.05 * s, 0.12 * s, 0.05 * s, x, y - 0.13 * s, z - 0.13 * s, {c: iron})
      return
    }
    b.lathe([[0.14 * s, -0.14 * s], [0.04 * s, -0.07 * s], [0, -0.06 * s]], x, y, z, {n: 6, c: bz})
    b.lathe([[0.075 * s, -0.34 * s], [0.11 * s, -0.23 * s], [0.085 * s, -0.13 * s]], x, y, z, {n: 6, c: glow, glow: true})
    b.lathe([[0, -0.41 * s], [0.09 * s, -0.37 * s], [0.09 * s, -0.34 * s], [0, -0.34 * s]], x, y, z, {n: 6, c: bzd})
    for (let i = 0; i < 3; i++) {
      const a = PI / 6 + (i * tau) / 3 + PI / 3
      rod(
        b,
        [x + cos(a) * 0.09 * s, y - 0.34 * s, z + sin(a) * 0.09 * s],
        [x + cos(a) * 0.1 * s, y - 0.13 * s, z + sin(a) * 0.1 * s],
        0.009 * s,
        bz,
        3,
      )
    }
  }
  const cluster = (b, x, y, z, s, c, c2 = lilac) => {
    crystal(b, x, y, z, 0.09 * s, 0.4 * s, c)
    crystal(b, x - 0.1 * s, y, z + 0.02, 0.065 * s, 0.27 * s, c2, {rz: 0.45})
    crystal(b, x + 0.1 * s, y, z - 0.02, 0.06 * s, 0.24 * s, c2, {rz: -0.5})
  }
  return {
    bin(b) {
      for (const z of [-0.2, 0.2]) b.box(1.5, 0.1, 0.12, 0, 0.05, z, {c: wood2})
      for (const i of [-1, 0, 1]) {
        const x = i * 0.49
        b.slab([[-0.18, 0], [0.18, 0], [0.23, 0.9], [-0.23, 0.9]], 0.45, x, 0.1, 0, {c: [wood2, wood]})
        for (const [y, w] of [[0.2, 0.405], [0.95, 0.495]]) {
          b.box(w, 0.06, 0.49, x, y, 0, {c: iron})
          for (const s of [-1, 1]) disc(b, 0.018, 0.02, x + s * (w / 2 - 0.035), y, -0.252, {c: bz, n: 4})
        }
        rock(b, x, 1.01, 0, 0.16, [1.2, 0.55, 1.1], ['#56406a', '#6b4a70', '#4c3858'][i + 1], i)
      }
      sorting(b, [-0.49, 0, 0.49], 0.73, -0.232, bz, wood)
      cluster(b, -0.24, 1, 0.05, 0.6, teal, '#a8fff0')
    },
    bin1(b) {
      for (const x of [-0.17, 0.17]) b.box(0.09, 0.1, 0.55, x, 0.05, 0, {c: wood2, bevel: 0.02})
      b.lathe([[0.21, 0.09], [0.28, 0.9]], 0, 0, 0, {n: 8, c: [wood2, wood]})
      for (const [r, y] of [[0.228, 0.2], [0.274, 0.84]])
        flat(b, r, 0.028, 0, y, 0, {c: iron, n: 8})
      b.lathe([[0.3, 0.9], [0.29, 0.97], [0.2, 1.02], [0, 1.02]], 0, 0, 0, {n: 8, c: iron})
      b.cyl(0.14, 0.012, 0, 1.028, -0.02, {c: bz, n: 8})
      b.cyl(0.11, 0.014, 0, 1.035, -0.02, {c: HOLE, n: 8})
      openFlap(b, 0, 0.56, -0.25, bz, wood, 0.23)
      crystal(b, 0.18, 0.98, 0.12, 0.05, 0.2, teal, {rz: -0.3})
    },
    bench(b) {
      for (const x of [-0.78, 0.78]) {
        b.slab([[-0.3, 0], [0.3, 0], [0.22, 0.34], [-0.22, 0.34]], 0.3, x, 0, 0, {c: '#6a4a78', ry: PI / 2, bevel: 0.015})
        b.box(0.34, 0.05, 0.56, x, 0.37, -0.01, {c: wood2, bevel: 0.012})
      }
      b.box(2.16, 0.1, 0.29, 0, 0.44, -0.16, {c: wood, bevel: 0.02})
      b.box(2.1, 0.1, 0.27, 0.01, 0.437, 0.13, {c: wood2, bevel: 0.02})
      for (const x of [-0.93, 0.93]) {
        rod(b, [x, 0.3, 0.24], [x, 0.86, 0.3], 0.05, wood2, 4)
        for (const z of [-0.16, 0.13]) disc(b, 0.028, 0.02, x, 0.44, z - (z < 0 ? 0.15 : -0.14), {c: bz, n: 6})
      }
      b.slab(
        [[-1.06, 0], [1.06, 0], [1.08, 0.19], [0.45, 0.23], [-0.3, 0.19], [-1.07, 0.22]],
        0.07,
        0,
        0.62,
        0.24,
        {c: wood, bevel: 0.015, rx: -0.09},
      )
      for (const x of [-0.93, 0.93]) {
        b.box(0.07, 0.25, 0.02, x, 0.73, 0.19, {c: iron, rx: -0.09})
        for (const y of [0.67, 0.79]) disc(b, 0.018, 0.02, x, y, 0.175 - (y < 0.7 ? 0.005 : -0.005), {c: bz, n: 5})
      }
      rod(b, [1.02, 0.35, -0.23], [1.02, 0.66, -0.23], 0.055, wood2, 4)
      b.box(0.14, 0.08, 0.56, 1.02, 0.69, -0.01, {c: wood, bevel: 0.025})
      b.tri([1.02, 0.66, -0.22], [1.02, 0.44, 0.0], [1.02, 0.66, 0.02], {c: wood2})
      b.tri([1.02, 0.66, 0.02], [1.02, 0.44, 0.0], [1.02, 0.66, -0.22], {c: wood2})
      cluster(b, -1.0, 0, -0.22, 0.65, teal, '#a8fff0')
    },
    perch(b) {
      b.lathe([[0.21, 0], [0.25, 0.14], [0.19, 0.3], [0.22, 0.39], [0, 0.39]], 0, 0, 0, {n: 6, c: ['#4a3458', '#8a62a0']})
      b.lathe([[0.2, 0.385], [0.21, 0.43], [0.16, 0.46], [0, 0.465]], 0, 0, 0, {n: 8, c: wood})
      flat(b, 0.205, 0.012, 0, 0.4, 0, {c: bz, n: 8})
      crystal(b, 0.19, 0, -0.12, 0.045, 0.2, teal, {rz: -0.35})
    },
    lamp(b) {
      rock(b, 0, 0.08, 0, 0.2, [1.05, 0.75, 1], '#5a406c')
      rock(b, 0.1, 0.05, -0.08, 0.1, [1, 0.8, 1], '#6f4f80', 1)
      b.box(0.13, 3.15, 0.13, -0.02, 1.65, 0, {c: [wood2, wood], bevel: 0.025})
      b.box(0.7, 0.11, 0.11, 0.2, 3.18, 0, {c: wood, bevel: 0.02})
      rod(b, [0, 2.72, 0], [0.34, 3.14, 0], 0.04, wood2, 4)
      for (const y of [0.4, 2.72]) b.box(0.17, 0.07, 0.17, -0.02, y, 0, {c: iron, bevel: 0.012})
      b.tri([-0.02, 3.24, -0.06], [-0.11, 3.24, 0.06], [0.07, 3.24, 0.06], {c: wood2})
      b.box(0.17, 0.06, 0.17, -0.02, 3.26, 0, {c: bz, bevel: 0.012})
      curl(b, [[0.47, 3.13, 0], [0.47, 3.04, 0], [0.52, 3.02, 0], [0.5, 3.09, 0]], 0.012, iron, 6, 3)
      lantern(b, 0.47, 3.06, 0, 1.15, false)
      cluster(b, -0.13, 0.05, -0.1, 0.6, teal, '#a8fff0')
    },
    pendant(b) {
      b.box(0.5, 0.1, 0.14, 0, -0.05, 0, {c: wood, bevel: 0.02})
      for (const x of [-0.18, 0.18]) b.box(0.05, 0.13, 0.17, x, -0.05, 0, {c: iron})
      for (let i = 0; i < 4; i++) b.ring(0.04, 0.01, 0, -0.14 - i * 0.065, 0, {c: bz, n: 6, m: 3, ry: ((i % 2) * PI) / 2})
      lantern(b, 0, -0.38, 0, 1.9)
      for (const [x, l] of [[-0.2, 0.34], [0.2, 0.46]]) {
        rod(b, [x, -0.1, 0], [x, -l, 0], 0.006, iron, 3)
        crystal(b, x, -l, 0, 0.045, 0.2, x < 0 ? teal : lilac, {rz: PI})
      }
    },
    sconce(b) {
      b.box(0.14, 0.46, 0.05, 0, -0.02, -0.025, {c: wood, bevel: 0.012})
      for (const y of [-0.19, 0.16]) b.box(0.16, 0.04, 0.03, 0, y, -0.052, {c: iron})
      b.box(0.07, 0.06, 0.32, 0, 0.17, -0.18, {c: wood2, bevel: 0.012})
      rod(b, [0, -0.1, -0.05], [0, 0.15, -0.26], 0.022, wood2, 4)
      lantern(b, 0, 0.17, -0.26, 0.85)
      crystal(b, 0, -0.36, -0.07, 0.045, 0.15, teal)
    },
    planter(b) {
      b.box(1.72, 0.42, 0.62, 0, 0.23, 0, {c: '#2c1c38'})
      for (const [y, c] of [[0.09, wood2], [0.24, wood], [0.39, wood2]])
        for (const z of [-0.32, 0.32]) b.box(1.8, 0.13, 0.07, 0, y, z, {c, bevel: 0.012})
      for (const x of [-0.86, 0.86]) {
        b.box(0.07, 0.4, 0.64, x, 0.24, 0, {c: wood, bevel: 0.012})
        for (const z of [-0.32, 0.32]) {
          b.box(0.13, 0.55, 0.11, x, 0.275, z, {c: wood2})
          b.box(0.14, 0.05, 0.12, x, 0.5, z, {c: iron})
        }
      }
      for (const x of [-0.56, 0, 0.56]) disc(b, 0.018, 0.02, x, 0.39, -0.36, {c: bz, n: 4})
      for (const [x, z, s, c] of [[-0.45, 0, 2.3, teal], [0.3, 0.05, 2.8, lilac], [0.65, -0.1, 1.4, teal]])
        cluster(b, x, 0.43, z, s, c, c === teal ? '#a8fff0' : lilac)
      for (const [x, z] of [[-0.7, -0.1], [-0.12, 0.12]])
        for (let i = 0; i < 5; i++) {
          const a = (i * tau) / 5
          leaf(b, [x, 0.45, z], [x + cos(a) * 0.25, 0.62 + (i % 2) * 0.18, z + sin(a) * 0.22], 0.05, i % 2 ? bloom : lf)
        }
      for (const [x, z] of [[-0.82, -0.15], [0.15, -0.22], [0.8, 0.12]])
        rock(b, x * 0.95, 0.47, z, 0.11, [1.1, 0.6, 1], peach, x)
    },
    tree(b) {
      b.lathe([[0.66, 0], [0.7, 0.14], [0.64, 0.34]], 0, 0, 0, {n: 10, c: ['#3d2752', '#6a4a80']})
      b.lathe([[0.64, 0.33], [0.75, 0.37], [0.75, 0.46], [0.58, 0.46], [0.56, 0.4], [0, 0.43]], 0, 0, 0, {n: 10, c: wood})
      flat(b, 0.75, 0.018, 0, 0.37, 0, {c: iron, n: 10})
      // Banded agate trunk.
      const R = [0.2, 0.15, 0.17, 0.13, 0.15, 0.11, 0.14],
        H = [0.4, 0.8, 1.15, 1.6, 1.95, 2.45, 2.8]
      for (let i = 0; i < 6; i++)
        b.lathe([[R[i], H[i]], [R[i + 1] + 0.01, H[i + 1]]], 0, 0, 0, {n: 7, c: agate[i % 5]})
      for (const [x, y, z] of [[-0.7, 2.9, 0], [0.68, 2.75, 0.05], [0, 3.0, -0.4]]) {
        curl(b, [[0, 2.4, 0], [x * 0.55, y - 0.22, z * 0.55], [x, y, z]], 0.06, wood2, 3, 4)
        cluster(b, x, y, z, 1.7, x < 0 ? lilac : x > 0 ? teal : pur, x > 0 ? '#a8fff0' : bloom)
        rock(b, x, y - 0.03, z, 0.15, [1.2, 0.7, 1.1], '#4c3060', x * 3)
      }
      rock(b, 0, 2.85, 0, 0.26, [1.15, 0.75, 1.1], '#4c3060')
      cluster(b, 0, 2.95, 0, 2.5, lilac, bloom)
      crystal(b, 0.08, 2.95, 0.14, 0.11, 0.62, pur, {rx: -0.5})
      crystal(b, -0.1, 2.95, -0.12, 0.11, 0.55, peach, {rx: 0.55, rz: 0.3})
      lantern(b, -0.42, 2.55, 0, 0.7)
      lantern(b, 0.4, 2.45, 0, 0.7)
      rod(b, [-0.42, 2.55, 0], [-0.42, 2.73, 0], 0.006, iron, 3)
      rod(b, [0.4, 2.45, 0], [0.4, 2.62, 0], 0.006, iron, 3)
      for (const a of [3.9, 5.3]) cluster(b, cos(a) * 0.34, 0.43, sin(a) * 0.34, 0.7, a < 3 ? teal : lilac)
    },
    rail(b) {
      const hs = [0.96, 0.9, 0.98, 0.93, 0.95, 0.89, 0.97, 0.92, 0.95, 0.9]
      hs.forEach((h, i) => b.box(0.19, h, 0.05, -0.855 + i * 0.19, h / 2 + 0.03, 0, {c: i % 3 ? wood : wood2, rz: ((i % 4) - 1.5) * 0.004}))
      for (const y of [0.22, 0.72]) {
        b.box(2, 0.07, 0.035, 0, y, -0.04, {c: iron})
        for (const x of [0]) disc(b, 0.022, 0.02, x, y, -0.065, {c: bz, n: 4})
      }
      b.box(2, 0.09, 0.13, 0, 1.055, 0, {c: wood, bevel: 0.02})
      this.railpost(b, -1)
    },
    railpost(b, x = 0) {
      b.box(0.14, 1.1, 0.14, x, 0.55, 0, {c: wood2, bevel: 0.025})
      b.box(0.17, 0.06, 0.17, x, 0.94, 0, {c: iron})
      crystal(b, x, 1.09, 0, 0.065, 0.17, teal)
    },
    queue(b) {
      rock(b, 0, 0.06, 0, 0.17, [1, 0.55, 1], '#5a406c')
      b.box(0.08, 0.84, 0.08, 0, 0.5, 0, {c: wood, bevel: 0.015})
      b.box(0.1, 0.05, 0.1, 0, 0.82, 0, {c: iron})
      crystal(b, 0, 0.9, 0, 0.045, 0.13, teal)
      curl(b, [[0, 0.81, 0], [0.75, 0.63, 0], [1.5, 0.81, 0]], 0.024, '#d9a066', 8, 4)
    },
    stall(b) {
      cartBase(b, [wood2, wood], bz, '#c9a89a', iron, 'ore')
      for (let i = 0; i < 5; i++) b.box(0.025, 0.46, 0.02, -0.7 + i * 0.35, 0.56, -0.585, {c: wood2})
      for (const x of [-1, 1]) {
        b.box(0.1, 0.56, 0.03, x, 0.56, -0.59, {c: iron})
        disc(b, 0.025, 0.02, x, 0.72, -0.61, {c: bz, n: 5})
      }
      for (const x of [-1.16, 1.16]) {
        for (const z of [-0.56, 0.56]) b.box(0.11, 1.75, 0.11, x, 1.72, z, {c: wood, bevel: 0.02})
        b.box(0.1, 0.1, 1.24, x, 2.57, 0, {c: wood2, bevel: 0.015})
        for (const z of [-0.56, 0.56]) rod(b, [x, 2.22, z], [x - Math.sign(x) * 0.3, 2.55, z], 0.035, wood2, 4)
      }
      for (const z of [-0.56, 0.56]) b.box(2.5, 0.12, 0.11, 0, 2.58, z, {c: wood2, bevel: 0.015})
      for (const s of [-1, 1])
        for (let i = 0; i < 5; i++) {
          const x = -1.04 + i * 0.52
          b.box(0.5, 0.05, 0.82, x, 2.75 + (i % 2) * 0.012, s * 0.36, {c: i % 2 ? wood : wood2, rx: s * 0.34})
        }
      b.box(2.7, 0.08, 0.12, 0, 2.89, 0, {c: iron, bevel: 0.015})
      for (const x of [-0.65, 0.65]) lantern(b, x, 2.52, -0.6, 0.9)
      crystal(b, -1.16, 2.62, -0.56, 0.07, 0.28, teal)
      crystal(b, 1.16, 2.62, -0.56, 0.07, 0.28, lilac)
    },
  }
}
