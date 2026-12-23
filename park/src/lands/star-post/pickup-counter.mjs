// The Pickup counter, seen by a guest: a rail and a number to wait by, a bench, a table to try things on, a low ledge for
// small guests, a bell to call with; on top the card, stickers and ribbon; behind it an alcove for each size of order.
// Also the seat corner by the door arch, and the picture on the back of the first toy shelf.
import {mix, PI, sin, cos} from '../../core/prop-kit.mjs'
import {starPlate} from '../../core/star-plate.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {INK, TEAL, DEEP, CREAM, WARM, GOLD, DIM} from './palette.mjs'
import {addStillModel} from '../../core/place-model.mjs'
const Y = 0.08,
  MINT = '#5cf0e4',
  ROSE = '#ff5c8a',
  PLUM = '#4a3a72'
const GIFT = [ROSE, '#ffcf3a', '#2fd6c4', '#7a5cff', '#ff8a3a', '#5b7cff']
// A parcel standing on y, with ribbon and bow.
const parcel = (b, x, y, z, w, h, d, c, r = CREAM) => {
  b.box(w, h, d, x, y + h / 2, z, {c, bevel: 0.015})
  b.box(0.035, h + 0.008, d + 0.008, x, y + h / 2, z, {c: r})
  b.box(w + 0.008, h + 0.008, 0.035, x, y + h / 2, z, {c: r})
  for (const s of [-1, 1]) b.ring(0.04, 0.013, x + s * 0.04, y + h + 0.025, z, {c: r, n: 8, m: 4, ry: s * 0.5})
}

function rail(b) {
  // Lane rail between SCAN (north) and COLLECT (south), with the number board on its near end.
  const z = 3.45
  for (const x of [5.55, 6.35, 7.15]) {
    b.lathe([[0.15, 0], [0.15, 0.03], [0.05, 0.07], [0.035, 0.9], [0.06, 0.94]], x, Y, z, {c: [DIM, GOLD], n: 10})
    b.ball(0.055, x, Y + 0.99, z, {c: CREAM, detail: 1})
  }
  for (const y of [0.5, 0.86])
    b.bar([[5.55, Y + y, z], [6.35, Y + y, z], [7.15, Y + y, z]], 0.026, {c: y > 0.6 ? GOLD : TEAL, n: 6, smooth: false})
  for (const x of [5.95, 6.75]) {
    starPlate(b, 0.13, x, Y + 0.68, z, {c: MINT, d: 0.03})
    b.ring(0.15, 0.012, x, Y + 0.68, z, {c: GOLD, n: 14, m: 4})
  }
  b.cyl(0.03, 0.75, 5.55, Y + 1.27, z, {c: GOLD, n: 7})
  b.at(5.55, Y + 1.98, z, 0, () => {
    b.chamfer(0.18, 0.72, 1.02, 0, 0, 0, {c: [DEEP, TEAL], r: 0.04})
    for (const s of [-1, 1]) {
      b.box(0.02, 0.6, 0.9, s * 0.09, 0, 0, {c: '#17122e'})
      b.box(0.025, 0.02, 0.86, s * 0.095, 0.02, 0, {c: MINT, glow: true})
    }
    b.box(0.2, 0.05, 1.08, 0, 0.37, 0, {c: GOLD, bevel: 0.015})
    b.box(0.2, 0.05, 1.08, 0, -0.37, 0, {c: GOLD, bevel: 0.015})
  })
  // Feet on the floor show where to stand, one spot to a party.
  for (const [z0, c] of [[4.55, MINT], [2.3, '#ffb45a']])
    for (let i = 0; i < 3; i++) {
      if (!i && z0 > 3) continue
      const x = 7.65 - i * 0.95
      b.ring(0.26, 0.02, x, Y + 0.012, z0, {c, rx: PI / 2, n: 18, m: 4})
      for (const s of [-1, 1]) b.chamfer(0.17, 0.012, 0.085, x + 0.02, Y + 0.012, z0 + s * 0.075, {c: CREAM, r: 0.004})
    }
}

