// First aid: a small warm room where a frightened child calms down. A low bed under a slow mobile, a painted friend with the
// same patch, a chair for whoever came along, and everything the crew needs along the two side walls.
// The room is x 14.12 to 17.68, z 2.62 to 7.55; the door is in the middle of the north side.
import {mix, PI, tau, sin, cos, place} from '../../core/prop-kit.mjs'
import {starPlate} from '../../core/star-plate.mjs'
import {INK, TEAL, DEEP, CREAM, WARM, GOLD, DIM} from './palette.mjs'
import {addStillModel, addMovingModel} from '../../core/place-model.mjs'
const Y = 0.08,
  MINT = '#8ff5d8',
  PEACH = '#ffb98a',
  ROSE = '#ff6f91',
  SEA = '#2fb7a8',
  LILAC = '#8d7ad0'
const WOOD = ['#9c6238', '#d49a5c'],
  E = PI / 2,
  W = -PI / 2
// The park's own sign for first aid: a leaf-shaped drop with a small star in it.
const drop = (b, r, x, y, z, o = {}, st = CREAM) => {
  const P = []
  for (let i = 0; i <= 14; i++) {
    const a = -PI * 0.78 + (PI * 1.56 * i) / 14
    P.push([r * 0.72 * sin(a), -r * 0.28 - r * 0.72 * cos(a)])
  }
  P.push([0.16 * r, 0.62 * r], [0, r * 1.02], [-0.16 * r, 0.62 * r])
  b.slab(P.reverse(), o.d || 0.03, x, y, z, o)
  starPlate(b, r * 0.36, x, y - r * 0.26, z - (o.d || 0.03) / 2 - 0.006, {c: st, d: 0.012, ry: o.ry || 0})
}
const eye = (b, r, x, y, z) => {
  b.cyl(r, 0.03, x, y, z, {c: '#fffaf0', n: 18, rx: PI / 2})
  b.cyl(r * 0.6, 0.03, x + r * 0.12, y - r * 0.1, z - 0.012, {c: '#24476a', n: 14, rx: PI / 2})
  b.cyl(r * 0.34, 0.03, x + r * 0.12, y - r * 0.1, z - 0.022, {c: INK, n: 12, rx: PI / 2})
  b.cyl(r * 0.17, 0.03, x - r * 0.12, y + r * 0.22, z - 0.03, {c: '#ffffff', glow: true, n: 8, rx: PI / 2})
}

