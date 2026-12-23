// The Grin on tour: a painted canvas in relief along the north edge of the Showground, lit from below, with two torn openings
// where the canyon rock shows. And the dressing of the crew's room behind the band: mirrors, headdresses, ropes, a booth.
import {mix, sunlit, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {gatherStillModel, gatherMovingCopies, hourActStrength, BR, BR2, setLandMetal} from '../../motion/merged-models.mjs'
import {TOP} from '../../core/place-model.mjs'
const WARM = '#ffdf9c',
  CREAM = '#fff0cc',
  PLUM = '#2b1140',
  VIO = '#5a2a9c',
  WINE = '#7a1c46',
  RED = '#d2435a',
  PINK = '#ff6fae',
  TEAL = '#35c9bd',
  SEA = '#176a7a',
  GOLD = '#ffc84a',
  INK = '#1a0c28',
  LIME = '#b9f04a'
const Z = 55.44,
  X0 = 17.1,
  X1 = 39.4,
  Y0 = 1.22,
  Y1 = 5.05,
  HOLES = [[23.6, 25], [31.6, 33]]
const disc = (r, q = r, n = 12, a0 = 0) => Array.from({length: n}, (_, i) => [r * cos(a0 + (tau * i) / n), q * sin(a0 + (tau * i) / n)])

// A smile with teeth, w wide.
function smile(b, x, y, z, w, c = INK) {
  const a = Array.from({length: 7}, (_, i) => [w * (i / 6 - 0.5), -0.5 * w * sin((PI * i) / 6) * 0.72])
  b.slab([...a, [w * 0.5, 0.04 * w], [-w * 0.5, 0.04 * w]], 0.03, x, y, z, {c})
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) * w * 0.16
    b.slab([[-w * 0.07, 0], [w * 0.07, 0], [0, -w * 0.17]], 0.02, x + u, y + 0.01, z - 0.025, {c: CREAM})
  }
}

