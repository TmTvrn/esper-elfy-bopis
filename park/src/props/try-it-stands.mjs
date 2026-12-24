// Something to try in every room (guide 19.3). Each stand is one creature that is the toy: a grip at .93 m, a second grip
// at .68 m that works the same toy, a plate with the verb in the land's letters, and a rail that grows out of it on both
// sides for whoever is waiting. The body is a plan prop (try_<key>, solid); what moves and the answer to E are made
// here. The bathrooms use their own basins.
import * as T from 'three'
import {builder, define, solid, lit, glass, mix, sunlit, PI, sin, cos} from '../core/prop-kit.mjs'
import {ctx} from '../core/scene-context.mjs'
import {every} from '../core/clock.mjs'
import {cue} from '../sound/index.mjs'
import {board} from '../style/signage.mjs'
import {voice} from '../style/land-letters.mjs'
import {addTouchable} from '../core/touchables.mjs'
import {LANDS} from '../core/lands.mjs'
import {CREATURES} from './try-it-creatures.mjs'

const INK = '#2b2740',
  CREAM = '#fff1cc',
  WHITE = '#fff8ee',
  WOOD = '#9a6a45'
const ball = (b, r, x, y, z, c, o = {}) => b.ball(r, x, y, z, {c, detail: r > 0.13 ? 1 : 0, ...o})
const disc = (b, r, h, x, y, z, c, o = {}) => b.cyl(r, h, x, y, z, {c, n: 12, ...o})
const rod = (b, pts, r, c, n = 5) => b.bar(pts, r, {c, n})
const lathe = (b, prof, c, x = 0, y = 0, z = 0, o = {}) => b.lathe(prof, x, y, z, {c, n: 11, ...o})

// alien eyes on a front face; lids makes them sleepy, frown makes them cross
function eyes(b, list, r, {lids, frown} = {}) {
  for (const [x, y, z] of list) {
    b.ball(r, x, y, z, {c: WHITE, detail: r > 0.05 ? 1 : 0})
    if (lids) {
      b.ball(r * 1.08, x, y + r * 0.22, z - r * 0.1, {c: lids, detail: 1, s: [1, 0.7, 1]})
      b.box(r * 1.5, r * 0.14, r * 0.2, x, y - r * 0.3, z - r * 0.98, {c: INK})
    } else {
      b.ball(r * 0.48, x, y - r * 0.05, z - r * 0.72, {c: INK, detail: 0})
      ball(b, r * 0.14, x + r * 0.18, y + r * 0.16, z - r * 1.16, WHITE, {glow: true})
    }
    if (frown) b.box(r * 2.1, r * 0.34, r * 0.4, x, y + r * 0.92, z - r * 0.7, {c: INK, rz: x < 0 ? -0.42 : 0.42})
  }
}
// a star with n points, flat, facing front
const star = (b, n, r, x, y, z, c, o = {}) => {
  for (let i = 0; i < n; i++) {
    const a = PI / 2 + (i * PI * 2) / n,
      w = PI / n
    b.slab(
      [[0, 0], [r * 0.45 * cos(a - w), r * 0.45 * sin(a - w)], [r * cos(a), r * sin(a)], [r * 0.45 * cos(a + w), r * 0.45 * sin(a + w)]],
      0.03,
      x,
      y,
      z,
      {c, ...o},
    )
  }
}

// the rail: one bar that comes up from the floor on one side, passes behind the body and goes down on the other
function rail(b, L) {
  rod(
    b,
    [
      [-0.57, 0, 0.02],
      [-0.58, 0.55, 0.02],
      [-0.56, 0.9, 0.05],
      [-0.47, 1, 0.13],
      [-0.25, 1.01, 0.22],
      [0, 1.01, 0.23],
      [0.25, 1.01, 0.22],
      [0.47, 1, 0.13],
      [0.56, 0.9, 0.05],
      [0.58, 0.55, 0.02],
      [0.57, 0, 0.02],
    ],
    0.032,
    L.metal[0],
    5,
  )
  rod(b, [[0, 0.9, 0.02], [0, 1.01, 0.23]], 0.04, L.metal[0])
  for (const x of [-0.57, 0.57]) {
    disc(b, 0.07, 0.035, x, 0.018, 0.02, L.metal[1])
    ball(b, 0.05, x, 0.99 + 0.0, 0.05, L.seat[0], {s: [0.9, 0.9, 1.4]})
  }
}
const foot = (b, L, r = 0.26, c = L.wall[1]) =>
  lathe(b, [[0.001, 0], [r, 0], [r * 0.94, 0.05], [r * 0.6, 0.1]], c)

// Grips: the same two in shape everywhere in one stand, one at .93 for grown hands and one at .68 for small ones.
// kind: lever (swings down), rope (pulls down), crank (turns), paw (waves)
const GRIP = {
  lever: {
    build: (b, L) => {
      rod(b, [[0, 0, 0], [0, 0.02, -0.14]], 0.022, L.metal[0])
      ball(b, 0.052, 0, 0.03, -0.17, L.pop, {detail: 1})
    },
    move: (w, e, s) => ({rx: -0.9 * Math.abs(sin(s * 5)) * w}),
  },
  rope: {
    build: (b, L) => {
      rod(b, [[0, 0.03, 0], [0, 0.01, -0.11], [0, -0.09, -0.12]], 0.014, CREAM, 5)
      b.ring(0.05, 0.016, 0, -0.13, -0.12, {c: L.pop, n: 12, m: 4})
    },
    move: (w, e, s) => ({y: -0.07 * Math.abs(sin(s * 5)) * w}),
  },
  crank: {
    build: (b, L) => {
      b.ring(0.085, 0.016, 0, 0, -0.05, {c: L.metal[0], n: 14, m: 4})
      for (let i = 0; i < 3; i++) {
        const a = (i * PI) / 3
        rod(b, [[-0.08 * cos(a), -0.08 * sin(a), -0.05], [0.08 * cos(a), 0.08 * sin(a), -0.05]], 0.008, L.metal[0], 4)
      }
      ball(b, 0.033, 0.085, 0, -0.08, L.pop)
      rod(b, [[0, 0, 0], [0, 0, -0.05]], 0.02, L.metal[1])
    },
    move: (w, e) => ({rz: -e * PI * 6}),
  },
  paw: {
    build: (b, L) => {
      rod(b, [[0, 0, 0], [0, 0.01, -0.1]], 0.028, L.seat[0])
      ball(b, 0.055, 0, 0.02, -0.13, L.pop, {detail: 1, s: [1, 1, 0.7]})
      for (const x of [-0.045, 0, 0.045]) ball(b, 0.022, x, 0.075 - Math.abs(x) * 0.3, -0.14, CREAM)
    },
    move: (w, e, s) => ({rz: 0.6 * sin(s * 9) * w}),
  },
}

// A flat mat under each stand, the land's floor one tone lighter with a lit edge, and two footprints at its front edge
// where the next one waits. 60 triangles, under 12 mm, the same shape everywhere.
const MAT = {r: 0.72, z: -0.14}

function mat(b, L) {
  const floor = sunlit(L.floor[1], 0.22),
    print = L.floor[2],
    edge = mix(L.glow, L.floor[1], 0.2),
    {r: R, z: Z} = MAT
  const at = (r, i, y, x = 0, z = Z, n = 16) => [x + r * cos((i * PI * 2) / n), y, z + r * sin((i * PI * 2) / n)]
  for (let i = 0; i < 16; i++) {
    b.tri([0, 0.007, Z], at(R - 0.05, i, 0.007), at(R - 0.05, i + 1, 0.007), {c: floor})
    const [a, c, d, e] = [at(R - 0.05, i, 0.009), at(R - 0.05, i + 1, 0.009), at(R, i + 1, 0.004), at(R, i, 0.004)]
    b.tri(a, e, d, {c: edge, glow: true})
    b.tri(a, d, c, {c: edge, glow: true})
  }
  // alien prints: a round heel and two splayed toes, toes toward the stand
  for (const [x, z] of [[0.24, -0.68], [0.45, -0.63]]) {
    const y = 0.011
    for (let i = 1; i < 5; i++) b.tri(at(0.055, 0, y, x, z, 6), at(0.055, i, y, x, z, 6), at(0.055, i + 1, y, x, z, 6), {c: print})
    for (const k of [-1, 1]) {
      const p = [x + k * 0.012, y, z + 0.045],
        q = [x + k * 0.085, y, z + 0.14],
        w = [x + k * 0.052, y, z + 0.038]
      b.tri(...(k > 0 ? [p, w, q] : [p, q, w]), {c: print})
    }
  }
}

