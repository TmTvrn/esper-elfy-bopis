// The big things you see first from a doorway, and what the evening does to them: the signal bridge of the Switchyard, the
// folded mountain of the Ink Arcade, the hill and the low moon of Tumble Yard, the race loop of Crawler Canyon.
// Also here: the printed backs of the shop signs, the low place to play in Relay Works and the violet line for hover-carts.
import * as T from 'three'
import {ctx} from '../../core/scene-context.mjs'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {hero} from '../../core/lean-builder-flat.mjs'
import {mover} from '../../motion/plan-mover.mjs'
import {every} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {climbers} from '../../motion/hill-climbers.mjs'
import {light} from '../../render/light.mjs'
import {randomAt2} from '../../core/random.mjs'
import {starOutline} from '../../core/outlines.mjs'
import {ease01} from '../../core/math.mjs'
import {LANDS} from '../../core/lands.mjs'
const EAST = PI / 2,
  WEST = -PI / 2,
  Y = LANDS.yard,
  O = LANDS.orchard,
  M = Y.metal[0],
  M2 = Y.metal[1]
const NAVY = '#1a2150',
  NAVY2 = '#2f3a80',
  CREAM = '#fff0d0',
  ORANGE = '#ff7a3c',
  RED = '#ff4f4f',
  LIME = '#c8f04a',
  WARM = '#ffe39a',
  VIOLET = '#a56bff',
  LILAC = '#d9b8ff'

const two = (b, p, q, r, c) => {
  b.tri(p, q, r, {c})
  b.tri(p, r, q, {c})
}

/** 0 by day, 1 at night, in between at dusk and dawn. Read it while drawing, so a still page is right too. */
const eve = () => light.uPkEve.value

// ---------------------------------------------------------------- the signal bridge over the lane
// Letters as strokes in a box of one by one: right, up.
const BOW = [[0, 0], [0, 1], [0.75, 1], [1, 0.86], [1, 0.6], [0.75, 0.46], [0, 0.46]],
  STROKES = {
    H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]],
    E: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.5], [0.8, 0.5]]],
    L: [[[0, 1], [0, 0], [1, 0]]],
    O: [[[0.25, 0], [0, 0.22], [0, 0.78], [0.25, 1], [0.75, 1], [1, 0.78], [1, 0.22], [0.75, 0], [0.25, 0]]],
    U: [[[0, 1], [0, 0.22], [0.25, 0], [0.75, 0], [1, 0.22], [1, 1]]],
    P: [BOW],
    T: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]],
    R: [BOW, [[0.5, 0.46], [1, 0]]],
  }
// The cap of the signal house is flat in the middle and falls to both sides.
const cap = x => {
  const u = Math.abs(x)
  return u < 0.3 ? 5.34 : u < 0.86 ? 5.34 - ((u - 0.3) * 0.1) / 0.56 : 5.24
}

function hello(b) {
  for (const [text, z, w, h, c] of [['HELLO', 0.16, 0.25, 0.4, WARM], ['UP THERE', -0.24, 0.15, 0.29, CREAM]]) {
    const gap = w * 0.42,
      full = text.length * (w + gap) - gap,
      at = (i, [u, v]) => {
        const x = -full / 2 + i * (w + gap) + u * w
        return [x, cap(x) + 0.014, z + v * h]
      }
    // cut in short pieces, so that the paint follows the fold of the cap
    ;[...text].forEach((k, i) => {
      for (const line of STROKES[k] || [])
        b.bar(
          line.flatMap(([u, v], n) =>
            n
              ? [0.34, 0.67, 1].map(t => at(i, [line[n - 1][0] + (u - line[n - 1][0]) * t, line[n - 1][1] + (v - line[n - 1][1]) * t]))
              : [at(i, [u, v])],
          ),
          0.03,
          {c, n: 4, smooth: false},
        )
    })
  }
}
const BX = 15.6,
  BZ = 72.03,
  SPAN = 2.78,
  ARMS = [-2.05, -1.35, 1.35, 2.05]