// One player: height h, body width w, head style k.
function player(b, x, h, w, k, c, d) {
  const y = Y0 + 0.62,
    hy = y + h * 0.7,
    r = h * 0.19
  b.slab(
    [[-w * 0.32, 0], [w * 0.32, 0], [w * 0.5, h * 0.1], [w * 0.3, h * 0.55], [-w * 0.3, h * 0.55], [-w * 0.5, h * 0.1]],
    0.12,
    x,
    y,
    -0.12,
    {c: [d, c]},
  )
  for (let i = 0; i < 3; i++) b.slab(disc(0.045, 0.045, 6), 0.03, x, y + h * (0.18 + 0.12 * i), -0.2, {c: GOLD})
  b.slab(
    Array.from({length: 9}, (_, i) => {
      const q = i % 2 ? 0.62 : 1
      return [w * 0.42 * q * cos(PI + (PI * i) / 8), r * 0.75 * q * sin(PI + (PI * i) / 8)]
    }),
    0.05,
    x,
    y + h * 0.57,
    -0.21,
    {c: CREAM},
  )
  for (const s of [-1, 1])
    b.slab(
      [
        [0, 0],
        [s * w * 0.2, -0.05],
        [s * w * (0.62 + 0.1 * (k % 2)), h * (k % 3 ? 0.2 : -0.18)],
        [s * w * (0.5 + 0.1 * (k % 2)), h * (k % 3 ? 0.24 : -0.1)],
      ],
      0.07,
      x + s * w * 0.24,
      y + h * 0.46,
      -0.15,
      {c: mix(c, d, 0.35)},
    )
  b.slab(disc(r * (k === 1 ? 1.35 : 1), r * (k === 2 ? 1.3 : 1), 12), 0.16, x, hy, -0.2, {c: [mix(c, d, 0.2), sunlit(c, 0.25)]})
  if (k === 1) {
    b.slab(disc(r * 0.55, r * 0.55, 10), 0.03, x, hy + 0.06, -0.3, {c: CREAM})
    b.slab(disc(r * 0.24, r * 0.4, 8), 0.03, x, hy + 0.06, -0.325, {c: INK})
  } else
    for (const s of k === 4 ? [-1.1, 0, 1.1] : [-0.8, 0.8]) {
      b.slab(disc(r * 0.25, r * 0.32, 8), 0.03, x + s * r * 0.5, hy + r * 0.22, -0.3, {c: k % 2 ? GOLD : CREAM, glow: k === 4})
      b.slab(disc(r * 0.1, r * 0.2, 6), 0.03, x + s * r * 0.5, hy + r * 0.2, -0.325, {c: INK})
    }
  smile(b, x, hy - r * 0.32, -0.3, r * 1.25)
  if (k === 0)
    for (const s of [-1, 1])
      b.slab(
        [[0, 0], [s * 0.2 * h, 0.05], [s * 0.24 * h, 0.26 * h], [s * 0.13 * h, 0.12 * h]],
        0.1,
        x + s * r * 0.5,
        hy + r * 0.55,
        -0.18,
        {c: [BR2, GOLD]},
      )
  if (k === 1)
    for (const s of [-1, 0, 1])
      (b.slab(
        [[-0.05, 0], [0.05, 0], [0.04 + s * 0.12, 0.24 * h], [s * 0.12 - 0.04, 0.24 * h]],
        0.06,
        x + s * r * 0.7,
        hy + r * 0.75,
        -0.18,
        {c},
      ),
        b.slab(disc(0.075, 0.075, 8), 0.08, x + s * (r * 0.7 + 0.12), hy + r * 0.75 + 0.25 * h, -0.2, {c: PINK}))
  if (k === 2) {
    b.slab([[-r * 1.1, 0], [r * 1.1, 0], [r * 1.1, 0.07], [-r * 1.1, 0.07]], 0.12, x, hy + r * 1.05, -0.2, {c: INK})
    b.slab([[-r * 0.6, 0], [r * 0.6, 0], [r * 0.75, 0.32 * h], [-r * 0.75, 0.32 * h]], 0.12, x, hy + r * 1.12, -0.2, {c: [PLUM, VIO]})
    b.box(r * 1.3, 0.07, 0.03, x, hy + r * 1.4, -0.28, {c: GOLD})
  }
  if (k === 3)
    for (let i = 0; i < 5; i++) {
      const a = PI * (0.15 + 0.175 * i)
      b.slab(
        [[-0.07, 0], [0.07, 0], [0, 0.27 * h]],
        0.05,
        x + r * 0.9 * cos(a),
        hy + r * 0.9 * sin(a),
        -0.17,
        {c: i % 2 ? PINK : GOLD, rz: a - PI / 2},
      )
    }
  if (k === 4)
    b.slab([[-r, 0], [r, 0], [r * 0.3, 0.3 * h], [r * 0.9, 0.46 * h], [-0.1 * r, 0.36 * h]], 0.1, x, hy + r * 0.7, -0.19, {c: [TEAL, LIME]})
}

function wagon(b, x, w, c, d, mouth) {
  const y = Y0 + 0.95,
    h = 1.45
  b.slab(
    [[-w / 2, 0], [w / 2, 0], [w / 2 + 0.1, h * 0.7], [w * 0.3, h], [0, h * 1.12], [-w * 0.3, h], [-w / 2 - 0.1, h * 0.7]],
    0.16,
    x,
    y,
    -0.12,
    {c: [d, c]},
  )
  b.box(w + 0.2, 0.09, 0.1, x, y + h * 0.7, -0.22, {c: GOLD})
  b.box(w + 0.1, 0.09, 0.1, x, y + 0.05, -0.22, {c: GOLD})
  for (const s of [-1, 1]) {
    const X = x + s * w * 0.32
    b.slab(disc(0.4, 0.4, 12), 0.1, X, Y0 + 0.75, -0.24, {c: [BR2, BR]})
    b.slab(disc(0.28, 0.28, 10), 0.03, X, Y0 + 0.75, -0.3, {c: d})
    for (let i = 0; i < 3; i++) b.box(0.6, 0.045, 0.03, X, Y0 + 0.75, -0.32, {c: GOLD, rz: (i * PI) / 3})
    b.slab(disc(0.09, 0.09, 6), 0.04, X, Y0 + 0.75, -0.34, {c: RED})
  }
  if (mouth) {
    b.slab(disc(w * 0.36, 0.5, 14), 0.05, x, y + 0.58, -0.22, {c: RED})
    b.slab(disc(w * 0.31, 0.38, 14), 0.03, x, y + 0.58, -0.25, {c: INK})
    for (let i = 0; i < 7; i++) {
      const u = (i - 3) * w * 0.082,
        q = 0.37 * Math.sqrt(1 - (u / (w * 0.31)) ** 2)
      for (const s of [-1, 1])
        b.slab([[-w * 0.038, 0], [w * 0.038, 0], [0, -s * 0.2]], 0.02, x + u, y + 0.58 + s * q, -0.27, {c: CREAM})
    }
  } else
    for (const s of [-1, 1]) {
      b.slab(
        [[-0.26, 0], [0.26, 0], [0.26, 0.42], [0.13, 0.58], [0, 0.63], [-0.13, 0.58], [-0.26, 0.42]],
        0.04,
        x + s * w * 0.22,
        y + 0.24,
        -0.22,
        {c: GOLD},
      )
      b.slab(
        [[-0.2, 0], [0.2, 0], [0.2, 0.38], [0.1, 0.52], [0, 0.56], [-0.1, 0.52], [-0.2, 0.38]],
        0.03,
        x + s * w * 0.22,
        y + 0.28,
        -0.25,
        {c: [RED, WARM], glow: true},
      )
    }
}