// ---- the twenty-two. land, name, verb (also on the plate), answer, sound; grips [kind, x, y, z] twice; plate [y,z];
// body(b,L) stands still; move: [pivot, build(b,L), motion(w,e,s)] with w=0..1..0 over the go and e=0..1
const TOYS = {
  post: {
    land: 'star',
    name: 'Parcel scale',
    verb: 'Weigh a parcel',
    say: 'Two hundred grams of pure hope. It may stay.',
    cue: 'tap_slide',
    plate: [0.45, -0.31],
    grips: [['lever', 0.3, 0.93, -0.2], ['rope', -0.33, 0.7, -0.19]],
    body: (b, L) => {
      foot(b, L, 0.24)
      for (const s of [-1, 1])
        for (const [z, h] of [[-0.16, 0.3], [0.12, 0.34]])
          rod(b, [[s * 0.2, 0.55, z * 0.6], [s * 0.4, h + 0.12, z], [s * 0.39, 0.02, z - 0.02]], 0.032, L.metal[0])
      b.ball(0.3, 0, 0.72, 0, {c: L.wall[1], detail: 1, s: [1, 1.05, 0.82]})
      b.ball(0.19, 0, 1.0, -0.13, {c: L.wall[2], detail: 1})
      eyes(b, [[-0.085, 1.06, -0.27], [0.085, 1.06, -0.27]], 0.075)
      for (const s of [-1, 1]) {
        rod(b, [[s * 0.08, 1.15, -0.12], [s * 0.17, 1.38, -0.16], [s * 0.27, 1.41, -0.17]], 0.012, L.metal[0])
        star(b, 8, 0.055, s * 0.29, 1.42, -0.17, L.pop)
      }
      disc(b, 0.11, 0.03, 0, 0.7, -0.25, CREAM, {rx: PI / 2})
      b.ring(0.11, 0.014, 0, 0.7, -0.265, {c: L.metal[0], n: 12, m: 4})
    },
    move: [
      [
        [0, 0.7, -0.28],
        (b, L) => {
          b.box(0.016, 0.09, 0.008, 0, 0.04, 0, {c: '#c22a5c'})
          ball(b, 0.016, 0, 0, 0, INK)
        },
        (w, e, s) => ({rz: -2.4 * w + 0.15 * sin(s * 14) * w}),
      ],
      [
        [0, 1.12, 0.12],
        (b, L) => {
          disc(b, 0.2, 0.03, 0, 0, -0.04, L.metal[0])
          b.chamfer(0.27, 0.19, 0.21, 0, 0.11, -0.04, {c: '#d9a066', r: 0.025})
          b.box(0.05, 0.195, 0.215, 0, 0.11, -0.04, {c: L.pop})
          b.box(0.275, 0.05, 0.215, 0, 0.11, -0.04, {c: L.pop})
          for (const s of [-1, 1]) ball(b, 0.05, s * 0.04, 0.23, -0.04, L.pop, {s: [1, 0.6, 0.6]})
        },
        (w, e, s) => ({y: -0.1 * w + 0.02 * sin(s * 12) * w}),
      ],
      ...[-1, 1].map(s => [
        [s * 0.1, 1.0, 0.14],
        (b, L) => {
          b.slab([[0, 0], [s * 0.1, 0.3], [s * 0.3, 0.34], [s * 0.36, 0.16], [s * 0.24, -0.02]], 0.04, 0, 0, 0, {c: L.seat[0]})
          for (const [x, y] of [[0.17, 0.2], [0.25, 0.11]])
            ball(b, 0.028, s * x, y, -0.03, L.pop, {s: [1, 1, 0.4]})
        },
        w => ({rz: -s * 0.65 * w}),
      ]),
    ],
  },
  collect: {
    land: 'collect',
    name: 'Ticket drum',
    verb: 'Turn the drum',
    say: 'Round it goes. Your ticket says: lucky day.',
    cue: 'tap_click',
    plate: [0.45, -0.25],
    grips: [['crank', 0.36, 0.93, -0.12], ['rope', -0.3, 0.7, -0.16]],
    body: (b, L) => {
      foot(b, L, 0.28)
      lathe(b, [[0.13, 0.08], [0.22, 0.3], [0.23, 0.5], [0.14, 0.7], [0.09, 0.8]], [L.wall[0], L.wall[1]])
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3
        rod(
          b,
          [[0.14 * cos(a), 0.12, 0.14 * sin(a)], [0.235 * cos(a), 0.4, 0.235 * sin(a)], [0.1 * cos(a), 0.79, 0.1 * sin(a)]],
          0.014,
          L.metal[0],
          4,
        )
      }
      for (const s of [-1, 1]) {
        rod(b, [[s * 0.1, 0.78, 0], [s * 0.34, 0.86, 0], [s * 0.37, 1.12, 0]], 0.04, L.metal[0])
        ball(b, 0.1, s * 0.39, 1.3, -0.02, L.wall[2], {detail: 1})
        eyes(b, [[s * 0.39, 1.32, -0.1]], 0.06)
      }
      b.chamfer(0.2, 0.09, 0.08, 0, 0.64, -0.19, {c: INK, r: 0.02})
    },
    move: [
      [
        [0, 1.12, 0],
        (b, L) => {
          disc(b, 0.25, 0.56, 0, 0, 0, L.seat[0], {rz: PI / 2, n: 12})
          for (let i = 0; i < 8; i++) {
            const a = (i * PI) / 4
            b.box(0.5, 0.06, 0.06, 0, 0.25 * cos(a), 0.25 * sin(a), {c: i % 2 ? L.pop : CREAM, rx: a})
          }
          for (const s of [-1, 1]) b.ring(0.25, 0.025, s * 0.29, 0, 0, {c: L.metal[0], ry: PI / 2, n: 12, m: 4})
        },
        (w, e) => ({rx: e * PI * 8}),
      ],
      [
        [0, 0.64, -0.2],
        (b, L) => {
          b.box(0.13, 0.012, 0.24, 0, 0, 0.08, {c: CREAM})
          b.box(0.08, 0.014, 0.03, 0, 0, -0.01, {c: L.pop})
        },
        (w, e) => ({z: -0.18 * Math.min(1, w * 2), rx: -0.35 * w}),
      ],
    ],
  },
  ink: {
    land: 'paper',
    name: 'Little press',
    verb: 'Pull the press lever',
    say: 'Thump. A crooked star, printed by you.',
    cue: 'tap_thud',
    plate: [0.45, -0.27],
    grips: [['lever', 0.34, 0.93, -0.17], ['lever', -0.34, 0.68, -0.17]],
    body: (b, L) => {
      foot(b, L, 0.3, L.wall[0])
      for (let i = 0; i < 9; i++) {
        const x = -0.24 + i * 0.06
        b.box(0.055, 0.6, 0.3 - (i % 2) * 0.06, x, 0.4, 0, {c: i % 2 ? L.wall[2] : L.wall[1]})
      }
      b.chamfer(0.66, 0.08, 0.4, 0, 0.74, -0.02, {c: L.metal[0], r: 0.02})
      b.box(0.36, 0.012, 0.25, 0, 0.79, -0.06, {c: WHITE})
      star(b, 5, 0.07, 0, 0.8, -0.06, L.pop, {rx: PI / 2})
      for (const s of [-1, 1]) {
        rod(b, [[s * 0.3, 0.76, 0.09], [s * 0.33, 1.2, 0.09], [s * 0.26, 1.4, 0.09]], 0.045, L.metal[1])
        b.ring(0.07, 0.03, s * 0.33, 1.45, 0.09, {c: L.metal[0], n: 12, m: 4, arc: PI * 1.6})
      }
    },
    move: [
      [
        [0, 1.16, 0.02],
        (b, L) => {
          b.chamfer(0.5, 0.24, 0.3, 0, 0.04, 0, {c: L.seat[0], r: 0.06})
          b.chamfer(0.38, 0.06, 0.24, 0, -0.1, 0, {c: INK, r: 0.015})
          eyes(b, [[-0.11, 0.07, -0.14], [0.11, 0.07, -0.14]], 0.07)
          b.box(0.18, 0.025, 0.02, 0, -0.04, -0.155, {c: INK})
          for (let i = 0; i < 5; i++) b.box(0.08, 0.16, 0.02, -0.2 + i * 0.1, 0.23, 0, {c: i % 2 ? WHITE : L.seat[0], rz: (i - 2) * -0.16})
        },
        (w, e, s) => ({y: -0.3 * (s < 0.3 ? s / 0.3 : Math.max(0, 1 - (s - 0.6) / 0.5)) * (s > 0 ? 1 : 0)}),
      ],
    ],
  },
  game: {
    land: 'midway',
    name: 'Dice tumbler',
    verb: 'Roll the die',
    say: 'A four! The cup looks very pleased with itself.',
    cue: 'tap_capsule',
    plate: [0.45, -0.25],
    grips: [['lever', 0.36, 0.93, -0.14], ['paw', -0.33, 0.68, -0.14]],
    body: (b, L) => {
      foot(b, L, 0.3, L.wall[0])
      lathe(b, [[0.12, 0.08], [0.09, 0.3], [0.17, 0.55], [0.19, 0.66]], L.wall[1])
      lathe(b, [[0.001, 0.66], [0.21, 0.68], [0.3, 1.05], [0.34, 1.3]], L.wall[2])
      for (let i = 0; i < 7; i++) {
        const a = PI / 2 + (i - 3) * 0.42
        rod(b, [[0.215 * cos(a), 0.69, -0.215 * sin(a)], [0.345 * cos(a), 1.29, -0.345 * sin(a)]], 0.026, i % 2 ? CREAM : L.pop, 5)
      }
      b.ring(0.34, 0.032, 0, 1.3, 0, {c: L.metal[0], rx: PI / 2, n: 14, m: 4})
      eyes(b, [[-0.12, 1.14, -0.3], [0.12, 1.14, -0.3]], 0.085)
      b.slab([[-0.15, 0.05], [0.15, 0.05], [0.09, -0.07], [-0.09, -0.07]], 0.06, 0, 0.9, -0.27, {c: INK})
      for (const x of [-0.08, 0, 0.08]) {
        b.box(0.05, 0.04, 0.02, x, 0.93, -0.31, {c: WHITE})
      }
    },
    move: [
      [
        [0, 1.42, 0],
        (b, L) => {
          b.chamfer(0.25, 0.25, 0.25, 0, 0, 0, {c: CREAM, r: 0.05})
          for (const [x, y] of [[-0.06, 0.06], [0.06, -0.06], [0, 0]])
            ball(b, 0.027, x, y, -0.127, INK)
          for (const x of [-0.06, 0.06]) ball(b, 0.027, x, 0.127, 0, L.pop)
          ball(b, 0.035, 0.127, 0, 0, L.pop)
        },
        (w, e, s) => ({y: 0.3 * w, z: -0.1 * w, rx: e * PI * 4, rz: e * PI * 2}),
      ],
    ],
  },
  cycle: {
    land: 'yard',
    name: 'Pedal bell',
    verb: 'Spin the wheel',
    say: 'The bell on its head goes with it. Ting, ting.',
    cue: 'bell',
    plate: [0.42, -0.2],
    grips: [['crank', 0.4, 0.93, -0.1], ['rope', -0.36, 0.72, -0.1]],
    body: (b, L) => {
      for (const s of [-1, 1]) {
        rod(b, [[s * 0.34, 0.03, -0.05], [s * 0.2, 0.5, 0.08], [0, 1.06, 0.1]], 0.055, L.wall[1], 8)
        disc(b, 0.09, 0.06, s * 0.34, 0.04, -0.05, L.metal[1])
      }
      b.chamfer(0.56, 0.18, 0.14, 0, 0.42, -0.09, {c: L.wall[0], r: 0.04})
      rod(b, [[0, 1.06, 0.1], [0, 1.45, 0.08]], 0.035, L.metal[0])
      for (const s of [-1, 1]) {
        rod(b, [[s * 0.1, 0.9, 0.08], [s * 0.42, 0.93, -0.04]], 0.03, L.metal[0])
      }
      rod(b, [[-0.28, 0.6, 0.04], [-0.36, 0.72, -0.08]], 0.025, L.metal[0])
    },
    move: [
      [
        [0, 1.06, -0.03],
        (b, L) => {
          b.ring(0.34, 0.05, 0, 0, 0, {c: INK, n: 16, m: 4})
          b.ring(0.29, 0.018, 0, 0, 0, {c: L.pop, n: 16, m: 4})
          for (let i = 0; i < 8; i++) {
            const a = (i * PI) / 4
            rod(b, [[0, 0, 0], [0.29 * cos(a), 0.29 * sin(a), 0]], 0.012, CREAM, 4)
            ball(b, 0.03, 0.34 * cos(a), 0.34 * sin(a), -0.045, L.glow, {glow: true})
          }
          disc(b, 0.13, 0.08, 0, 0, -0.02, L.seat[0], {rx: PI / 2})
          eyes(b, [[0, 0, -0.07]], 0.085)
        },
        (w, e) => ({rz: -e * PI * 6}),
      ],
      [
        [0, 1.49, 0.08],
        (b, L) => {
          lathe(b, [[0.13, -0.08], [0.1, -0.03], [0.08, 0.06], [0.001, 0.1]], '#ffd166')
          ball(b, 0.035, 0, -0.09, 0, INK)
        },
        (w, e, s) => ({rz: 0.55 * sin(s * 16) * w}),
      ],
    ],
  },
  canyon: {
    land: 'yard',
    name: 'Crawler ramp',
    verb: 'Send the crawler',
    say: 'Down it goes, over every bump.',
    cue: 'tap_slide',
    plate: [0.45, -0.25],
    grips: [['lever', 0.34, 0.93, -0.16], ['lever', -0.34, 0.68, -0.16]],
    body: (b, L) => {
      for (const [x, h, r] of [[-0.33, 1.22, 0.17], [0.33, 0.82, 0.15]]) {
        lathe(
          b,
          [[r, 0], [r * 0.82, h * 0.3], [r * 0.95, h * 0.34], [r * 0.7, h * 0.66], [r * 0.82, h * 0.7], [r * 0.6, h], [0.001, h + 0.04]],
          L.wall[1],
          x,
          0,
          0.03,
          {n: 9},
        )
        for (const t of [0.32, 0.68]) b.ring(r * 0.86, 0.016, x, h * t, 0.03, {c: L.wall[2], rx: PI / 2, n: 12, m: 4})
      }
      eyes(b, [[-0.4, 1.06, -0.11], [-0.26, 1.06, -0.11]], 0.06)
      b.slab([[-0.36, 1.02], [0.36, 0.66], [0.36, 0.6], [-0.36, 0.95]], 0.24, 0, 0, -0.04, {c: WOOD})
      for (let i = 0; i < 6; i++) ball(b, 0.028, -0.27 + i * 0.108, 1.0 - i * 0.054, -0.04, L.seat[0])
      rod(b, [[-0.33, 1.24, 0.03], [-0.33, 1.52, 0.03]], 0.014, L.metal[0])
      b.tri([-0.32, 1.52, 0.03], [-0.1, 1.44, 0.03], [-0.32, 1.36, 0.03], {c: L.pop})
      b.tri([-0.32, 1.52, 0.03], [-0.32, 1.36, 0.03], [-0.1, 1.44, 0.03], {c: L.pop})
      b.chamfer(0.5, 0.15, 0.1, 0, 0.45, -0.2, {c: L.wall[0], r: 0.03})
      rod(b, [[-0.3, 0.45, -0.1], [0.3, 0.45, -0.1]], 0.04, L.metal[1])
    },
    move: [
      [
        [-0.22, 1.08, -0.05],
        (b, L) => {
          b.chamfer(0.24, 0.11, 0.18, 0, 0, 0, {c: L.pop, r: 0.035})
          b.chamfer(0.13, 0.09, 0.14, -0.02, 0.09, 0, {c: CREAM, r: 0.03})
          eyes(b, [[0.04, 0.12, -0.08]], 0.035)
          for (const x of [-0.09, 0.09]) for (const z of [-0.11, 0.11]) disc(b, 0.055, 0.045, x, -0.06, z, INK, {rx: PI / 2})
        },
        (w, e, s) => ({x: 0.48 * w, y: -0.24 * w + 0.03 * Math.abs(sin(s * 14)) * w, rz: -0.45 * Math.min(1, w * 4)}),
      ],
    ],
  },
  skiff: {
    land: 'yard',
    name: 'Test tank',
    verb: 'Push the skiff',
    say: 'Full sail across a very small sea.',
    cue: 'tap_pour',
    plate: [0.48, -0.33],
    grips: [['lever', 0.38, 0.93, -0.21], ['crank', -0.33, 0.68, -0.22]],
    body: (b, L) => {
      for (const x of [-0.26, 0.26]) {
        disc(b, 0.14, 0.1, x, 0.14, -0.08, INK, {rx: PI / 2})
        disc(b, 0.06, 0.12, x, 0.14, -0.08, L.metal[0], {rx: PI / 2})
      }
      b.ball(0.34, 0, 0.62, 0, {c: L.wall[1], detail: 1, s: [1.35, 1, 0.78]})
      b.chamfer(0.86, 0.1, 0.44, 0, 0.9, 0, {c: L.metal[0], r: 0.04})
      b.box(0.76, 0.03, 0.34, 0, 0.955, 0, {c: '#4fb8d8'})
      for (const z of [-0.2, 0.2]) b.box(0.86, 0.09, 0.04, 0, 0.98, z, {c: L.metal[0]})
      for (const x of [-0.42, 0.42]) b.box(0.04, 0.09, 0.44, x, 0.98, 0, {c: L.metal[0]})
      eyes(b, [[-0.14, 0.73, -0.25], [0.14, 0.73, -0.25]], 0.085)
      for (const s of [-1, 1])
        b.slab([[0, 0], [s * 0.2, 0.16], [s * 0.24, -0.02], [s * 0.14, -0.1]], 0.05, s * 0.42, 0.66, 0.02, {c: L.seat[0]})
    },
    move: [
      [
        [-0.22, 1.0, 0],
        (b, L) => {
          b.chamfer(0.3, 0.08, 0.14, 0, 0.02, 0, {c: L.pop, r: 0.035})
          rod(b, [[0, 0.05, 0], [0, 0.48, 0]], 0.012, INK, 4)
          for (const [a, c] of [[[0.012, 0.47, 0], [0.2, 0.12, 0]], [[-0.012, 0.4, 0], [-0.14, 0.14, 0]]]) {
            const d = [a[0], 0.1, 0]
            b.tri(a, c, d, {c: CREAM})
            b.tri(a, d, c, {c: CREAM})
          }
        },
        (w, e, s) => ({x: 0.44 * w, y: 0.025 * sin(s * 9) * w, rz: 0.12 * sin(s * 7) * w}),
      ],
    ],
  },
  skyway: {
    land: 'yard',
    name: 'Hand propeller',
    verb: 'Crank the propeller',
    say: 'Whirr. Ready for takeoff.',
    cue: 'tap_stroke',
    plate: [0.45, -0.24],
    grips: [['crank', 0.3, 0.93, -0.14], ['crank', -0.3, 0.68, -0.15]],
    body: (b, L) => {
      foot(b, L, 0.3)
      lathe(b, [[0.22, 0.08], [0.17, 0.5], [0.1, 0.95], [0.13, 1.06], [0.15, 1.2], [0.001, 1.3]], L.wall[1])
      for (const y of [0.3, 0.62, 0.9]) b.ring(0.21 - y * 0.11, 0.022, 0, y, 0, {c: CREAM, rx: PI / 2, n: 12, m: 4})
      for (const s of [-1, 1]) {
        b.slab([[0, 0], [s * 0.26, 0.1], [s * 0.3, 0.2], [s * 0.04, 0.16]], 0.04, s * 0.1, 0.72, 0.04, {c: L.seat[0]})
        rod(b, [[s * 0.14, s > 0 ? 0.9 : 0.66, -0.02], [s * 0.3, s > 0 ? 0.93 : 0.68, -0.12]], 0.026, L.metal[0])
      }
      eyes(b, [[0, 1.14, -0.13]], 0.095)
      rod(b, [[0, 1.24, 0], [0, 1.34, -0.06]], 0.04, L.metal[0])
    },
    move: [
      [
        [0, 1.29, -0.13],
        (b, L) => {
          for (let i = 0; i < 3; i++) {
            const a = PI / 2 + (i * PI * 2) / 3,
              p = 0.27
            b.slab(
              [
                [0, 0],
                [p * cos(a - 0.28), p * sin(a - 0.28)],
                [p * 1.16 * cos(a), p * 1.16 * sin(a)],
                [p * cos(a + 0.28), p * sin(a + 0.28)],
              ],
              0.03,
              0,
              0,
              0,
              {c: i ? CREAM : L.pop},
            )
          }
          disc(b, 0.07, 0.07, 0, 0, -0.03, '#ffd166', {rx: PI / 2})
        },
        (w, e) => ({rz: -e * PI * 10}),
      ],
    ],
  },
  grin: {
    land: 'midway',
    name: 'Thunder sheet',
    verb: 'Shake the thunder',
    say: 'A small storm. The house pretends to be frightened.',
    cue: 'tap_rustle',
    plate: [0.42, -0.25],
    grips: [['rope', 0.34, 0.95, -0.12], ['rope', -0.34, 0.72, -0.12]],
    body: (b, L) => {
      foot(b, L, 0.3, L.wall[0])
      for (const x of [-0.14, 0, 0.14]) {
        rod(b, [[x * 1.3, 0.1, 0.06], [x * 0.6, 0.55, 0.1], [x, 1.28, 0.14]], 0.04, '#7a6fa8')
      }
      disc(b, 0.22, 0.2, 0, 0.42, -0.02, L.seat[0])
      for (const y of [0.32, 0.52]) b.ring(0.22, 0.022, 0, y, -0.02, {c: L.metal[0], rx: PI / 2, n: 12, m: 4})
      b.at(0, -0.11, 0, 0, () => {
        for (const [x, y, z, r] of [
          [0, 1.42, 0.08, 0.24],
          [-0.27, 1.37, 0.08, 0.18],
          [0.27, 1.37, 0.08, 0.18],
          [-0.12, 1.55, 0.1, 0.15],
          [0.14, 1.54, 0.1, 0.16],
        ])
          ball(b, r, x, y, z, '#8d83b8', {detail: 1})
        eyes(b, [[-0.1, 1.45, -0.14], [0.1, 1.45, -0.14]], 0.07, {frown: true})
        b.box(0.16, 0.025, 0.02, 0, 1.32, -0.17, {c: INK})
      })
      for (const s of [-1, 1]) {
        rod(b, [[s * 0.26, 1.3, 0], [s * 0.43, 1.23, -0.08], [s * 0.3, 1.17, -0.14]], 0.035, '#8d83b8')
        ball(b, 0.055, s * 0.29, 1.17, -0.15, '#c9c1e6')
        rod(b, [[s * 0.14, 1, 0.05], [s * 0.34, 0.96, -0.1]], 0.025, L.metal[0])
        rod(b, [[s * 0.15, 0.66, 0.05], [s * 0.34, 0.73, -0.1]], 0.025, L.metal[0])
      }
    },
    move: [
      [
        [0, 1.16, -0.16],
        (b, L) => {
          b.box(0.6, 0.5, 0.015, 0, -0.26, 0, {c: '#c3d0e2'})
          for (let i = 0; i < 4; i++) b.box(0.6, 0.018, 0.028, 0, -0.08 - i * 0.12, 0, {c: '#8b98b0'})
          b.slab(
            [[-0.05, 0.12], [0.1, 0.12], [0.01, -0.01], [0.08, -0.01], [-0.08, -0.2], [-0.02, -0.05], [-0.08, -0.05]],
            0.014,
            0,
            -0.25,
            -0.02,
            {c: '#ffd166'},
          )
        },
        (w, e, s) => ({rx: 0.4 * sin(s * 19) * w, rz: 0.06 * sin(s * 27) * w}),
      ],
    ],
  },
  canteen: {
    land: 'market',
    name: 'Pie spinner',
    verb: 'Spin the pie stand',
    say: 'Round come the pies. Choosing is the hard part.',
    cue: 'tap_slide',
    plate: [0.45, -0.2],
    grips: [['crank', 0.34, 0.93, -0.1], ['lever', -0.34, 0.68, -0.12]],
    body: (b, L) => {
      foot(b, L, 0.3)
      lathe(b, [[0.16, 0.08], [0.08, 0.3], [0.14, 0.48], [0.08, 0.66], [0.12, 0.82], [0.34, 0.86], [0.36, 0.9], [0.001, 0.91]], L.wall[1])
      for (let i = 0; i < 10; i++) {
        const a = (i * PI) / 5
        ball(b, 0.055, 0.34 * cos(a), 0.86, 0.34 * sin(a) * 0.8, i % 2 ? CREAM : L.seat[0], {s: [1, 0.8, 1]})
      }
      for (const s of [-1, 1])
        rod(b, [[s * 0.08, s > 0 ? 0.72 : 0.6, 0], [s * 0.34, s > 0 ? 0.93 : 0.68, -0.08]], 0.028, L.metal[1])
      b.cyl(0.31, 0.34, 0, 1.09, 0.02, {c: '#dff4ff', glass: true, n: 16})
      b.lathe([[0.31, 0], [0.26, 0.13], [0.15, 0.21], [0.001, 0.24]], 0, 1.26, 0.02, {c: '#dff4ff', glass: true, n: 16})
      b.ring(0.31, 0.018, 0, 0.92, 0.02, {c: L.metal[0], rx: PI / 2, n: 14, m: 4})
      ball(b, 0.08, 0, 1.5, 0.02, L.metal[0], {detail: 1})
      eyes(b, [[-0.11, 1.38, -0.24], [0.11, 1.38, -0.24]], 0.065)
    },
    move: [
      [
        [0, 0.93, 0.02],
        (b, L) => {
          for (let i = 0; i < 4; i++) {
            const a = (i * PI) / 2 + 0.4,
              x = 0.16 * cos(a),
              z = 0.16 * sin(a)
            lathe(b, [[0.085, 0], [0.12, 0.07], [0.001, 0.12]], '#d9a066', x, 0, z, {n: 10})
            ball(b, 0.035, x, 0.13, z, ['#c22a5c', '#6fd6c4', '#9b7ede', '#8ccf5c'][i])
          }
          lathe(b, [[0.08, 0], [0.09, 0.07], [0.001, 0.14]], '#d9a066', 0, 0.12, 0, {n: 10})
        },
        (w, e) => ({ry: e * PI * 4}),
      ],
      [
        [0, 0.9, -0.28],
        (b, L) => {
          b.chamfer(0.19, 0.04, 0.2, 0, 0, -0.04, {c: '#ff6f91', r: 0.018})
          b.chamfer(0.19, 0.14, 0.04, 0, -0.07, -0.14, {c: '#ff6f91', r: 0.018})
          b.box(0.015, 0.02, 0.18, 0, 0.022, -0.04, {c: '#c22a5c'})
        },
        (w, e, s) => ({z: -0.07 * w, rx: -0.25 * w + 0.15 * sin(s * 10) * w, sy: 1 + 0.6 * w}),
      ],
    ],
  },
  dining: {
    land: 'market',
    name: 'Spice mill',
    verb: 'Turn the mill',
    say: 'It smells of warm orange and something green.',
    cue: 'tap_stroke',
    plate: [0.45, -0.29],
    grips: [['crank', 0.34, 0.93, -0.16], ['lever', -0.33, 0.68, -0.17]],
    body: (b, L) => {
      foot(b, L, 0.3)
      lathe(b, [[0.22, 0.06], [0.29, 0.26], [0.27, 0.5], [0.13, 0.72], [0.16, 0.86], [0.25, 1.04], [0.22, 1.18], [0.1, 1.22]], WOOD)
      for (const [r, y] of [[0.29, 0.28], [0.135, 0.72], [0.25, 1.05]])
        b.ring(r, 0.026, 0, y, 0, {c: L.metal[0], rx: PI / 2, n: 14, m: 4})
      eyes(b, [[-0.09, 1.07, -0.23], [0.09, 1.07, -0.23]], 0.07)
      b.ball(0.06, 0, 0.93, -0.2, {c: L.seat[0], detail: 1})
      b.slab([[-0.11, 0.02], [0, -0.035], [0.11, 0.02], [0, -0.01]], 0.03, 0, 0.84, -0.17, {c: INK})
      for (const s of [-1, 1])
        rod(b, [[s * 0.12, s > 0 ? 0.82 : 0.55, 0], [s * 0.33, s > 0 ? 0.93 : 0.68, -0.13]], 0.03, L.metal[1])
    },
    move: [
      [
        [0, 1.24, 0],
        (b, L) => {
          lathe(b, [[0.11, 0], [0.09, 0.07], [0.04, 0.11]], L.metal[0])
          rod(b, [[0, 0.08, 0], [0, 0.17, 0], [0.3, 0.19, 0]], 0.028, L.metal[0])
          ball(b, 0.075, 0.31, 0.23, 0, L.pop, {detail: 1})
        },
        (w, e) => ({ry: e * PI * 6}),
      ],
      [
        [0, 1.3, 0],
        (b, L) => {
          for (const [x, y, z, r, c] of [
            [-0.18, 0.02, -0.06, 0.05, '#ff8f6b'],
            [0.1, 0.14, -0.1, 0.04, '#8ccf5c'],
            [-0.06, 0.22, 0.05, 0.035, '#ffd166'],
            [0.2, 0.05, 0.08, 0.03, '#ff8f6b'],
          ])
            ball(b, r, x, y, z, c, {glow: true})
        },
        (w, e) => ({y: 0.22 * w - 0.3 * (w < 0.05 ? 1 : 0), ry: e * 5, s: w < 0.05 ? 0.001 : w}),
      ],
    ],
  },
  listen: {
    land: 'collect',
    name: 'Chime bars',
    verb: 'Tap the chime bars',
    say: 'Five notes. You may have just written a song.',
    cue: 'tap_song',
    plate: [0.45, -0.24],
    grips: [['rope', 0.36, 0.95, -0.12], ['lever', -0.36, 0.68, -0.12]],
    body: (b, L) => {
      foot(b, L, 0.3)
      lathe(b, [[0.18, 0.08], [0.1, 0.28], [0.16, 0.46], [0.07, 0.66]], L.wall[1])
      for (const s of [-1, 1]) {
        rod(b, [[0, 0.6, 0.04], [s * 0.34, 0.8, 0.04], [s * 0.42, 1.12, 0.04], [s * 0.3, 1.37, 0.04], [0, 1.46, 0.04]], 0.045, L.metal[0])
        rod(b, [[s * 0.3, 0.78, 0.02], [s * 0.37, s > 0 ? 0.95 : 0.68, -0.1]], 0.026, L.metal[0])
      }
      ball(b, 0.11, 0, 1.48, 0.02, L.wall[2], {detail: 1})
      eyes(b, [[-0.045, 1.5, -0.07], [0.045, 1.5, -0.07]], 0.045)
      b.chamfer(0.5, 0.14, 0.1, 0, 0.45, -0.19, {c: L.wall[0], r: 0.03})
      rod(b, [[-0.28, 1.32, 0.02], [0.28, 1.32, 0.02]], 0.018, L.metal[1])
    },
    move: [
      ...[0, 1, 2, 3, 4].map(i => [
        [-0.24 + i * 0.12, 1.3, 0.02],
        (b, L) => {
          const h = 0.5 - i * 0.06
          rod(b, [[0, 0, 0], [0, -0.08, 0]], 0.006, CREAM, 4)
          b.chamfer(0.085, h, 0.04, 0, -0.08 - h / 2, 0, {c: ['#ff8f6b', '#ffd166', '#8ccf5c', '#79b8ff', '#9b7ede'][i], r: 0.018})
        },
        (w, e, s) => ({rx: 0.45 * sin(s * 11 - i * 1.1) * w}),
      ]),
    ],
  },
  vault: {
    land: 'collect',
    name: 'Show turntable',
    verb: 'Turn the figure',
    say: 'Every side has something to find.',
    cue: 'tap_click',
    plate: [0.45, -0.33],
    grips: [['crank', 0.37, 0.93, -0.2], ['lever', -0.35, 0.68, -0.2]],
    body: (b, L) => {
      foot(b, L, 0.34)
      lathe(b, [[0.3, 0.06], [0.26, 0.2], [0.3, 0.34], [0.29, 0.62], [0.36, 0.82], [0.38, 0.9], [0.001, 0.91]], L.wall[1])
      for (let i = 0; i < 10; i++) {
        const a = (i * PI) / 5
        ball(b, 0.05, 0.36 * cos(a), 0.82, 0.36 * sin(a) * 0.78, L.metal[0])
      }
      for (const s of [-1, 1]) {
        b.chamfer(0.12, 0.5, 0.08, s * 0.4, 1.13, 0.12, {c: L.seat[0], r: 0.035})
        rod(b, [[s * 0.32, 0.85, 0.12], [s * 0.45, 1.3, 0.12], [s * 0.22, 1.5, 0.12], [0, 1.53, 0.12]], 0.03, L.metal[0])
        rod(b, [[s * 0.2, s > 0 ? 0.8 : 0.6, -0.1], [s * 0.36, s > 0 ? 0.93 : 0.68, -0.18]], 0.028, L.metal[1])
      }
      ball(b, 0.055, 0, 1.53, 0.12, L.glow, {glow: true})
    },
    move: [
      [
        [0, 0.93, 0],
        (b, L) => {
          disc(b, 0.27, 0.04, 0, 0, 0, L.seat[0])
          b.ball(0.17, 0, 0.19, 0, {c: '#9b7ede', detail: 1})
          b.ball(0.13, 0, 0.42, 0, {c: '#9b7ede', detail: 1})
          eyes(b, [[-0.055, 0.45, -0.11], [0.055, 0.45, -0.11]], 0.045)
          for (const s of [-1, 1]) {
            rod(b, [[s * 0.07, 0.52, 0], [s * 0.17, 0.65, 0]], 0.022, '#ffd166')
            ball(b, 0.04, s * 0.18, 0.66, 0, '#ffd166')
            ball(b, 0.06, s * 0.16, 0.2, -0.05, '#b9a4ff')
          }
          ball(b, 0.075, 0, 0.18, -0.14, CREAM, {detail: 0, s: [1, 1.2, 0.5]})
          b.slab([[-0.02, 0], [0.14, 0.07], [0.14, -0.07]], 0.03, 0, 0.2, 0.2, {c: L.pop})
        },
        (w, e) => ({ry: e * PI * 4, y: 0.06 * w}),
      ],
    ],
  },
  midway: {
    land: 'midway',
    name: 'Marble drop',
    verb: 'Drop a marble',
    say: 'Click, click, click, and into its pocket.',
    cue: 'tap_capsule',
    plate: [0.42, -0.2],
    grips: [['lever', 0.38, 0.93, -0.11], ['paw', -0.36, 0.68, -0.11]],
    body: (b, L) => {
      for (const s of [-1, 1]) {
        b.ball(0.09, s * 0.2, 0.05, -0.04, {c: L.pop, detail: 1, s: [1.1, 0.6, 1.6]})
        rod(b, [[s * 0.2, 0.06, 0], [s * 0.15, 0.32, 0.02], [s * 0.19, 0.6, 0.04]], 0.04, CREAM)
        for (const y of [0.18, 0.42]) b.ring(0.042, 0.016, s * (y < 0.3 ? 0.18 : 0.17), y, 0.01, {c: L.seat[0], rx: PI / 2, n: 10, m: 4})
      }
      disc(b, 0.36, 0.14, 0, 0.93, 0.06, L.wall[2], {rx: PI / 2, n: 20})
      b.ring(0.36, 0.035, 0, 0.93, -0.02, {c: L.metal[0], n: 16, m: 4})
      disc(b, 0.3, 0.02, 0, 0.93, -0.015, L.wall[0], {rx: PI / 2, n: 20})
      for (let i = 0; i < 4; i++)
        b.box(0.3, 0.022, 0.06, i % 2 ? 0.07 : -0.07, 1.11 - i * 0.12, -0.045, {c: L.metal[0], rz: i % 2 ? 0.22 : -0.22})
      b.ball(0.15, 0, 1.4, 0.04, {c: L.seat[0], detail: 1})
      eyes(b, [[-0.09, 1.44, -0.09], [0.09, 1.44, -0.09], [0, 1.49, -0.07]], 0.05)
      lathe(b, [[0.1, 0], [0.001, 0.12]], L.pop, 0, 1.47, 0.06)
      for (const s of [-1, 1]) {
        rod(b, [[s * 0.26, 1.16, 0.06], [s * 0.46, 1.14, 0], [s * 0.45, 1.34, -0.04]], 0.032, L.seat[0])
        ball(b, 0.05, s * 0.45, 1.36, -0.05, CREAM)
        rod(b, [[s * 0.3, s > 0 ? 0.82 : 0.72, 0], [s * 0.38, s > 0 ? 0.93 : 0.68, -0.09]], 0.026, L.metal[1])
      }
    },
    move: [
      [
        [0, 1.19, -0.06],
        (b, L) => {
          ball(b, 0.052, 0, 0, 0, '#ffd166', {glow: true, detail: 1})
        },
        (w, e, s) => {
          const u = Math.min(1, s / 2)
          return {x: 0.17 * sin(u * PI * 4) * (u < 1 ? 1 : 0), y: -0.46 * u, s: 1 + 0.2 * w}
        },
      ],
      [
        [0, 1.49, -0.03],
        (b, L) => {
          for (let i = 0; i < 3; i++) {
            const a = (i * PI * 2) / 3 + 0.3
            ball(b, 0.055, 0.34 * cos(a), 0.09 * sin(a) - 0.02, 0, [L.pop, '#ffd166', '#ff8fb0'][i], {detail: 1})
          }
        },
        (w, e, s) => ({rz: 0.5 * sin(s * 6) * w, y: 0.07 * w}),
      ],
    ],
  },
  cove: {
    land: 'clock',
    name: 'Rain stick',
    verb: 'Turn the rain stick',
    say: 'Soft rain, indoors, for as long as you like.',
    cue: 'tap_pour',
    plate: [0.42, -0.24],
    grips: [['lever', 0.34, 0.93, -0.14], ['rope', -0.34, 0.72, -0.14]],
    body: (b, L) => {
      foot(b, L, 0.3)
      b.ball(0.26, 0, 0.45, 0.03, {c: L.wall[1], detail: 1, s: [1.2, 1.25, 0.85]})
      rod(b, [[0, 0.66, 0.08], [-0.05, 0.95, 0.15], [0.02, 1.22, 0.16], [0.16, 1.28, 0.1], [0.2, 1.32, 0.02]], 0.07, L.wall[1], 6)
      for (let i = 0; i < 3; i++)
        b.ring(0.078, 0.016, [-0.035, -0.045, -0.01, 0.06][i], 0.82 + i * 0.16, [0.12, 0.15, 0.16, 0.13][i], {
          c: L.wall[2],
          rx: PI / 2,
          n: 12,
          m: 4,
        })
      b.at(0, -0.23, 0, 0, () => {
        b.ball(0.14, 0.2, 1.55, -0.04, {c: L.wall[2], detail: 1})
        eyes(b, [[0.15, 1.59, -0.16], [0.27, 1.59, -0.14]], 0.055, {lids: L.wall[1]})
        rod(b, [[0.2, 1.67, 0], [0.25, 1.78, 0], [0.34, 1.76, 0]], 0.014, L.metal[0])
        b.ring(0.05, 0.018, 0.36, 1.73, 0, {c: L.pop, n: 10, m: 4, arc: PI * 1.4})
      })
      for (const s of [-1, 1]) {
        rod(b, [[s * 0.2, 0.62, 0.02], [s * 0.34, s > 0 ? 0.86 : 0.66, -0.04], [s * 0.34, s > 0 ? 0.93 : 0.72, -0.13]], 0.04, L.wall[1])
        b.ball(0.09, s * 0.2, 0.08, -0.08, {c: L.seat[0], detail: 0, s: [1, 0.7, 1.4]})
      }
    },
    move: [
      [
        [0, 1.14, -0.13],
        (b, L) => {
          disc(b, 0.085, 0.74, 0, 0, 0, WOOD, {rz: PI / 2, n: 9})
          for (let i = 0; i < 6; i++) b.ring(0.088, 0.018, -0.3 + i * 0.12, 0, 0, {c: i % 2 ? L.pop : CREAM, ry: PI / 2, n: 9, m: 3})
          for (const s of [-1, 1]) ball(b, 0.095, s * 0.38, 0, 0, L.metal[0], {detail: 0, s: [0.6, 1, 1]})
        },
        (w, e) => ({rz: e * PI * 2 + 0.0}),
      ],
    ],
  },
  opal: {
    land: 'paper',
    name: 'Light prism',
    verb: 'Turn the prism',
    say: 'Colors walk across the floor and back.',
    cue: 'tap_chime',
    plate: [0.45, -0.25],
    grips: [['crank', 0.38, 0.93, -0.14], ['lever', -0.36, 0.68, -0.14]],
    body: (b, L) => {
      foot(b, L, 0.3, L.wall[0])
      lathe(b, [[0.16, 0.08], [0.08, 0.35], [0.12, 0.55], [0.3, 0.72]], L.wall[1])
      for (let i = 0; i < 9; i++) {
        const a = PI * (0.06 + i * 0.11),
          c = i % 2 ? L.wall[2] : L.seat[0]
        b.slab(
          [[0, 0], [0.5 * cos(a - 0.19), 0.17 * sin(a - 0.19)], [0.5 * cos(a + 0.19), 0.17 * sin(a + 0.19)]],
          0.3,
          0,
          0.84,
          0.0,
          {c, rx: -1.2},
        )
        rod(b, [[0, 0.72, 0], [0.45 * cos(a), 0.82 + 0.03 * sin(a), -0.2 * sin(a) + 0.06]], 0.018, L.metal[0], 4)
      }
      for (const s of [-1, 1])
        rod(b, [[s * 0.14, s > 0 ? 0.66 : 0.5, 0], [s * 0.38, s > 0 ? 0.93 : 0.68, -0.12]], 0.028, L.metal[1])
      eyes(b, [[-0.08, 0.62, -0.19], [0.08, 0.62, -0.19]], 0.055)
    },
    move: [
      [
        [0, 0.86, 0.18],
        (b, L) => {
          for (let i = 0; i < 9; i++) {
            const a = PI * (0.06 + i * 0.11),
              c = i % 2 ? L.wall[2] : L.seat[0],
              p = [0, 0, 0],
              q = [0.46 * cos(a - 0.19), 0.55 * sin(a - 0.19), -0.1],
              r = [0.46 * cos(a + 0.19), 0.55 * sin(a + 0.19), -0.1]
            b.tri(p, q, r, {c})
            b.tri(p, r, q, {c})
            rod(b, [p, [0.46 * cos(a), 0.57 * sin(a), -0.11]], 0.014, L.metal[0], 4)
          }
          ball(b, 0.045, 0, 0.57, -0.12, L.glow, {glow: true})
        },
        w => ({rx: 0.5 * w}),
      ],
      [
        [0, 1.07, -0.05],
        (b, L) => {
          lathe(b, [[0.001, -0.2], [0.17, 0], [0.001, 0.23]], '#cfeaff', 0, 0, 0, {n: 6})
          for (let i = 0; i < 3; i++) {
            const a = (i * PI * 2) / 3
            ball(b, 0.04, 0.26 * cos(a), -0.06, 0.2 * sin(a), ['#ff8fb0', '#8effe6', '#ffe39a'][i], {glow: true})
          }
        },
        (w, e) => ({ry: e * PI * 4, y: 0.08 * w, z: -0.05 * w}),
      ],
    ],
  },
  orchard: {
    land: 'orchard',
    name: 'Sleepy bud',
    verb: 'Pull the sleepy bud',
    say: 'It opens, yawns, and closes again.',
    cue: 'tap_hop',
    plate: [0.42, -0.24],
    grips: [['rope', 0.37, 0.95, -0.12], ['paw', -0.34, 0.68, -0.13]],
    body: (b, L) => {
      foot(b, L, 0.3, L.wall[1])
      for (const x of [-0.09, 0.09])
        rod(b, [[x * 2, 0.04, 0], [x, 0.45, 0.04], [x * 0.4, 0.9, 0.08], [0, 1.12, 0.08]], 0.055, L.leaf[0], 7)
      rod(b, [[0, 0.1, 0.04], [0, 1.14, 0.08]], 0.075, L.leaf[0], 9)
      for (const s of [-1, 1]) {
        rod(
          b,
          [[0, s > 0 ? 0.7 : 0.5, 0.04], [s * 0.3, s > 0 ? 0.86 : 0.66, -0.02], [s * 0.37, s > 0 ? 0.95 : 0.68, -0.11]],
          0.03,
          L.leaf[1],
        )
        b.slab([[0, 0], [s * 0.18, 0.13], [s * 0.36, 0.08], [s * 0.2, -0.06]], 0.035, s * 0.04, s > 0 ? 0.62 : 0.34, 0.04, {c: L.leaf[1]})
      }
      b.ball(0.22, 0, 1.22, 0.04, {c: '#ffd166', detail: 1, s: [1, 1, 0.7]})
      eyes(b, [[-0.09, 1.27, -0.11], [0.09, 1.27, -0.11]], 0.068, {lids: '#e8a93f'})
      b.ring(0.038, 0.015, 0, 1.13, -0.13, {c: INK, n: 10, m: 4})
    },
    move: [
      [
        [0, 1.22, 0.08],
        (b, L) => {
          for (let i = 0; i < 8; i++) {
            const a = (i * PI) / 4
            b.at(
              0,
              0,
              0,
              0,
              () =>
                b.slab(
                  [
                    [0.12 * cos(a - 0.5), 0.12 * sin(a - 0.5)],
                    [0.36 * cos(a - 0.24), 0.36 * sin(a - 0.24)],
                    [0.44 * cos(a), 0.44 * sin(a)],
                    [0.36 * cos(a + 0.24), 0.36 * sin(a + 0.24)],
                    [0.12 * cos(a + 0.5), 0.12 * sin(a + 0.5)],
                  ],
                  0.045,
                  0,
                  0,
                  (i % 2) * 0.03,
                  {c: i % 2 ? '#ffc2dd' : '#ff9ac8'},
                ),
              [0.85, 0.85, 1],
            )
          }
        },
        (w, e, s) => ({rz: 0.5 * w, s: 1 + 0.2 * w}),
      ],
    ],
  },
  nook: {
    land: 'collect',
    name: 'Flip book',
    verb: 'Flick the pages',
    say: 'The little figure does a whole dance.',
    cue: 'tap_paper',
    plate: [0.45, -0.25],
    grips: [['lever', 0.38, 0.93, -0.15], ['lever', -0.36, 0.68, -0.15]],
    body: (b, L) => {
      for (const s of [-1, 1]) {
        rod(b, [[s * 0.24, 0.02, -0.1], [s * 0.14, 0.4, 0.02], [s * 0.1, 0.8, 0.06]], 0.055, L.wall[1], 7)
        b.ball(0.09, s * 0.24, 0.05, -0.12, {c: L.seat[0], detail: 1, s: [1, 0.6, 1.4]})
      }
      b.ball(0.26, 0, 0.6, 0.08, {c: L.wall[1], detail: 1, s: [1, 1.2, 0.7]})
      b.chamfer(0.82, 0.06, 0.4, 0, 0.9, -0.04, {c: L.seat[0], r: 0.02, rx: -0.3})
      for (const s of [-1, 1]) {
        b.chamfer(0.37, 0.04, 0.34, s * 0.2, 0.95, -0.05, {c: WHITE, r: 0.01, rx: -0.3})
        rod(b, [[s * 0.2, s > 0 ? 0.75 : 0.55, 0.02], [s * 0.38, s > 0 ? 0.93 : 0.68, -0.13]], 0.03, L.wall[1])
      }
      b.ball(0.17, 0, 1.32, 0.1, {c: L.wall[2], detail: 1})
      eyes(b, [[-0.08, 1.36, -0.05], [0.08, 1.36, -0.05]], 0.07)
      for (const s of [-1, 1]) b.ring(0.085, 0.012, s * 0.085, 1.36, -0.11, {c: L.metal[0], n: 14, m: 4})
      rod(b, [[0, 1.45, 0.1], [0, 1.53, 0.1]], 0.018, L.metal[0])
      ball(b, 0.045, 0, 1.55, 0.1, L.glow, {glow: true})
      for (let i = 0; i < 3; i++) ball(b, 0.035, 0.2, 0.99 + i * 0.035, -0.1 + i * 0.07, '#9b7ede', {s: [1, 0.5, 1]})
    },
    move: [
      [
        [0, 0.99, -0.05],
        (b, L) => {
          b.box(0.36, 0.012, 0.32, -0.19, 0, 0, {c: CREAM})
          ball(b, 0.06, -0.2, 0.012, 0, L.pop, {s: [1, 0.25, 1.3]})
          ball(b, 0.035, -0.2, 0.014, 0.1, L.pop, {s: [1, 0.3, 1]})
        },
        (w, e, s) => ({rz: -PI * ((s * 2.2) % 1) * (w > 0.02 ? 1 : 0), rx: -0.3}),
      ],
    ],
  },
  stage: {
    land: 'midway',
    name: 'Toy stage',
    verb: 'Raise the toy curtain',
    say: 'The tiny star takes a bow.',
    cue: 'tap_slide',
    plate: [0.69, -0.25],
    grips: [['rope', 0.45, 0.95, -0.1], ['crank', -0.42, 0.68, -0.1]],
    body: (b, L) => {
      for (const s of [-1, 1]) {
        b.ball(0.11, s * 0.22, 0.06, -0.08, {c: INK, detail: 0, s: [1, 0.6, 1.6]})
        rod(b, [[s * 0.22, 0.08, 0], [s * 0.17, 0.34, -0.03], [s * 0.22, 0.62, 0.02]], 0.055, L.wall[1], 7)
        for (const y of [0.16, 0.26]) b.ring(0.06, 0.018, s * (y < 0.2 ? 0.21 : 0.19), y, -0.01, {c: L.pop, rx: PI / 2, n: 10, m: 4})
      }
      b.chamfer(0.82, 0.16, 0.42, 0, 0.69, 0, {c: WOOD, r: 0.03})
      for (const s of [-1, 1]) {
        b.chamfer(0.1, 0.66, 0.1, s * 0.37, 1.09, -0.1, {c: L.seat[0], r: 0.025})
        rod(b, [[s * 0.36, s > 0 ? 0.82 : 0.66, -0.08], [s * 0.45, s > 0 ? 0.95 : 0.68, -0.1]], 0.026, L.metal[0])
      }
      b.chamfer(0.84, 0.14, 0.12, 0, 1.45, -0.1, {c: L.seat[0], r: 0.03})
      for (let i = 0; i < 5; i++) ball(b, 0.04, -0.3 + i * 0.15, 1.45, -0.17, '#ffd9a0', {glow: true})
      b.box(0.66, 0.58, 0.03, 0, 1.06, 0.14, {c: '#241238'})
      b.ball(0.13, 0, 0.89, 0.02, {c: '#8ccf5c', detail: 1})
      b.ball(0.1, 0, 1.09, 0.02, {c: '#8ccf5c', detail: 1})
      eyes(b, [[-0.04, 1.11, -0.07], [0.04, 1.11, -0.07]], 0.033)
      star(b, 5, 0.085, 0, 1.24, 0.02, '#ffd166', {glow: true})
      for (const s of [-1, 1]) ball(b, 0.07, s * 0.34, 1.52, -0.08, L.pop, {detail: 1})
      eyes(b, [[-0.34, 1.53, -0.15], [0.34, 1.53, -0.15]], 0.035)
    },
    move: [
      [
        [0, 1.38, -0.08],
        (b, L) => {
          for (let i = 0; i < 7; i++) disc(b, 0.055, 0.62, -0.285 + i * 0.095, -0.31, 0, i % 2 ? '#a02458' : '#c22a5c', {n: 5})
        },
        (w, e, s) => ({sy: 1 - 0.82 * Math.min(1, w * 1.8)}),
      ],
    ],
  },
  quiet: {
    land: 'cloud',
    name: 'Pebble bowl',
    verb: 'Move a pebble',
    say: 'Nothing happens. It is very nice.',
    cue: 'tap_click',
    plate: [0.44, -0.31],
    grips: [['paw', 0.38, 0.93, -0.15], ['paw', -0.38, 0.68, -0.15]],
    body: (b, L) => {
      for (const [x, y, z, r] of [[0, 0.3, 0.04, 0.28], [-0.24, 0.22, 0.02, 0.2], [0.24, 0.22, 0.02, 0.2], [0, 0.58, 0.08, 0.2]])
        b.ball(r, x, y, z, {c: '#d9c6e8', detail: 1, s: [1, 0.95, 0.85]})
      b.ball(0.19, 0, 1.22, 0.17, {c: '#e9dcf4', detail: 1})
      eyes(b, [[-0.075, 1.24, -0.0], [0.075, 1.24, -0.0]], 0.055, {lids: '#b9a0d0'})
      lathe(
        b,
        [[0.001, 0.72], [0.2, 0.74], [0.36, 0.86], [0.4, 0.97], [0.35, 0.97], [0.24, 0.88], [0.001, 0.87]],
        L.wall[2],
        0,
        0,
        -0.04,
        {n: 13},
      )
      disc(b, 0.27, 0.02, 0, 0.89, -0.04, '#e8ddc4', {n: 13})
      for (const rr of [0.12, 0.2]) b.ring(rr, 0.006, 0, 0.902, -0.04, {c: '#c9b896', rx: PI / 2, n: 12, m: 3})
      for (const s of [-1, 1]) {
        rod(b, [[s * 0.14, 0.6, 0.1], [s * 0.42, s > 0 ? 0.82 : 0.62, 0.02], [s * 0.38, s > 0 ? 0.93 : 0.68, -0.14]], 0.055, '#d9c6e8', 8)
        ball(b, 0.075, s * 0.39, 0.93, -0.09, '#d9c6e8', {detail: 0})
      }
      rod(b, [[0, 1.36, 0.17], [0.05, 1.5, 0.16], [0.26, 1.55, 0.1], [0.3, 1.47, 0.08]], 0.014, L.metal[0])
      b.slab(
        [[0, 0.1], [-0.07, 0.05], [-0.08, -0.04], [-0.02, -0.1], [0.06, -0.09], [-0.01, -0.04], [-0.02, 0.03]],
        0.03,
        0.3,
        1.38,
        0.08,
        {c: L.glow, glow: true},
      )
    },
    move: [
      [
        [-0.12, 0.93, -0.1],
        (b, L) => {
          b.ball(0.085, 0, 0, 0, {c: '#5a6280', detail: 1, s: [1.2, 0.7, 1]})
          eyes(b, [[0, 0.01, -0.07]], 0.028)
        },
        (w, e, s) => ({x: 0.24 * w, y: 0.05 * sin(e * PI * 3) ** 2, z: -0.02 * w, rz: -w * 0.4}),
      ],
      [
        [0.12, 0.93, 0.06],
        (b, L) => {
          b.ball(0.065, 0, 0, 0, {c: '#b9a4c8', detail: 1, s: [1.2, 0.7, 1]})
        },
        w => ({x: -0.18 * w, z: -0.08 * w}),
      ],
    ],
  },
}

