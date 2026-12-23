// The care court: fronts for First aid and the Calm room, and the meeting star that everyone can find.
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {starPlate} from '../../core/star-plate.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {INK, TEAL, DEEP, CREAM, WARM, GOLD, DIM} from './palette.mjs'
import {addStillModel} from '../../core/place-model.mjs'
const Y = 0.08,
  MINT = '#8ff5d8',
  PEACH = '#ffc08a',
  PLUM = '#4a3a72',
  LILAC = '#7a62a8'
const Z = 7.74,
  H = 5.0

// One front, drawn looking south from the court: x runs west to east, everything stands proud to the north.
function porthole(b, x, y, r, glow, cloth) {
  b.at(x, y, Z + 0.14, PI, () => {
    b.cyl(r, 0.05, 0, 0, -0.02, {c: glow, glow: true, n: 20, rx: PI / 2})
    b.ring(r + 0.03, 0.075, 0, 0, -0.08, {c: GOLD, n: 24, m: 6})
    b.ring(r + 0.13, 0.03, 0, 0, -0.04, {c: DIM, n: 24, m: 5})
    for (let i = 0; i < 8; i++) b.ball(0.03, (r + 0.03) * cos((i * tau) / 8), (r + 0.03) * sin((i * tau) / 8), -0.16, {c: CREAM, detail: 0})
    // two gathered curtains and a rail
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const u = r * (0.95 - 0.2 * i),
          h = Math.sqrt(Math.max(0.02, r * r - u * u * 0.86))
        b.lathe(
          [[0.06 + 0.012 * i, -h * 0.92], [0.045, -h * 0.1], [0.055, h * 0.86]],
          s * u,
          0,
          -0.06,
          {c: mix(cloth, '#ffffff', (i % 2) * 0.16), n: 5},
        )
      }
    b.box(r * 1.7, 0.03, 0.03, 0, r * 0.62, -0.1, {c: GOLD})
  })
}

function front(b, x0, x1, door, A, B, acc, glow, cloth) {
  const w = x1 - x0,
    c = (x0 + x1) / 2,
    dw = 1.62,
    dh = 2.42
  const slab = (u0, u1, y0, y1, z, d, o) => b.box(u1 - u0, y1 - y0, d, (u0 + u1) / 2, Y + (y0 + y1) / 2, Z + z, o)
  for (const [u, v] of [[x0, door - dw / 2], [door + dw / 2, x1]]) {
    slab(u, v, 0, H, 0.07, 0.14, {c: [A, B]})
    slab(u, v, 0, 0.42, 0.13, 0.22, {c: mix(A, '#000000', 0.35), bevel: 0.03})
    slab(u, v, 0.42, 0.48, 0.15, 0.24, {c: GOLD})
    slab(u, v, 1.0, 1.05, 0.15, 0.06, {c: mix(B, '#ffffff', 0.2)})
  }
  slab(door - dw / 2, door + dw / 2, dh, H, 0.07, 0.14, {c: [A, B]})
  // door frame: two posts, a round head with a lit fan, a mat of light
  for (const s of [-1, 1]) {
    b.chamfer(0.17, dh + 0.05, 0.3, door + s * (dw / 2 + 0.02), Y + dh / 2, Z + 0.14, {c: [DIM, GOLD], r: 0.04})
    b.box(0.035, dh - 0.3, 0.03, door + s * (dw / 2 - 0.08), Y + dh / 2, Z + 0.3, {c: acc, glow: true})
    b.ball(0.1, door + s * (dw / 2 + 0.02), Y + dh + 0.08, Z + 0.16, {c: GOLD})
  }
  b.at(door, Y + dh, Z + 0.12, PI, () => {
    b.box(dw + 0.3, 0.12, 0.3, 0, 0.04, -0.04, {c: GOLD, bevel: 0.03})
    for (let i = 0; i < 7; i++) {
      const a = (PI * (i + 0.5)) / 7,
        e = (PI / 14) * 0.86
      b.tri(
        [0.12 * cos(a - e), 0.1 + 0.12 * sin(a - e), -0.08],
        [0.12 * cos(a + e), 0.1 + 0.12 * sin(a + e), -0.08],
        [0.66 * cos(a), 0.1 + 0.66 * sin(a), -0.08],
        {c: i % 2 ? acc : mix(acc, '#ffffff', 0.5), glow: true},
      )
      b.tri(
        [0.12 * cos(a + e), 0.1 + 0.12 * sin(a + e), -0.08],
        [0.12 * cos(a - e), 0.1 + 0.12 * sin(a - e), -0.08],
        [0.66 * cos(a), 0.1 + 0.66 * sin(a), -0.08],
        {c: acc, glow: true},
      )
    }
    b.ring(0.74, 0.06, 0, 0.1, -0.08, {c: GOLD, arc: PI, n: 20, m: 6})
    b.ball(0.13, 0, 0.1, -0.12, {c: GOLD})
  })
  // cornice, frieze of stars, corner posts
  slab(x0 - 0.02, x1 + 0.02, 3.92, 4.04, 0.17, 0.34, {c: GOLD, bevel: 0.03})
  slab(x0, x1, 4.04, H, 0.13, 0.2, {c: mix(A, '#000000', 0.15)})
  slab(x0 - 0.02, x1 + 0.02, H - 0.12, H, 0.18, 0.38, {c: DIM, bevel: 0.03})
  for (let i = 0, n = Math.round(w / 0.62); i < n; i++)
    starPlate(b, i % 2 ? 0.15 : 0.21, x0 + (w * (i + 0.5)) / n, Y + 4.46, Z + 0.25, {c: i % 2 ? acc : GOLD, ry: PI})
  for (const x of [x0 + 0.09, x1 - 0.09]) {
    b.chamfer(0.2, H, 0.32, x, Y + H / 2, Z + 0.14, {c: [mix(A, '#000000', 0.2), B], r: 0.05})
    for (const y of [0.5, 1.05, 3.98]) b.chamfer(0.27, 0.08, 0.38, x, Y + y, Z + 0.15, {c: GOLD, r: 0.02})
  }
}

