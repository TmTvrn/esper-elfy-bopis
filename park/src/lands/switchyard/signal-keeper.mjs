// Three lands you know from a postage stamp, by one large shape each: a drop of ink caught on a paper moon (Ink Arcade), a game
// piece as tall as the room that leans over the table to throw (Game Night), a signal keeper with folded arms over the turntable
// (the Switchyard). And upstairs in the Collectors' Quarter, a collectible that has outgrown its box. Also the type cabinet behind the press, and the three plants to remember. Places stand in plan_north.py.
import * as T from 'three'
import {ctx} from '../../core/scene-context.mjs'
import {define, mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {hero, lean} from '../../core/lean-builder-flat.mjs'
import {LANDS} from '../../core/lands.mjs'
const PAPER = '#fbeccb',
  PAPER2 = '#d9ba86',
  RED = '#d8362c',
  RED2 = '#7a1a26',
  TEAL = '#1f8f8c',
  NAVY = '#1c1f4a',
  INK = '#10143c',
  BLUE = '#2a35b8',
  CREAM = '#fff3d8',
  GOLD = '#ffc936',
  [STEEL, STEEL2] = LANDS.yard.metal,
  WOOD = '#a8683c',
  WOOD2 = '#6a3a28'
const star = (r, k = 0.46, n = 5) =>
  Array.from({length: n * 2}, (_, i) => {
    const t = PI / 2 + (i * PI) / n,
      q = i % 2 ? r * k : r
    return [q * cos(t), q * sin(t)]
  })

// ---------- Ink Arcade: the drop at the moment it lands, before a moon of paper. Faces the street and the room.
function drop(b) {
  const Y = 3.85,
    R = 1.3
  b.at(17.75, 0, 60.9, -PI / 2, () => {
    b.cyl(R, 0.05, 0, Y, 0, {c: [PAPER2, PAPER], n: 28, rx: PI / 2})
    b.ring(R, 0.05, 0, Y, 0, {c: [RED2, RED], n: 28, m: 5})
    for (const s of [-1, 1])
      b.bar([[s * 0.8, Y + 1.02, 0], [s * 0.8, 7.95, 0]], 0.016, {c: RED, n: 4, smooth: false})
    const TOP = [
      [0.001, -0.5],
      [0.24, -0.46],
      [0.42, -0.31],
      [0.5, -0.08],
      [0.45, 0.16],
      [0.29, 0.42],
      [0.13, 0.7],
      [0.045, 0.93],
      [0.012, 1.12],
    ]
    b.lathe(
      TOP.map(([r, h]) => [r * 0.86, h * 0.82]),
      0,
      Y + 0.46,
      0,
      {c: [INK, BLUE], n: 16},
    )
    // the crown it throws up, and the pool below
    const base = Y - 0.98
    b.lathe([[0.001, -0.1], [0.62, -0.08], [0.8, 0], [0.6, 0.06], [0.001, 0.05]], 0, base, 0, {c: [INK, BLUE], n: 18})
    b.lathe(
      [[0.56, 0], [0.5, 0.14], [0.56, 0.3], [0.68, 0.4], [0.63, 0.41], [0.5, 0.3], [0.44, 0.14], [0.5, 0]],
      0,
      base,
      0,
      {c: [INK, BLUE], n: 18},
    )
    b.around(
      9,
      i => {
        const h = 0.46 + 0.16 * (i % 3 === 0) + 0.07 * (i % 2)
        b.bar(
          [[0, base + 0.3, -0.56], [0, base + h, -0.72], [0, base + h + 0.12, -0.79]],
          t => 0.07 * (1 - t * 0.6),
          {c: BLUE, n: 5, seg: 4},
        )
        b.ball(0.075 + 0.02 * (i % 2), 0, base + h + 0.2 + 0.05 * (i % 3), -0.84, {c: BLUE, detail: 1})
      },
      0.2,
    )
    for (const s of [-1, 1]) {
      // light on the drop, and what it has spattered on the moon
      b.bar(
        [[s * -0.17, Y + 0.8, s * 0.24], [s * -0.27, Y + 0.6, s * 0.3], [s * -0.28, Y + 0.4, s * 0.32]],
        t => 0.045 * sin(PI * (0.12 + 0.76 * t)),
        {c: CREAM, n: 5, seg: 8},
      )
      b.ball(0.04, s * -0.22, Y + 0.25, s * 0.33, {c: CREAM, detail: 1})
      for (const [x, y, r] of [
        [0.86, 0.35, 0.09],
        [-0.92, 0.12, 0.07],
        [0.72, 0.74, 0.06],
        [-0.7, 0.72, 0.1],
        [-0.98, -0.28, 0.05],
        [1.02, -0.12, 0.06],
      ])
        b.cyl(r, 0.03, s * x, Y + y, s * 0.035, {c: BLUE, n: 10, rx: PI / 2})
      for (const [x, y, q] of [[0.86, 0.35, 0.4], [-0.7, 0.72, 2.3]])
        b.box(0.17, 0.035, 0.03, s * (x + 0.14 * cos(q)), Y + y + 0.14 * sin(q), s * 0.035, {c: BLUE, rz: s * q})
    }
    // the way out hangs below the moon, where nothing stands before it
    b.box(2.3, 0.34, 0.05, 0, 2.36, 0, {c: '#1c2a78'})
    for (const s of [-1, 1]) {
      b.box(2.36, 0.035, 0.07, 0, 2.36 + s * 0.17, 0, {c: RED})
      b.bar([[s * 0.6, 2.5, 0], [s * 0.6, 2.72, 0]], 0.014, {c: RED, n: 4})
      b.slab(star(0.11), 0.02, s * 0.85, 2.36, -0.03, {c: CREAM})
    }
    b.slab(star(0.13), 0.02, 0, 2.36, -0.03, {c: RED})
  })
  ctx.sign('To the Switchyard', 17.785, 2.36, 60.9, 2.1, 0.28, '#1c2a78', PI / 2, CREAM)
}

// ---------- Behind the press: the type cabinet, big wooden type standing on it, and the rollers on their rail.
function typeCabinet(b) {
  b.at(22.75, 0.08, 59.6, -PI / 2, () => {
    // front looks west into the room; u runs south
    const W = 2.9
    b.box(W, 0.1, 0.34, 0, 0.06, -0.18, {c: '#2a1830'})
    b.chamfer(W, 1.16, 0.36, 0, 0.69, -0.18, {c: [WOOD2, WOOD], r: 0.02})
    b.box(W + 0.08, 0.05, 0.42, 0, 1.29, -0.2, {c: [PAPER2, '#e0a868']})
    // five columns of flat type drawers, one left open
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 6; j++) {
        const x = (i - 2) * 0.565,
          y = 0.21 + j * 0.19,
          o = i === 3 && j === 4 ? 0.2 : 0
        b.box(0.52, 0.155, 0.05 + o, x, y, -0.375 - o / 2, {
          c: [mix(WOOD, '#3a1a20', 0.25), mix(WOOD, '#ffcf8a', 0.18 + 0.1 * ((i + j) % 2))],
        })
        b.box(0.17, 0.07, 0.012, x - 0.1, y + 0.005, -0.405 - o, {c: CREAM})
        b.box(0.08, 0.04, 0.03, x + 0.13, y, -0.415 - o, {c: LANDS.paper.metal[0]})
        if (o) for (let k = 0; k < 6; k++) b.box(0.05, 0.05, 0.12, x - 0.2 + k * 0.08, y + 0.09, -0.45, {c: [RED, TEAL, PAPER2][k % 3]})
      }
    // wooden type as tall as an arm, printing faces out, still wet with colour
    const glyph = [
      (x, y, c) => b.slab(star(0.17), 0.05, x, y, -0.3, {c}),
      (x, y, c) => {
        for (let k = 0; k < 3; k++)
          b.bar(
            [-0.15, -0.05, 0.05, 0.15].map(u => [x + u, y - 0.1 + k * 0.1 + 0.035 * sin(u * 22), -0.3]),
            0.022,
            {c, n: 4, smooth: false},
          )
      },
      (x, y, c) =>
        b.slab(
          [[0, 0.2], [0.07, 0.05], [0.12, -0.05], [0.08, -0.15], [0, -0.18], [-0.08, -0.15], [-0.12, -0.05], [-0.07, 0.05]],
          0.05,
          x,
          y,
          -0.3,
          {c},
        ),
      (x, y, c) => {
        b.ring(0.13, 0.03, x, y, -0.3, {c, n: 14, m: 4})
        b.ball(0.045, x, y, -0.3, {c, detail: 1})
      },
      (x, y, c) =>
        b.slab(
          [[-0.02, 0.19], [0.12, 0.19], [0.04, 0.03], [0.13, 0.03], [-0.07, -0.19], [-0.01, -0.02], [-0.11, -0.02]],
          0.05,
          x,
          y,
          -0.3,
          {c},
        ),
      (x, y, c) => {
        for (const s of [-1, 1])
          b.slab([[0, s * 0.02], [0.14, s * 0.02], [0.07, s * 0.17], [-0.07, s * 0.17], [-0.14, s * 0.02]], 0.05, x, y, -0.3, {c})
      },
    ]
    const inks = [RED, TEAL, NAVY, '#e0912c', RED, TEAL]
    let x = -1.36
    glyph.forEach((g, i) => {
      const w = [0.46, 0.44, 0.36, 0.42, 0.38, 0.4][i],
        h = [0.5, 0.44, 0.54, 0.42, 0.5, 0.46][i]
      x += w / 2
      b.chamfer(w, h, 0.2, x, 1.32 + h / 2, -0.17, {c: [WOOD, '#e8b878'], r: 0.02})
      g(x, 1.32 + h / 2, inks[i])
      x += w / 2 + 0.05
    })
    // rail with rollers, over the mops at the north end
    b.bar([[-2.3, 2.15, -0.12], [-1.5, 2.15, -0.12]], 0.022, {c: LANDS.paper.metal[0], n: 5})
    for (let i = 0; i < 3; i++) {
      const u = -2.2 + i * 0.3,
        c = inks[i]
      b.bar([[u, 2.15, -0.13], [u, 1.86, -0.15]], 0.02, {c: WOOD, n: 5})
      b.bar(
        [[u - 0.1, 1.74, -0.15], [u - 0.1, 1.86, -0.15], [u + 0.1, 1.86, -0.15], [u + 0.1, 1.74, -0.15]],
        0.01,
        {c: STEEL, n: 4, smooth: false},
      )
      b.cyl(0.05, 0.18, u, 1.73, -0.15, {c, n: 9, rz: PI / 2})
    }
  })
}
// ---------- Game Night: the big piece. It has waited long enough and leans in to throw.
const PIECE = (() => {
  const h = [
      [0.27, 0],
      [0.68, 0],
      [0.72, 0.12],
      [0.52, 1.35],
      [0.55, 1.62],
      [1.02, 1.78],
      [1.14, 2.0],
      [1.1, 2.26],
      [0.92, 2.42],
      [0.5, 2.6],
      [0.36, 2.76],
    ],
    head = Array.from({length: 9}, (_, i) => {
      const t = -1.02 + (i * (PI / 2 + 1.02)) / 8
      return [0.52 * cos(t), 3.24 + 0.52 * sin(t)]
    })
  const r = [...h, ...head]
  return [
    [0, 0.72],
    ...r,
    ...r.slice(0, -1).reverse()
      .map(([x, y]) => [-x, y]),
  ]
})()