for (const [key, t] of Object.entries(TOYS)) {
  const L = LANDS[t.land],
    [py, pz] = t.plate,
    c = CREATURES[key]
  define('try_' + key, b => {
    mat(b, L)
    ;(c ? c.body : t.body)(b, L)
    rail(b, L)
    if (!c) {
      for (const [, gx, gy, gz] of t.grips)
        rod(b, [[gx * 0.25, gy - 0.12, 0.03], [gx * 0.9, gy - 0.04, gz + 0.07], [gx, gy, gz]], 0.028, L.metal[0], 4)
    }
    b.chamfer(0.62, 0.17, 0.05, 0, py, pz + 0.035, {c: L.metal[0], r: 0.02})
    for (const s of [-1, 1]) ball(b, 0.028, s * 0.33, py, pz + 0.02, L.pop)
    rod(b, [[0, py, pz + 0.05], [0, py, 0]], 0.03, L.metal[1])
  })
}

// guest care already has a low table for trying things: a little star there holds up its wheel
const HELP = {
  land: 'star',
  name: 'Welcome wheel',
  verb: 'Spin the welcome wheel',
  say: 'It lands on a wave. Somebody waves back.',
  cue: 'tap_click',
  plate: [0.88, -0.3],
  grips: [],
  move: [
    [
      [0, 1.24, -0.06],
      (b, L) => {
        for (let i = 0; i < 8; i++) {
          const a = (i * PI) / 4
          b.slab(
            [[0, 0], [0.3 * cos(a - PI / 8), 0.3 * sin(a - PI / 8)], [0.3 * cos(a + PI / 8), 0.3 * sin(a + PI / 8)]],
            0.05,
            0,
            0,
            0,
            {c: [L.pop, CREAM, L.seat[0], '#ff8fb0'][i % 4]},
          )
          ball(b, 0.026, 0.3 * cos(a), 0.3 * sin(a), -0.03, L.metal[0])
        }
        disc(b, 0.06, 0.08, 0, 0, -0.03, INK, {rx: PI / 2})
      },
      (w, e) => ({rz: -e * PI * 6}),
    ],
    [
      [0, 1.54, -0.1],
      (b, L) => {
        b.slab([[-0.05, 0.07], [0.05, 0.07], [0, -0.06]], 0.04, 0, 0, 0, {c: '#ffd166'})
      },
      (w, e, s) => ({rz: 0.4 * sin(s * 22) * w}),
    ],
  ],
}
define('trytop_help', b => {
  const L = LANDS.star
  mat(b, L)
  if (CREATURES.help) {
    CREATURES.help.body(b, L)
  } else {
    rod(b, [[0, 0.8, 0.08], [0, 1.24, 0.05]], 0.04, L.metal[0])
    disc(b, 0.2, 0.04, 0, 0.82, 0.04, L.wall[1])
    b.ball(0.1, 0, 1.5, 0.08, {c: L.wall[2], detail: 1})
    eyes(b, [[-0.04, 1.52, 0], [0.04, 1.52, 0]], 0.042)
    for (const s of [-1, 1]) {
      b.slab([[0, 0], [s * 0.2, 0.12], [s * 0.36, 0.1], [s * 0.24, -0.02]], 0.03, s * 0.08, 1.46, 0.11, {c: L.pop})
      rod(b, [[s * 0.07, 1.42, 0.1], [s * 0.34, 1.3, 0.02], [s * 0.31, 1.2, -0.05]], 0.028, L.wall[2])
    }
  }
  b.chamfer(0.5, 0.14, 0.05, 0, 0.9, -0.2, {c: L.metal[0], r: 0.02})
  rod(b, [[0, 0.9, -0.18], [0, 0.9, 0.06]], 0.024, L.metal[1])
})