function rooms(b) {
  front(b, 13.94, 17.9, 15.9, DEEP, TEAL, MINT, '#d8fff0', '#2f9a8c')
  front(b, 17.9, 21.86, 19.9, PLUM, LILAC, PEACH, '#ffd9a0', '#b06a8c')
  porthole(b, 17.32, Y + 1.95, 0.36, '#d8fff0', '#2f9a8c')
  porthole(b, 18.48, Y + 1.95, 0.36, '#ffc98a', '#a35a86')
  porthole(b, 21.25, Y + 1.95, 0.3, '#ffc98a', '#a35a86')
  // first aid drop in a round frame, crescent for the calm room
  b.at(14.52, Y + 1.95, Z + 0.14, PI, () => {
    b.cyl(0.33, 0.06, 0, 0, -0.03, {c: CREAM, n: 18, rx: PI / 2})
    b.ring(0.35, 0.05, 0, 0, -0.05, {c: GOLD, n: 20})
    const P = []
    for (let i = 0; i <= 14; i++) {
      const a = -PI * 0.78 + (PI * 1.56 * i) / 14
      P.push([0.18 * sin(a), -0.07 - 0.18 * cos(a)])
    }
    P.push([0.04, 0.15], [0, 0.25], [-0.04, 0.15])
    b.slab(P.reverse(), 0.05, 0, 0, -0.08, {c: '#17935a', glow: true})
    starPlate(b, 0.09, 0, -0.065, -0.112, {c: CREAM, d: 0.012})
  })
  // lamps on brackets beside each door
  for (const [x, c] of [[14.86, MINT], [16.94, MINT], [18.86, PEACH], [20.94, PEACH]]) {
    b.bar([[x, Y + 2.72, Z + 0.16], [x, Y + 2.86, Z + 0.36], [x, Y + 2.74, Z + 0.46]], 0.025, {c: GOLD, n: 5})
    b.lathe(
      [[0.03, -0.26], [0.11, -0.14], [0.12, 0.02], [0.05, 0.12]],
      x,
      Y + 2.55,
      Z + 0.46,
      {c: [mix(c, '#ffffff', 0.2), '#fff8e6'], n: 7, glow: true},
    )
    b.cyl(0.1, 0.05, x, Y + 2.69, Z + 0.46, {c: GOLD, n: 7, r2: 0.04})
  }
  // inside the doors: a warm floor lamp, a rug and a shelf end that can be seen from the court
  for (const [x, c, k] of [[15.9, '#2f9a8c', MINT], [19.9, '#8a5a9a', PEACH]]) {
    b.cyl(0.62, 0.02, x, Y + 0.03, Z - 1.1, {c, n: 18})
    b.ring(0.6, 0.03, x, Y + 0.04, Z - 1.1, {c: GOLD, rx: PI / 2, n: 20, m: 4})
    b.lathe([[0.02, 0.3], [0.24, 0.1], [0.26, 0], [0.05, -0.04]], x, Y + 2.45, Z - 1.3, {c: k, glow: true, n: 10})
  }
  // west side of First aid, east side of Calm
  b.box(0.08, 2.1, 5.1, 13.96, Y + 4, 5.15, {c: DEEP})
  b.box(7.9, 2.1, 0.1, 17.9, Y + 4, 2.5, {c: DEEP})
}

