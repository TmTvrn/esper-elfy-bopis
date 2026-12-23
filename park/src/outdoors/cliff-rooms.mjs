// The front cliff above the top floor. A row of small lit rooms (two thirds size, so the store reads a floor
// taller from the walk) and, on the west side, a railed ledge path with a lookout over the front walk.
// Guests are drawn small up there for the same reason. Walking mode reaches it by the west stair tower (play/sim/stroll.mjs).
import {define, place, PI, sin, cos, mix} from '../core/prop-kit.mjs'
import {crowd} from '../people/travellers.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {board} from '../style/signage.mjs'
import {addStillModel} from '../core/place-model.mjs'

const FACE = -2.6,
  SILL = 17.95,
  DECK = 20.15,
  BACK = '#2a1a47',
  WOOD = '#c9885a',
  RAIL = '#35215a',
  GILT = '#f0bd55'

// one tiny room: warm back wall, jambs and lintel standing proud of the rock, a table, a lamp, a curtain
define(
  'cliff_room',
  b => {
    b.box(0.86, 1.02, 0.05, 0, 0.57, -0.05, {c: '#ffcf7a', glow: true})
    for (const s of [-1, 1]) b.box(0.13, 1.16, 0.34, s * 0.49, 0.58, -0.17, {c: OUT.stone2})
    b.box(1.24, 0.12, 0.44, 0, 0.02, -0.22, {c: OUT.stone})
    b.box(1.18, 0.16, 0.4, 0, 1.22, -0.2, {c: OUT.stone})
    b.box(0.66, 0.13, 0.36, 0, 1.36, -0.18, {c: OUT.stone2})
    b.box(0.04, 1.02, 0.03, 0, 0.57, -0.12, {c: BACK})
    b.box(0.86, 0.04, 0.03, 0, 0.82, -0.12, {c: BACK})
    b.box(0.34, 0.05, 0.12, 0.2, 0.34, -0.12, {c: BACK})
    b.box(0.05, 0.26, 0.05, 0.2, 0.21, -0.12, {c: BACK})
    b.ball(0.075, 0.2, 0.44, -0.13, {c: '#fff6d0', glow: true, detail: 0})
    b.box(0.17, 0.62, 0.04, -0.34, 0.78, -0.11, {c: '#c9486a'})
  },
  {ground: false},
)

const rooms = () => {
  for (const [x0, x1] of [[-37, -13.8], [14, 37.6]]) {
    const n = Math.round((x1 - x0) / 2.9)
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n
      place('cliff_room', 'out', x, SILL + (i % 3 === 1 ? 0.12 : 0), FACE, 0, 1)
    }
  }
}