function counter(b) {
  const top = Y + 1.06
  b.at(8.4, Y, 3.55, -PI / 2, () => {
    // low ledge with a step, for small guests and for wheelchairs
    b.chamfer(1.05, 0.07, 0.36, 0, 0.66, -0.18, {c: GOLD, r: 0.02})
    b.chamfer(0.98, 0.03, 0.31, 0, 0.705, -0.18, {c: '#3b2554', r: 0.01})
    for (const s of [-1, 1])
      b.bar([[s * 0.44, 0.62, -0.3], [s * 0.44, 0.42, -0.12], [s * 0.44, 0.4, -0.02]], 0.022, {c: DIM, n: 5})
    b.lathe([[0.055, 0], [0.055, 0.015], [0.045, 0.05], [0.014, 0.065]], 0.33, 0.72, -0.2, {c: GOLD, n: 10})
    b.ball(0.013, 0.33, 0.795, -0.2, {c: CREAM, detail: 0})
    b.box(0.2, 0.012, 0.14, -0.05, 0.725, -0.18, {c: '#123a5e', glow: true})
    starPlate(b, 0.07, -0.36, 0.76, -0.18, {c: WARM, glow: true})
  })
  b.at(8.72, top, 4.95, -PI / 2, () => {
    // call bell on a tile, a pen in its stand
    b.chamfer(0.2, 0.02, 0.2, 0, 0.01, 0, {c: TEAL, r: 0.006})
    b.lathe([[0.08, 0], [0.082, 0.015], [0.07, 0.06], [0.03, 0.085], [0.012, 0.088]], 0, 0.02, 0, {c: ['#c98b3a', '#ffe08a'], n: 14})
    b.ball(0.017, 0, 0.118, 0, {c: CREAM, detail: 1})
    b.lathe([[0.035, 0], [0.03, 0.03], [0.012, 0.04]], 0.24, 0, 0.02, {c: DIM, n: 8})
    b.bar([[0.24, 0.04, 0.02], [0.27, 0.2, 0.06]], 0.009, {c: ROSE, n: 5})
  })
  b.at(8.76, top, 3.05, -PI / 2, () => {
    // thank-you cards, one opened, and a roll of star stickers
    for (let i = 0; i < 5; i++) b.box(0.17, 0.006, 0.12, 0.0, 0.006 + 0.007 * i, 0, {c: i % 2 ? CREAM : '#ffd3dc', ry: 0.04 * (i - 2)})
    b.box(0.16, 0.13, 0.008, -0.24, 0.075, -0.01, {c: '#ffd3dc', rx: -0.2})
    b.box(0.16, 0.13, 0.008, -0.24, 0.075, 0.05, {c: CREAM, rx: 0.2})
    starPlate(b, 0.045, -0.24, 0.08, -0.03, {c: ROSE, rx: -0.2, d: 0.01})
    b.at(0.27, 0.1, 0.02, 0.3, () => {
      b.ring(0.07, 0.028, 0, 0, 0, {c: CREAM, n: 18, m: 6})
      b.box(0.2, 0.015, 0.1, 0, -0.09, 0, {c: DIM})
      for (const s of [-1, 1]) b.box(0.015, 0.12, 0.05, s * 0.0, -0.03, s * 0.05, {c: GOLD})
      b.box(0.055, 0.003, 0.24, 0, -0.075, -0.17, {c: CREAM})
      for (let i = 0; i < 4; i++)
        b.at(0, -0.071, -0.09 - 0.055 * i, 0, () => starPlate(b, 0.022, 0, 0, 0, {c: GIFT[i], rx: -PI / 2, d: 0.004}))
    })
  })
  // Ribbon spools on a brass rod at the south end, with tails that hang over the crew side.
  b.at(8.9, top, 1.72, -PI / 2, () => {
    for (const s of [-1, 1]) {
      b.box(0.035, 0.42, 0.12, s * 0.4, 0.21, 0, {c: GOLD, bevel: 0.01})
      b.ball(0.03, s * 0.4, 0.44, 0, {c: CREAM, detail: 0})
    }
    b.cyl(0.014, 0.84, 0, 0.3, 0, {c: DIM, n: 6, rz: PI / 2})
    for (let i = 0; i < 6; i++) {
      const x = -0.31 + i * 0.124
      b.cyl(0.085 + 0.012 * (i % 3), 0.07, x, 0.3, 0, {c: GIFT[i], n: 14, rz: PI / 2})
      for (const s of [-1, 1]) b.cyl(0.115, 0.008, x + s * 0.04, 0.3, 0, {c: CREAM, n: 14, rz: PI / 2})
      b.bar(
        [[x, 0.21, 0.03], [x + 0.01, 0.1, 0.07], [x - 0.015, 0.03, 0.05 + 0.02 * (i % 2)]],
        0.016,
        {c: mix(GIFT[i], '#ffffff', 0.2), n: 4, seg: 6},
      )
    }
  })
}