function part(group, name, build) {
  const b = builder()
  build(b)
  const out = b.done(false),
    o = new T.Group()
  o.name = name
  o.userData.plan = true
  for (const [k, m] of [['solid', solid], ['glow', lit], ['glass', glass]])
    if (out[k]) {
      const q = new T.Mesh(out[k], m)
      q.name = name + ' · ' + k
      q.userData.plan = true
      q.userData.moving = true
      o.add(q)
    }
  ctx.group(group).add(o)
  return o
}

export function tryIt() {
  const P = ctx.P
  for (const p of P.props) {
    const [name, level, x, z, a = 0] = p
    if (!/^try(top)?_/.test(name)) continue
    const top = name.startsWith('trytop'),
      key = name.slice(name.indexOf('_') + 1),
      t = top ? HELP : TOYS[key]
    if (!t) continue
    const L = LANDS[t.land],
      y = (ctx.D.levels[level] ?? 0) + 0.05,
      movers = []
    let first = null
    const add = ([pivot, build, motion], n) => {
      const o = part('moves' + level, 'try ' + key + ' ' + n, b => build(b, L)),
        [px, py, pz] = pivot
      first ??= o
      // the stand's own right is (cos a, sin a) in the plan and its back (-sin a, cos a)
      movers.push(m => {
        const dx = px + (m.x || 0),
          dz = pz + (m.z || 0),
          s = m.s ?? 1
        o.position.set(x + dx * cos(a) - dz * sin(a), y + py + (m.y || 0), -(z + dx * sin(a) + dz * cos(a)))
        o.rotation.set(m.rx || 0, a + (m.ry || 0), m.rz || 0, 'YXZ')
        o.scale.set(s, s * (m.sy ?? 1), s)
      })
      movers.at(-1).motion = motion
    }
    const cm = CREATURES[key]?.moveParts
    t.move.forEach(([pivot, build, motion], n) => add([pivot, cm?.[n] || build, motion], n))
    t.grips.forEach(([kind, gx, gy, gz], n) => add([[gx, gy, gz], GRIP[kind].build, GRIP[kind].move], 'grip' + n))
    const pose = s => {
      const u = s < 0 ? 0 : Math.min(1, s / 2.4),
        w = s < 0 || u >= 1 ? 0 : sin(PI * u),
        e = s < 0 ? 0 : u * u * (3 - 2 * u)
      for (const m of movers) m(m.motion(w, e, Math.max(0, s)))
    }
    pose(-1)
    let from = -9,
      now = 0,
      live = false
    every(s => {
      now = s
      const d = s - from
      if (d < 0 || d > 2.6) {
        if (live) {
          live = false
          pose(-1)
        }
        return
      }
      live = true
      pose(d)
    })
    // the plate, lettered the way the land letters its names
    const [py, pz] = t.plate,
      v = voice(t.land, t.verb),
      bg = mix(L.wall[0], '#05060a', 0.45),
      w = top ? 0.46 : 0.57
    board({
      key: 'try' + key,
      level,
      x,
      y,
      z,
      ang: a,
      p: {x: 0, y: py, w, h: 0.13, z: pz},
      bg,
      px: 460,
      draw: (g, W, H, letters) => letters(g, v ? v.say(t.verb) : t.verb, W / 2, H / 2, H * 0.56, W * 0.93, CREAM, bg, bg, 'center', v),
    })
    addTouchable({
      name: t.name,
      verb: t.verb,
      level,
      x,
      y,
      z,
      r: 0.45,
      h: 1.6,
      mesh: first,
      act: () => {
        from = now
        cue(t.cue)
        return {title: t.name, text: t.say}
      },
    })
  }
  // the bathrooms: their basins, already built, four taps along each run
  const water = new T.MeshBasicMaterial({color: '#aee6ff'}),
    bead = new T.IcosahedronGeometry(0.018, 0)
  for (const i of ctx.D.items || []) {
    if (i.k !== 'basins') continue
    const [bx, bz, w, d] = i.b,
      level = String(i.l),
      y = ctx.D.levels[level] + 0.05
    for (let n = 0; n < 3; n++) {
      const x = bx + (w * (n + 0.5)) / 3,
        z = bz + d / 2,
        drops = new T.InstancedMesh(bead, water, 7),
        m = new T.Matrix4()
      drops.name = 'tap water'
      drops.userData.moving = true
      drops.userData.plan = true
      drops.frustumCulled = false
      drops.visible = false
      ctx.group('moves' + level).add(drops)
      let from = -9,
        now = 0
      every(s => {
        now = s
        const t = s - from
        drops.visible = t >= 0 && t < 2.8
        if (!drops.visible) return
        for (let k = 0; k < 7; k++) {
          const u = (t * 2.4 + k / 7) % 1
          m.makeTranslation(x + sin(k * 9) * 0.012, y + 1.14 - u * u * 0.28, -z)
          drops.setMatrixAt(k, m)
        }
        drops.instanceMatrix.needsUpdate = true
      })
      addTouchable({
        name: 'Washbasin',
        verb: 'Wash your hands',
        level,
        x,
        y,
        z,
        r: 0.45,
        h: 1.3,
        mesh: drops,
        act: () => {
          from = now
          cue('tap_foam')
          return {title: 'Washbasin', text: 'Soap, water, shake. Fresh hands.'}
        },
      })
    }
  }
}