function ledge(b) {
  const X0 = -38,
    X1 = -16.4,
    n = 18,
    w = (X1 - X0) / n
  for (let i = 0; i < n; i++) {
    const x = X0 + w * (i + 0.5),
      c = i % 3 === 0 ? OUT.stone : i % 3 === 1 ? OUT.stone2 : mix(OUT.stone, OUT.sand, 0.4)
    b.box(w - 0.04, 0.2, 1.5, x, DECK - 0.1, FACE - 0.62, {c})
    b.box(w - 0.04, 0.07, 0.07, x, DECK - 0.02, FACE - 1.39, {c: GILT})
    if (i % 2 === 0) {
      b.box(0.18, 0.5, 0.5, x, DECK - 0.44, FACE - 0.2, {c: RAIL})
      b.bar([[x, DECK - 0.66, FACE - 0.05], [x, DECK - 0.22, FACE - 1.0]], 0.07, {c: RAIL, n: 4, smooth: false})
    }
  }
  // the lookout: a half round that stands out over the walk, a roof on two posts and a seat under it
  const cx = -14.6,
    cz = FACE - 0.1,
    R = 2.2,
    N = 10,
    at = (i, r, y) => {
      const a = -PI / 2 + (PI * i) / N
      return [cx + sin(a) * r, y, cz - cos(a) * r]
    }
  for (let i = 0; i < N; i++) {
    const A = at(i, R, DECK),
      B = at(i + 1, R, DECK),
      O = [cx, DECK, cz]
    b.tri(O, A, B, {c: i % 2 ? OUT.cream : OUT.stone})
    b.tri(O, B, A, {c: i % 2 ? OUT.cream : OUT.stone})
    const a = at(i, R, DECK - 0.24),
      d = at(i + 1, R, DECK - 0.24)
    b.tri(A, a, d, {c: RAIL})
    b.tri(A, d, B, {c: RAIL})
    b.tri([cx, DECK - 1.5, FACE], d, a, {c: '#432a66'})
  }
  const post = p => {
    b.cyl(0.04, 0.95, p[0], DECK + 0.47, p[2], {c: RAIL, n: 5})
    b.ball(0.075, p[0], DECK + 0.98, p[2], {c: GILT, detail: 0})
  }
  const line = pts => {
    for (const h of [0.5, 0.92])
      b.bar(
        pts.map(p => [p[0], DECK + h, p[2]]),
        0.035,
        {c: h > 0.6 ? GILT : RAIL, n: 4, smooth: false},
      )
  }
  const run = []
  for (let x = X0; x <= X1 + 0.01; x += 1.35) run.push([x, 0, FACE - 1.3])
  run.forEach(post)
  line(run)
  const bow = [[X1, 0, FACE - 1.3]]
  for (let i = 1; i <= N; i++) {
    const p = at(i > N - 1 ? N : i, R - 0.08, 0)
    if (p[0] > X1 + 0.2 || p[2] < FACE - 1.3) bow.push(p)
  }
  bow.slice(1).forEach(post)
  line(bow)
  // seat and roof
  b.box(1.7, 0.09, 0.42, cx, DECK + 0.36, FACE - 0.36, {c: WOOD})
  b.box(1.7, 0.36, 0.07, cx, DECK + 0.64, FACE - 0.12, {c: WOOD})
  for (const s of [-1, 1]) {
    b.box(0.09, 0.34, 0.36, cx + s * 0.7, DECK + 0.17, FACE - 0.34, {c: RAIL})
    b.cyl(0.06, 1.9, cx + s * 1.35, DECK + 0.95, FACE - 0.3, {c: RAIL, n: 6})
  }
  const top = [cx, DECK + 2.75, FACE - 0.7],
    M = 8,
    eave = i => {
      const a = (PI * 2 * i) / M
      return [cx + sin(a) * 1.9, DECK + 1.9, FACE - 0.7 + cos(a) * 1.25]
    }
  for (let i = 0; i < M; i++) {
    const A = eave(i),
      B = eave(i + 1),
      c = i % 2 ? '#f7e3b8' : '#1f8f86'
    b.tri(top, A, B, {c})
    b.tri(top, B, A, {c})
    b.ball(0.07, A[0], A[1] - 0.04, A[2], {c: '#ffdf9a', glow: true, detail: 0})
  }
  b.ball(0.14, top[0], top[1] + 0.08, top[2], {c: GILT, gem: true})
  // where the path comes out of the mountain: a lit arch at the far end
  const ex = X0 - 0.2
  for (const s of [-1, 1]) b.box(0.34, 1.8, 0.55, ex + s * 0.78, DECK + 0.9, FACE - 0.15, {c: OUT.stone2})
  b.box(2.1, 0.34, 0.62, ex, DECK + 1.93, FACE - 0.18, {c: OUT.stone})
  b.box(1.25, 1.7, 0.06, ex, DECK + 0.85, FACE - 0.02, {c: '#160d28'})
  b.ball(0.16, ex, DECK + 1.55, FACE - 0.42, {c: '#ffd257', glow: true, detail: 0})
  for (let x = X0 + 3.4; x < X1; x += 6.2) {
    b.cyl(0.035, 1.5, x, DECK + 0.75, FACE - 0.1, {c: RAIL, n: 5})
    b.ball(0.12, x, DECK + 1.55, FACE - 0.14, {c: '#ffdf9a', glow: true, detail: 0})
  }
}

export function buildCliffRooms() {
  rooms()
  addStillModel('Cliff walk', 'Site', ledge, false)
  addStillModel('Cliff walk · steps', 'Site', steps, false)
  const S = (x, z, ang, pose = 'stand', age = 'adult') => ({x, z, ang, pose, age, s: 0.74})
  // all stand at the rail and look out, so the way along stays clear
  crowd(
    '0',
    DECK,
    [
      S(-15.3, FACE - 1.75, 0, 'look'),
      S(-14.6, FACE - 1.8, 0.15, 'look', 'child'),
      S(-19.5, FACE - 1.14, 0, 'look'),
      S(-20.4, FACE - 1.14, 0.2, 'look', 'child'),
      S(-25.6, FACE - 1.14, 0, 'look'),
      S(-30.2, FACE - 1.14, -0.3, 'wave'),
      S(-34.5, FACE - 1.14, 0, 'look'),
    ],
    931,
  )
  // the choice is made at the stair doors, so the word is there; and once more at the foot of the open steps
  for (const [level, x, y, z, ang] of [
    ['0', -35.95, 0, 9.3, PI],
    ['1', -35.95, 6, 9.3, PI],
    ['2', -35.95, 12, 9.3, PI],
    ['roof', -40.17, 15.1, 7.1, -PI / 2],
  ])
    board({
      key: 'cliffway',
      level,
      x,
      y,
      z,
      ang,
      p: {x: 0, y: y > 13 && level === 'roof' ? 2.45 : 0.55, w: 1.1, h: 0.62, z: 0},
      bg: '#fff3d6',
      px: 220,
      draw: (g, W, H) => {
        g.fillStyle = '#2a1a47'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        for (const [t, v, k] of [
          ['Cliff walk: steps only', 0.2, 0.2],
          ['On wheels, see the lake and', 0.56, 0.13],
          ['wheel from the Rail express', 0.76, 0.13],
        ]) {
          g.font = `700 ${H * k}px Inter, Arial, sans-serif`
          g.fillText(t, W / 2, H * v, W * 0.94)
        }
      },
    })
}