function alcoves(b) {
  // Over the hold racks, z 1.3 to 5.3: four lit alcoves, from an envelope to a rocking toy.
  b.at(11.34, Y, 3.3, -PI / 2, () => {
    b.box(4.1, 1.36, 0.05, 0, 2.86, 0.3, {c: PLUM})
    b.box(4.16, 0.08, 0.68, 0, 2.16, 0, {c: GOLD, bevel: 0.02})
    b.box(4.16, 0.16, 0.72, 0, 3.6, 0, {c: [DEEP, TEAL], bevel: 0.04})
    b.box(4.1, 0.03, 0.05, 0, 3.5, -0.3, {c: WARM, glow: true})
    for (let i = 0; i <= 4; i++) b.box(0.1, 1.36, 0.62, -2.02 + i * 1.01, 2.86, 0, {c: i % 4 ? TEAL : GOLD, bevel: 0.02})
    for (const x of [-1.6, 2.02]) b.box(0.08, 2.12, 0.1, x, 1.06, 0.28, {c: DIM}) // the north leg stands in, so the way past the staff door stays wide

    for (let i = 0; i < 4; i++) {
      const x = -1.515 + i * 1.01,
        P = [[-0.455, 0]]
      for (let k = 0; k <= 10; k++) {
        const a = (PI * k) / 10
        P.push([-0.455 * cos(a), 0.0 - 0.3 + 0.3 * sin(a)])
      }
      P.push([0.455, 0])
      b.slab(P, 0.06, x, 3.52, -0.28, {c: [GOLD, DIM]})
      b.cyl(0.13, 0.03, x, 2.16, -0.355, {c: CREAM, n: 16, rx: PI / 2})
    }
    // S, M, L, XL
    for (let j = 0; j < 3; j++) b.box(0.4 - 0.03 * j, 0.03, 0.28, -1.6 + 0.05 * j, 2.215 + 0.032 * j, -0.02, {c: GIFT[j]})
    b.box(0.24, 0.17, 0.012, -1.34, 2.31, -0.1, {c: CREAM, rx: -0.2})
    starPlate(b, 0.04, -1.34, 2.32, -0.115, {c: ROSE, rx: -0.2, d: 0.01})
    b.box(0.9, 0.03, 0.5, -1.515, 2.7, 0.02, {c: DIM})
    for (let i = 0; i < 4; i++) parcel(b, -1.83 + i * 0.21, 2.715, -0.02, 0.15, 0.1 + 0.03 * (i % 2), 0.15, GIFT[(i + 2) % 6])
    parcel(b, -0.72, 2.2, 0, 0.36, 0.26, 0.3, GIFT[2])
    parcel(b, -0.3, 2.2, 0.02, 0.3, 0.36, 0.3, GIFT[0])
    parcel(b, -0.7, 2.46, 0.01, 0.28, 0.2, 0.26, GIFT[1], ROSE)
    parcel(b, 0.5, 2.2, 0, 0.68, 0.56, 0.42, GIFT[3], '#ffcf3a')
    parcel(b, 0.42, 2.76, 0, 0.36, 0.18, 0.3, GIFT[4])
    // XL: a rocking shell-snail with a tag, too big for any box
    b.at(1.515, 2.2, -0.02, 0, () => {
      for (const s of [-1, 1])
        b.bar([[-0.4, 0.12, s * 0.12], [-0.2, 0.03, s * 0.12], [0.2, 0.03, s * 0.12], [0.4, 0.12, s * 0.12]], 0.022, {c: DIM, n: 5})
      b.ball(0.23, -0.06, 0.38, 0, {c: [TEAL, '#2fd6c4'], detail: 1, s: [1.1, 1, 0.7]})
      b.ring(0.13, 0.03, -0.06, 0.38, -0.15, {c: GOLD, n: 14, m: 5})
      b.chamfer(0.6, 0.13, 0.2, 0.02, 0.14, 0, {c: '#ffb45a', r: 0.05})
      b.ball(0.11, 0.32, 0.3, 0, {c: '#ffb45a', detail: 1})
      for (const s of [-1, 1]) {
        b.bar([[0.32, 0.38, s * 0.05], [0.36, 0.52, s * 0.07]], 0.014, {c: '#ffb45a', n: 4})
        b.ball(0.035, 0.36, 0.54, s * 0.07, {c: CREAM, detail: 1})
      }
      b.bar([[-0.08, 0.62, 0], [-0.06, 0.7, -0.03], [0, 0.66, -0.05]], 0.012, {c: ROSE, n: 4})
      b.box(0.12, 0.16, 0.01, 0.02, 0.56, -0.17, {c: CREAM, rz: 0.2})
    })
  })
}