function bridge(b) {
  b.at(BX, 0, BZ, WEST, () => {
    for (const s of [-1, 1]) {
      const x = s * SPAN
      b.chamfer(0.5, 0.34, 0.5, x, 0.25, 0, {c: [NAVY, NAVY2], r: 0.06})
      b.box(0.54, 0.05, 0.54, x, 0.44, 0, {c: ORANGE})
      for (const u of [-1, 1]) for (const v of [-1, 1]) b.box(0.075, 3.1, 0.075, x + u * 0.15, 1.95, v * 0.15, {c: [M2, M]})
      for (let i = 0; i < 5; i++) {
        const y = 0.6 + i * 0.54
        for (const v of [-1, 1])
          b.bar([[x - 0.15 * (i % 2 ? 1 : -1), y, v * 0.15], [x + 0.15 * (i % 2 ? 1 : -1), y + 0.54, v * 0.15]], 0.024, {c: M, n: 4})
        for (const u of [-1, 1])
          b.bar([[x + u * 0.15, y, -0.15], [x + u * 0.15, y + 0.54, 0.15]], 0.02, {c: M2, n: 4})
      }
      b.bar([[x - s * 0.1, 2.5, 0], [x - s * 0.35, 3.05, 0], [x - s * 0.95, 3.36, 0]], 0.07, {c: [M2, M], n: 6})
      // a lamp to meet you at head height
      for (const v of [-1, 1]) {
        b.cyl(0.15, 0.09, x, 1.7, v * 0.22, {c: NAVY, n: 12, rx: PI / 2})
        b.cyl(0.11, 0.1, x, 1.7, v * 0.24, {c: s > 0 ? LIME : ORANGE, n: 12, rx: PI / 2, glow: true})
      }
    }
    // the deck: two girders with a zigzag, boards, rail
    for (const v of [-1, 1]) {
      const z = v * 0.42
      for (const y of [3.36, 3.94]) b.box(6.3, 0.1, 0.1, 0, y, z, {c: [M2, M]})
      for (let i = 0; i < 12; i++)
        b.bar([[-3 + i * 0.5, i % 2 ? 3.4 : 3.9, z], [-2.5 + i * 0.5, i % 2 ? 3.9 : 3.4, z]], 0.026, {c: M, n: 4})
      b.box(3.1, 0.5, 0.06, 0, 3.65, z * 1.1, {c: [NAVY, NAVY2], bevel: 0.02})
      b.bar([[-3.1, 4.62, z], [-0.95, 4.62, z]], 0.025, {c: ORANGE, n: 5})
      b.bar([[0.95, 4.62, z], [3.1, 4.62, z]], 0.025, {c: ORANGE, n: 5})
      for (const x of [-3.05, -2.4, -1.7, -1, 1, 1.7, 2.4, 3.05]) b.box(0.04, 0.7, 0.04, x, 4.3, z, {c: M2})
      for (let i = 0; i < 14; i++) b.ball(0.045, -2.95 + i * 0.454, 3.28, z, {c: WARM, glow: true, detail: 0})
    }
    b.box(6.3, 0.05, 0.86, 0, 3.97, 0, {c: ['#4a3358', '#6b4a78']})
    b.box(6.3, 0.04, 0.8, 0, 3.32, 0, {c: NAVY})
    // the signal house: windows all round and a roof like a cap
    b.box(1.72, 0.42, 1.12, 0, 4.2, 0, {c: ['#b8402f', ORANGE], bevel: 0.03})
    b.box(1.8, 0.06, 1.2, 0, 4.43, 0, {c: CREAM})
    b.box(1.52, 0.56, 0.92, 0, 4.72, 0, {c: ['#ffb84a', '#fff3c0'], glow: true})
    for (const v of [-1, 1]) {
      for (const x of [-0.78, -0.26, 0.26, 0.78]) b.box(0.07, 0.62, 0.07, x, 4.73, v * 0.5, {c: NAVY})
      b.box(1.62, 0.045, 0.05, 0, 4.73, v * 0.5, {c: NAVY})
      // the keeper leans on the levers
      b.at(0.05 * v, 0, v * 0.485, 0, () => {
        b.slab([[-0.26, 4.46], [0.26, 4.46], [0.2, 4.7], [-0.2, 4.7]], 0.02, 0, 0, 0, {c: '#5b3aa0'})
        b.slab([[-0.17, 4.68], [0.17, 4.68], [0.2, 4.84], [0.1, 4.95], [-0.1, 4.95], [-0.2, 4.84]], 0.025, 0, 0, 0, {c: '#7a55c8'})
        for (const u of [-0.07, 0.07]) b.cyl(0.035, 0.03, u, 4.83, v * 0.012, {c: CREAM, n: 8, rx: PI / 2, glow: true})
        for (const u of [-0.12, 0.12])
          b.bar([[u, 4.93, 0], [u * 1.7, 5.02, 0]], 0.014, {c: '#7a55c8', n: 4})
        for (let i = 0; i < 4; i++)
          b.bar([[0.36 + i * 0.09, 4.46, 0], [0.38 + i * 0.1, 4.68, 0]], 0.012, {c: RED, n: 4})
      })
    }
    for (const u of [-1, 1]) b.box(0.06, 0.62, 0.98, u * 0.8, 4.73, 0, {c: NAVY})
    b.slab(
      [[-1.12, 5.02], [1.12, 5.02], [0.86, 5.24], [0.3, 5.34], [-0.3, 5.34], [-0.86, 5.24]],
      1.34,
      0,
      0,
      0,
      {c: [NAVY, '#4b3aa0'], bevel: 0.03},
    )
    b.box(2.3, 0.05, 1.4, 0, 5.03, 0, {c: M})
    // painted on the cap for people who look down from the Loop
    hello(b)
    // masts
    for (const x of ARMS)
      for (const v of [-1, 1]) {
        b.bar([[x, 3.95, v * 0.3], [x, 5.28, v * 0.3]], 0.04, {c: [NAVY2, CREAM], n: 6})
        b.ball(0.06, x, 5.32, v * 0.3, {c: ORANGE, detail: 0})
        b.chamfer(0.3, 0.62, 0.1, x, 4.36, v * 0.38, {c: '#12132e', r: 0.04})
      }
  })
  for (const [x, a] of [[BX - 0.5, WEST], [BX + 0.5, EAST]])
    ctx.sign('The Switchyard', x, 3.65, BZ, 2.9, 0.4, NAVY, a, WARM)
}

function signals() {
  // Eight arms, four each way. They fall one after another as if a train had just been let through.
  const arms = [],
    lamps = []
  for (const v of [-1, 1])
    ARMS.forEach((x, i) => {
      const wz = BZ - x,
        ang = v < 0 ? WEST : EAST,
        wx = BX + v * 0.36
      arms.push([
        mover('Switchyard · signal arm', 'shell0', wx, 5.05, wz, ang, b => {
          const c = i % 2 ? '#ffd24a' : RED
          b.box(0.68, 0.16, 0.035, -0.27, 0, -0.03, {c: [mix(c, NAVY, 0.25), c], bevel: 0.01})
          b.box(0.09, 0.165, 0.04, -0.46, 0, -0.032, {c: CREAM})
          b.cyl(0.075, 0.07, 0, 0, -0.03, {c: NAVY, n: 10, rx: PI / 2})
        }),
        i,
        v,
      ])
      for (const k of [0, 1])
        lamps.push([
          mover('Switchyard · signal lamp', 'shell0', BX + v * 0.43, k ? 4.22 : 4.5, wz, ang, b => {
            b.cyl(0.1, 0.05, 0, 0, -0.02, {c: k ? LIME : RED, n: 12, rx: PI / 2, glow: true})
          }),
          i,
          v,
          k,
        ])
    })
  return t => {
    const go = since(BX, BZ),
      free = (i, v) => {
        if (go >= 0 && go < 40) return ease01((go - i * 0.35) / 0.5)
        const u = ((t / 16 + (v > 0 ? 0.5 : 0)) % 1) * 16
        return ease01((u - 1 - i * 0.45) / 0.4) * (1 - ease01((u - 9 - i * 0.3) / 0.6))
      }
    for (const [m, i, v] of arms) {
      const f = free(i, v)
      m.rotation.z = 0.72 * f * (f < 0.98 ? 1 + 0.12 * sin(t * 9) * (1 - f) : 1)
    }
    for (const [m, i, v, k] of lamps) {
      const on = free(i, v) > 0.5 === !!k
      m.scale.setScalar(on ? 1 : 0.42)
    }
  }
}