function piece(b) {
  b.at(2.62, 0.08, 78.75, -1.2, () => {
    const A = 0.15,
      K = 1.09,
      P = (x, y, d) => [x * K, y * K * cos(A) - d * sin(A), -(y * K * sin(A) + d * cos(A))],
      W = '#a2d236',
      EDGE = '#24501e'
    b.slab(
      PIECE.map(([x, y]) => [x * K, y * K]),
      0.5,
      0,
      0,
      0,
      {c: [mix(W, '#5a1a4a', 0.3), W], rx: A, bevel: 0.03},
    )
    const inner = PIECE.map(([x, y]) => {
      const cy = y < 2.7 ? 1.62 : 3.24,
        cx = 0
      return [(cx + (x - cx) * 0.88) * K, (cy + (y - cy) * (y < 2.7 ? 0.95 : 0.86)) * K]
    })
    b.slab(inner, 0.6, 0, 0, 0, {c: ['#a4d832', '#e6ff7a'], rx: A})
    for (const s of [-1, 1]) b.chamfer(0.5, 0.1, 0.62, s * 0.52, 0.04, 0, {c: [W, '#c9f04a'], r: 0.03})
    // two eyes on the table, one brow up
    for (const s of [-1, 1]) {
      b.ball(0.085, ...P(s * 0.17, 3.2, 0.33), {c: '#2a0f3d', detail: 1, s: [1, 1.35, 0.5]})
      b.ball(0.026, ...P(s * 0.17 - 0.03, 3.25, 0.375), {c: CREAM, detail: 0})
      b.bar([P(s * 0.17 - 0.1, 3.38 + (s > 0 ? 0.05 : 0), 0.33), P(s * 0.17 + 0.1, 3.38 + (s > 0 ? 0.09 : -0.02), 0.33)], 0.022, {
        c: EDGE,
        n: 4,
      })
    }
    b.ball(0.07, ...P(0, 3.47, 0.33), {c: '#2a0f3d', detail: 1, s: [1.3, 1, 0.5]})
    b.ball(0.022, ...P(-0.03, 3.5, 0.37), {c: CREAM, detail: 0}) // and a third, for the rules
    b.bar([P(-0.13, 2.99, 0.32), P(0, 2.95, 0.33), P(0.14, 3.01, 0.32)], 0.018, {c: EDGE, n: 4})
    // the throwing arm, and a die on the flat of the hand
    const [sx, sy, sz] = P(-0.72, 2.12, 0.2)
    b.bar(
      [[sx, sy, sz], [sx + 0.04, sy + 0.02, sz - 0.32], [sx + 0.1, sy + 0.16, sz - 0.6]],
      t => 0.24 - 0.07 * t,
      {c: ['#8cc428', '#d2f552'], n: 8, seg: 8},
    )
    b.cyl(0.24, 0.09, sx + 0.11, sy + 0.26, sz - 0.66, {c: '#d2f552', n: 10})
    b.at(sx + 0.11, sy + 0.54, sz - 0.66, 0.5, () => {
      b.chamfer(0.44, 0.44, 0.44, 0, 0, 0, {c: ['#c8c0f0', '#ffffff'], r: 0.05})
      for (const [u, v] of [[-0.11, -0.11], [0.11, 0.11], [0, 0], [-0.11, 0.11], [0.11, -0.11]])
        for (const s of [-1, 1]) b.cyl(0.036, 0.01, u, v, s * 0.223, {c: '#c2277a', n: 8, rx: PI / 2})
      for (const s of [-1, 1]) for (const u of [-0.1, 0.1]) b.cyl(0.036, 0.01, s * 0.223, u, u, {c: '#c2277a', n: 8, rz: PI / 2})
    })
  })
}
// ---------- Collectors' Quarter: too big for the box. By the spring it has burst through the lid and wears it as a hat; at the Sky
// Gate its twin still holds the lid overhead. Eyes on three sides, so it looks down every street.
const [PEARL, PEARL2] = LANDS.collect.metal,
  [RUBY, RUBY2] = LANDS.collect.seat,
  BOX = '#17493a',
  SKIN = '#ffb796',
  SKIN2 = '#dc6470',
  BELLY = '#ffe2b8'