function walls(b) {
  // Two side walls and the inside of the front: round tiles below, a brass line, a soft evening above.
  const side = (x, ry) =>
    b.at(x, Y, 5.08, ry, () => {
      b.box(4.94, 1.08, 0.03, 0, 0.56, 0.0, {c: [DEEP, TEAL]})
      b.box(4.94, 1.62, 0.03, 0, 1.99, 0, {c: ['#ffd9b4', '#c79ad0']})
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 16; i++) {
          const u = -2.31 + i * 0.3 + (r % 2 ? 0.15 : 0)
          if (u < 2.4)
            b.cyl(0.168, 0.022, u, 0.27 + r * 0.25, -0.02 - 0.004 * (4 - r), {
              c: [TEAL, '#1d8f92', '#2a9d9a', SEA][(r * 5 + i * 3) % 4],
              n: 9,
              rx: PI / 2,
            })
        }
      b.box(4.94, 0.16, 0.05, 0, 0.08, -0.03, {c: INK})
      b.box(4.94, 0.07, 0.1, 0, 1.17, -0.03, {c: GOLD, bevel: 0.015})
      b.box(4.94, 0.05, 0.07, 0, 2.72, -0.02, {c: GOLD, bevel: 0.012})
      for (let k = 0; k < 3; k++) {
        const P = [[2.46, 1.2]]
        P.push([-2.46, 1.2])
        for (let i = 0; i <= 22; i++) {
          const u = -2.46 + (4.92 * i) / 22
          P.push([u, 1.62 - 0.13 * k + 0.12 * sin(u * 1.7 + k * 2.1) + 0.05 * sin(u * 4 + k)])
        }
        b.slab(P, 0.012, 0, 0, -0.022 - 0.012 * k, {c: ['#b58fcf', '#7f9fd0', '#58b7b4'][k]})
      }
      for (let i = 0; i < 9; i++)
        starPlate(b, 0.05 + 0.03 * (i % 3), -2.15 + i * 0.53, 2.18 + 0.3 * sin(i * 2.3), -0.03, {
          c: i % 3 ? CREAM : WARM,
          glow: i % 3 === 0,
          d: 0.012,
        })
    })
  side(14.14, E)
  side(17.66, W)
  b.at(15.9, Y, 7.53, 0, () => {
    for (const s of [-1, 1]) {
      b.box(0.94, 1.08, 0.03, s * 1.29, 0.56, 0, {c: [DEEP, TEAL]})
      b.box(0.94, 1.62, 0.03, s * 1.29, 1.99, 0, {c: ['#ffd9b4', '#c79ad0']})
      b.box(0.94, 0.07, 0.08, s * 1.29, 1.17, -0.03, {c: GOLD, bevel: 0.015})
    }
    b.box(1.66, 0.36, 0.03, 0, 2.62, 0, {c: '#c79ad0'})
    for (let i = 0; i < 5; i++) starPlate(b, 0.08, -0.6 + i * 0.3, 2.6, -0.03, {c: i % 2 ? CREAM : WARM, d: 0.015})
    // a wall of brave faces and drops, one sticker for everybody who was here
    b.box(0.76, 1.0, 0.03, -1.29, 1.86, -0.03, {c: INK, bevel: 0.01})
    b.box(0.7, 0.94, 0.03, -1.29, 1.86, -0.04, {c: CREAM})
    for (let i = 0; i < 20; i++) {
      const u = -1.55 + 0.17 * (i % 4) + 0.03 * sin(i * 3),
        v = 1.5 + 0.18 * ((i / 4) | 0) + 0.02 * cos(i * 5),
        c = [ROSE, SEA, LILAC, '#ffb845', '#5b9cff'][(i * 3) % 5]
      if (i % 3 === 0) starPlate(b, 0.07, u, v, -0.062, {c, d: 0.012})
      else if (i % 3 === 1) drop(b, 0.07, u, v, -0.062, {c, d: 0.012})
      else b.cyl(0.058, 0.012, u, v, -0.062, {c, n: 12, rx: PI / 2})
    }
    // pegs with a very small rucksack
    b.box(0.76, 0.08, 0.05, 1.29, 1.62, -0.04, {c: WOOD, bevel: 0.012})
    for (let i = 0; i < 3; i++) {
      b.cyl(0.018, 0.1, 1.04 + 0.25 * i, 1.6, -0.1, {c: GOLD, n: 7, rx: PI / 2})
      b.ball(0.028, 1.04 + 0.25 * i, 1.6, -0.155, {c: CREAM, detail: 1})
    }
    b.at(1.29, 1.28, -0.17, 0, () => {
      b.chamfer(0.27, 0.32, 0.14, 0, 0, 0, {c: [ROSE, PEACH], r: 0.05})
      b.chamfer(0.2, 0.13, 0.05, 0, -0.06, -0.09, {c: '#ffcf5a', r: 0.02})
      eye(b, 0.03, -0.05, 0.07, -0.075)
      eye(b, 0.03, 0.05, 0.07, -0.075)
      for (const s of [-1, 1])
        b.lathe([[0.03, 0], [0.02, 0.07], [0.001, 0.1]], s * 0.09, 0.15, 0, {c: ROSE, n: 7})
      b.ring(0.05, 0.012, 0, 0.21, 0.02, {c: INK, n: 10, m: 4})
    })
  })
  // Ceiling: a round lamp like a moon with rays, and small stars.
  b.cyl(0.62, 0.05, 16.05, 2.84, 4.9, {c: GOLD, n: 26})
  b.cyl(0.54, 0.05, 16.05, 2.815, 4.9, {c: '#fff3cf', glow: true, n: 26})
  b.ring(0.76, 0.025, 16.05, 2.82, 4.9, {c: GOLD, n: 28, m: 5, rx: PI / 2})
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12,
      r = 0.98 + 0.1 * (i % 2)
    b.at(16.05 + r * sin(a), 2.84, 4.9 + r * cos(a), a, () =>
      b.chamfer(0.06, 0.03, 0.24 + 0.12 * (i % 2), 0, 0, 0, {c: i % 2 ? MINT : PEACH, r: 0.01}),
    )
  }
}