// ---------------------------------------------------------------- the paper mountain, turned to the street
function mountain(b) {
  const LIGHT = '#fff3d8',
    DARK = '#d9b48c'
  // One folded peak: pleats from the tip to the foot, a white cap with a torn edge.
  const peak = (x, z, w, h, y0, lo, hi, cap, n = 10) => {
    const tip = [x + 0.06 * w, y0 + h, z + 0.1],
      P = i => {
        const u = i / n
        return [x - w / 2 + w * u, y0, z - 0.62 * w * 0.4 * sin(u * PI) - (i % 2 ? 0.17 : 0)]
      },
      at = (p, k) => p.map((v, j) => v + (tip[j] - v) * k)
    for (let i = 0; i < n; i++) {
      const p = P(i),
        q = P(i + 1),
        kp = 0.6 + 0.13 * (i % 2) + 0.05 * randomAt2(i, w),
        kq = 0.6 + 0.13 * ((i + 1) % 2) + 0.05 * randomAt2(i + 1, w),
        lit = i % 2 ? 0 : 0.42,
        c = [mix(lo, NAVY, lit), mix(hi, NAVY, lit * 0.7)],
        s = [mix(cap, '#8f7ac0', lit), mix(cap, '#8f7ac0', lit * 0.6)]
      const a = at(p, kp),
        d = at(q, kq)
      two(b, p, q, d, c)
      two(b, p, d, a, c)
      two(b, a, d, tip, s)
      if (i % 2) b.bar([p, tip], 0.013, {c: cap, n: 4, smooth: false})
    }
  }
  b.at(17.75, 0, 63.95, -1.05, () => {
    // the red sun behind, then the range, then the nearer folds
    b.cyl(1.12, 0.06, -1.0, 4.75, 0.5, {c: ['#ff7a4a', '#ff3f3a'], n: 22, rx: PI / 2, glow: true})
    b.ring(1.24, 0.03, -1.0, 4.75, 0.48, {c: CREAM, n: 22})
    peak(1.15, 0.34, 2.1, 2.35, 2.42, '#1f8f98', '#46c8c0', '#e9fbf0', 8)
    peak(-0.1, 0.12, 3.3, 3.15, 2.42, '#2c3aa8', '#5d6fe0', LIGHT, 12)
    peak(-1.45, -0.14, 1.6, 1.45, 2.42, '#e0473a', '#ff8a5a', '#ffe6b8', 8)
    peak(1.35, -0.26, 1.35, 1.05, 2.42, '#ffb13c', '#ffd878', LIGHT, 6)
    // the shelf it stands on, held by two brackets from the beam
    b.box(4.7, 0.16, 0.98, 0, 2.32, 0.02, {c: [LANDS.paper.metal[1], '#5a2c3a'], bevel: 0.02})
    b.box(4.8, 0.05, 1.06, 0, 2.42, 0.02, {c: LANDS.paper.metal[0]})
    for (const s of [-1, 1]) {
      b.bar([[s * 2.05, 2.4, 0.35], [s * 2.05, 7.8, 0.35]], 0.035, {c: RED, n: 6})
      b.ring(0.1, 0.025, s * 2.05, 2.6, 0.35, {c: LANDS.paper.metal[0], n: 10})
    }
    // rolled clouds at the foot and two streams that fall over the edge
    for (const [x, z, s, c] of [
      [-2.0, -0.5, 0.62, CREAM],
      [-0.55, -0.56, 0.75, '#dff4ea'],
      [0.75, -0.56, 0.6, CREAM],
      [1.95, -0.5, 0.66, '#ffe6b8'],
    ]) {
      const puff = [
        [-0.95, 0],
        [-0.85, 0.16],
        [-0.6, 0.18],
        [-0.5, 0.4],
        [-0.2, 0.46],
        [0, 0.34],
        [0.12, 0.6],
        [0.45, 0.62],
        [0.6, 0.36],
        [0.8, 0.3],
        [0.95, 0.08],
        [0.9, 0],
      ].map(([u, v]) => [u * s, v * s])
      b.slab(puff, 0.07, x, 2.44, z, {c: [mix(c, '#6a5a9a', 0.25), c]})
      b.ring(0.13 * s, 0.02, x + 0.3 * s, 2.44 + 0.36 * s, z - 0.05, {c: '#3a4ab8', n: 10})
    }
    for (const [x, l, k] of [[-0.2, 0.75, 0], [0.0, 0.95, 1], [0.18, 0.62, 2]])
      b.bar(
        [[x + 0.1, 3.1, -0.62], [x, 2.62, -0.66], [x - 0.03, 2.4, -0.62], [x, 2.4 - l * 0.6, -0.58], [x + 0.04 * (k - 1), 2.4 - l, -0.6]],
        0.035,
        {c: ['#38c8d8', '#d8fbff'], n: 4, seg: 10},
      )
    for (let i = 0; i < 4; i++) b.slab(starOutline(0.1 + 0.03 * (i % 2)), 0.03, -2.1 + i * 1.4, 2.32, -0.5, {c: i % 2 ? RED : CREAM})
  })
}

// ---------------------------------------------------------------- Tumble Yard: a hill to climb and a moon to climb towards
const HX = 31.75,
  HZ = 30.9

function hill(b) {
  const tiers = [
    [2.0, 0.3, 0.08, 0.5, O.leaf[0], '#3f9a6a', 0, 0],
    [1.55, 0.3, 0.38, 0.2, O.leaf[1], '#9fe08a', 0.06, -0.08],
    [1.12, 0.3, 0.68, 0.9, '#ff8f6a', '#ffc08a', 0.1, -0.12],
    [0.7, 0.28, 0.98, 0.4, '#b27ae0', '#e2b8ff', 0.12, -0.14],
  ]
  for (const [r, h, y, a, c, d, dx, dz] of tiers)
    b.at(HX + dx, y, HZ + dz, a, () => {
      const n = 9
      b.lathe(
        [[r * 1.0, 0], [r * 1.04, h * 0.4], [r * 0.98, h * 0.85], [r * 0.86, h], [0.001, h + 0.01]],
        0,
        0,
        0,
        {c: [mix(c, '#1f2a4a', 0.2), d], n},
      )
      b.ring(r * 0.99, 0.028, 0, h * 0.83, 0, {c: CREAM, n: 18, rx: PI / 2})
      b.ring(r * 1.02, 0.028, 0, 0.05, 0, {c: CREAM, n: 18, rx: PI / 2})
      for (let i = 0; i < n; i++) {
        const t = (i * tau) / n
        b.bar(
          [
            [r * 1.02 * sin(t), 0.05, r * 1.02 * cos(t)],
            [r * 0.98 * sin(t), h * 0.84, r * 0.98 * cos(t)],
            [r * 0.6 * sin(t), h + 0.012, r * 0.6 * cos(t)],
          ],
          0.016,
          {c: CREAM, n: 4, smooth: false},
        )
      }
    })
  // steps up the side by the door, holds for small hands, a rope over the top
  for (const [i, x, z] of [[0, 30.02, 29.75], [1, 30.45, 30.0], [2, 30.82, 30.25]])
    b.at(x, 0.08 + i * 0.3, z, 0.95, () => {
      b.chamfer(0.9, 0.16, 0.42, 0, 0.08, 0, {c: [mix('#ffcf5a', '#a86a2a', 0.35), '#ffdf7a'], r: 0.05})
      for (const s of [-1, 1]) b.box(0.05, 0.02, 0.36, s * 0.3, 0.165, 0, {c: CREAM})
    })
  for (let i = 0; i < 9; i++) {
    const t = 2.1 + i * 0.47,
      r = i % 2 ? 1.8 : 1.36,
      y = i % 2 ? 0.36 : 0.66
    b.ball(0.085, HX + r * sin(t), y + 0.06, HZ + r * cos(t), {c: ['#ff5a9a', '#38c8d8', '#ffd24a'][i % 3], detail: 1, s: [1.2, 0.8, 1.2]})
  }
  b.bar([[31.2, 1.86, 30.05], [31.75, 1.98, 30.3], [32.5, 1.86, 30.35]], 0.035, {c: CREAM, n: 6, seg: 8})
  for (const [x, z] of [[31.2, 30.05], [32.5, 30.35]]) {
    b.bar([[x, 0.9, z], [x, 1.95, z]], 0.05, {c: ['#ff8f6a', '#ffd24a'], n: 7})
    b.ball(0.09, x, 2.0, z, {c: WARM, glow: true, detail: 1})
  }
  // the slide comes down on the bench side
  const S = [[32.15, 1.32, 31.3], [32.5, 1.2, 31.8], [32.75, 0.85, 32.5], [32.7, 0.45, 33.2], [32.45, 0.24, 33.75], [32.2, 0.2, 34.05]]
  b.bar(S, 0.3, {c: ['#7a4fd0', VIOLET], n: 7, seg: 18})
  b.bar(
    S.map(([x, y, z]) => [x, y + 0.14, z]),
    0.24,
    {c: LILAC, n: 7, seg: 18},
  )
  for (const s of [-1, 1])
    b.bar(
      S.map(([x, y, z], i) => [x + s * 0.29 * (i < 2 ? 0.8 : 1), y + 0.2, z + (i < 2 ? -s * 0.18 : 0)]),
      0.05,
      {c: '#ffd24a', n: 5, seg: 18},
    )
  b.cyl(0.62, 0.07, 32.0, 0.12, 34.3, {c: ['#ffb13c', '#ffd878'], n: 12})
}