function outgrown(b, x, z, ang, out, k = 1) {
  b.at(
    x,
    6.0,
    z,
    ang,
    () => {
      const H = out ? 1.72 : 1.62,
        W = 1.5,
        D = 1.0,
        hy = out ? 2.42 : 1.92
      // plinth, back, sides with a round hole, and pearl posts
      b.chamfer(W + 0.24, 0.2, D + 0.24, 0, 0.1, 0, {c: [RUBY2, RUBY], r: 0.04})
      b.box(W + 0.1, 0.05, D + 0.1, 0, 0.22, 0, {c: PEARL})
      b.box(W - 0.1, H - 0.24, 0.06, 0, 0.24 + (H - 0.24) / 2, D / 2 - 0.05, {c: [mix(BOX, '#000000', 0.4), BOX]})
      for (const s of [-1, 1]) {
        b.box(0.06, H - 0.24, D - 0.1, s * (W / 2 - 0.05), 0.24 + (H - 0.24) / 2, 0, {c: [BOX, '#3b8a62']})
        for (const d of [-1, 1])
          b.chamfer(0.13, H - 0.2, 0.13, s * (W / 2 - 0.03), 0.24 + (H - 0.2) / 2, d * (D / 2 - 0.03), {c: [PEARL2, PEARL], r: 0.02})
        b.ring(0.27, 0.05, s * (W / 2 + 0.0), 1.2, 0, {c: PEARL, n: 14, m: 4, ry: PI / 2})
        for (const d of [-1, 1])
          b.ball(0.095, s * (W / 2 - 0.03), H + 0.1, d * (D / 2 - 0.03), {c: [RUBY, '#ff9db0'], gem: true, glow: true})
        // torn flaps of the lid seal
        b.box(0.05, 0.1, D - 0.16, s * (W / 2 - 0.03), H, 0, {c: PEARL})
      }
      for (const d of [-1, 1]) b.box(W - 0.1, 0.1, 0.06, 0, H, d * (D / 2 - 0.03), {c: PEARL})
      // the window: an arch in a card front, with the belly pressing out of it
      const w = W / 2 - 0.1,
        front = [
          [-w, 0.24],
          [-0.52, 0.24],
          [-0.52, 1.0],
          ...Array.from({length: 9}, (_, i) => {
            const t = PI - (i * PI) / 8
            return [0.52 * cos(t), 1.0 + 0.5 * sin(t)]
          }),
          [0.52, 0.24],
          [w, 0.24],
          [w, H - 0.03],
          [-w, H - 0.03],
        ]
      b.slab(front, 0.06, 0, 0, -D / 2 + 0.03, {c: [BOX, '#4a9c62']})
      b.bar(
        [
          [-0.52, 0.26, -D / 2 - 0.01],
          [-0.52, 1.0, -D / 2 - 0.01],
          ...Array.from({length: 7}, (_, i) => {
            const t = PI - ((i + 1) * PI) / 8
            return [0.52 * cos(t), 1.0 + 0.5 * sin(t), -D / 2 - 0.01]
          }),
          [0.52, 1.0, -D / 2 - 0.01],
          [0.52, 0.26, -D / 2 - 0.01],
        ],
        0.035,
        {c: PEARL, n: 4, smooth: false},
      )
      b.ball(0.64, 0, 0.92, -0.12, {c: [SKIN2, SKIN], detail: 1, s: [0.96, 1.06, 0.92]})
      b.ball(0.4, 0, 0.88, -0.46, {c: [mix(BELLY, SKIN2, 0.25), BELLY], detail: 2, s: [1, 1.2, 0.72]})
      // four ruby stones down the front, the mark of the set
      for (let i = 0; i < 4; i++)
        b.ball(0.075 - 0.008 * i, 0, 1.2 - i * 0.19, -0.725 - 0.03 * sin((PI * (i + 0.6)) / 4), {c: RUBY, gem: true, s: [1, 1.15, 0.5]})
      // the box is lit from inside: a warm seam behind the window frame and one along the rim, under the chin
      b.bar(
        [
          [-0.475, 0.28, -D / 2 - 0.03],
          [-0.475, 1.0, -D / 2 - 0.03],
          ...Array.from({length: 7}, (_, i) => {
            const t = PI - ((i + 1) * PI) / 8
            return [0.475 * cos(t), 1.0 + 0.455 * sin(t), -D / 2 - 0.03]
          }),
          [0.475, 1.0, -D / 2 - 0.03],
          [0.475, 0.28, -D / 2 - 0.03],
        ],
        0.02,
        {c: ['#ffb04a', '#ffe9b0'], n: 4, smooth: false, glow: true},
      )
      b.bar([[-0.62, H + 0.075, -D / 2 + 0.06], [0.62, H + 0.075, -D / 2 + 0.06]], 0.024, {c: '#ffdf9a', n: 4, glow: true})
      // two feet have found their own way out
      for (const s of [-1, 1]) {
        b.ball(0.2, s * 0.3, 0.35, -0.66, {c: [SKIN2, SKIN], detail: 1, s: [1, 0.72, 1.35]})
        for (let i = -1; i < 2; i++) b.ball(0.066, s * 0.3 + i * 0.11, 0.34, -0.91, {c: BELLY, detail: 1})
      }
      // neck and head: wide, soft, with cheeks that catch on the rim
      b.lathe([[0.6, H - 0.32], [0.58, H + 0.02], [0.5, hy - 0.3]], 0, 0, 0, {c: [SKIN2, SKIN], n: 14})
      b.ball(0.62, 0, hy, -0.02, {c: [SKIN2, SKIN], detail: 2, s: [1.1, 0.86, 0.88]})
      // three eyes: a great one in front and one that looks round each corner
      const eye = (x, y, z, e, ang) =>
        b.at(x, y, z, ang, () => {
          b.ball(0.3 * e, 0, 0, 0, {c: '#fff6e2', detail: e < 1 ? 1 : 2, s: [1, 1.08, 0.62]})
          b.ball(0.17 * e, 0, -0.01, -0.15 * e, {c: '#2a1230', detail: e < 1 ? 0 : 1, s: [1, 1.2, 0.42]})
          b.ball(0.05 * e, -0.06 * e, 0.09 * e, -0.225 * e, {c: '#ffffff', detail: 0})
        })
      eye(0, hy + 0.12, -0.46, 1, 0)
      for (const s of [-1, 1]) {
        eye(s * 0.54, hy + 0.1, -0.27, 0.7, -s * 0.85)
        b.ball(0.13, s * 0.37, hy - 0.24, -0.44, {c: '#ff6f7d', detail: 0, s: [1, 0.65, 0.5]})
      }
      // a grin of relief, or a mouth pressed tight with the effort
      if (out) {
        b.slab(
          Array.from({length: 9}, (_, i) => {
            const t = PI + (i * PI) / 8
            return [0.25 * cos(t), 0.2 * sin(t)]
          }),
          0.05,
          0,
          hy - 0.16,
          -0.54,
          {c: '#5a1433', rx: -0.18},
        )
        b.ball(0.1, 0.03, hy - 0.31, -0.52, {c: '#ff7f92', detail: 1, s: [1.1, 0.55, 0.5]})
      } else
        b.bar(
          [[-0.17, hy - 0.24, -0.52], [-0.06, hy - 0.19, -0.56], [0.06, hy - 0.24, -0.56], [0.17, hy - 0.19, -0.52]],
          0.026,
          {c: '#5a1433', n: 4},
        )
      // arms: one waves and one leans out, or both hold the lid up
      const hand = (x, y, z, up) => {
        b.ball(0.165, x, y, z, {c: SKIN, detail: 1})
        for (let i = -1; i < 2; i++)
          b.bar(
            [[x + i * 0.06, y + up * 0.08, z], [x + i * 0.15, y + up * 0.31, z - 0.02]],
            t => 0.062 - 0.008 * t,
            {c: [SKIN, BELLY], n: 5, seg: 2},
          )
      }
      const arm = (p, c = [SKIN2, SKIN]) => b.bar(p, t => 0.15 - 0.03 * t, {c, n: 7, seg: 8})
      if (out) {
        arm([[0.6, 1.2, 0], [1.0, 1.26, -0.04], [1.22, 1.6, -0.08], [1.2, 2.15, -0.1]])
        hand(1.2, 2.28, -0.1, 1)
        arm([[-0.6, 1.2, 0], [-1.0, 1.2, -0.04], [-1.24, 1.44, -0.1], [-1.3, 1.9, -0.14]])
        hand(-1.31, 2.0, -0.14, 1)
      } else
        for (const s of [-1, 1]) {
          arm([[s * 0.6, 1.2, 0], [s * 1.0, 1.3, -0.02], [s * 1.12, 1.85, -0.03], [s * 0.86, 2.38, -0.04]])
          b.ball(0.17, s * 0.84, 2.42, -0.04, {c: SKIN, detail: 1})
          for (let i = -1; i < 2; i++)
            b.bar([[s * 0.86 + i * 0.09, 2.42, -0.12], [s * 0.86 + i * 0.1, 2.5, -0.62]], 0.05, {c: [SKIN, BELLY], n: 5})
        }
      // the lid
      const ly = out ? hy + 0.6 : 2.56,
        tilt = out ? -0.2 : 0.07
      b.at(out ? 0.06 : 0, ly, 0, 0, () => {
        const cs = cos(tilt),
          sn = sin(tilt),
          P = (u, v) => [u * cs - v * sn, u * sn + v * cs]
        const part = (w, h, d, v, c, r = 0.03) => {
          const [px, py] = P(0, v)
          b.chamfer(w, h, d, px, py, 0, {c, r, rz: tilt})
        }
        part(W + 0.12, 0.14, D + 0.12, 0, [PEARL2, PEARL])
        part(W + 0.06, 0.1, D + 0.06, 0.11, [RUBY2, RUBY])
        part(W - 0.04, 0.13, D - 0.04, 0.21, [PEARL, '#f4f7ea'], 0.05)
        part(W - 0.55, 0.12, D - 0.4, 0.33, [PEARL2, PEARL], 0.05)
        const [kx, ky] = P(0, 0.48)
        b.ball(0.14, kx, ky, 0, {c: [RUBY, '#ff9db0'], gem: true, glow: true})
      })
      // a small star plate instead of a name
      b.cyl(0.13, 0.03, 0, 0.13, -(D / 2 + 0.13), {c: PEARL, n: 10, rx: PI / 2})
      b.slab(star(0.1), 0.02, 0, 0.13, -(D / 2 + 0.155), {c: RUBY})
    },
    k,
  )
}
// ---------- The Switchyard: the keeper hangs from the roof truss over the turntable, arms folded until the way is clear. Two faces.
const DROP = 0.3