function tryit(b) {
  // Try it here: a round table with a soft rim, a toy out of its box, and the empty box under it.
  b.at(4.95, Y, 5.35, 0, () => {
    b.lathe([[0.3, 0], [0.3, 0.04], [0.08, 0.09], [0.07, 0.62], [0.3, 0.7]], 0, 0, 0, {c: [DEEP, TEAL], n: 14})
    b.lathe([[0.44, 0.7], [0.47, 0.73], [0.44, 0.77], [0.01, 0.77]], 0, 0, 0, {c: GOLD, n: 22})
    b.cyl(0.41, 0.012, 0, 0.776, 0, {c: '#7a5cff', n: 22})
    b.cyl(0.018, 0.95, 0, 1.2, 0.35, {c: GOLD, n: 6})
    b.box(0.86, 0.22, 0.05, 0, 1.62, 0.35, {c: DEEP, bevel: 0.015})
    for (let i = 0; i < 8; i++) b.ball(0.026, 0.445 * cos((i * PI) / 4), 0.735, 0.445 * sin((i * PI) / 4), {c: WARM, glow: true, detail: 0})
    b.lathe(
      [[0.1, 0], [0.13, 0.03], [0.12, 0.05], [0.03, 0.07], [0.03, 0.16], [0.09, 0.22], [0.1, 0.3], [0.05, 0.38], [0.01, 0.4]],
      0.06,
      0.78,
      0.02,
      {c: [ROSE, '#ffb45a'], n: 12},
    )
    for (const s of [-1, 1])
      b.slab([[0, 0], [0.16, 0.1], [0.19, 0.0], [0.05, -0.05]], 0.014, s > 0 ? 0.13 : -0.2, 1.03, 0.02, {c: MINT, ry: s > 0 ? 0 : 0.2})
    eyes(b, 0.06, 1.06, -0.08)
    b.bar([[-0.12, 0.8, -0.16], [-0.2, 0.8, -0.24], [-0.27, 0.8, -0.14]], 0.012, {c: CREAM, n: 4})
    b.ring(0.03, 0.01, -0.28, 0.8, -0.12, {c: GOLD, rx: PI / 2, n: 10, m: 4})
    b.box(0.32, 0.2, 0.26, 0.36, 0.1, 0.26, {c: '#ff8a3a', ry: 0.5})
    b.box(0.3, 0.02, 0.24, 0.36, 0.205, 0.26, {c: '#8f3d1c', ry: 0.5})
    b.box(0.3, 0.02, 0.2, 0.55, 0.24, 0.4, {c: '#ffb45a', ry: 0.5, rx: 0.8})
    for (let i = 0; i < 3; i++) b.cyl(0.72 - 0.02 * i, 0.006, 0, 0.006 + 0.004 * i, 0, {c: ['#4d3c8c', '#5d4a9e', DEEP][i], n: 20})
  })
}
const eyes = (b, x, y, z) => {
  for (const s of [-1, 1]) {
    b.cyl(0.026, 0.012, x + s * 0.036, y, z, {c: CREAM, n: 9, rx: PI / 2})
    b.cyl(0.012, 0.012, x + s * 0.034, y, z - 0.008, {c: INK, n: 7, rx: PI / 2})
  }
}