function moon(b) {
  // A sleeping moon on two cords. Its face looks towards the bench.
  b.at(
    0,
    0,
    0,
    0,
    () => {
      b.ball(1.02, 0, 0, 0, {c: ['#f2b46a', '#fff6d8'], detail: 3, glow: true})
      for (const [a, e, r] of [
        [2.2, 0.5, 0.2],
        [2.75, -0.45, 0.14],
        [3.6, 0.55, 0.16],
        [4.4, -0.2, 0.24],
        [5.4, 0.3, 0.18],
        [1.1, -0.55, 0.17],
        [0.4, 0.75, 0.13],
      ]) {
        const u = [sin(a) * cos(e), sin(e), cos(a) * cos(e)]
        b.ball(r, u[0] * 0.94, u[1] * 0.94, u[2] * 0.94, {c: ['#e59a58', '#ffdca0'], detail: 1, glow: true, s: [1, 1, 0.62]})
      }
    },
    0.8,
  )
  b.bar([[0, 0.8, 0], [0, 1.5, 0]], 0.015, {c: CREAM, n: 4})
}

function moonface(b) {
  b.at(
    0,
    0,
    0,
    0,
    () => {
      for (const s of [-1, 1])
        b.bar([[s * 0.5, 0.12, -0.9], [s * 0.36, 0.02, -1.0], [s * 0.2, 0.1, -1.03]], 0.035, {c: '#7a3a5a', n: 5, seg: 8})
      b.bar([[-0.2, -0.26, -1.0], [0, -0.35, -1.0], [0.2, -0.26, -1.0]], 0.032, {c: '#7a3a5a', n: 5, seg: 8})
      for (const s of [-1, 1]) b.ball(0.1, s * 0.56, -0.2, -0.86, {c: '#ff8f8f', detail: 1, s: [1, 0.6, 0.4]})
      // night cap
      b.lathe(
        [[0.94, 0.44], [0.98, 0.54], [0.9, 0.68], [0.62, 0.94], [0.3, 1.08], [0.001, 1.14]],
        0,
        0,
        0,
        {c: ['#4b3aa0', '#7a5ae0'], n: 14, s: [1, 1, 1]},
      )
      b.ring(0.95, 0.09, 0, 0.47, 0, {c: CREAM, n: 18, rx: PI / 2})
      b.ball(0.13, 0.1, 1.12, -0.2, {c: '#ffd24a', detail: 1})
      for (const [x, y, z] of [[-0.5, 0.8, -0.52], [0.35, 0.86, -0.52], [0, 0.66, -0.82]])
        b.slab(starOutline(0.09), 0.03, x, y, z, {c: '#ffd24a'})
    },
    0.8,
  )
}
// The west side of Tumble Yard: a climbing wall with a round door in it. The court outside gets a painted hillside.
const WALL = {z0: 30.4, z1: 37.3, d1: 39.7, h: 5.1}