function mural(b) {
  // The south wall: evening hills, and a round soft one who looks over them at the bed. It wears the same patch.
  b.at(15.9, Y, 2.64, PI, () => {
    b.box(3.54, 2.74, 0.03, 0, 1.4, 0, {c: ['#ffcf9a', '#7b6fc4']})
    b.cyl(0.5, 0.02, 1.05, 2.12, -0.02, {c: '#ffe9b0', glow: true, n: 26, rx: PI / 2})
    b.ring(0.6, 0.02, 1.05, 2.12, -0.025, {c: WARM, n: 28, m: 4})
    b.cyl(0.42, 0.02, 1.2, 2.2, -0.03, {c: '#a08ad0', n: 24, rx: PI / 2})
    for (let i = 0; i < 15; i++) {
      const u = -1.65 + i * 0.24,
        v = 2.3 + 0.3 * sin(i * 1.9)
      if (Math.abs(u - 1.05) > 0.6 && Math.abs(u + 0.15) > 0.7)
        starPlate(b, 0.035 + 0.03 * (i % 3), u, v, -0.025, {c: CREAM, glow: i % 2 === 0, d: 0.012})
    }
    const hill = (c, y, a, f, z) => {
      const P = [[1.76, 0.02], [-1.76, 0.02]]
      for (let i = 0; i <= 24; i++) {
        const u = -1.76 + (3.52 * i) / 24
        P.push([u, y + a * sin(u * f + y * 7)])
      }
      b.slab(P, 0.03, 0, 0, z, {c})
    }
    hill('#8a7fd2', 1.5, 0.12, 2.2, -0.03)
    hill('#4f9fc0', 1.28, 0.1, 2.9, -0.05)
    // the friend
    b.ball(1, -0.15, 1.42, -0.05, {c: ['#38c9b4', '#9af0c8'], n: 22, s: [0.74, 0.8, 0.13]})
    b.ball(1, -0.15, 1.27, -0.12, {c: '#d9ffe6', n: 18, s: [0.46, 0.46, 0.09]})
    for (const s of [-1, 1]) {
      b.bar(
        [[-0.15 + s * 0.24, 2.08, -0.08], [-0.15 + s * 0.36, 2.3, -0.1], [-0.15 + s * 0.56, 2.36, -0.1]],
        t => 0.05 - 0.02 * t,
        {c: '#38c9b4', n: 7},
      )
      b.ball(0.075, -0.15 + s * 0.6, 2.35, -0.1, {c: WARM, glow: true, detail: 1})
      b.bar(
        [[-0.15 + s * 0.66, 1.36, -0.1], [-0.15 + s * 0.6, 1.14, -0.19], [-0.15 + s * 0.36, 1.1, -0.2]],
        t => 0.1 - 0.02 * t,
        {c: '#38c9b4', n: 8},
      )
      eye(b, 0.125, -0.15 + s * 0.23, 1.76, -0.17)
      b.cyl(0.07, 0.02, -0.15 + s * 0.46, 1.56, -0.15, {c: '#ff9fa8', n: 12, rx: PI / 2})
    }
    eye(b, 0.09, -0.15, 1.97, -0.14)
    b.bar([[-0.3, 1.56, -0.185], [-0.15, 1.49, -0.2], [0, 1.56, -0.185]], 0.02, {c: INK, n: 5})
    // the patch, a cream band with a drop on it
    b.at(0.2, 1.33, -0.225, 0, () => {
      b.chamfer(0.36, 0.17, 0.02, 0, 0, 0, {c: CREAM, r: 0.008, rz: 0.5})
      drop(b, 0.075, 0, 0.01, -0.018, {c: ROSE, d: 0.012, rz: 0.5})
    })
    hill('#2f9a94', 1.02, 0.09, 2.4, -0.24)
    hill(TEAL, 0.86, 0.07, 3.6, -0.27)
    for (let i = 0; i < 11; i++) {
      const u = -1.6 + i * 0.32,
        h = 0.12 + 0.05 * (i % 3)
      b.bar([[u, 0.9, -0.3], [u + 0.02, 0.98 + h, -0.3]], 0.01, {c: '#0f5a60', n: 4})
      b.lathe(
        [[0.01, 0], [0.05, 0.03], [0.045, 0.07], [0.01, 0.1]],
        u + 0.02,
        0.97 + h,
        -0.3,
        {c: [ROSE, PEACH, WARM][i % 3], n: 7, glow: i % 3 === 2},
      )
    }
    b.box(3.54, 0.05, 0.08, 0, 2.76, -0.02, {c: GOLD, bevel: 0.012})
  })
}