// ---------- the corner between the door arch and the shop window, x 3.95 to 6.55
function corner(b) {
  b.at(5.25, Y, 0.6, PI, () => {
    // faces north; local x runs east to west
    const W = 2.6
    b.box(W, 3.7, 0.1, 0, 1.85, 0.02, {c: [DEEP, TEAL]})
    b.box(W + 0.06, 0.12, 0.12, 0, 0.06, -0.02, {c: INK})
    b.box(W + 0.1, 0.1, 0.2, 0, 3.7, -0.02, {c: GOLD, bevel: 0.025})
    b.box(W - 0.1, 0.028, 0.04, 0, 3.6, -0.1, {c: WARM, glow: true})
    // buttoned back above the stools
    for (let i = 0; i < 5; i++) {
      const x = -1.04 + i * 0.52
      b.chamfer(0.49, 0.72, 0.1, x, 1.05, -0.07, {c: i % 2 ? '#5a4596' : '#7a5cc8', r: 0.04})
      b.ball(0.022, x, 1.05, -0.135, {c: GOLD, detail: 0})
    }
    b.box(W, 0.07, 0.16, 0, 1.46, -0.06, {c: GOLD, bevel: 0.02})
    b.box(W, 0.07, 0.14, 0, 0.65, -0.05, {c: GOLD, bevel: 0.02})
    // a picture of the road at dusk: hills, the long way home, and one parcel under an arm
    b.at(
      -0.36,
      0.45,
      -0.012,
      0,
      () => {
        b.box(2.1, 1.6, 0.05, 0, 2.5, -0.04, {c: GOLD, bevel: 0.02})
        b.box(1.96, 1.46, 0.02, 0, 2.5, -0.075, {c: '#43256e'})
        b.box(1.96, 0.5, 0.012, 0, 2.35, -0.086, {c: '#b8457e'})
        b.box(1.96, 0.3, 0.012, 0, 2.2, -0.09, {c: '#ff8a5a'})
        b.cyl(0.27, 0.012, 0.42, 2.36, -0.095, {c: WARM, glow: true, n: 20, rx: PI / 2})
        for (const [x, y, r, c] of [[-0.62, 2.0, 0.42, '#5a3a8a'], [0.1, 1.96, 0.36, '#4a2f7a'], [0.68, 1.98, 0.36, '#5a3a8a']])
          b.slab([[-r, -0.2], [-r * 0.55, r * 0.35], [-0.02, r * 0.6], [r * 0.5, r * 0.3], [r, -0.2]], 0.015, x, y + 0.0, -0.105, {c})
        b.box(1.96, 0.24, 0.015, 0, 1.89, -0.115, {c: DEEP})
        b.slab([[-0.16, -0.12], [-0.02, 0.12], [0.04, 0.12], [0.3, -0.12]], 0.012, 0.05, 1.89, -0.125, {c: '#ffd98a'})
        for (let i = 0; i < 9; i++)
          starPlate(b, 0.03 + 0.012 * (i % 3), -0.85 + i * 0.21, 2.86 + 0.12 * sin(i * 2.3) + 0.06, -0.09, {
            c: CREAM,
            glow: i % 2 === 0,
            d: 0.008,
          })
        for (const [x, h, c] of [[-0.44, 0.42, '#2fd6c4'], [-0.2, 0.28, '#ffcf3a']]) {
          b.lathe([[(0.11 * h) / 0.4, 0], [(0.08 * h) / 0.4, h * 0.5], [0.03, h * 0.66]], x, 1.82, -0.14, {c, n: 8, s: [1, 1, 0.4]})
          b.ball((0.075 * h) / 0.4, x, 1.82 + h * 0.78, -0.14, {c: mix(c, '#ffffff', 0.2), detail: 1, s: [1, 1, 0.5]})
        }
        b.box(0.12, 0.09, 0.05, -0.32, 2.0, -0.17, {c: ROSE})
        b.box(0.02, 0.095, 0.052, -0.32, 2.0, -0.17, {c: CREAM})
      },
      0.82,
    )
    {
      const s = -1
      b.bar([[s * 1.2, 2.9, 0], [s * 1.2, 3.0, -0.2], [s * 1.2, 2.86, -0.26]], 0.018, {c: GOLD, n: 5})
      b.ball(0.1, s * 1.2, 2.74, -0.26, {c: WARM, glow: true, detail: 1, s: [1, 1.3, 1]})
      b.lathe([[0.15, 2.76], [0.13, 2.85], [0.05, 2.92]], s * 1.2, 0, -0.26, {c: [DIM, GOLD], n: 10})
    }
  })
  // the inner face of the door arch: brass seams, a run of stars and small lamps, clear of the hull above
  const Z = 0.985,
    at = (a, w) => [(4.45 + w) * cos(a), 0.45 + (3.98 + w) * sin(a)]
  for (const s of [1, -1]) {
    for (const w of [-0.12, 0.62])
      b.bar(
        Array.from({length: 14}, (_, i) => {
          const [x, y] = at(0.05 + i * 0.075, w)
          return [s * x, y, Z]
        }),
        0.032,
        {c: GOLD, n: 5, smooth: false},
      )
    for (let i = 0; i < 7; i++) {
      const [x, y] = at(0.14 + i * 0.14, 0.25)
      if (i % 2) b.ball(0.07, s * x, y, Z, {c: WARM, glow: true, detail: 1, s: [1, 1, 0.6]})
      else {
        starPlate(b, 0.2, s * x, y, Z, {c: [MINT, ROSE, '#ffcf3a', MINT][i / 2], d: 0.04, rz: 0})
        b.ball(0.035, s * x, y, Z + 0.03, {c: CREAM, detail: 0})
      }
    }
  }
}