function climb(b) {
  const {z0, z1, d1, h} = WALL,
    len = z1 - z0,
    mid = (z0 + z1) / 2,
    X = 26.14
  b.box(0.24, h, len, X, h / 2 + 0.04, mid, {c: ['#3a2f6e', '#6a55b0']})
  b.box(0.24, h - 2.75, d1 - z1, X, 2.75 + (h - 2.75) / 2 + 0.04, (z1 + d1) / 2, {c: ['#4a3a86', '#6a55b0']})
  b.box(0.24, h, 40 - d1, X, h / 2 + 0.04, (d1 + 40) / 2, {c: ['#3a2f6e', '#6a55b0']})
  // round door, padded, with a lit line inside
  for (const s of [-1, 1])
    b.at(X + s * 0.12, 0.08, (z1 + d1) / 2, s < 0 ? WEST : EAST, () => {
      const R = (d1 - z1) / 2,
        n = 12,
        P = (i, r) => {
          const t = (PI * i) / n
          return [r * cos(t), 1.42 + r * sin(t)]
        }
      for (const u of [-1, 1])
        for (let k = 0; k < 3; k++)
          b.chamfer(0.3, 0.44, 0.2, u * (R + 0.0), 0.26 + k * 0.46, -0.04, {
            c: k % 2 ? ['#c96a4c', '#ff9a78'] : ['#d9963a', '#ffd878'],
            r: 0.05,
          })
      for (let i = 0; i < n; i++) {
        const p = P(i, R - 0.14),
          q = P(i + 1, R - 0.14),
          r = P(i + 1, R + 0.17),
          v = P(i, R + 0.17)
        b.slab([p, q, r, v], 0.2, 0, 0, -0.04, {
          c: [['#c96a4c', '#ff9a78'], ['#d9963a', '#ffd878'], ['#6a4fb8', '#b894ff'], ['#2f8f78', '#7fe0b8']][i % 4],
          bevel: 0.03,
        })
        // the wall between the round and the straight lintel
        const a = P(i, R),
          c = P(i + 1, R)
        two(b, [a[0], a[1], 0.12], [c[0], c[1], 0.12], [c[0], 2.76, 0.12], '#5a489c')
        two(b, [a[0], a[1], 0.12], [c[0], 2.76, 0.12], [a[0], 2.76, 0.12], '#5a489c')
      }
      b.bar(
        Array.from({length: 13}, (_, i) => [...P(i, R - 0.16), -0.1]),
        0.022,
        {c: WARM, n: 4, glow: true, smooth: false},
      )
    })
  // yard side: padded panels, holds in three routes, a rail of clouds
  b.at(X + 0.13, 0.08, mid, EAST, () => {
    const nx = 5,
      w = len / nx,
      row = [[0, 1.25], [1.25, 1.35], [2.6, 1.35]]
    for (let i = 0; i < nx; i++)
      row.forEach(([y, k], j) => {
        b.chamfer(w - 0.05, k - 0.05, 0.14, -len / 2 + w * (i + 0.5), y + k / 2, -0.02, {
          r: 0.05,
          c: [
            ['#2f7f5a', '#7fcf86'],
            ['#d97a4a', '#ffb47a'],
            ['#7a55c8', '#b894ff'],
            ['#2f8f98', '#74dcd0'],
            ['#d9a23a', '#ffdc84'],
          ][(i * 2 + j * 3) % 5],
        })
      })
    const C = ['#ff5a7a', '#ffe25a', '#5af0e0', '#ffffff']
    for (let i = 0; i < 30; i++) {
      const k = i % 3,
        u = -len / 2 + 0.5 + (len - 1) * (((i / 3) | 0) / 9) + 0.25 * sin(i * 2.7),
        y = 0.55 + 1.12 * k + 0.28 * sin(i * 1.9)
      b.ball(0.1 + 0.04 * randomAt2(i), u, y, -0.13, {c: C[(k + ((i / 7) | 0)) % 4], detail: 1, s: [1.25, 0.85, 0.8]})
    }
    for (let i = 0; i < 9; i++) {
      const x = -len / 2 + 0.35 + (i * (len - 0.7)) / 8
      b.ball(0.5 + 0.12 * randomAt2(i, 4), x, 4.28 + 0.1 * sin(i * 2), -0.02, {
        c: i % 2 ? ['#c8a8f0', '#fff0ff'] : ['#f0b8c8', '#fff4e0'],
        detail: 1,
        s: [1.1, 0.72, 0.4],
      })
    }
    b.box(len, 0.4, 0.1, 0, 4.8, -0.02, {c: ['#4b3aa0', '#7a5ae0']})
    for (let i = 0; i < 13; i++)
      b.slab(starOutline(0.1), 0.03, -len / 2 + 0.3 + (i * (len - 0.6)) / 12, 4.8, -0.09, {c: '#ffd24a', glow: i % 2 === 0})
  })
  // court side: hills by evening light, a moon, small lit doors in the hills
  b.at(X - 0.13, 0.08, mid, WEST, () => {
    const layer = (y, a, k, p, z, c) => {
      const n = 14,
        q = [[-len / 2, 0.02]]
      for (let i = 0; i <= n; i++) q.push([-len / 2 + (len * i) / n, y + a * sin(i * k + p) + a * 0.4 * sin(i * k * 2.1)])
      q.push([len / 2, 0.02])
      b.slab(q, 0.07, 0, 0, z, {c})
    }
    b.box(len, 4.9, 0.03, 0, 2.5, 0.0, {c: ['#ff9a78', '#4b3aa0']})
    b.cyl(0.78, 0.05, 1.5, 3.75, -0.03, {c: ['#ffc46a', '#fff0c0'], n: 20, rx: PI / 2, glow: true})
    layer(2.7, 0.42, 0.55, 0, -0.05, ['#7a55c8', '#c8a4ff'])
    layer(1.95, 0.36, 0.7, 2, -0.1, ['#2f8f98', '#7fe0cc'])
    layer(1.2, 0.3, 0.62, 4, -0.15, ['#2f7f5a', '#8fd87a'])
    layer(0.55, 0.16, 0.9, 1, -0.2, ['#c9762e', '#ffc46a'])
    for (const [x, y, z, s] of [[-2.3, 1.0, -0.2, 1], [-0.6, 1.55, -0.15, 0.8], [2.3, 1.0, -0.2, 0.9], [0.9, 0.45, -0.25, 1.1]]) {
      b.slab(
        Array.from({length: 9}, (_, i) => [0.2 * s * cos((PI * i) / 8), 0.2 * s + 0.24 * s * sin((PI * i) / 8)]).concat([
          [-0.2 * s, 0],
          [0.2 * s, 0],
        ]),
        0.03,
        x,
        y,
        z,
        {c: WARM, glow: true},
      )
      b.bar(
        Array.from({length: 9}, (_, i) => [x + 0.23 * s * cos((PI * i) / 8), y + 0.2 * s + 0.27 * s * sin((PI * i) / 8), z - 0.02]),
        0.035,
        {c: NAVY, n: 4, smooth: false},
      )
    }
    for (const [x, y, s] of [[-3.0, 1.7, 1], [-1.6, 2.3, 0.8], [0.1, 2.5, 0.7], [2.9, 2.2, 0.9]]) {
      b.bar([[x, y - 0.5 * s, -0.14], [x + 0.04, y + 0.2 * s, -0.14]], 0.05 * s, {c: '#4a2f5a', n: 5})
      for (const [u, v, r] of [[0, 0.45, 0.34], [-0.24, 0.25, 0.24], [0.25, 0.28, 0.25]])
        b.ball(r * s, x + u * s, y + v * s, -0.16, {c: ['#d9608a', '#ffb0c4'], detail: 1, s: [1, 1, 0.4]})
    }
    b.box(len, 0.34, 0.14, 0, 0.17, -0.18, {c: [NAVY, NAVY2]})
    b.box(len, 0.12, 0.12, 0, 4.98, -0.04, {c: [O.metal[1], O.metal[0]]})
    for (let i = 0; i < 12; i++)
      b.slab(starOutline(0.06 + 0.05 * randomAt2(i)), 0.02, -3.2 + 6.4 * randomAt2(i, 3), 3.6 + 1.1 * randomAt2(i, 8), -0.04, {
        c: CREAM,
        glow: true,
      })
  })
  ctx.sign('Tumble Yard', X - 0.42, 3.05, mid + 1.4, 2.6, 0.42, NAVY, WEST, WARM)
  b.box(0.1, 0.5, 2.7, X - 0.35, 3.05, mid + 1.4, {c: [NAVY, NAVY2]})
  for (const u of [-1.1, 1.1]) b.box(0.24, 0.06, 0.06, X - 0.2, 3.05, mid + 1.4 + u, {c: O.metal[0]})
}

// ---------------------------------------------------------------- Crawler Canyon: a loop to ride
const LOOP = {x: 35.2, z: 78.9, rx: 2.45, rz: 1.5}