function meeting(b) {
  b.at(16.9, Y, 12.45, 0, () => {
    // step, flower bed, seat ring with four ways in
    b.lathe([[1.82, 0], [1.82, 0.05], [1.76, 0.09], [0.4, 0.09]], 0, 0, 0, {c: DIM, n: 24})
    b.ring(1.79, 0.02, 0, 0.09, 0, {c: WARM, glow: true, rx: PI / 2, n: 32, m: 4})
    for (let k = 0; k < 4; k++)
      b.at(0, 0, 0, (k * PI) / 2 + PI / 4, () => {
        const n = 5,
          a0 = -0.6,
          at = (r, a) => [r * sin(a), r * cos(a)]
        for (let i = 0; i < n; i++) {
          const a = a0 + (1.2 * (i + 0.5)) / n,
            [x, z] = at(1.42, a)
          b.at(x, 0, z, -a, () => {
            b.chamfer(0.36, 0.34, 0.36, 0, 0.26, 0, {c: [DEEP, TEAL], r: 0.03})
            b.chamfer(0.365, 0.1, 0.44, 0, 0.48, 0.02, {c: i % 2 ? '#1d8f92' : TEAL, r: 0.035})
            b.box(0.36, 0.02, 0.02, 0, 0.16, 0.19, {c: WARM, glow: true})
            b.chamfer(0.36, 0.34, 0.07, 0, 0.72, -0.19, {c: [TEAL, '#4db3b0'], r: 0.02, rx: 0.12})
            b.box(0.37, 0.04, 0.09, 0, 0.9, -0.215, {c: GOLD})
          })
        }
        for (const s of [-1, 1]) {
          const [x, z] = at(1.42, s * 0.66)
          b.chamfer(0.09, 0.62, 0.46, x, 0.38, z, {c: GOLD, r: 0.03, ry: -s * 0.66})
        }
        // planting behind the seats
        for (let i = 0; i < 4; i++) {
          const a = -0.45 + 0.3 * i,
            [x, z] = at(1.02, a)
          b.lathe([[0.17, 0], [0.2, 0.22], [0.15, 0.24]], x, 0.09, z, {c: DIM, n: 7})
          for (let j = 0; j < 3; j++) {
            const q = j * 2.1 + i
            b.bar(
              [[x, 0.3, z], [x + 0.08 * cos(q), 0.6, z + 0.08 * sin(q)], [x + 0.17 * cos(q), 0.78 + 0.06 * j, z + 0.17 * sin(q)]],
              t => 0.035 - 0.025 * t,
              {c: ['#1c6f6a', '#57b98c', '#2f8f7a'][j], n: 4, seg: 4},
            )
          }
          b.ball(0.075, x, 0.92 + 0.05 * (i % 2), z, {c: ['#ffd98a', '#ff8fb0', '#ffd98a', '#8ff5d8'][i], gem: true, s: [1, 1.4, 1]})
        }
      })
    // four slim posts carry a lantern star over the mascot
    for (let k = 0; k < 4; k++) {
      const a = (k * PI) / 2 + PI / 4,
        x = 0.78 * sin(a),
        z = 0.78 * cos(a)
      b.lathe([[0.09, 0.09], [0.05, 0.3], [0.04, 2.6], [0.07, 2.75]], x, 0, z, {c: [DIM, GOLD], n: 8})
      for (const y of [0.5, 1.5, 2.5]) b.ring(0.06, 0.02, x, y, z, {c: CREAM, rx: PI / 2, n: 8, m: 4})
      b.bar([[x, 2.7, z], [x * 0.9, 3.1, z * 0.9], [x * 0.4, 3.4, z * 0.4], [0, 3.5, 0]], 0.035, {c: GOLD, n: 6})
      b.ball(0.07, x, 2.86, z, {c: WARM, glow: true})
    }
    b.ring(1.02, 0.05, 0, 2.95, 0, {c: GOLD, rx: PI / 2, n: 28, m: 6})
    b.lathe([[1.0, 2.9], [1.04, 3.0], [0.96, 3.02]], 0, 0, 0, {c: TEAL, n: 24})
    for (let i = 0; i < 16; i++)
      b.ball(0.035, 1.05 * cos((i * tau) / 16), 2.9, 1.05 * sin((i * tau) / 16), {c: WARM, glow: true, detail: 0})
    for (const ry of [0, PI / 2]) starPlate(b, 0.62, 0, 4.05, 0, {c: WARM, glow: true, d: 0.05, ry})
    starPlate(b, 0.3, 0, 4.05, 0, {c: '#fffdf0', glow: true, d: 0.12, ry: PI / 4})
    b.cyl(0.03, 0.5, 0, 3.62, 0, {c: GOLD, n: 6})
    b.ring(0.5, 0.022, 0, 4.05, 0, {c: GOLD, n: 24, m: 4, ry: PI / 4})
  })
}