function bed(b) {
  // Low bed along the south wall, head to the west; one side is open to sit on.
  b.at(15.32, Y, 3.4, PI, () => {
    // local x runs west, front looks north
    b.chamfer(2.12, 0.24, 0.86, 0, 0.2, 0, {c: WOOD, r: 0.03})
    b.box(2.0, 0.07, 0.76, 0, 0.05, 0, {c: INK})
    for (let i = 0; i < 3; i++) {
      b.chamfer(0.62, 0.17, 0.03, -0.68 + i * 0.68, 0.2, -0.435, {c: ['#e0ad70', '#f0c890'], r: 0.012})
      b.ball(0.028, -0.68 + i * 0.68, 0.2, -0.465, {c: GOLD, detail: 1})
    }
    b.chamfer(2.06, 0.17, 0.82, 0, 0.4, 0, {c: [CREAM, '#fffaf0'], r: 0.05})
    b.chamfer(1.3, 0.06, 0.88, -0.38, 0.475, 0, {c: ['#3fb8ac', '#7fe0cc'], r: 0.025})
    b.chamfer(0.16, 0.075, 0.9, 0.3, 0.48, 0, {c: CREAM, r: 0.03})
    for (let i = 0; i < 7; i++)
      for (const v of [-0.24, 0.02, 0.28])
        if ((i + (v > 0)) % 2 === 0) starPlate(b, 0.055, -0.93 + i * 0.17, 0.509, v, {c: i % 4 ? CREAM : WARM, rx: -PI / 2, d: 0.006})
    b.chamfer(0.42, 0.13, 0.62, 0.78, 0.54, 0.02, {c: [mix(PEACH, '#ffffff', 0.3), '#fff0e0'], r: 0.06})
    b.chamfer(0.3, 0.1, 0.42, 0.76, 0.63, 0.06, {c: ROSE, r: 0.05, rz: 0.12})
    for (const s of [-1, 1]) {
      b.chamfer(0.08, s > 0 ? 0.95 : 0.55, 0.92, s * 1.08, s > 0 ? 0.47 : 0.28, 0, {c: WOOD, r: 0.03})
      for (const v of [-0.42, 0.42]) b.ball(0.055, s * 1.08, s > 0 ? 0.98 : 0.6, v, {c: GOLD, detail: 1})
    }
    b.bar([[1.02, 0.52, -0.42], [1.02, 0.78, -0.42], [0.2, 0.78, -0.42], [0.2, 0.52, -0.42]], 0.024, {c: GOLD, n: 7, smooth: false})
    for (let i = 0; i < 4; i++) b.cyl(0.012, 0.24, 0.36 + i * 0.17, 0.66, -0.42, {c: CREAM, n: 5})
    // the toy that lives here, tucked in
    b.at(0.42, 0.62, 0.22, 0.4, () => {
      b.ball(0.13, 0, 0, 0, {c: [LILAC, '#c9b8ff'], n: 10, s: [1, 0.95, 0.8]})
      eye(b, 0.028, -0.045, 0.04, -0.1)
      eye(b, 0.028, 0.045, 0.04, -0.1)
      for (const s of [-1, 1]) b.ball(0.05, s * 0.11, 0.1, 0, {c: LILAC, detail: 1})
      b.chamfer(0.09, 0.045, 0.012, 0.02, -0.04, -0.108, {c: CREAM, r: 0.004, rz: -0.4})
    })
  })
  // step up to the bed, with a star that glows
  b.at(15.72, Y, 4.05, 0, () => {
    b.chamfer(0.5, 0.16, 0.3, 0, 0.09, 0, {c: WOOD, r: 0.03})
    b.box(0.44, 0.012, 0.24, 0, 0.176, 0, {c: SEA})
    starPlate(b, 0.09, 0, 0.186, 0, {c: WARM, glow: true, rx: -PI / 2, d: 0.008})
  })
  // the same patch round the shin of the small guest who sits there
  b.at(15.72, Y + 0.06, 3.62, PI, () => {
    b.chamfer(0.16, 0.15, 0.15, 0.09, 0.35, -0.3, {c: CREAM, r: 0.02})
    drop(b, 0.05, 0.09, 0.36, -0.383, {c: ROSE, d: 0.012})
  })
  // lamp on an arm from the west wall
  b.at(14.17, Y, 3.72, E, () => {
    b.chamfer(0.13, 0.3, 0.05, 0, 1.42, -0.02, {c: GOLD, r: 0.015})
    b.bar([[0, 1.45, -0.06], [0.04, 1.72, -0.26], [-0.03, 1.62, -0.56]], 0.02, {c: GOLD, n: 6, smooth: false})
    b.ball(0.035, 0.04, 1.72, -0.26, {c: CREAM, detail: 1})
    b.at(-0.03, 1.56, -0.6, 0, () => {
      b.lathe([[0.03, 0.1], [0.07, 0.07], [0.15, -0.05], [0.16, -0.06]], 0, 0, 0, {c: [SEA, TEAL], n: 14})
      b.cyl(0.135, 0.02, 0, -0.05, 0, {c: '#fff3cf', glow: true, n: 14})
    })
  })
  // curtain rail round the bed; the curtain is drawn back to the wall
  b.bar(
    [[14.16, Y + 2.36, 4.42], [16.4, Y + 2.36, 4.42], [16.72, Y + 2.36, 4.1], [16.72, Y + 2.36, 2.7]],
    0.018,
    {c: GOLD, n: 6, smooth: false},
  )
  for (const [x, z] of [[15.4, 4.42], [16.72, 3.5]])
    b.cyl(0.01, 0.42, x, Y + 2.57, z, {c: GOLD, n: 5})
  for (let i = 0; i < 9; i++) {
    const x = 14.2 + i * 0.066,
      z = 4.42 + 0.045 * (i % 2 ? 1 : -1)
    b.lathe(
      [[0.052, 0], [0.06, 0.25], [0.036, 1.0], [0.05, 1.5], [0.034, 2.12]],
      x,
      Y + 0.2,
      z,
      {c: i % 2 ? ['#ff9f8f', '#ffd0b0'] : ['#ff7f86', '#ffbfa0'], n: 6},
    )
    b.ring(0.026, 0.007, x, Y + 2.36, 4.42, {c: CREAM, n: 8, m: 4, ry: PI / 2})
  }
  b.bar([[14.17, Y + 1.2, 4.5], [14.5, Y + 1.14, 4.54], [14.8, Y + 1.2, 4.42]], 0.022, {c: GOLD, n: 6})
}