function loop(b) {
  const {x, z, rx, rz} = LOOP,
    at = (t, k) => {
      const c = cos(t),
        s = sin(t),
        n = 4
      const e = (Math.abs(c) ** n + Math.abs(s) ** n) ** (-1 / n)
      return [x + (rx + k) * c * e * 0.92, 0.101, z + (rz + k) * s * e * 0.92]
    },
    N = 56
  const strip = (k0, k1, y, f) => {
    for (let i = 0; i < N; i++) {
      const c = f(i)
      if (!c) continue
      const p = [at((i / N) * tau, k0), at(((i + 1) / N) * tau, k0), at(((i + 1) / N) * tau, k1), at((i / N) * tau, k1)].map(([u, , v]) => [
        u,
        y,
        v,
      ])
      two(b, p[0], p[2], p[1], c)
      two(b, p[0], p[3], p[2], c)
    }
  }
  strip(-0.62, 0.62, 0.1, () => '#3a2a5c')
  strip(0.62, 0.74, 0.102, i => (i % 2 ? CREAM : RED))
  strip(-0.74, -0.62, 0.102, i => (i % 2 ? CREAM : RED))
  strip(-0.03, 0.03, 0.103, i => (i % 3 ? '#ffd24a' : null))
  // start: chequers and a number for each lane
  b.at(x - 0.2, 0, z - rz * 0.92, 0, () => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 8; j++) b.box(0.15, 0.006, 0.15, -0.3 + i * 0.15, 0.106, -0.525 + j * 0.15, {c: (i + j) % 2 ? CREAM : '#17142c'})
    for (const s of [-1, 1]) {
      b.chamfer(0.2, 0.34, 0.2, 0, 0.26, s * 0.95, {c: [NAVY, NAVY2], r: 0.04})
      b.ball(0.11, 0, 0.5, s * 0.95, {c: LIME, glow: true, detail: 1})
    }
  })
  // the return arrow, by the way back to the shelf
  const arrow = (ax, az, a, c) =>
    b.at(ax, 0.107, az, a, () => {
      for (const p of [
        [[-0.1, 0.4], [0.1, 0.4], [0.1, -0.05]],
        [[-0.1, 0.4], [0.1, -0.05], [-0.1, -0.05]],
        [[-0.28, -0.05], [0.28, -0.05], [0, -0.45]],
      ]) {
        const q = p.map(([u, v]) => [u, 0, v])
        two(b, q[0], q[1], q[2], c)
      }
    })
  arrow(x + 1.5, z - rz * 0.92, EAST, CREAM)
  arrow(x - 1.6, z + rz * 0.92, WEST, CREAM)
  arrow(x - rx * 0.95, z + 0.55, PI, LIME)
  // two low bumps with sloped sides, no higher than a door sill
  for (const [u, v, a] of [[x + rx * 0.92, z, 0], [x + 0.2, z + rz * 0.92, EAST]])
    b.at(u, 0.1, v, a, () => {
      for (let i = 0; i < 5; i++)
        b.slab(
          [[-0.3, 0], [0.3, 0], [0.16, 0.055], [-0.16, 0.055]],
          0.236,
          0,
          0,
          -0.48 + i * 0.24,
          {c: i % 2 ? '#17142c' : '#ffd24a', ry: EAST * 0},
        )
    })
}

/** The far side of a low shelf that faces the riders: the lap board. */
function lapboard(b) {
  b.at(31.5, 0.08, 76.24, PI, () => {
    b.box(1.98, 1.72, 0.05, 0, 0.9, 0, {c: [NAVY, '#3a2f86']})
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 2; j++) b.box(0.14, 0.09, 0.02, -0.91 + i * 0.14, 1.62 + j * 0.09, -0.03, {c: (i + j) % 2 ? CREAM : '#17142c'})
    ;[[RED, 0.72, 1.2], ['#38d0e0', 0.5, 0.86], ['#ffd24a', 0.3, 0.52]].forEach(([c, u, y], i) => {
      b.box(1.7, 0.03, 0.02, 0, y - 0.12, -0.03, {c: '#5a4fb8'})
      b.box(0.9 + u, 0.05, 0.03, -0.85 + (0.9 + u) / 2, y - 0.08, -0.035, {c})
      b.at(0.02 + u, y, -0.05, 0, () => {
        b.slab([[-0.24, -0.06], [0.24, -0.06], [0.17, 0.05], [-0.02, 0.12], [-0.2, 0.05]], 0.06, 0, 0, 0, {c: [mix(c, NAVY, 0.3), c]})
        for (const s of [-1, 1]) b.cyl(0.065, 0.07, s * 0.15, -0.07, 0, {c: '#17142c', n: 9, rx: PI / 2})
      })
      b.cyl(0.09, 0.04, -0.84, y + 0.02, -0.03, {c: CREAM, n: 10, rx: PI / 2})
      for (let k = 0; k <= i; k++) b.box(0.018, 0.09, 0.02, -0.84 + (k - i / 2) * 0.04, y + 0.02, -0.055, {c: NAVY})
    })
    b.box(1.98, 0.2, 0.06, 0, 0.14, -0.01, {c: ORANGE})
  })
}

// ---------------------------------------------------------------- printed backs for the shop signs
function backs(b) {
  const back = (x, y, z, a, w, text, c, ink, trim) => {
    const s = -Math.sin(a),
      k = Math.cos(a),
      off = d => [x + s * d, z + k * d],
      [u, v] = off(0.075),
      [p, q] = off(0.108)
    b.at(u, y, v, a + PI, () => {
      b.box(w, 0.62, 0.05, 0, 0, 0, {c})
      b.box(w + 0.06, 0.05, 0.07, 0, 0.32, 0, {c: trim})
      b.box(w + 0.06, 0.05, 0.07, 0, -0.32, 0, {c: trim})
    })
    if (text) ctx.sign(text, p, y, q, Math.min(w - 0.2, 3.4), 0.5, c, a + PI, ink)
  }
  back(33, 5.1, 56, 0, 4.96, 'To the spring', Y.metal[1], CREAM, ORANGE)
  back(31.5, 5.3, 74.6, 0, 5.44, 'To the Switchyard', NAVY, WARM, ORANGE)
  back(19, 5.3, 74.6, 0, 2.86, 'To the Switchyard', NAVY, WARM, ORANGE)
  back(19, 4.6, 56, 0, 4.54, 'To the spring', '#1c2a78', CREAM, RED)
  back(15, 4.6, 61, WEST, 4.54, '', '#1c2a78', CREAM, RED) // the words hang under the paper moon, which stands before this board (park/north-marks.mjs)
  for (let i = 0; i < 7; i++)
    b.at(15.11, 4.6, 59.2 + i * 0.6, EAST, () => b.slab(starOutline(i % 2 ? 0.1 : 0.17), 0.02, 0, 0, 0, {c: i % 2 ? CREAM : RED}))
}

// ---------------------------------------------------------------- Relay Works: a place at the table for someone sitting down
function lowseat(b) {
  b.at(-16.02, 0, 76.5, WEST, () => {
    // a tray at 0.75 m with nothing under it, so knees and wheels fit
    b.chamfer(1.15, 0.06, 0.62, 0, 0.72, -0.3, {c: ['#2a1f66', '#4a37b0'], r: 0.02})
    b.box(1.17, 0.025, 0.03, 0, 0.745, -0.61, {c: LIME, glow: true})
    for (const s of [-1, 1])
      b.bar([[s * 0.5, 0.4, 0.0], [s * 0.5, 0.69, -0.42]], 0.03, {c: '#8f86d8', n: 5})
    b.at(0, 0.83, -0.33, 0, () => {
      b.ball(0.12, -0.17, 0, 0, {c: ['#2f8f2a', '#8fe04a'], detail: 1, s: [1, 0.55, 1.25]})
      b.ball(0.12, 0.17, 0, 0, {c: ['#2f8f2a', '#8fe04a'], detail: 1, s: [1, 0.55, 1.25]})
      b.box(0.3, 0.08, 0.16, 0, 0.0, 0.03, {c: '#6fc83a', bevel: 0.02})
      for (const s of [-1, 1]) {
        b.cyl(0.022, 0.09, s * 0.17, 0.08, 0, {c: '#17142c', n: 6})
        b.ball(0.042, s * 0.17, 0.13, 0, {c: s < 0 ? RED : '#38d0e0', detail: 0})
      }
      b.bar([[0, 0.0, 0.1], [0.1, 0.02, 0.2], [0, -0.02, 0.3]], 0.014, {c: '#17142c', n: 4})
    })
    // its own small screen, tilted down to a seated eye
    b.at(0, 1.12, 0.0, 0, () => {
      b.chamfer(1.0, 0.56, 0.07, 0, 0, 0, {c: ['#17142c', '#2a1f66'], r: 0.03})
      b.box(0.88, 0.44, 0.02, 0, 0, -0.04, {c: ['#1a2a8a', '#7a2fc0'], glow: true})
      for (const [x, y, c] of [[-0.26, -0.08, LIME], [0.24, 0.04, '#ff5a9a']]) {
        b.box(0.1, 0.12, 0.02, x, y, -0.055, {c, glow: true})
        b.box(0.05, 0.05, 0.02, x, y + 0.085, -0.055, {c, glow: true})
      }
      for (let i = 0; i < 4; i++) b.box(0.16, 0.025, 0.02, -0.3 + i * 0.2, -0.17 + 0.04 * (i % 2), -0.055, {c: '#38d0e0', glow: true})
    })
  })
  ctx.sign('Room for three', -16.055, 0.56, 76.5, 0.8, 0.15, '#2a1f66', WEST, '#c8f04a')
}