// The way into the Pond baths, between the clock tower and the stair: a water line overhead with lilies hanging down from it,
// and the pond wall that you see behind the door, from the court.
function pond(b) {
  const JADE = '#1f7f83',
    LILY = ['#ff8fb0', '#ffc6d8', '#ffe39a']
  b.at(26.58, Y, 10.5, -PI / 2, () => {
    // header, z 9 to 12, facing the court; local x runs north to south
    b.box(3, 1.75, 0.12, 0, 4.72, 0.06, {c: [DEEP, TEAL]})
    b.box(3.02, 0.09, 0.24, 0, 3.82, 0, {c: GOLD, bevel: 0.03})
    b.box(3.02, 0.07, 0.2, 0, 5.5, 0, {c: GOLD, bevel: 0.02})
    b.box(2.9, 0.025, 0.04, 0, 3.76, -0.08, {c: '#7dffe0', glow: true})
    const top = [],
      n = 24
    for (let i = 0; i <= n; i++) {
      const u = -1.46 + (2.92 * i) / n
      top.push([u, 4.62 + 0.1 * sin(u * 4.2) + 0.05 * sin(u * 9)])
    }
    b.slab([[1.46, 3.88], [-1.46, 3.88], ...top], 0.03, 0, 0, -0.03, {c: JADE})
    b.bar(
      top.map(([u, y]) => [u, y, -0.06]),
      0.022,
      {c: '#b8fff0', glow: true, n: 5, smooth: false},
    )
    for (let i = 0; i < 5; i++) {
      const u = -1.15 + i * 0.57,
        y = 4.72 + 0.1 * sin(u * 4.2) + 0.05 * sin(u * 9)
      b.cyl(0.23, 0.025, u, y, -0.13, {c: i % 2 ? '#3fa86a' : '#5cc07a', n: 11})
      if (i % 2 === 0)
        for (let k = 0; k < 7; k++) {
          const a = (k * tau) / 7
          b.slab(
            [[-0.045, 0], [0, 0.19], [0.045, 0]],
            0.015,
            u + 0.05 * cos(a),
            y + 0.03,
            -0.13 + 0.05 * sin(a),
            {c: LILY[(i / 2 + (k % 2)) % 3], ry: a, rx: -0.5},
          )
        }
      if (i % 2 === 0) b.ball(0.05, u, y + 0.08, -0.13, {c: WARM, glow: true, detail: 1})
      const h = [0.5, 0.8, 0.62, 0.9, 0.55][i]
      b.bar([[u, 3.82, -0.05], [u + 0.05, 3.82 - h * 0.5, -0.05], [u - 0.02, 3.82 - h * 0.6, -0.05]], 0.01, {c: '#3fa86a', n: 4, seg: 6})
      if (i !== 1 && i !== 3) b.ball(0.055, u - 0.02, 3.8 - h * 0.66, -0.05, {c: LILY[i % 3], glow: true, gem: true, s: [1, 1.4, 1]})
    }
  })
  b.at(
    26.72,
    Y,
    9.54,
    -PI / 2,
    () => {
      // the back of the first cubicle, z 8.6 to 10.48
      b.box(2.0, 2.16, 0.05, 0, 1.12, 0.0, {c: '#14506a'})
      b.box(2.06, 0.07, 0.1, 0, 2.2, -0.02, {c: GOLD, bevel: 0.02})
      b.box(2.06, 0.12, 0.09, 0, 0.06, -0.02, {c: INK})
      for (let r = 0; r < 5; r++)
        for (let i = 0; i < 8; i++) {
          const x = -0.875 + i * 0.25 + (r % 2 ? 0.125 : 0)
          if (x > 0.95) continue
          b.cyl(0.135, 0.03, x, 0.24 + r * 0.17, -0.035 - 0.004 * (5 - r), {
            c: [JADE, '#2a9d8c', '#1b6f86'][(r * 3 + i) % 3],
            n: 9,
            rx: PI / 2,
          })
        }
      for (let i = 0; i < 6; i++) {
        const x = -0.8 + i * 0.31,
          h = [0.75, 0.5, 0.9, 0.62, 0.82, 0.45][i]
        b.bar([[x, 1.0, -0.05], [x + 0.06, 1.0 + h * 0.5, -0.07], [x - 0.02, 1.0 + h, -0.06]], 0.014, {c: '#5cc07a', n: 5, seg: 8})
        b.lathe(
          [[0.01, -0.09], [0.04, -0.05], [0.045, 0.05], [0.015, 0.1]],
          x - 0.02,
          1.03 + h,
          -0.06,
          {c: i % 2 ? '#ffc08a' : '#ff8fb0', n: 7, glow: i % 2 === 1},
        )
      }
      for (let i = 0; i < 9; i++)
        b.ball(0.022 + 0.014 * (i % 3), -0.75 + 0.19 * i, 1.35 + 0.09 * ((i * 5) % 7), -0.06, {c: '#c8fff4', glow: true, gem: true})
      // a budling peeps over the tiles: a closed bud with one eye and a collar of petals
      b.at(0.42, 1.06, -0.08, 0, () => {
        for (let i = 0; i < 7; i++) {
          const a = -1.5 + i * 0.5
          b.slab([[0, 0], [0.06, 0.1], [0, 0.23], [-0.06, 0.1]], 0.02, 0.05 * sin(a), 0.0, 0.02, {c: LILY[i % 3], rz: -a})
        }
        b.lathe(
          [[0.05, -0.04], [0.13, 0.03], [0.15, 0.12], [0.1, 0.24], [0.03, 0.34], [0, 0.4]],
          0,
          0,
          0,
          {c: ['#ffb45a', '#ffe08a'], n: 9, s: [1, 1, 0.7]},
        )
        b.cyl(0.062, 0.02, 0, 0.13, -0.1, {c: CREAM, n: 14, rx: PI / 2})
        b.cyl(0.03, 0.02, 0.008, 0.13, -0.113, {c: INK, n: 10, rx: PI / 2})
        b.bar([[0, 0.38, 0], [0.05, 0.47, -0.02], [0.12, 0.46, -0.03]], 0.012, {c: '#5cc07a', n: 4})
        b.ball(0.03, 0.13, 0.455, -0.03, {c: '#c8fff4', glow: true, gem: true})
      })
    },
    [0.91, 1, 1],
  )
}

export function buildCareCourt() {
  addStillModel('Care court · way to the Pond', 'props0', pond)
  addStillModel('Care court · fronts', 'props0', rooms)
  addStillModel('Care court · meeting star', 'props0', meeting)
  ctx.group('props0')
  const {sign} = ctx
  sign('THE POND', 26.46, Y + 5.08, 10.5, 1.7, 0.36, '#0a3138', -PI / 2, '#b8fff0')
  sign('FIRST AID', 15.9, Y + 3.62, Z + 0.16, 1.9, 0.34, '#0b5c33', PI, '#eafff0')
  sign('CALM ROOM', 19.9, Y + 3.62, Z + 0.16, 1.9, 0.34, '#2a1d4a', PI, '#ffd9b0')
  for (const [a, x, z] of [[0, 16.9, 11.38], [PI, 16.9, 13.52], [-PI / 2, 15.83, 12.45], [PI / 2, 17.97, 12.45]])
    sign('MEET HERE', x, Y + 2.95, z, 1.15, 0.2, '#1b1633', a, '#ffe39a')
}