function west(b) {
  // Hand basin with a round mirror; towels and a lidded can beside it.
  b.at(14.18, Y, 5.55, E, () => {
    b.chamfer(0.96, 0.62, 0.4, 0, 0.34, -0.2, {c: WOOD, r: 0.03})
    for (const s of [-1, 1]) {
      b.chamfer(0.42, 0.48, 0.03, s * 0.23, 0.34, -0.41, {c: ['#e0ad70', '#f0c890'], r: 0.012})
      b.ball(0.025, s * 0.06, 0.42, -0.44, {c: GOLD, detail: 1})
    }
    b.chamfer(1.04, 0.06, 0.48, 0, 0.69, -0.21, {c: CREAM, r: 0.02})
    b.lathe(
      [[0.1, -0.02], [0.2, 0.03], [0.26, 0.12], [0.25, 0.14], [0.17, 0.05], [0.001, 0.03]],
      0,
      0.72,
      -0.24,
      {c: ['#bfeee2', '#ffffff'], n: 18},
    )
    b.cyl(0.2, 0.01, 0, 0.79, -0.24, {c: '#7fe8f0', glow: true, n: 16})
    b.bar([[0, 0.72, -0.03], [0, 1.04, -0.03], [0, 1.07, -0.16], [0, 0.98, -0.2]], 0.02, {c: GOLD, n: 7})
    for (const s of [-1, 1]) b.ball(0.03, s * 0.1, 0.77, -0.06, {c: s < 0 ? ROSE : '#5b9cff', detail: 1})
    b.cyl(0.36, 0.03, 0, 1.72, -0.03, {c: '#b9e6ee', n: 26, rx: PI / 2})
    b.ring(0.37, 0.035, 0, 1.72, -0.05, {c: GOLD, n: 26, m: 6})
    b.ring(0.43, 0.014, 0, 1.72, -0.035, {c: '#fff3cf', glow: true, n: 28, m: 4})
    for (const s of [-0.12, 0.02]) b.box(0.03, 0.4, 0.008, s, 1.74, -0.05, {c: '#e8fbff', rz: -0.6})
    b.lathe([[0.045, 0], [0.05, 0.08], [0.02, 0.12], [0.015, 0.16]], 0.36, 0.72, -0.2, {c: [ROSE, PEACH], n: 9})
    b.chamfer(0.09, 0.025, 0.03, 0.36, 0.89, -0.22, {c: GOLD, r: 0.006})
    for (let i = 0; i < 4; i++)
      b.chamfer(0.2, 0.045, 0.15, -0.37, 0.745 + i * 0.047, -0.2, {c: [CREAM, '#ffc9b0', '#9fe8d8'][i % 3], r: 0.018})
  })
  b.at(14.42, Y, 6.42, E, () => {
    b.lathe([[0.16, 0], [0.18, 0.04], [0.16, 0.42], [0.17, 0.44]], 0, 0, 0, {c: [TEAL, SEA], n: 14})
    b.lathe([[0.18, 0.44], [0.15, 0.52], [0.03, 0.56]], 0, 0, 0, {c: GOLD, n: 14})
    b.chamfer(0.12, 0.03, 0.1, 0, 0.05, -0.2, {c: INK, r: 0.01})
    drop(b, 0.07, 0, 0.27, -0.18, {c: CREAM, d: 0.02}, SEA)
  })
  // measuring post for small and tall, three ears included
  b.at(14.17, Y, 6.95, E, () => {
    b.chamfer(0.24, 1.5, 0.03, 0, 1.42 - 0.35, -0.05, {c: [ROSE, WARM], r: 0.01})
    for (let i = 0; i < 13; i++) b.box(i % 3 ? 0.07 : 0.14, 0.012, 0.01, 0.05, 0.42 + i * 0.11, -0.07, {c: INK})
    b.chamfer(0.36, 0.05, 0.16, 0, 1.35, -0.12, {c: SEA, r: 0.02})
  })
}