// ---------------------------------------------------------------- hover-carts: two places to leave one, and a line to follow
const NOOKS = [[-22.9, 54.95, 0], [13.35, 69.75, PI]]

function nook(b) {
  for (const [x, z, a] of NOOKS)
    b.at(x, 0.08, z, a, () => {
      const e = [[-1.15, -0.55], [1.15, -0.55], [1.15, 0.55], [-1.15, 0.55]]
      b.box(2.3, 0.012, 1.1, 0, 0.012, 0, {c: ['#3a2470', '#4f33a0']})
      e.forEach((p, i) => {
        const q = e[(i + 1) % 4]
        b.bar([[p[0], 0.03, p[1]], [q[0], 0.03, q[1]]], 0.03, {c: i === 0 ? LILAC : VIOLET, n: 4, glow: i === 0, smooth: false})
      })
      b.box(0.03, 0.012, 1.0, 0, 0.022, 0, {c: LILAC})
      // post with a cart in lines, no words
      b.bar([[1.02, 0, 0.5], [1.02, 2.1, 0.5]], 0.045, {c: [NAVY2, VIOLET], n: 7})
      b.chamfer(0.62, 0.62, 0.07, 1.02, 2.2, 0.46, {c: ['#4f33a0', VIOLET], r: 0.06})
      b.bar([[0.82, 2.32, 0.41], [0.88, 2.14, 0.41], [1.18, 2.14, 0.41]], 0.018, {c: CREAM, n: 4, smooth: false})
      b.slab([[0.9, 2.16], [1.12, 2.16], [1.16, 2.3], [0.9, 2.3]], 0.02, 0, 0, 0.41, {c: CREAM})
      b.bar([[0.88, 2.05, 0.41], [1.2, 2.05, 0.41]], 0.016, {c: '#8effe6', n: 4, glow: true})
      // one cart asleep in its place
      b.at(-0.55, 0, 0.02, PI / 2, () => {
        b.lathe(
          [[0.3, 0.12], [0.4, 0.17], [0.38, 0.25], [0.2, 0.29], [0.001, 0.3]],
          0,
          0,
          0,
          {c: ['#5b3aa0', VIOLET], n: 12, s: [0.95, 1, 1.25]},
        )
        b.ring(0.33, 0.025, 0, 0.12, 0, {c: '#8effe6', n: 14, rx: PI / 2, glow: true})
        b.chamfer(0.42, 0.1, 0.42, 0, 0.42, 0.1, {c: ['#2a8f97', '#5fd8d0'], r: 0.04})
        b.cyl(0.06, 0.14, 0, 0.33, 0.1, {c: NAVY, n: 8})
        b.at(0, 0.66, 0.32, 0, () => b.chamfer(0.42, 0.44, 0.09, 0, 0, 0, {c: ['#2a8f97', '#5fd8d0'], r: 0.05, rx: 0.15}))
        b.bar([[0, 0.28, -0.38], [0, 0.74, -0.3]], 0.03, {c: CREAM, n: 5})
        b.bar([[-0.2, 0.78, -0.28], [0.2, 0.78, -0.28]], 0.03, {c: NAVY, n: 5})
        b.ball(0.06, 0, 0.62, -0.38, {c: WARM, glow: true, detail: 1})
      })
    })
}
// The way through for carts, a step beside the way home.
const VIO = [[-25.6, 53.55], [9.7, 53.55], [9.7, 71.1], [38.4, 71.1]]
const LEN = VIO.slice(1).map((p, i) => Math.hypot(p[0] - VIO[i][0], p[1] - VIO[i][1])),
  ALL = LEN.reduce((a, c) => a + c)
const along = s => {
  let i = 0
  while (i < LEN.length - 1 && s > LEN[i]) s -= LEN[i++]
  const a = VIO[i],
    c = VIO[i + 1],
    f = Math.min(1, s / LEN[i])
  return [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f, Math.atan2(c[0] - a[0], -(c[1] - a[1]))]
}
const nearest = (x, z) => {
  let d = 1e9,
    s = 0,
    k = 0
  LEN.forEach((l, i) => {
    const a = VIO[i],
      c = VIO[i + 1],
      f = Math.min(1, Math.max(0, ((x - a[0]) * (c[0] - a[0]) + (z - a[1]) * (c[1] - a[1])) / l / l)),
      e = Math.hypot(a[0] + (c[0] - a[0]) * f - x, a[1] + (c[1] - a[1]) * f - z)
    if (e < d) {
      d = e
      s = k + f * l
    }
    k += l
  })
  return [d, s]
}

function line(b) {
  for (let i = 0; i + 1 < VIO.length; i++) {
    const [x0, z0] = VIO[i],
      [x1, z1] = VIO[i + 1]
    b.box(Math.abs(x1 - x0) + 0.07, 0.008, Math.abs(z1 - z0) + 0.07, (x0 + x1) / 2, 0.098, (z0 + z1) / 2, {c: VIOLET})
  }
  for (const [x, z] of VIO.slice(1, 3)) b.cyl(0.13, 0.01, x, 0.099, z, {c: VIOLET, n: 12})
  b.box(0.07, 0.008, 1.3, VIO[0][0] + 2.7, 0.098, 54.2, {c: VIOLET})
  b.box(3.6, 0.008, 0.07, 11.5, 0.098, 70.55, {c: VIOLET})
  b.box(0.07, 0.008, 0.6, 9.7, 0.098, 70.8, {c: VIOLET})
}