// The great signal plate he stands before: enamel on both faces, one orange ring, cut straight over the engine, with a lit sill. It passes through his middle.
function plate(b) {
  b.at(12.7, -DROP, 67, -0.38, () => {
    const y = 3.85,
      R = 1.72,
      F = 2.74,
      arc = (r, n) => {
        const h = Math.asin((F - y) / r)
        return Array.from({length: n + 1}, (_, i) => {
          const a = h + ((PI - 2 * h) * i) / n
          return [r * cos(a), y + r * sin(a)]
        })
      },
      flat = (r, n) => arc(r, n).map(p => [p[0], p[1], 0]),
      w = 2 * Math.sqrt(R * R - (F - y) ** 2)
    b.slab(arc(R, 28), 0.07, 0, 0, 0, {c: ['#ffe9bd', '#c4ab7c'], glow: true})
    b.bar(flat(1.5, 26), 0.085, {c: LANDS.yard.seat[0], n: 4, seg: 26})
    b.bar(flat(R, 28), 0.055, {c: [STEEL2, STEEL], n: 4, seg: 28})
    b.box(w + 0.12, 0.1, 0.26, 0, F, 0, {c: [STEEL2, STEEL]})
    for (const f of [-1, 1]) b.box(w - 0.1, 0.035, 0.05, 0, F + 0.06, f * 0.1, {c: '#ffe39a', glow: true})
  })
}