// The hand-wash stand by the door shows its back to everyone who comes in: scales, a drop and two hands' worth of bubbles.
function washback(b) {
  b.at(-4.4, Y, 0.375, 0, () => {
    b.chamfer(1.62, 0.92, 0.03, 0, 1.03, 0.0, {c: [DEEP, TEAL], r: 0.02})
    b.box(1.62, 0.05, 0.06, 0, 1.47, 0, {c: GOLD, bevel: 0.015})
    b.box(1.62, 0.05, 0.06, 0, 0.59, 0, {c: GOLD, bevel: 0.015})
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 8; i++)
        b.slab(
          [[-0.1, 0.09], [0.1, 0.09], [0.09, -0.02], [0, -0.09], [-0.09, -0.02]],
          0.014,
          -0.72 + i * 0.2 + (j % 2) * 0.04,
          0.72 + j * 0.1,
          -0.02 - 0.003 * (4 - j),
          {c: mix('#1c6f8c', '#2fd6c4', ((i * 3 + j * 5) % 7) / 7)},
        )
    b.cyl(0.24, 0.03, 0, 1.08, -0.045, {c: INK, n: 22, rx: PI / 2})
    b.ring(0.24, 0.022, 0, 1.08, -0.06, {c: GOLD, n: 22, m: 5})
    b.slab(
      [[0, 0.19], [0.05, 0.09], [0.11, -0.03], [0.08, -0.13], [0, -0.17], [-0.08, -0.13], [-0.11, -0.03], [-0.05, 0.09]],
      0.03,
      0,
      1.08,
      -0.07,
      {c: MINT, glow: true},
    )
    for (const [x, y, r] of [
      [-0.55, 1.27, 0.07],
      [-0.4, 1.15, 0.045],
      [-0.64, 1.12, 0.04],
      [0.5, 1.26, 0.06],
      [0.64, 1.14, 0.05],
      [0.38, 1.33, 0.035],
    ]) {
      b.ring(r, 0.012, x, y, -0.05, {c: CREAM, n: 14, m: 4})
      b.ball(r * 0.22, x - r * 0.35, y + r * 0.35, -0.055, {c: CREAM, detail: 0})
    }
  })
}