export function buildSignalBridge() {
  hero('Switchyard · signal bridge', 'shell0', bridge)
  hero('Ink Arcade · folded mountain', 'shell0', mountain)
  hero('Tumble Grove · climbing hill', 'shell0', hill)
  hero('Tumble Grove · climbing wall', 'shell0', climb)
  hero('Crawler Canyon · ride loop', 'shell0', loop)
  hero('Crawler Canyon · lap board', 'shell0', lapboard)
  hero('Signs · printed backs', 'shell0', backs)
  hero('Relay Works · low place to play', 'shell0', lowseat)
  hero('Hover-carts · places and line', 'shell0', b => {
    nook(b)
    line(b)
  })
  const tick = signals()
  const m = mover('Tumble Grove · night light', 'shell0', HX + 0.1, 3.84, HZ, PI, moon),
    f = mover('Tumble Grove · night light face', 'shell0', HX + 0.1, 3.84, HZ, PI, moonface)
  m.traverse(o => {
    if (o.isMesh) {
      const q = (o.material = o.material.clone())
      o.onBeforeRender = () => q.color.setScalar(0.62 + 0.38 * eve())
    }
  })
  // What the moon gives to the floor. These lamps only feed the light field and cost nothing to draw.
  ctx.group('night0')
  for (const [x, y, z, p] of [
    [HX, 3.2, HZ, 42],
    [HX - 2.4, 2.2, HZ - 1.8, 34],
    [HX + 2.2, 2.2, HZ + 2.2, 34],
    [HX - 2, 2.2, HZ + 3.2, 34],
    [HX + 3.4, 2.2, HZ - 2.4, 26],
    [36.6, 2.2, 36.4, 26],
    [28.6, 2.2, 26.6, 26],
  ]) {
    const l = new T.PointLight('#cfd8ff', p, 9, 2)
    l.position.set(x, y, -z)
    l.name = 'Tumble Grove · moonlight'
    ctx.group('night0').add(l)
  }
  climbers()
  // running lights: they go ahead of a cart, or walk the line on their own when nobody is near
  const dots = Array.from({length: 9}, (_, i) =>
    mover('Hover-carts · running light', 'shell0', 0, 0.107, 0, 0, b => {
      b.box(0.085, 0.012, 0.42 - 0.025 * i, 0, 0, 0, {c: mix('#f4e6ff', VIOLET, i / 12), glow: true})
    }),
  )
  let was = 0,
    dir = 1,
    head = 6
  every((t, dt, view) => {
    tick(t)
    const sway = 0.03 * sin(t * 0.5)
    m.position.y = f.position.y = 3.84 + 0.04 * sin(t * 0.7)
    m.rotation.z = f.rotation.z = sway
    const p = view?.cam?.position
    let s = null
    if (p && !view.cut && p.y < 4 && p.y > 0) {
      const [d, at] = nearest(p.x, -p.z)
      if (d < 2.2) {
        if (Math.abs(at - was) > 0.004) dir = Math.sign(at - was)
        was = at
        s = at
      }
    }
    head = s === null ? (head + dt * 2.4) % ALL : s + dir * (1.6 + ((t * 3.2) % 4.5))
    dots.forEach((o, i) => {
      const q = s === null ? head - i * 0.62 : head + dir * i * 0.62
      o.visible = q > 0 && q < ALL
      if (!o.visible) return
      const [x, z, a] = along(q)
      o.position.set(x, 0.107, -z)
      o.rotation.y = -a
    })
  })
}

// ---------------------------------------------------------------- the painted sky behind the canyon pits
/** A second coat for the night over a painted backdrop: a copy of its sky and rock that fades in. `sky` gives the height in
 *  the sky from 0 to 1 for corners that belong to it, `rock` picks those that only darken. */
export function nightCoat(mesh, sky, rock, stars) {
  const g = mesh.geometry,
    a = g.attributes,
    c = new T.Color(),
    low = new T.Color('#5a3a92'),
    top = new T.Color('#0c1440'),
    cloud = new T.Color('#5f58b0'),
    P = [],
    C = [],
    ix = g.index.array
  const paint = i => {
    const x = a.position.getX(i),
      y = a.position.getY(i),
      z = -a.position.getZ(i),
      R = a.color.getX(i),
      G = a.color.getY(i),
      B = a.color.getZ(i),
      k = sky(x, y, z)
    if (k != null) {
      c.copy(low).lerp(top, k)
      if (z < 81.65) c.lerp(cloud, 0.5)
    } else if (rock(x, y, z)) c.setRGB(R * 0.24, G * 0.27, B * 0.55)
    else return null
    return [x, y, -z, c.r, c.g, c.b]
  }
  for (let t = 0; t < ix.length; t += 3) {
    const q = [paint(ix[t]), paint(ix[t + 1]), paint(ix[t + 2])]
    if (q.some(v => !v)) continue
    for (const v of q) {
      P.push(...v.slice(0, 3))
      C.push(...v.slice(3))
    }
  }
  const n = new T.BufferGeometry()
  n.setAttribute('position', new T.Float32BufferAttribute(P, 3))
  n.setAttribute('color', new T.Float32BufferAttribute(C, 3))
  const o = new T.Mesh(
    n,
    new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -6}),
  )
  o.name = 'Crawler Canyon · night sky'
  for (const [m, order] of [[o, 1], [stars, 2]]) {
    m.userData.moving = true
    m.renderOrder = order
    m.material.transparent = true
    m.material.depthWrite = false
    m.material.opacity = 0
    m.onBeforeRender = () => {
      m.material.opacity = eve()
    }
    mesh.parent.add(m)
  }
}

export function starfield(x0, x1, y0, y1, z) {
  const P = [],
    C = [],
    c = new T.Color()
  const tri = (a, b, d, k) => {
    P.push(...a, ...b, ...d)
    c.set(k)
    for (let i = 0; i < 3; i++) C.push(c.r, c.g, c.b)
  }
  for (let i = 0; i < 70; i++) {
    const x = x0 + (x1 - x0) * randomAt2(i, 1),
      y = y0 + (y1 - y0) * (1 - randomAt2(i, 2) ** 1.6),
      r = 0.018 + 0.035 * randomAt2(i, 3) ** 2,
      k = i % 5 ? '#fff0d0' : '#9fe8ff'
    for (let j = 0; j < 4; j++) {
      const t = (j * PI) / 2,
        u = t + PI / 2
      tri(
        [x, y, -z],
        [x + r * 2.2 * cos(t), y + r * 2.2 * sin(t), -z],
        [x + r * 0.5 * cos(t + PI / 4), y + r * 0.5 * sin(t + PI / 4), -z],
        k,
      )
      tri(
        [x, y, -z],
        [x + r * 0.5 * cos(t + PI / 4), y + r * 0.5 * sin(t + PI / 4), -z],
        [x + r * 2.2 * cos(u), y + r * 2.2 * sin(u), -z],
        k,
      )
    }
  }
  const mx = x0 + (x1 - x0) * 0.42,
    my = y1 - 0.62,
    R = 0.42
  for (let i = 0; i < 24; i++) {
    const p = j => {
      const t = (j * tau) / 24
      return [mx + R * cos(t), my + R * sin(t), -z]
    }
    tri([mx, my, -z], p(i), p(i + 1), '#ffe9b0')
  }
  for (let i = 0; i < 24; i++) {
    const p = j => {
      const t = (j * tau) / 24
      return [mx + 0.17 + R * 0.86 * cos(t), my + 0.1 + R * 0.86 * sin(t), -z + 0.008]
    }
    tri([mx + 0.17, my + 0.1, -z + 0.008], p(i), p(i + 1), '#12194a')
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3))
  const m = new T.Mesh(g, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
  m.name = 'Crawler Canyon · night stars'
  return m
}