function east(b) {
  // Glass cabinet with neat boxes, each with its picture; the lamp inside makes it the second thing you see.
  b.at(17.64, Y, 5.2, W, () => {
    b.chamfer(1.36, 0.7, 0.42, 0, 0.4, -0.21, {c: [DEEP, TEAL], r: 0.03})
    b.box(1.3, 0.08, 0.36, 0, 0.05, -0.2, {c: INK})
    for (let i = 0; i < 3; i++) {
      b.chamfer(0.4, 0.52, 0.03, -0.44 + i * 0.44, 0.4, -0.43, {c: [TEAL, '#1d8f92'], r: 0.012})
      b.box(0.14, 0.022, 0.03, -0.44 + i * 0.44, 0.56, -0.46, {c: GOLD})
    }
    b.chamfer(1.44, 0.05, 0.48, 0, 0.78, -0.22, {c: CREAM, r: 0.015})
    b.box(1.3, 1.34, 0.03, 0, 1.5, -0.03, {c: ['#fff0c8', '#ffe0a8'], glow: true})
    for (const s of [-1, 1]) b.chamfer(0.06, 1.42, 0.34, s * 0.67, 1.51, -0.18, {c: [GOLD, DIM], r: 0.015})
    b.chamfer(1.44, 0.1, 0.38, 0, 2.24, -0.18, {c: GOLD, r: 0.03})
    for (let i = 0; i < 5; i++) starPlate(b, 0.06, -0.5 + i * 0.25, 2.24, -0.38, {c: CREAM, d: 0.015})
    const pic = [ROSE, SEA, LILAC, '#ffb845', '#5b9cff', PEACH]
    for (let r = 0; r < 3; r++) {
      b.box(1.28, 0.025, 0.28, 0, 0.98 + r * 0.42, -0.17, {c: DIM})
      for (let i = 0; i < 5; i++) {
        const h = 0.2 + 0.07 * ((i * 3 + r) % 3),
          u = -0.5 + i * 0.25,
          c = pic[(i * 2 + r * 3) % 6]
        if ((i + r) % 4 === 3) {
          b.lathe(
            [[0.07, 0], [0.08, 0.03], [0.075, 0.17], [0.05, 0.2]],
            u,
            0.995 + r * 0.42,
            -0.17,
            {c: [c, mix(c, '#ffffff', 0.4)], n: 10},
          )
          b.cyl(0.055, 0.05, u, 1.22 + r * 0.42, -0.17, {c: CREAM, n: 10})
        } else {
          b.chamfer(0.19, h, 0.2, u, 0.995 + r * 0.42 + h / 2, -0.16, {c: [c, mix(c, '#ffffff', 0.25)], r: 0.012})
          b.box(0.13, 0.1, 0.008, u, 0.995 + r * 0.42 + h / 2, -0.265, {c: CREAM})
          if (i % 2) drop(b, 0.036, u, 1 + r * 0.42 + h / 2, -0.272, {c, d: 0.008})
          else starPlate(b, 0.04, u, 0.995 + r * 0.42 + h / 2, -0.272, {c, d: 0.008})
        }
      }
    }
    for (const s of [-1, 1]) {
      b.box(0.6, 1.28, 0.012, s * 0.315, 1.5, -0.35, {c: '#d9fff4', glass: true})
      for (const v of [-1, 1]) {
        b.box(0.62, 0.035, 0.03, s * 0.315, 1.5 + v * 0.64, -0.35, {c: GOLD})
        b.box(0.035, 1.28, 0.03, s * 0.315 + v * 0.295, 1.5, -0.35, {c: GOLD})
      }
      b.box(0.02, 0.2, 0.03, s * 0.05, 1.45, -0.385, {c: CREAM})
    }
  })
  // small refrigerator for the cool packs; on it a jar of stickers and a bell
  b.at(17.62, Y, 6.45, W, () => {
    b.chamfer(0.62, 0.84, 0.5, 0, 0.46, -0.25, {c: ['#7fd8d0', '#c8fff0'], r: 0.07})
    for (const s of [-1, 1]) b.cyl(0.03, 0.06, s * 0.22, 0.03, -0.3, {c: INK, n: 7})
    b.cyl(0.2, 0.03, 0, 0.52, -0.505, {c: '#d6fbff', glow: true, n: 20, rx: PI / 2})
    b.ring(0.21, 0.028, 0, 0.52, -0.515, {c: GOLD, n: 22, m: 6})
    b.chamfer(0.03, 0.24, 0.04, -0.25, 0.52, -0.53, {c: GOLD, r: 0.01})
    for (let i = 0; i < 3; i++)
      b.chamfer(0.1, 0.055, 0.012, -0.08 + 0.08 * i, 0.45 + 0.07 * (i % 2), -0.525, {
        c: ['#4f9be8', '#7fc6ff', '#3a78c8'][i],
        r: 0.01,
        rz: 0.2 * (i - 1),
      })
    b.lathe([[0.04, -0.02], [0.04, 0.02]], 0.22, 0.78, -0.5, {c: MINT, glow: true, n: 6, rx: PI / 2})
    b.lathe([[0.1, 0], [0.13, 0.03], [0.14, 0.2], [0.1, 0.25], [0.1, 0.27]], 0.1, 0.89, -0.24, {c: '#d9fff4', n: 14, glass: true})
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4,
        r = 0.075 * ((i % 3) / 2)
      b.at(0.1 + r * cos(a), 0.93 + 0.014 * i, -0.24 + r * sin(a), a, () =>
        starPlate(b, 0.038, 0, 0, 0, {c: [ROSE, WARM, SEA, LILAC, '#ffb845'][i % 5], rx: -1.1, d: 0.008}),
      )
    }
    b.lathe([[0.11, 0.0], [0.115, 0.04], [0.04, 0.07], [0.03, 0.11], [0.001, 0.12]], 0.1, 1.16, -0.24, {c: ROSE, n: 12})
    b.lathe([[0.06, 0], [0.062, 0.012], [0.052, 0.045], [0.01, 0.065]], -0.18, 0.89, -0.3, {c: GOLD, n: 12})
    b.ball(0.013, -0.18, 0.965, -0.3, {c: CREAM, detail: 0})
  })
  // chair for whoever came along: low, round, with a blanket over the arm
  b.at(17.18, Y, 3.25, -2.3, () => {
    b.lathe([[0.3, 0.06], [0.36, 0.1], [0.37, 0.34], [0.34, 0.38]], 0, 0, 0, {c: ['#7a5fc0', LILAC], n: 16, s: [1, 1, 0.92]})
    b.chamfer(0.54, 0.12, 0.5, 0, 0.42, -0.05, {c: ['#b7a4ec', '#d9ccff'], r: 0.05})
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * 0.42,
        r = 0.34
      b.at(r * sin(a), 0, r * cos(a) * 0.95, a, () =>
        b.chamfer(0.17, 0.52 - 0.035 * Math.abs(i - 3), 0.12, 0, 0.62 - 0.02 * Math.abs(i - 3), 0, {c: ['#7a5fc0', '#a48fe0'], r: 0.05}),
      )
    }
    b.chamfer(0.13, 0.05, 0.32, 0.36, 0.75, -0.0, {c: WARM, r: 0.02})
    b.chamfer(0.03, 0.3, 0.3, 0.43, 0.6, -0.0, {c: [ROSE, WARM], r: 0.01})
    for (const [x, z] of [[-0.22, -0.2], [0.22, -0.2], [0, 0.24]])
      b.cyl(0.03, 0.08, x, 0.04, z, {c: GOLD, n: 7})
  })
  // side table with a mug for the grown-up and a picture book
  b.at(17.42, Y, 4.12, W, () => {
    b.lathe([[0.14, 0], [0.15, 0.02], [0.03, 0.05], [0.025, 0.46], [0.19, 0.5], [0.19, 0.53], [0.001, 0.53]], 0, 0, 0, {c: WOOD, n: 14})
    b.lathe([[0.035, 0], [0.045, 0.02], [0.045, 0.09], [0.036, 0.09], [0.034, 0.03]], -0.07, 0.53, -0.03, {c: [SEA, MINT], n: 10})
    b.chamfer(0.17, 0.025, 0.13, 0.06, 0.545, 0.02, {c: ROSE, r: 0.006, ry: 0.3})
  })
  // stool on wheels
  b.at(15.18, Y, 4.92, 0, () => {
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5
      b.bar([[0, 0.12, 0], [0.2 * cos(a), 0.07, 0.2 * sin(a)]], 0.02, {c: GOLD, n: 5})
      b.ball(0.032, 0.21 * cos(a), 0.035, 0.21 * sin(a), {c: INK, detail: 1})
    }
    b.cyl(0.025, 0.34, 0, 0.27, 0, {c: GOLD, n: 8})
    b.lathe([[0.17, 0], [0.2, 0.03], [0.19, 0.09], [0.001, 0.1]], 0, 0.43, 0, {c: [ROSE, PEACH], n: 16})
  })
  // rug with a path of drops from the door to the bed
  b.cyl(0.72, 0.014, 15.9, Y + 0.012, 5.1, {c: '#e98f7f', n: 28})
  b.cyl(0.6, 0.016, 15.9, Y + 0.014, 5.1, {c: '#ffd9b4', n: 28})
  b.cyl(0.3, 0.018, 15.9, Y + 0.016, 5.1, {c: SEA, n: 22})
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10
    starPlate(b, 0.09, 15.9 + 0.46 * cos(a), Y + 0.03, 5.1 + 0.46 * sin(a), {c: i % 2 ? ROSE : LILAC, rx: -PI / 2, d: 0.006})
  }
}