// The last flight, open to the air: out of the west stair tower and up to the deck. The walk carries it (play/sim/stroll.mjs).
function steps(b) {
  const X = -40.9,
    Z0 = 6.4,
    Z1 = FACE - 0.6,
    Y0 = 15.1,
    n = 26,
    rise = (DECK - Y0) / n,
    run = (Z0 - Z1) / n
  for (let i = 0; i < n; i++) {
    const z = Z0 - run * (i + 0.5),
      y = Y0 + rise * (i + 1)
    b.box(1.5, 0.16, run + 0.03, X, y - 0.08, z, {c: i % 2 ? OUT.stone : OUT.stone2})
    b.box(1.3, rise + 0.34, run, X + 0.1, y - 0.3 - rise / 2, z, {c: '#4a3866'})
  }
  b.box(3.9, 0.2, 1.75, X + 1.2, DECK - 0.1, Z1 - 0.33, {c: OUT.stone})
  // a landing with a lit door at the foot, and brackets back to the wall, so nothing hangs in the air
  b.box(1.7, 0.22, 1.5, X + 0.05, Y0 - 0.11, Z0 + 0.7, {c: OUT.stone})
  b.box(0.12, 2.1, 1.0, -40.1, Y0 + 1.05, Z0 + 0.7, {c: '#2a1c46'})
  b.box(0.06, 1.7, 0.7, -40.19, Y0 + 0.87, Z0 + 0.7, {c: '#ffc86a', glow: true})
  for (const [x, z] of [[X - 0.55, Z0 + 1.4], [X - 0.55, Z0]])
    b.cyl(0.035, 0.95, x, Y0 + 0.47, z, {c: RAIL, n: 5})
  b.bar([[X - 0.55, Y0 + 0.95, Z0 + 1.4], [X - 0.55, Y0 + 0.95, Z0]], 0.04, {c: GILT, n: 4, smooth: false})
  b.bar([[X - 0.4, Y0 - 0.2, Z0 + 0.7], [-40.1, Y0 - 1.3, Z0 + 0.7]], 0.09, {c: '#4a3866', n: 4, seg: 1, smooth: false})
  for (let i = 2; i < n; i += 4) {
    const z = Z0 - run * i,
      y = Y0 + rise * i
    b.bar([[X - 0.3, y - 0.5, z], [-40.1, y - 1.7, z]], 0.09, {c: '#4a3866', n: 4, seg: 1, smooth: false})
  }
  const x = X - 0.74,
    rail = [[x, Y0 + 0.95, Z0], [x, DECK + 0.95, Z1], [x, DECK + 0.95, Z1 - 1.2], [X + 3, DECK + 0.95, Z1 - 1.2]]
  b.bar(rail, 0.04, {c: GILT, n: 4, smooth: false})
  b.bar([[X + 0.72, Y0 + 0.95, Z0], [X + 0.72, DECK + 0.95, Z1]], 0.04, {c: GILT, n: 4, smooth: false})
  for (let i = 0; i <= n; i += 4) {
    const z = Z0 - run * i,
      y = Y0 + rise * i
    for (const u of [x, X + 0.72]) b.cyl(0.035, 0.95, u, y + 0.47, z, {c: RAIL, n: 5})
  }
  for (const p of [[x, Z1 - 1.2], [X + 0.9, Z1 - 1.2], [X + 2.9, Z1 - 1.2]])
    b.cyl(0.035, 0.95, p[0], DECK + 0.47, p[1], {c: RAIL, n: 5})
  // the thing to find: three speckled eggs in the arch corner, and one already looking out
  for (const [u, w, c] of [[0, 0, '#9fe3ee'], [0.17, 0.07, '#f7e3b8'], [0.05, 0.17, '#ff9ab8']])
    b.ball(0.09, -36.75 + u, DECK + 0.1, -2.75 + w, {c, detail: 1, s: [1, 1.35, 1]})
  b.ring(0.22, 0.045, -36.67, DECK + 0.03, -2.67, {c: '#8a5a44', rx: PI / 2, n: 10, m: 4})
  b.bar([[-36.58, DECK + 0.12, -2.75], [-36.53, DECK + 0.34, -2.8]], 0.018, {c: '#86c95d', n: 4, seg: 1, smooth: false})
  b.ball(0.055, -36.53, DECK + 0.37, -2.8, {c: '#86c95d', detail: 1})
  b.ball(0.022, -36.53, DECK + 0.38, -2.85, {c: '#160d28', detail: 0})
}