function keeper(b) {
  b.at(12.7, -DROP, 67, -0.38, () => {
    b.box(3.0, 0.14, 0.3, 0, 5.1 + DROP, 0, {c: [STEEL2, STEEL]})
    for (const s of [-1, 1])
      b.bar([[s * 0.42, 5.05 + DROP, 0], [s * 0.42, 4.3, 0]], 0.05, {c: [STEEL2, STEEL], n: 6})
    b.chamfer(1.25, 1.45, 0.66, 0, 3.62, 0, {c: [mix(NAVY, '#000000', 0.3), '#4a4fae'], r: 0.1, top: [1.25, 1]})
    b.box(0.12, 1.3, 0.7, 0, 3.62, 0, {c: GOLD})
    // head: two lamps under a flat cap
    b.chamfer(1.12, 0.5, 0.56, 0, 4.56, 0, {c: [NAVY, '#3a3f92'], r: 0.08})
    b.cyl(0.6, 0.09, 0, 4.85, 0, {c: [RED2, RED], n: 14, s: [1, 1, 0.72]})
    b.cyl(0.44, 0.17, 0, 4.96, 0, {c: RED, n: 14, s: [1, 1, 0.75]})
    for (const f of [-1, 1]) {
      for (const [s, c] of [[-1, '#ff4a3a'], [1, '#8dff5a']]) {
        b.cyl(0.215, 0.06, s * f * 0.27, 4.56, f * 0.3, {c: '#0e1030', n: 14, rx: PI / 2})
        b.cyl(0.155, 0.05, s * f * 0.27, 4.55, f * 0.33, {c, n: 12, rx: PI / 2, glow: true})
        b.bar(
          [[s * f * 0.27 - 0.21, 4.6, f * 0.33], [s * f * 0.27, 4.79, f * 0.36], [s * f * 0.27 + 0.21, 4.6, f * 0.33]],
          0.03,
          {c: GOLD, n: 4, seg: 6},
        )
      }
      // two arms, striped, one laid over the other
      for (const s of [-1, 1]) {
        const p = [s * 1.02, 4.16],
          q = [-s * 1.38, 2.98],
          z = f * (s * f > 0 ? 0.46 : 0.62),
          dx = q[0] - p[0],
          dy = q[1] - p[1],
          L = Math.hypot(dx, dy),
          a = Math.atan2(dy, dx),
          N = 7
        b.cyl(0.31, 0.16, p[0], p[1], z, {c: ['#20263a', STEEL2], n: 14, rx: PI / 2})
        b.cyl(0.13, 0.2, p[0], p[1], z, {c: GOLD, n: 8, rx: PI / 2})
        for (let i = 0; i < N; i++) {
          const t = (i + 0.5) / N
          b.box(L / N + 0.002, 0.36 + 0.05 * t, 0.1, p[0] + dx * t, p[1] + dy * t, z, {c: i % 2 ? '#8e1f26' : '#141736', rz: a})
        }
        b.slab([[-0.1, -0.21], [0.2, -0.21], [0.06, 0], [0.2, 0.21], [-0.1, 0.21]], 0.1, q[0], q[1], z, {c: '#141736', rz: a})
      }
    }
    // a lantern held over the engine
    b.bar([[0, 3.0, 0], [0, 2.94, 0]], 0.03, {c: STEEL, n: 5})
    b.lathe([[0.2, 0], [0.13, 0.13], [0.04, 0.17]], 0, 2.8, 0, {c: [RED2, RED], n: 10})
    b.ball(0.09, 0, 2.8, 0, {c: '#ffe39a', glow: true, detail: 1})
  })
}
// ---------- The plants to remember. Leaves and fruit are the land's own idea.
define('brushbloom_ink', b => {
  lean(b) // grows out of an ink bottle; every flower is a full brush
  b.chamfer(0.5, 0.44, 0.5, 0, 0.22, 0, {c: [INK, BLUE], r: 0.07})
  b.lathe([[0.15, 0.42], [0.13, 0.52], [0.18, 0.54], [0.18, 0.6], [0.12, 0.6]], 0, 0, 0, {c: [BLUE, '#5a68e8'], n: 10})
  b.box(0.3, 0.22, 0.02, 0, 0.22, -0.255, {c: PAPER})
  b.slab(star(0.07), 0.015, 0, 0.22, -0.27, {c: RED})
  for (const [i, [a, h, r]] of [[0, 1.95, 0.1], [1.5, 1.62, 0.34], [2.8, 1.42, 0.42], [4.1, 1.78, 0.3], [5.3, 1.3, 0.46]].entries()) {
    const x = r * cos(a),
      z = r * sin(a),
      c = [RED, TEAL, '#e0912c', BLUE, '#c23a7c'][i],
      p = [x, h, z]
    b.bar([[0, 0.55, 0], [x * 0.25, h * 0.55, z * 0.25], [x * 0.8, h * 0.86, z * 0.8], p], t => 0.026 - 0.01 * t, {
      c: ['#3a5a3c', '#8fbf5a'],
      n: 5,
      seg: 7,
    })
    b.cyl(0.05, 0.09, x, h + 0.03, z, {c: LANDS.paper.metal, n: 8})
    b.lathe([[0.045, 0], [0.1, 0.09], [0.11, 0.17], [0.06, 0.29], [0.002, 0.4]], x, h + 0.06, z, {c: [PAPER, c], n: 9})
    b.ball(0.035, x + 0.09, h + 0.02, z - 0.05, {c, detail: 0})
    for (const s of [-1, 1]) {
      const q = a + s * 1.1,
        y = h * (0.45 + 0.12 * s),
        bx = x * 0.3,
        bz = z * 0.3,
        e = [bx + 0.36 * cos(q), y + 0.2, bz + 0.36 * sin(q)],
        m = [bx + 0.2 * cos(q), y + 0.24, bz + 0.2 * sin(q)],
        w = [-0.07 * sin(q), 0, 0.07 * cos(q)]
      for (const k of [-1, 1]) {
        const o = [m[0] + k * w[0], m[1] - 0.06, m[2] + k * w[2]],
          g = {c: k > 0 ? '#5f9f58' : '#9fd070'}
        b.tri([bx, y, bz], m, o, g)
        b.tri(o, m, [bx, y, bz], g)
        b.tri(m, e, o, g)
        b.tri(o, e, m, g)
      }
    }
  }
})
define('dicebush_games', b => {
  lean(b) // grows in a throwing cup; its fruit come ripe with one to six
  b.lathe(
    [[0.001, 0], [0.2, 0], [0.27, 0.42], [0.3, 0.44], [0.3, 0.5], [0.24, 0.5], [0.22, 0.4]],
    0,
    0,
    0,
    {c: ['#4a1a68', '#a23ac0'], n: 12},
  )
  b.ring(0.29, 0.02, 0, 0.47, 0, {c: LANDS.midway.metal[0], n: 12, rx: PI / 2, m: 4})
  b.cyl(0.23, 0.02, 0, 0.42, 0, {c: '#2a1a22', n: 10})
  b.bar(
    [[0, 0.4, 0], [0.05, 0.75, 0.02], [-0.04, 1.1, 0], [0.02, 1.4, 0]],
    t => 0.05 - 0.02 * t,
    {c: ['#4a2a48', '#7a4a68'], n: 6, seg: 6},
  )
  const six = Array.from({length: 6}, (_, i) => [0.17 * cos((i * tau) / 6), 0.17 * sin((i * tau) / 6)])
  for (let i = 0; i < 14; i++) {
    const t = i * 2.4,
      y = 0.78 + 0.066 * i,
      r = 0.42 * (1.05 - 0.045 * i) * (i % 2 ? 1 : 0.75),
      x = r * cos(t),
      z = r * sin(t)
    b.bar([[0, y - 0.12, 0], [x, y, z]], 0.013, {c: '#6a3a5a', n: 4})
    b.cyl(0.19 - 0.004 * i, 0.03, x, y, z, {c: ['#168a78', '#5ff0b8'], n: 6, rx: 0.35 * sin(t), rz: -0.35 * cos(t)})
  }
  for (const [i, [a, y, r, c]] of [
    [0.5, 0.98, 0.44, '#ffc936'],
    [2.2, 1.18, 0.42, '#f0469c'],
    [3.6, 0.9, 0.46, '#fff0d0'],
    [4.7, 1.32, 0.34, '#5ff0e0'],
    [5.7, 1.12, 0.42, '#ff8a3c'],
    [1.3, 1.52, 0.12, '#c9ff4a'],
  ].entries()) {
    const x = r * cos(a),
      z = r * sin(a)
    b.at(x, y, z, a * 1.7, () => {
      b.chamfer(0.17, 0.17, 0.17, 0, 0, 0, {c: [mix(c, '#3a0a4c', 0.2), c], r: 0.025})
      b.bar([[0, 0.08, 0], [0, 0.18, 0]], 0.01, {c: '#6a3a5a', n: 4})
      for (const f of [0, PI / 2, PI])
        b.at(0, 0, 0, f, () => {
          for (const [u, v] of i % 2
            ? [[-0.04, -0.04], [0.04, 0.04]]
            : [[-0.04, -0.04], [0, 0], [0.04, 0.04]])
            b.cyl(0.017, 0.008, u, v, -0.086, {c: c === '#fff0d0' ? '#c2277a' : '#2a0f3d', n: 6, rx: PI / 2})
        })
    })
  }
})
define('pompalm_tumble', b => {
  lean(b) // a stem of stacking rings with a wool crown; soft down to the pot
  const C = ['#ff8f6a', '#ffc95a', '#7fcf9a', '#5fb8c8', '#a58ae0', '#f08ab8']
  b.lathe([[0.001, 0], [0.32, 0], [0.38, 0.1], [0.36, 0.24], [0.28, 0.3], [0.001, 0.3]], 0, 0, 0, {c: ['#7a5a48', '#c89a78'], n: 14})
  for (let i = 0; i < 6; i++)
    b.ring(0.235 - 0.022 * i, 0.085 - 0.005 * i, 0.02 * sin(i * 1.4), 0.37 + i * 0.155, 0.02 * cos(i * 1.9), {
      c: [mix(C[i], '#5a3a6a', 0.25), C[i]],
      n: 14,
      m: 7,
      rx: PI / 2,
    })
  b.bar([[0, 1.2, 0], [0.03, 1.5, 0], [0, 1.72, 0]], 0.06, {c: ['#c89a78', '#ffe0b0'], n: 7})
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7,
      R = 0.72,
      q = t => [R * t * cos(a), 1.72 + 0.34 * sin(t * 2.5) - 0.26 * t * t, R * t * sin(a)]
    b.bar([q(0), q(0.35), q(0.7), q(1)], t => 0.03 - 0.012 * t, {c: ['#4a9a6a', '#8fdc9c'], n: 5, seg: 6})
    for (let k = 1; k < 4; k++) {
      const p = q(k / 3)
      b.ball(0.075 + 0.03 * k, ...p, {c: [mix(C[(i + k) % 6], '#4a3a6a', 0.15), C[(i + k) % 6]], detail: 1})
    }
  }
  b.ball(0.17, 0, 1.86, 0, {c: ['#e0a040', '#ffe27a'], detail: 1})
})

export function buildSignalKeeper() {
  hero('Ink Arcade · the drop', 'shell0', drop)
  hero('Ink Arcade · type cabinet', 'shell0', typeCabinet)
  hero('Game Night · the big piece', 'shell0', piece)
  hero('Switchyard · the keeper', 'shell0', keeper)
  hero('Switchyard · the signal plate', 'shell0', plate)
  hero('Collectors · too big for the box', 'props1', b => {
    outgrown(b, -3.55, 54.15, PI + 0.3, true, 1.1)
    outgrown(b, -0.75, 79.4, PI, false)
  })
  // What the lit boxes give to belly, chin and floor. These feed the light field only and cost nothing to draw.
  for (const [x, y, z, p] of [[-3.8, 7.9, 55.05, 30], [-0.75, 7.7, 80.25, 26]]) {
    const l = new T.PointLight('#ffc27a', p, 5, 2)
    l.position.set(x, y, -z)
    l.name = 'Collectors · light from the box'
    ctx.group('night1').add(l)
  }
}