// Five small things that go round over the bed.
function mobile(b) {
  b.ring(0.36, 0.016, 0, 0, 0, {c: GOLD, n: 24, m: 5, rx: PI / 2})
  for (let i = 0; i < 2; i++) b.box(i ? 0.02 : 0.72, 0.016, i ? 0.72 : 0.02, 0, 0, 0, {c: GOLD})
  b.ball(0.05, 0, 0.02, 0, {c: CREAM, detail: 1})
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5,
      l = 0.2 + 0.08 * (i % 3),
      x = 0.36 * cos(a),
      z = 0.36 * sin(a)
    b.cyl(0.004, l, x, -l / 2, z, {c: CREAM, n: 4})
    b.at(x, -l - 0.08, z, -a, () => {
      if (i === 0) drop(b, 0.12, 0, 0, 0, {c: ROSE, d: 0.04})
      else if (i === 1) {
        b.lathe([[0.001, -0.05], [0.08, -0.03], [0.13, 0.02], [0.12, 0.03]], 0, 0, 0, {c: [SEA, MINT], n: 10, s: [1, 1, 0.6]})
        b.slab([[0, 0.02], [0.1, 0.05], [0, 0.19]], 0.012, 0, 0, 0, {c: CREAM})
      } else if (i === 2) starPlate(b, 0.13, 0, 0, 0, {c: WARM, glow: true, d: 0.04})
      else if (i === 3) {
        b.ball(0.09, 0, 0, 0, {c: [LILAC, '#d9ccff'], n: 10})
        b.ring(0.14, 0.014, 0, 0, 0, {c: GOLD, n: 16, m: 4, rx: 1.2})
      } else for (let k = 0; k < 3; k++) b.ball(0.06 + 0.02 * (k === 1), -0.07 + 0.07 * k, 0.012 * (k === 1), 0, {c: '#ffffff', detail: 1})
    })
  }
}

export function buildFirstAidRoom() {
  addStillModel('First aid · walls', 'props0', walls)
  addStillModel('First aid · mural', 'props0', mural)
  addStillModel('First aid · bed', 'props0', bed)
  addStillModel('First aid · room', 'props0', b => {
    west(b)
    east(b)
  })
  addStillModel('First aid · mobile hook', 'props0', b => {
    b.cyl(0.012, 0.36, 15.1, Y + 2.6, 3.45, {c: GOLD, n: 5})
    b.cyl(0.06, 0.02, 15.1, Y + 2.77, 3.45, {c: GOLD, n: 10})
  })
  addMovingModel('First aid · mobile', 'props0', [15.1, Y + 2.42, 3.45], mobile, (o, t) => {
    o.rotation.y = t * 0.22
  })
  // the patient on the edge of the bed, and the one who came along
  place('guest_frill_child_sit', '0', 15.72, Y + 0.06, 3.62, PI, 1, '#ffb845')
  place('guest_frill_adult_sit', '0', 17.12, Y + 0.02, 3.32, -2.3 + 0, 1, '#3a5fd0')
}