function canvas(b) {
  // local: x is the park's x, front -z is the street
  // backing cloth in sewn strips, a dusk sky; the torn openings stay free
  const cut = x => HOLES.some(([a, c]) => x > a && x < c)
  let i = 0
  for (const [a, c] of [[X0, HOLES[0][0]], [HOLES[0][1], HOLES[1][0]], [HOLES[1][1], X1]]) {
    const n = Math.round((c - a) / 1.65),
      w = (c - a) / n
    for (let k = 0; k < n; k++, i++) {
      const x = a + w * (k + 0.5)
      b.box(w, (Y1 - Y0) * 0.5, 0.05, x, Y0 + (Y1 - Y0) * 0.75, 0, {c: [i % 2 ? '#8d3f8f' : '#7a3788', i % 2 ? '#2a1c68' : '#32206f']})
      b.box(w, (Y1 - Y0) * 0.5, 0.05, x, Y0 + (Y1 - Y0) * 0.25, 0, {c: [i % 2 ? '#ff9a5c' : '#f58a5a', i % 2 ? '#8d3f8f' : '#7a3788']})
      if (k) b.box(0.03, Y1 - Y0, 0.02, x - w / 2, (Y0 + Y1) / 2, -0.035, {c: '#ffd9a8'})
    }
  }
  for (const [a, c] of HOLES) {
    // cloth over and under the tear, curling flaps, stitches that did not hold
    b.box(c - a, Y1 - 3.55, 0.05, (a + c) / 2, (Y1 + 3.55) / 2, 0, {c: ['#3a2370', '#2a1c68']})
    b.box(c - a, 0.32, 0.05, (a + c) / 2, Y0 + 0.16, 0, {c: '#f58a5a'})
    for (let k = 0; k < 5; k++) {
      const u = a + ((c - a) * (k + 0.5)) / 5,
        q = (c - a) / 10
      b.slab([[-q, 0], [q, 0], [(k % 2 ? 0.4 : -0.5) * q, -0.28 - 0.1 * (k % 3)]], 0.03, u, 3.57, -0.04, {c: '#5a3a9c', rx: -0.35})
      b.slab([[-q, 0], [q, 0], [(k % 2 ? -0.4 : 0.5) * q, 0.2 + 0.09 * (k % 2)]], 0.03, u, Y0 + 0.3, -0.04, {c: '#ffb070', rx: 0.3})
    }
    for (const [x, s] of [[a, 1], [c, -1]])
      for (let k = 0; k < 5; k++)
        b.slab(
          [[0, -0.2], [0, 0.2], [s * (0.16 + 0.12 * (k % 2)), 0.04]],
          0.03,
          x,
          Y0 + 0.52 + k * 0.42,
          -0.04,
          {c: k % 2 ? '#a04a94' : '#6a3490'},
        )
  }
  // moon with a smile, far hills, a road
  const MX = 28.3
  b.slab(disc(1.05, 1.05, 20), 0.06, MX, Y0 + 2.72, -0.05, {c: ['#ffb45a', '#ffe9ad'], glow: true})
  smile(b, MX, Y0 + 2.62, -0.1, 1.15, '#8a3a4a')
  for (const s of [-1, 1]) b.slab(disc(0.1, 0.17, 8), 0.03, MX + s * 0.36, Y0 + 3.0, -0.1, {c: '#8a3a4a'})
  for (const [a, c, h0, z, cc] of [
    [17.1, 23.6, 1.35, -0.05, ['#4a2a7a', '#8a4a9a']],
    [25, 31.6, 1.0, -0.05, ['#4a2a7a', '#8a4a9a']],
    [33, 39.4, 1.3, -0.05, ['#4a2a7a', '#8a4a9a']],
    [17.1, 23.6, 0.75, -0.08, ['#134a5a', '#2a9a8c']],
    [25, 31.6, 0.62, -0.08, ['#134a5a', '#2a9a8c']],
    [33, 39.4, 0.8, -0.08, ['#134a5a', '#2a9a8c']],
  ]) {
    const n = 8,
      p = []
    for (let k = 0; k <= n; k++) p.push([a + ((c - a) * k) / n, h0 * (0.72 + 0.28 * sin(k * 1.7 + a))])
    b.slab([[a, 0], [c, 0], ...p.reverse()], 0.04, 0, Y0, z, {c: cc})
  }
  for (let k = 0; k < 12; k++) {
    const x = X0 + 0.8 + ((k * 5.37) % 21.4)
    if (!cut(x) && Math.abs(x - MX) > 1.3)
      b.slab(
        Array.from({length: 8}, (_, q) => [(q % 2 ? 0.05 : 0.14) * cos((q * PI) / 4), (q % 2 ? 0.05 : 0.14) * sin((q * PI) / 4)]),
        0.03,
        x,
        Y0 + 2.6 + ((k * 0.71) % 1.05),
        -0.05,
        {c: GOLD, glow: k % 3 === 0},
      )
  }
  // the troupe, walking west behind their wagons
  wagon(b, 19.1, 2.6, RED, WINE, true)
  player(b, 21.4, 1.75, 0.85, 0, TEAL, SEA)
  player(b, 22.7, 1.3, 0.95, 1, PINK, WINE)
  player(b, 26.0, 1.5, 0.8, 3, GOLD, '#b0562c')
  player(b, 27.4, 1.95, 0.75, 2, '#9a7af0', VIO)
  player(b, 28.9, 1.25, 1.05, 1, LIME, '#2c7a4a')
  player(b, 30.4, 1.7, 0.8, 4, PINK, VIO)
  wagon(b, 34.9, 2.4, '#5a3ab8', PLUM, false)
  player(b, 37.0, 1.6, 0.9, 0, '#ff9a5c', RED)
  player(b, 38.5, 1.85, 0.75, 4, TEAL, SEA)
  // batten and ropes above, a lamp trough below
  b.box(X1 - X0, 0.12, 0.14, (X0 + X1) / 2, Y1 + 0.04, -0.03, {c: [BR2, BR]})
  b.box(X1 - X0, 0.14, 0.2, (X0 + X1) / 2, Y0 - 0.05, -0.1, {c: [BR2, BR]})
  for (let k = 0; k <= 14; k++) {
    const x = X0 + 0.1 + ((X1 - X0 - 0.2) * k) / 14
    b.ring(0.07, 0.018, x, Y1 - 0.02, -0.12, {c: CREAM, n: 8, m: 3})
  }
}

