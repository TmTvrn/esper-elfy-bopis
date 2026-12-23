// What you walk towards in Pipe Row: the great clean-water gauge on the lift housing, tall on the Lagoon side and a second
// dial over the filter wheel. Also the quiet corner of the Pond's family room, and what guest care can do for you, in pictures.
import * as T from 'three'
import {builder, solid, mix, sunlit, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {starPlate} from '../../core/star-plate.mjs'
import {every} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {ctx, V} from '../../core/scene-context.mjs'
import {LANDS} from '../../core/lands.mjs'
import {addStillModel} from '../../core/place-model.mjs'
const Y = 0.08,
  [CU, DK] = LANDS.pipe.metal,
  PALE = sunlit(CU, 0.3),
  INK = '#1b1633',
  CREAM = '#fff2d4',
  GOO = '#b4f53a',
  JADE = '#3fd6a4',
  AQUA = '#5cf0e4',
  WARM = '#ffe39a',
  RED = '#e8482f',
  ROSE = '#ff5c8a',
  [SM] = LANDS.star.metal
const FROM = -2.2,
  SWEEP = 4.4 // the needle runs from lower left over the top to lower right
const on = (r, t) => {
  const a = FROM + SWEEP * t
  return [r * sin(a), r * cos(a)]
}

// A dial of radius r at the present origin, seen from the front (-z).
function dial(b, r) {
  b.cyl(r * 1.12, 0.16, 0, 0, 0.02, {c: [DK, CU], rx: PI / 2, n: 36})
  b.ring(r * 1.06, r * 0.075, 0, 0, -0.08, {c: [CU, PALE], n: 40, m: 7})
  b.cyl(r, 0.03, 0, 0, -0.08, {c: '#173f3c', rx: PI / 2, n: 36})
  b.cyl(r * 0.66, 0.02, 0, 0, -0.1, {c: CREAM, rx: PI / 2, n: 32})
  for (let i = 0; i < 24; i++) {
    const t = (i + 0.5) / 24,
      c = t < 0.33 ? GOO : t < 0.66 ? JADE : AQUA
    b.slab(
      [on(r * 0.72, i / 24 + 0.004), on(r * 0.92, i / 24 + 0.004), on(r * 0.92, (i + 1) / 24 - 0.004), on(r * 0.72, (i + 1) / 24 - 0.004)],
      0.025,
      0,
      0,
      -0.11,
      {c: mix(c, INK, 0.12 * (i % 2)), glow: true},
    )
  }
  for (let i = 0; i <= 12; i++) {
    const t = i / 12,
      [x, y] = on(r * (i % 3 ? 0.58 : 0.54), t)
    b.box(r * 0.022, r * (i % 3 ? 0.07 : 0.14), 0.02, x, y, -0.115, {c: INK, rz: -(FROM + SWEEP * t)})
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8 + 0.2
    b.ball(r * 0.05, r * 1.06 * sin(a), r * 1.06 * cos(a), -0.15, {c: PALE, detail: 0})
  }
  // the picture under the needle: one drop
  b.slab(
    [
      [0, 0.21],
      [0.06, 0.09],
      [0.115, -0.03],
      [0.085, -0.13],
      [0, -0.17],
      [-0.085, -0.13],
      [-0.115, -0.03],
      [-0.06, 0.09],
    ].map(p => p.map(v => v * r)),
    0.02,
    0,
    -r * 0.36,
    -0.115,
    {c: '#1f9aa0'},
  )
  b.ball(r * 0.03, -r * 0.04, -r * 0.36, -0.13, {c: CREAM, detail: 0})
}

function tall(b) {
  b.at(-22.4, Y, 31.44, PI, () => {
    // north face of the housing; local x runs west
    b.slab(
      [[-1.35, 1.35], [1.35, 1.35], [1.35, 3.35], [1.12, 4.35], [0.62, 4.98], [-0.62, 4.98], [-1.12, 4.35], [-1.35, 3.35]],
      0.09,
      0,
      0,
      -0.07,
      {c: ['#1d3f3c', '#2b5b52']},
    )
    for (const s of [-1, 1]) {
      b.bar(
        [[s * 1.35, 1.35, -0.12], [s * 1.35, 3.35, -0.12], [s * 1.12, 4.35, -0.12], [s * 0.62, 4.98, -0.12]],
        0.05,
        {c: CU, n: 6, smooth: false},
      )
      for (let i = 0; i < 6; i++) b.ball(0.03, s * 1.22, 1.5 + i * 0.36, -0.13, {c: PALE, detail: 0})
    }
    b.box(2.8, 0.1, 0.16, 0, 1.36, -0.1, {c: CU, bevel: 0.025})
    b.box(1.3, 0.1, 0.16, 0, 4.98, -0.1, {c: CU, bevel: 0.025})
    b.at(0, 3.92, -0.14, 0, () => dial(b, 0.84))
    // two sight glasses: what comes in, what goes on to the Lagoon
    for (const s of [-1, 1]) {
      const x = s * 0.62
      for (const y of [1.62, 2.86]) {
        b.cyl(0.2, 0.13, x, y, -0.27, {c: [DK, CU], n: 12})
        b.cyl(0.15, 0.18, x, y, -0.27, {c: PALE, n: 8})
        b.box(0.12, 0.1, 0.24, x, y, -0.14, {c: DK})
      }
      for (const k of [-1, 1]) b.cyl(0.018, 1.15, x + k * 0.17, 2.24, -0.27, {c: PALE, n: 5})
      b.cyl(0.125, 1.1, x, 2.24, -0.2, {c: '#14302e', n: 12, s: [1, 1, 0.4]})
      for (let i = 0; i < 7; i++) b.box(i % 3 ? 0.08 : 0.14, 0.016, 0.02, x + s * 0.29, 1.8 + i * 0.15, -0.13, {c: CREAM})
      b.bar([[x, 2.92, -0.27], [x, 3.12, -0.27], [s * 0.9, 3.2, -0.2], [s * 1.02, 3.4, -0.16]], 0.055, {c: CU, n: 7})
      b.bar(
        [[x, 1.56, -0.27], [x + s * 0.1, 1.44, -0.24], [s * 1.06, 1.42, -0.16], [s * 1.12, 1.2, -0.12], [s * 1.12, 0.12, -0.12]],
        0.06,
        {c: CU, n: 7},
      )
      b.cyl(0.1, 0.06, s * 1.12, 0.75, -0.12, {c: PALE, n: 8})
      b.cyl(0.13, 0.08, s * 1.12, 0.06, -0.12, {c: DK, n: 8})
    }
    // hand wheel between the glasses
    b.cyl(0.05, 0.2, 0, 2.28, -0.2, {c: PALE, rx: PI / 2, n: 8})
    b.ring(0.2, 0.032, 0, 2.28, -0.3, {c: RED, n: 18, m: 6})
    for (let i = 0; i < 3; i++) b.box(0.035, 0.4, 0.03, 0, 2.28, -0.3, {c: RED, rz: (i * PI) / 3})
    b.ball(0.05, 0, 2.28, -0.33, {c: CREAM, detail: 1})
    // pipes up into the ceiling, a hooded lamp over the dial
    for (const s of [-1, 1]) {
      b.bar([[s * 0.95, 4.55, -0.12], [s * 1.12, 4.8, -0.12], [s * 1.12, 5.4, -0.1]], 0.075, {c: CU, n: 8})
      b.cyl(0.11, 0.07, s * 1.12, 4.95, -0.11, {c: PALE, n: 8})
    }
    b.bar([[0, 5.02, -0.1], [0, 5.12, -0.35], [0, 5.06, -0.55]], 0.03, {c: DK, n: 6})
    b.lathe([[0.05, 0.12], [0.3, -0.04], [0.28, -0.05], [0.05, 0.06]], 0, 4.98, -0.6, {c: [DK, CU], n: 12})
    b.ball(0.1, 0, 4.95, -0.6, {c: WARM, glow: true, detail: 1})
  })
  // the side a guest meets first when coming from the Court: three pipes, with their own small dials
  b.at(-20.56, Y, 30.0, PI / 2, () => {
    for (let i = 0; i < 3; i++) {
      const y = 3.55 + i * 0.32
      b.bar([[-0.75, y, -0.12], [1.3, y, -0.12]], 0.07, {c: [CU, mix(CU, GOO, 0.25), DK][i], n: 7})
      for (const x of [-0.7, 0.3, 1.2]) b.cyl(0.1, 0.06, x, y, -0.12, {c: PALE, rz: PI / 2, n: 8})
    }
    for (const [x, y] of [[-0.2, 3.87], [0.75, 3.55]]) {
      b.cyl(0.17, 0.06, x, y, -0.22, {c: CREAM, rx: PI / 2, n: 16})
      b.ring(0.17, 0.03, x, y, -0.25, {c: CU, n: 16, m: 5})
      b.box(0.018, 0.13, 0.02, x + 0.03, y + 0.03, -0.27, {c: RED, rz: -0.7})
    }
  })
}

function over(b) {
  // south face, over the wheel, for guests who come from Star Post
  b.at(-22.4, Y, 24.56, 0, () => {
    b.slab(
      [[-1.25, 3.7], [1.25, 3.7], [1.05, 4.7], [0.55, 5.02], [-0.55, 5.02], [-1.05, 4.7]],
      0.08,
      0,
      0,
      -0.05,
      {c: ['#1d3f3c', '#2b5b52']},
    )
    b.bar(
      [[-1.25, 3.7, -0.1], [-1.05, 4.7, -0.1], [-0.55, 5.02, -0.1], [0.55, 5.02, -0.1], [1.05, 4.7, -0.1], [1.25, 3.7, -0.1]],
      0.045,
      {c: CU, n: 6, smooth: false},
    )
    b.at(0, 4.36, -0.12, 0, () => dial(b, 0.52))
    for (const s of [-1, 1])
      b.bar([[s * 1.5, 3.0, -0.1], [s * 1.5, 4.2, -0.12], [s * 1.2, 4.42, -0.14], [s * 0.62, 4.4, -0.14]], 0.07, {c: CU, n: 8})
  })
}

function needles() {
  const g = ctx.group('props0'),
    b = builder(),
    q = builder()
  b.slab([[-0.05, -0.22], [0.05, -0.22], [0.022, 0.7], [0, 0.78], [-0.022, 0.7]], 0.025, 0, 0, 0, {c: RED})
  b.cyl(0.1, 0.06, 0, 0, -0.01, {c: INK, rx: PI / 2, n: 14})
  b.ball(0.045, 0, 0, -0.045, {c: PALE, detail: 1})
  q.cyl(1, 1, 0, 0.5, 0, {c: '#ffffff', n: 12})
  const A = b.done(false),
    B = q.done(false),
    pins = []
  for (const [x, y, z, s, ry] of [[-22.4, Y + 3.92, 31.44 + 0.275, 1, PI], [-22.4, Y + 4.36, 24.56 - 0.255, 0.62, 0]]) {
    const o = new T.Group(),
      i = new T.Mesh(A.solid, solid)
    i.name = 'Pipe Row · needle'
    o.position.copy(V(x, y, z))
    o.rotation.y = ry
    o.scale.set(s, s, s)
    o.add(i)
    o.userData.plan = i.userData.moving = true
    g.add(o)
    pins.push(i)
  }
  const cols = [[-22.4 + 0.62, AQUA], [-22.4 - 0.62, GOO]].map(([x, c]) => {
    const o = new T.Mesh(B.solid, new T.MeshBasicMaterial({color: c}))
    o.name = 'Pipe Row · sight glass'
    o.position.copy(V(x, Y + 1.7, 31.71))
    o.userData.plan = o.userData.moving = true
    g.add(o)
    return o
  })
  // It shivers as a working gauge does. When the tide comes by it runs right up into the clean end and takes its time to come back.
  every(t => {
    const s = since(-22.4, 31.4),
      up = s < 0 || s > 16 ? 0 : Math.min(1, s / 1.2) * (1 - Math.max(0, Math.min(1, (s - 8) / 8))),
      v = Math.min(0.97, 0.6 + 0.05 * sin(t * 0.7) + 0.018 * sin(t * 5.3) * sin(t * 0.9) + 0.36 * up),
      a = FROM + SWEEP * v
    for (const p of pins) p.rotation.z = -a
    cols[0].scale.set(0.1, 0.12 + 0.55 + 0.05 * sin(t * 0.7) + 0.36 * up, 0.1)
    cols[1].scale.set(0.1, 0.12 + 0.42 - 0.05 * sin(t * 0.7) - 0.26 * up, 0.1)
  })
}

// ---------- the family room: x 31.5 to 35.3, z 3.9 to 7.4; its door stands open on the north side
function family(b) {
  const L = {wood: '#8a5a6e', cloth: '#f58bb5', deep: '#b8567f', leaf: '#2f9d8c'}
  for (const [r, y, c] of [[1.0, 0.008, '#8fd6c8'], [0.8, 0.013, '#f6e2c8'], [0.55, 0.018, '#8fd6c8']])
    b.cyl(r, 0.01, 32.55, Y + y, 5.35, {c, n: 20})
  // a deep chair with high wings, turned to the door
  b.at(32.32, Y, 4.75, PI + 0.42, () => {
    b.chamfer(0.86, 0.26, 0.8, 0, 0.24, 0, {c: [L.deep, L.cloth], r: 0.06})
    b.chamfer(0.64, 0.16, 0.66, 0, 0.44, -0.06, {c: '#ffc4d8', r: 0.06})
    b.chamfer(0.8, 0.86, 0.2, 0, 0.8, 0.34, {c: [L.deep, L.cloth], r: 0.08, rx: -0.12})
    for (const s of [-1, 1]) {
      b.chamfer(0.17, 0.4, 0.76, s * 0.42, 0.46, -0.02, {c: [L.deep, L.cloth], r: 0.07})
      b.chamfer(0.12, 0.5, 0.34, s * 0.4, 0.98, 0.2, {c: L.cloth, r: 0.05, ry: s * 0.2})
      for (const z of [-0.3, 0.3])
        b.lathe([[0.03, 0], [0.045, 0.12]], s * 0.34, 0, z, {c: L.wood, n: 6})
    }
    for (let i = 0; i < 5; i++)
      b.slab([[0, 0], [0.07, 0.13], [0, 0.28], [-0.07, 0.13]], 0.03, 0, 1.0, 0.2, {c: '#ffe1ec', rz: -0.9 + 0.45 * i})
    b.chamfer(0.36, 0.28, 0.12, 0.12, 0.64, 0.16, {c: L.leaf, r: 0.05, rx: -0.25, rz: 0.12})
    b.box(0.5, 0.03, 0.5, -0.36, 0.68, -0.12, {c: '#fff2d4', bevel: 0.01, rz: 0.1})
  })
  b.at(32.8, Y, 5.75, 0.3, () => {
    b.chamfer(0.46, 0.16, 0.36, 0, 0.3, 0, {c: [L.deep, L.cloth], r: 0.06})
    for (const x of [-0.17, 0.17]) for (const z of [-0.12, 0.12]) b.cyl(0.022, 0.22, x, 0.11, z, {c: L.wood, n: 6})
  })
  // half screen: three panels of reeds, shoulder high for someone who sits
  b.at(33.02, Y, 4.72, PI / 2, () => {
    for (let i = -1; i < 2; i++)
      b.at(i * 0.44, 0, i ? 0.07 : 0, i * -0.34, () => {
        b.box(0.44, 1.32, 0.03, 0, 0.72, 0, {c: '#dff3ea'})
        for (const s of [-1, 1]) b.box(0.035, 1.4, 0.05, s * 0.21, 0.72, 0, {c: L.wood, bevel: 0.01})
        b.box(0.46, 0.045, 0.06, 0, 1.41, 0, {c: SM, bevel: 0.012})
        b.box(0.46, 0.045, 0.05, 0, 0.1, 0, {c: L.wood})
        for (const z of [-0.022, 0.022])
          for (let k = 0; k < 3; k++) {
            const x = -0.12 + k * 0.12,
              h = 0.55 + 0.2 * ((k + i + 3) % 3)
            b.bar([[x, 0.14, z], [x + 0.02, 0.14 + h * 0.6, z], [x - 0.01, 0.14 + h, z]], 0.01, {c: L.leaf, n: 4})
            b.ball(0.032, x - 0.01, 0.17 + h, z, {c: k % 2 ? '#ffb45a' : L.cloth, detail: 0, s: [1, 1.6, 0.6]})
          }
      })
  })
  // table with a shell lamp, water and a book; a shelf of clean things over the changing bench
  b.at(31.85, Y, 5.6, 0, () => {
    b.lathe([[0.16, 0], [0.16, 0.03], [0.03, 0.06], [0.03, 0.5], [0.21, 0.53], [0.21, 0.56]], 0, 0, 0, {c: [L.wood, SM], n: 12})
    b.lathe([[0.06, 0], [0.02, 0.05], [0.02, 0.16]], -0.04, 0.56, -0.02, {c: SM, n: 8})
    b.lathe([[0.13, 0.12], [0.11, 0.22], [0.05, 0.3]], -0.04, 0.56, -0.02, {c: ['#ffd9a0', '#fff2d4'], n: 10, glow: true})
    b.cyl(0.03, 0.09, 0.11, 0.605, 0.06, {c: '#bff3ee', n: 8})
    b.box(0.13, 0.03, 0.17, 0.07, 0.575, -0.11, {c: L.leaf, ry: 0.3})
  })
  b.at(35.2, Y, 5.25, -PI / 2, () => {
    b.box(1.9, 0.05, 0.26, 0, 1.62, -0.13, {c: SM, bevel: 0.012})
    for (const x of [-0.8, 0.8]) b.box(0.04, 0.2, 0.2, x, 1.52, -0.1, {c: L.wood})
    for (let i = 0; i < 4; i++)
      b.box(0.26, 0.06, 0.2, -0.7 + 0.02 * (i % 2), 1.68 + 0.062 * i, -0.13, {c: ['#fff6e0', '#ffc4d8', '#a8e6d8'][i % 3], bevel: 0.015})
    for (let i = 0; i < 3; i++)
      b.lathe(
        [[0.06, 0], [0.065, 0.16], [0.04, 0.2], [0.04, 0.24]],
        -0.2 + i * 0.17,
        1.645,
        -0.13,
        {c: [L.leaf, L.cloth, '#ffcf3a'][i], n: 9},
      )
    b.box(0.4, 0.22, 0.2, 0.6, 1.755, -0.13, {c: '#e6c39a', bevel: 0.02})
  })
}

// Pictures that need no words: someone in a chair with a little one, and a little one lying on a mat.
// What happens every hour: the spring stands up in a crown of water, and a clock that shows a full hour.
function showBoard(b) {
  const [M1, M2] = LANDS.star.metal
  b.at(-10.9, Y, 11.62, PI, () => {
    for (const s of [-1, 1]) {
      b.box(0.06, 1.98, 0.08, s * 0.43, 0.99, 0, {c: [M2, M1], bevel: 0.015})
      b.box(0.1, 0.06, 0.34, s * 0.43, 0.03, 0, {c: '#1b1633', bevel: 0.015})
    }
    b.box(0.84, 1.3, 0.05, 0, 1.34, 0, {c: ['#0d4a54', '#157a80'], bevel: 0.01})
    b.box(0.8, 0.78, 0.02, 0, 1.34, -0.035, {c: '#241a4e'})
    for (const y of [0.68, 2.0]) b.box(0.94, 0.05, 0.12, 0, y, 0, {c: M1, bevel: 0.015})
    for (let i = 0; i < 7; i++) {
      const x = -0.24 + i * 0.08,
        h = 0.2 + 0.16 * (1 - Math.abs(i - 3) / 3)
      b.bar(
        [[x * 0.7, 1.14, -0.05], [x, 1.14 + h * 0.7, -0.055], [x * 1.25, 1.14 + h, -0.05]],
        0.017,
        {c: i % 2 ? '#5cf0e4' : '#d8fff8', n: 5, glow: true},
      )
      b.ball(0.026, x * 1.3, 1.16 + h, -0.055, {c: '#d8fff8', glow: true, detail: 0})
    }
    for (const [k, c] of [[0, '#157a80'], [1, '#2fb6bf'], [2, '#5cf0e4']])
      b.bar(
        [
          [-0.36, 1.1 - k * 0.055, -0.05],
          [-0.18, 1.135 - k * 0.055, -0.05],
          [0, 1.1 - k * 0.055, -0.05],
          [0.18, 1.135 - k * 0.055, -0.05],
          [0.36, 1.1 - k * 0.055, -0.05],
        ],
        0.014,
        {c, n: 5},
      )
    b.cyl(0.19, 0.08, 0, 2.2, 0, {c: M1, n: 16, rx: PI / 2})
    b.cyl(0.155, 0.09, 0, 2.2, 0, {c: '#fff2d4', n: 16, rx: PI / 2})
    b.box(0.02, 0.12, 0.012, 0, 2.25, -0.052, {c: '#1b1633'})
    b.box(0.02, 0.08, 0.012, 0.025, 2.17, -0.054, {c: '#ff5c8a', rz: 0.6})
    b.ball(0.018, 0, 2.2, -0.056, {c: '#1b1633', detail: 0})
  })
}

function pictures(b, kind) {
  b.cyl(0.2, 0.03, 0, 0, -0.02, {c: '#54305e', rx: PI / 2, n: 22})
  b.ring(0.2, 0.018, 0, 0, -0.035, {c: SM, n: 22, m: 5})
  const q = {c: CREAM, glow: true}
  if (kind === 'sit') {
    b.ball(0.042, -0.02, 0.085, -0.045, {...q, detail: 1, s: [1, 1, 0.4]})
    b.slab([[-0.07, 0.035], [0.02, 0.035], [0.045, -0.05], [-0.07, -0.05]], 0.012, 0, 0, -0.045, q)
    b.box(0.13, 0.03, 0.012, 0.035, -0.065, -0.045, q)
    b.box(0.03, 0.07, 0.012, 0.09, -0.1, -0.045, q)
    b.box(0.025, 0.17, 0.012, -0.105, -0.02, -0.045, {c: '#ff9fc4', glow: true})
    b.box(0.2, 0.022, 0.012, -0.01, -0.1, -0.045, {c: '#ff9fc4', glow: true})
    b.ball(0.026, 0.055, -0.005, -0.055, {c: '#8ff5d8', glow: true, detail: 1, s: [1, 1, 0.4]})
  } else {
    b.ball(0.036, -0.085, 0.02, -0.045, {...q, detail: 1, s: [1, 1, 0.4]})
    b.slab([[-0.04, 0.04], [0.07, 0.03], [0.11, -0.0], [0.07, -0.02], [-0.04, -0.02]], 0.012, 0, 0, -0.045, q)
    b.box(0.27, 0.028, 0.012, 0, -0.05, -0.045, {c: '#8ff5d8', glow: true})
    for (const s of [-1, 1]) b.box(0.022, 0.07, 0.012, s * 0.11, -0.09, -0.045, {c: '#8ff5d8', glow: true})
    b.bar([[0.02, 0.04, -0.045], [0.05, 0.1, -0.045]], 0.012, {...q, n: 4})
  }
}

function marks(b) {
  b.at(33.98, Y + 2.66, 7.36, PI, () => pictures(b, 'mat'))
  b.at(33.5, Y + 2.7, 7.36, PI, () => starPlate(b, 0.09, 0, 0, -0.03, {c: SM}))
  b.at(33.02, Y + 2.66, 7.36, PI, () => pictures(b, 'sit'))
  // Guest care, on the counter front: a toy that comes home, and wheels you can borrow
  const board = w => {
    b.chamfer(w, 0.42, 0.05, 0, 0, 0, {c: ['#0d4a54', '#157a80'], r: 0.03})
    for (const s of [-1, 1]) b.box(w + 0.04, 0.03, 0.06, 0, s * 0.21, -0.01, {c: SM})
  }
  b.at(9.42, Y + 0.6, 7.955, PI, () => {
    board(1.24)
    b.at(-0.42, 0, -0.05, 0, () => {
      b.ring(0.13, 0.02, 0, 0, 0, {c: AQUA, glow: true, arc: PI * 1.5, n: 18, m: 4, rz: 0.4})
      b.slab([[-0.06, 0], [0.06, 0], [0, 0.08]], 0.02, 0.118, 0.04, 0, {c: AQUA, glow: true, rz: 0.5})
      b.box(0.1, 0.09, 0.03, 0, -0.01, 0, {c: ROSE})
      b.box(0.02, 0.095, 0.032, 0, -0.01, 0, {c: CREAM})
    })
  })
  b.at(10.98, Y + 0.6, 7.955, PI, () => {
    board(1.62)
    b.at(-0.66, -0.02, -0.05, 0, () => {
      for (const x of [-0.07, 0.07]) b.ring(0.035, 0.012, x, -0.1, 0, {c: CREAM, n: 10, m: 4})
      b.slab([[-0.11, 0.03], [0.11, 0.03], [0.06, -0.06], [-0.08, -0.06]], 0.02, 0, 0, 0, {c: '#ffcf3a', glow: true})
      b.bar([[0.1, 0.03, 0], [0.16, 0.11, 0]], 0.012, {c: CREAM, n: 4})
      b.slab([[-0.11, 0.03], [-0.09, 0.11], [-0.02, 0.13], [0, 0.03]], 0.02, 0, 0, 0, {c: ROSE})
    })
    b.at(-0.4, -0.02, -0.05, 0, () => {
      b.ring(0.075, 0.013, 0, -0.06, 0, {c: CREAM, n: 14, m: 4})
      b.bar([[-0.07, 0.12, 0], [-0.05, 0.0, 0], [0.06, 0, 0], [0.09, -0.1, 0]], 0.014, {c: '#ffcf3a', n: 4, glow: true})
      b.ring(0.024, 0.01, 0.1, -0.11, 0, {c: CREAM, n: 8, m: 4})
    })
  })
}

export function buildWaterGauges() {
  addStillModel('Pipe Row · great gauge', 'props0', tall)
  addStillModel('Pipe Row · dial over the wheel', 'props0', over)
  needles()
  addStillModel('Pond · family room', 'props0', family)
  addStillModel('Care · picture signs', 'props0', marks)
  ctx.group('props0')
  const {sign} = ctx
  addStillModel('Star Post · show board', 'props0', showBoard)
  sign('ON THE HOUR', -10.9, Y + 0.86, 11.725, 0.72, 0.13, '#1b1633', PI, '#ffe39a')
  sign('TURN OF THE TIDE', -10.9, Y + 1.82, 11.725, 0.76, 0.13, '#1b1633', PI, '#9dfff0')
  sign('CLEAN WATER', -22.4, Y + 2.72, 31.62, 0.9, 0.17, '#12302e', PI, '#d8fff0')
  sign('RETURNS', 9.28, Y + 0.6, 7.99, 0.74, 0.2, '#0d4a54', PI, '#fff2d4')
  sign('STROLLERS AND CHAIRS', 10.7, Y + 0.6, 7.99, 0.98, 0.17, '#0d4a54', PI, '#fff2d4')
  sign('STROLLERS AND CHAIRS TO BORROW', 21.74, Y + 1.72, 1.42, 1.8, 0.2, '#0d4a54', -PI / 2, '#ffe39a')
}