// ---------- the back of the first toy shelf (x -7.15, z 1.5 to 6.4), which everybody sees on the way in
function fleet(b) {
  b.at(-7.1, Y, 3.92, PI / 2, () => {
    // faces east; local x runs south to north
    const W = 4.86,
      H = 2.5
    b.box(W, H, 0.05, 0, H / 2, 0.0, {c: '#2c1f5c'})
    b.box(W, 0.7, 0.02, 0, 1.15, -0.03, {c: '#8a3f86'})
    b.box(W, 0.4, 0.02, 0, 0.98, -0.04, {c: '#ff8f6a'})
    b.box(W + 0.08, 0.12, 0.14, 0, H, -0.01, {c: GOLD, bevel: 0.03})
    b.box(W + 0.06, 0.1, 0.12, 0, 0.05, -0.02, {c: INK})
    for (const s of [-1, 1]) b.box(0.1, H, 0.14, (s * W) / 2, H / 2, -0.01, {c: GOLD, bevel: 0.03})
    b.box(W - 0.3, 0.026, 0.05, 0, H - 0.12, -0.06, {c: WARM, glow: true})
    b.cyl(0.34, 0.02, 1.5, 1.62, -0.045, {c: '#fff0b8', glow: true, n: 22, rx: PI / 2})
    b.ring(0.42, 0.014, 1.5, 1.62, -0.05, {c: GOLD, n: 26, m: 4})
    for (let i = 0; i < 22; i++)
      starPlate(b, 0.025 + 0.02 * (i % 3), -2.2 + i * 0.205, 1.75 + (0.42 * ((i * 7) % 10)) / 10, -0.04, {
        c: CREAM,
        d: 0.01,
        glow: i % 3 === 0,
      })
    for (let k = 0; k < 4; k++) {
      const P = []
      for (let i = 0; i <= 24; i++) {
        const u = -W / 2 + 0.08 + ((W - 0.16) * i) / 24
        P.push([u, 0.82 - k * 0.2 + 0.05 * sin(u * 3.2 + k * 1.7)])
      }
      b.slab([...P, [W / 2 - 0.08, 0.1], [-W / 2 + 0.08, 0.1]], 0.03, 0, 0, -0.05 - 0.03 * k, {
        c: ['#2fa7b4', '#2389a0', '#1c6f8c', '#175a78'][k],
      })
      b.bar(
        P.map(([x, y]) => [x, y, -0.07 - 0.03 * k]),
        0.014,
        {c: '#b8fff0', n: 4, smooth: false, glow: k === 0},
      )
    }
    // five boats go out; the sixth keeps her lantern lit at the quay
    for (let i = 0; i < 6; i++) {
      const last = i === 5,
        x = last ? 1.95 : -2.0 + i * 0.74,
        y = last ? 0.74 : 0.86 + 0.04 * sin(i * 2),
        s = last ? 1.15 : 0.62 + 0.07 * i,
        c = ['#ff5c8a', '#ffcf3a', '#2fd6c4', '#ff8a3a', '#b88aff', '#b9633a'][i]
      b.slab(
        [[-0.32, 0.1], [0.36, 0.13], [0.24, -0.1], [-0.2, -0.1]].map(p => p.map(v => v * s)),
        0.07,
        x,
        y,
        -0.1,
        {c: [mix(c, INK, 0.3), c]},
      )
      b.box(0.02, 0.62 * s, 0.02, x, y + 0.36 * s, -0.1, {c: DIM})
      if (last) {
        b.ball(0.05, x, y + 0.72 * s, -0.1, {c: WARM, glow: true, detail: 1})
        for (const u of [-0.12, 0.1]) b.cyl(0.03, 0.02, x + u, y + 0.02, -0.145, {c: MINT, glow: true, n: 9, rx: PI / 2})
      } else {
        b.slab(
          [[0.03, 0.1], [0.03, 0.62], [0.3, 0.14]].map(p => p.map(v => v * s)),
          0.02,
          x,
          y,
          -0.1,
          {c: CREAM},
        )
        b.slab(
          [[-0.03, 0.12], [-0.03, 0.54], [-0.2, 0.16]].map(p => p.map(v => v * s)),
          0.02,
          x,
          y,
          -0.1,
          {c},
        )
      }
    }
  })
}

export function buildPickupCounter() {
  addStillModel('Pickup · lane rail', 'props0', rail)
  addStillModel('Pickup · counter things', 'props0', counter)
  addStillModel('Pickup · size alcoves', 'props0', alcoves)
  addStillModel('Pickup · try it table', 'props0', tryit)
  addStillModel('Star Post · seat corner', 'props0', corner)
  addStillModel('Keel · wash stand back', 'props0', washback)
  addStillModel('Keel · the fleet', 'props0', fleet)
  ctx.group('props0')
  const {sign} = ctx
  for (const [x, a] of [[5.435, -PI / 2], [5.665, PI / 2]]) {
    sign('NOW CALLING', x, Y + 2.16, 3.45, 0.78, 0.14, '#17122e', a, '#8ff5d8')
    sign('4471', x, Y + 1.82, 3.45, 0.7, 0.3, '#17122e', a, '#ffe39a')
  }
  ;['S', 'M', 'L', 'XL'].forEach((t, i) => sign(t, 10.965, Y + 2.16, 4.815 - i * 1.01, 0.2, 0.15, '#fff2d4', -PI / 2, '#1b1633'))
  sign('SMALL GUESTS', 8.375, Y + 0.52, 3.55, 0.62, 0.09, '#0d4a54', -PI / 2, '#ffe39a')
  for (const [z, a] of [[5.65, 0], [5.75, PI]])
    sign('TRY IT HERE', 4.95, Y + 1.62, z, 0.8, 0.16, '#1b1633', a, '#ffe39a')
  sign('FIVE WENT OUT. THE SIXTH KEEPS THE LIGHT.', -7.02, Y + 2.3, 3.92, 3.2, 0.15, '#2c1f5c', PI / 2, '#ffe39a')
}