function dressing(b) {
  // south wall, facing the room: boarded foot, three lit mirrors over a long counter
  b.at(30.7, TOP, 43.18, PI, () => {
    // local x runs west
    for (let i = 0; i < 12; i++)
      b.box(0.74, 1.02, 0.05, -4.25 + i * 0.775, 0.53, 0, {c: i % 2 ? ['#4a1f3c', '#7a3450'] : ['#3d1a36', '#6a2c4a']})
    b.box(9.3, 0.08, 0.1, 0, 1.07, -0.02, {c: BR})
    for (let i = 0; i < 12; i++)
      b.box(0.75, 2.62, 0.03, -4.25 + i * 0.775, 2.4, 0.01, {c: i % 2 ? ['#6d3a58', '#a8606a'] : ['#613152', '#96525f']})
    b.box(9.3, 0.1, 0.1, 0, 3.72, -0.02, {c: [BR2, BR]})
    for (let i = 0; i < 10; i++)
      b.slab(
        Array.from({length: 7}, (_, k) => [0.46 * cos(PI + (PI * k) / 6), 0.34 * sin(PI + (PI * k) / 6)]),
        0.05,
        -4.15 + i * 0.92,
        3.66,
        -0.05,
        {c: i % 2 ? [WINE, RED] : [PLUM, VIO]},
      )
    b.box(3.7, 0.07, 0.5, 0.75, 0.78, -0.3, {c: [BR2, '#c98a4a']})
    for (const x of [-1.02, 0.75, 2.52]) b.box(0.08, 0.76, 0.42, x, 0.38, -0.28, {c: BR2})
    for (const x of [-0.45, 0.75, 1.95]) {
      b.box(0.96, 1.2, 0.06, x, 1.75, -0.03, {c: [BR2, BR]})
      b.box(0.76, 1.0, 0.03, x, 1.75, -0.07, {c: ['#5f86a8', '#cfe9f2']})
      b.slab([[-0.3, -0.2], [-0.18, -0.2], [0.18, 0.4], [0.06, 0.4]], 0.01, x, 1.7, -0.09, {c: '#f4fcff'})
      for (let k = 0; k < 4; k++)
        for (const s of [-1, 1]) b.ball(0.045, x + s * 0.43, 1.32 + k * 0.29, -0.08, {c: WARM, glow: true, detail: 0})
      for (const k of [-1, 0, 1]) b.ball(0.045, x + k * 0.24, 2.3, -0.08, {c: WARM, glow: true, detail: 0})
      for (let k = 0; k < 4; k++)
        b.cyl(0.04 + 0.01 * (k % 2), 0.1 + 0.04 * (k % 3), x - 0.3 + k * 0.18, 0.88, -0.36, {c: [PINK, TEAL, GOLD, CREAM][k], n: 6})
      b.cyl(0.2, 0.07, x, 0.5, -0.72, {c: [WINE, RED], n: 10})
      b.lathe([[0.17, 0], [0.05, 0.05], [0.05, 0.46]], x, 0, -0.72, {n: 6, c: BR2})
    }
    // headdresses on hooks: horns, feathers, moon
    b.box(2.2, 0.1, 0.05, 3.55, 2.55, -0.02, {c: BR2})
    for (let i = 0; i < 3; i++)
      b.at(2.8 + i * 0.75, 2.2, -0.14, 0, () => {
        b.ball(0.19, 0, 0, 0, {c: [TEAL, PINK, GOLD][i], s: [1, 0.7, 0.8]})
        b.bar([[0, 0.1, 0], [0, 0.32, 0.1]], 0.02, {c: BR, n: 4})
        if (i === 0)
          for (const s of [-1, 1])
            b.slab([[0, 0], [s * 0.24, 0.06], [s * 0.28, 0.36], [s * 0.15, 0.16]], 0.06, s * 0.1, 0.05, 0, {c: [BR2, GOLD]})
        if (i === 1)
          for (let k = -2; k < 3; k++)
            b.slab([[-0.05, 0], [0.05, 0], [0.02, 0.4]], 0.03, k * 0.07, 0.08, -0.02, {c: k % 2 ? PINK : VIO, rz: -k * 0.3})
        if (i === 2)
          b.slab([[0.0, 0.45], [0.22, 0.3], [0.22, 0.05], [0, -0.08], [0.12, 0.18]], 0.05, -0.08, 0.08, -0.02, {c: CREAM, glow: true})
      })
  })
  // east wall, facing the room: a pin rail with tied ropes and sandbags, painted flats leaning on it
  b.at(35.28, TOP, 47.6, -PI / 2, () => {
    // local x runs along the wall
    for (const y of [1.0, 2.75]) b.box(2.6, 0.13, 0.14, 0, y, -0.03, {c: [BR2, '#b97a42']})
    for (let i = 0; i < 8; i++) {
      const x = -1.12 + i * 0.32
      b.cyl(0.025, 0.34, x, 1.02, -0.12, {c: BR, n: 5})
      b.bar([[x, 1.0, -0.12], [x, 3.5, -0.06]], 0.02, {c: '#d9bd8a', n: 4, smooth: false})
      if (i % 2) b.ring(0.11, 0.028, x, 0.86, -0.13, {c: '#d9bd8a', n: 8, m: 3, s: [0.8, 1.5, 1]})
      else
        b.slab([[-0.12, 0], [0.12, 0], [0.09, 0.3], [-0.09, 0.3]], 0.14, x, 0.02, -0.2, {c: ['#4a3a5a', '#7a6a8a']})
    }
  })
  b.at(35.05, TOP, 50.7, -PI / 2, () => {
    b.slab([[-0.75, 0], [0.75, 0], [0.75, 2.1], [0.4, 2.5], [-0.2, 2.35], [-0.75, 2.7]], 0.05, 0, 0.02, 0, {c: [SEA, TEAL], rx: 0.06})
    b.slab(disc(0.36, 0.36, 14), 0.04, 0.15, 1.6, -0.16, {c: WARM})
    smile(b, 0.15, 1.55, -0.2, 0.4, WINE)
  })
  // quick-change booth: a ring of curtain, one side drawn back
  b.at(34.45, TOP, 45.95, 0, () => {
    for (let i = 0; i < 11; i++) {
      const a = -PI / 2 + 0.55 + (i * (tau - 1.1)) / 10
      b.cyl(0.13, 1.95, 0.62 * cos(a), 1.02, 0.62 * sin(a), {c: i % 2 ? [WINE, RED] : ['#5a1233', '#a82e4c'], n: 5})
    }
    b.ring(0.64, 0.035, 0, 2.03, 0, {c: BR, rx: PI / 2, n: 14, m: 3})
    for (let k = 0; k < 3; k++)
      b.bar([[0.64 * cos((k * tau) / 3), 2.03, 0.64 * sin((k * tau) / 3)], [0, 2.6, 0]], 0.018, {c: BR, n: 3, smooth: false})
    b.ball(0.08, 0, 2.62, 0, {c: GOLD, detail: 0})
  })
  // painted floor mark: a star in a ring with eight places to stand
  b.at(30.4, TOP + 0.02, 47.3, 0, () => {
    b.ring(1.25, 0.03, 0, 0, 0, {c: CREAM, rx: PI / 2, n: 28, m: 3, s: [1, 1, 0.15]})
    b.slab(
      Array.from({length: 10}, (_, i) => {
        const r = i % 2 ? 0.4 : 1.0
        return [r * sin((i * PI) / 5), r * cos((i * PI) / 5)]
      }),
      0.008,
      0,
      0,
      0,
      {c: GOLD, rx: -PI / 2},
    )
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8 + 0.2
      b.box(0.26, 0.008, 0.07, 1.55 * cos(a), 0, 1.55 * sin(a), {c: i % 2 ? PINK : TEAL, ry: a})
      b.box(0.07, 0.008, 0.26, 1.55 * cos(a), 0, 1.55 * sin(a), {c: i % 2 ? PINK : TEAL, ry: a})
    }
  })
  // work light on a stand
  b.at(26.75, TOP, 49.6, 0.6, () => {
    for (let k = 0; k < 3; k++)
      b.bar([[0, 0.5, 0], [0.32 * cos((k * tau) / 3), 0, 0.32 * sin((k * tau) / 3)]], 0.018, {c: INK, n: 3, smooth: false})
    b.bar([[0, 0.4, 0], [0, 1.9, 0]], 0.022, {c: INK, n: 4, smooth: false})
    b.box(0.42, 0.32, 0.12, 0, 2.0, 0, {c: GOLD, bevel: 0.02})
    b.box(0.34, 0.24, 0.02, 0, 2.0, -0.07, {c: CREAM, glow: true})
  })
}

export function buildGrinTourCanvas() {
  setLandMetal('midway')
  gatherStillModel('Showground · the Grin on tour', 'props1', b => b.at(0, TOP, Z, 0, () => canvas(b)))
  gatherStillModel('Backstage · dressing', 'props1', b => dressing(b))
  // lamps in the trough breathe along the cloth, and run on the hour
  gatherMovingCopies(
    'Showground · canvas lamps',
    'props1',
    18,
    b => b.box(0.62, 0.05, 0.1, 0, 0, 0, {c: WARM, glow: true}),
    (o, t, i) => {
      const x = X0 + 0.6 + (i * (X1 - X0 - 1.2)) / 17
      o.position.set(x, TOP + Y0 + 0.06, -(Z - 0.17))
      o.scale.set(1, 1 + 1.4 * Math.max(0, sin(t * (0.8 + hourActStrength(28, Z, 12) * 4) - i * 0.7)), 1)
    },
  )
}
