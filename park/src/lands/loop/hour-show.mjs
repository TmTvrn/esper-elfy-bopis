// The Loop on the hour, and the works that carry it: the Strike over the benches of Clockwork Row (a lit dial, a gallery and
// five jacks that walk round when the wave arrives), the marble run along the same wall, lamps for the dark green walls, a tree
// of records in the Listening Room, and the Grin's stage smile, which grows a lower jaw and opens its six eyes one by one.
import {addTouchable} from '../../core/touchables.mjs'
import * as T from 'three'
import {shade, mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {chime, CHIME, chimes, strike as ring} from '../../motion/chime-post.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {
  gatherStillModel,
  gatherMovingModel,
  gatherMovingCopies,
  hourActStrength,
  hourActSeconds,
  BR,
  BR2,
  setLandMetal,
} from '../../motion/merged-models.mjs'
import {smoothstep} from '../../core/math.mjs'
import {TOP} from '../../core/place-model.mjs'
const DEEP = '#173f39',
  MID = '#2f7a68',
  LEAF = '#5fb88c',
  NIGHT = '#1a2358',
  NIGHT2 = '#4656b8',
  WARM = '#ffd98a',
  CREAM = '#fff0c8',
  ROSE = '#ff7fa8',
  TEAL = '#66f0df',
  WINE = '#8f2742'
const JACK = ['#ff8a5c', '#62d8c0', '#a48bff', '#ffd15a', '#ff7fa8']

// ---- the Strike
const SX = -21.6,
  SZ = 41.84

function strike(b) {
  b.at(SX, TOP, SZ, 0, () => {
    // gallery floor on two scrolls, with a low rail
    b.chamfer(4.1, 0.14, 0.84, 0, 3.02, -0.42, {c: [BR2, BR], r: 0.03})
    b.box(4.0, 0.1, 0.7, 0, 2.9, -0.36, {c: DEEP})
    for (let i = 0; i < 15; i++) b.ball(0.045, -1.82 + i * 0.26, 2.86, -0.72, {c: WARM, glow: true, detail: 0})
    for (const s of [-1, 1])
      b.bar(
        [[s * 1.5, 2.9, -0.7], [s * 1.42, 2.62, -0.5], [s * 1.5, 2.35, -0.12], [s * 1.38, 2.2, -0.06]],
        t => 0.075 - 0.035 * t,
        {c: BR, n: 6, seg: 12},
      )
    for (let i = 0; i < 9; i++)
      b.bar([[-1.12 + i * 0.28, 3.09, -0.78], [-1.12 + i * 0.28, 3.26, -0.78]], 0.014, {c: BR, n: 4})
    b.bar([[-1.15, 3.27, -0.78], [1.15, 3.27, -0.78]], 0.022, {c: BR, n: 5})
    // painted night behind the jacks
    b.box(2.5, 1.0, 0.08, 0, 3.58, -0.03, {c: [NIGHT2, NIGHT]})
    for (let i = 0; i < 13; i++)
      b.ball(0.022 + 0.014 * (i % 3), -1.1 + 0.185 * i, 3.35 + 0.62 * Math.abs(sin(i * 2.3)), -0.09, {
        c: i % 3 ? CREAM : TEAL,
        glow: true,
        detail: 0,
      })
    b.bar([[-1.2, 3.13, -0.1], [1.2, 3.13, -0.1]], 0.03, {c: '#ffb35a', glow: true, n: 4})
    // a little house at each end; the jacks go in at one and come out of the other
    for (const s of [-1, 1])
      b.at(s * 1.6, 3.09, -0.4, 0, () => {
        b.box(0.76, 1.02, 0.66, 0, 0.51, 0, {c: [MID, LEAF], bevel: 0.03})
        for (const x of [-0.35, 0.35]) b.box(0.08, 1.04, 0.7, x, 0.52, 0, {c: BR2})
        b.lathe([[0.6, 0], [0.34, 0.3], [0.05, 0.62], [0.01, 0.8]], 0, 1.02, 0, {n: 4, c: [WINE, '#ff8f7a'], ry: PI / 4})
        b.ball(0.05, 0, 1.84, 0, {c: BR})
        b.slab([[-0.17, 0], [0.17, 0], [0.17, 0.4], [0, 0.6], [-0.17, 0.4]], 0.02, 0, 0.22, -0.34, {c: ['#ff9a4a', CREAM], glow: true})
        b.bar([[0, 0.22, -0.36], [0, 0.8, -0.36]], 0.014, {c: BR2, n: 4})
        b.slab([[-0.24, 0], [0.24, 0], [0.24, 0.55], [0, 0.8], [-0.24, 0.55]], 0.03, -s * 0.375, 0, 0, {c: '#0c1428', ry: PI / 2})
      })
    // the dial, bright enough to light the benches
    b.cyl(0.74, 0.14, 0, 4.7, -0.12, {c: [BR2, BR], rx: PI / 2, n: 28})
    b.ring(0.7, 0.06, 0, 4.7, -0.22, {c: BR, n: 28, m: 6})
    b.cyl(0.64, 0.05, 0, 4.7, -0.2, {c: '#ffe7ae', glow: true, rx: PI / 2, n: 28})
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      b.box(i % 3 ? 0.035 : 0.06, i % 3 ? 0.09 : 0.16, 0.02, 0.52 * sin(a), 4.7 + 0.52 * cos(a), -0.235, {c: '#4a2414', rz: -a})
    }
    b.ball(0.07, 0, 4.7, -0.29, {c: WINE, s: [1, 1, 0.6]})
    // leaves at its sides, and the two bells
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++)
        b.bar(
          [[s * 0.72, 4.5 + k * 0.2, -0.1], [s * (1.0 + 0.1 * k), 4.62 + k * 0.24, -0.2], [s * (1.3 - 0.1 * k), 4.5 + k * 0.3, -0.1]],
          t => 0.06 * (1 - t * 0.8),
          {c: [BR2, LEAF], n: 5, seg: 8},
        )
      b.bar([[s * 1.45, 4.95, 0], [s * 1.45, 5.02, -0.4]], 0.025, {c: BR2, n: 5})
      b.lathe(
        [[0.03, 0], [0.1, -0.05], [0.15, -0.22], [0.25, -0.38], [0.24, -0.42], [0.02, -0.38]],
        s * 1.45,
        5.0,
        -0.4,
        {n: 12, c: [BR, '#fff0b8']},
      )
    }
  })
}
const jack = (b, c, i) => {
  b.cyl(0.13, 0.03, 0, 0.015, 0, {c: BR, n: 10})
  b.lathe([[0.12, 0.03], [0.15, 0.12], [0.1, 0.3], [0.06, 0.36]], 0, 0, 0, {n: 9, c: [mix(c, '#1a1030', 0.45), c]})
  b.ball(0.12, 0, 0.45, 0, {c: mix(c, '#ffffff', 0.25), s: i % 2 ? [1.25, 0.9, 1] : [0.95, 1.15, 1]})
  for (const s of i === 2 ? [0] : [-1, 1]) {
    b.ball(i === 2 ? 0.05 : 0.032, s * 0.05, 0.47, -0.105, {c: CREAM, glow: true, detail: 0})
    b.ball(0.02, s * 0.05, 0.47, -0.145, {c: '#1a1030', detail: 0})
  }
  for (const s of [-1, 1])
    b.bar([[s * 0.05, 0.54, 0], [s * 0.1, 0.66, -0.01]], 0.012, {c, n: 4})
  // each carries one thing
  if (i % 2)
    b.bar([[0.12, 0.26, -0.02], [0.2, 0.3, -0.1], [0.2, 0.62, -0.1]], 0.014, {c: BR2, n: 4})
  else {
    b.cyl(0.09, 0.08, 0, 0.24, -0.17, {c: [WINE, CREAM], n: 10, rx: 0.3})
    b.bar([[0.12, 0.28, 0], [0.1, 0.3, -0.17]], 0.02, {c, n: 4})
  }
  if (i % 2)
    b.lathe([[0.04, 0.58], [0.07, 0.64], [0.03, 0.72]], 0.2, 0, -0.1, {n: 6, c: ['#ff9a4a', CREAM], glow: true})
  if (i === 4 || i === 0)
    b.lathe([[0.1, 0.55], [0.07, 0.6], [0.06, 0.72], [0.0, 0.73]], 0, 0, 0, {n: 8, c: WINE})
}
// ---- the marble run
const RUN = new T.CatmullRomCurve3(
  [
    [-15, 3.42, 41.45],
    [-16.1, 3.1, 41.4],
    [-17.2, 2.6, 41.4],
    [-18.1, 2.82, 41.4],
    [-19.2, 2.62, 41.4],
    [-21.5, 2.5, 41.35],
    [-23.6, 2.34, 41.4],
    [-24.7, 2.2, 41.4],
    ...Array.from({length: 15}, (_, i) => {
      const a = PI / 2 - i * 0.78
      return [-25.2 + 0.3 * cos(a), 2.12 - 0.075 * i, 41.35 + 0.3 * sin(a)]
    }),
  ].map(p => new T.Vector3(...p)),
)
const RUNP = RUN.getSpacedPoints(140).map(p => [p.x, TOP + p.y, p.z])

function marbles(b) {
  // two wires with a hoop every 40 cm, hung from the wall on brass hooks
  for (const s of [-1, 1])
    b.bar(
      RUNP.filter((_, i) => i % 2 === 0).map((p, i, A) => {
        const q = A[Math.min(A.length - 1, i + 1)],
          r = A[Math.max(0, i - 1)],
          dx = q[0] - r[0],
          dz = q[2] - r[2],
          l = Math.hypot(dx, dz) || 1
        return [p[0] - (dz / l) * s * 0.05, p[1] - 0.03, p[2] + (dx / l) * s * 0.05]
      }),
      0.013,
      {c: BR, n: 3, seg: 72},
    )
  for (let i = 4; i < 96; i += 5) {
    const [x, y, z] = RUNP[i]
    b.bar([[x, y - 0.05, z - 0.06], [x, y - 0.09, z], [x, y - 0.05, z + 0.07]], 0.012, {c: BR2, n: 3})
    if (i % 2)
      b.bar([[x, y - 0.08, z], [x, y - 0.02, z + 0.3], [x, y + 0.12, 41.95]], 0.018, {c: BR2, n: 4})
  }
  // the lift tube beside the drum, and the basin the marbles fall into
  b.cyl(0.09, 3.2, -15, TOP + 1.75, 41.5, {c: '#9fe8d8', glass: true, n: 10})
  for (const y of [0.2, 1.2, 2.2, 3.2]) b.ring(0.1, 0.022, -15, TOP + y, 41.5, {c: BR, rx: PI / 2, n: 12, m: 4})
  b.bar(
    Array.from({length: 46}, (_, i) => [-15 + 0.055 * cos(i * 0.9), TOP + 0.2 + i * 0.068, 41.5 + 0.055 * sin(i * 0.9)]),
    0.012,
    {c: BR, n: 3, seg: 60},
  )
  b.lathe(
    [[0.2, 0], [0.24, 0.06], [0.08, 0.14], [0.08, 0.6], [0.34, 0.78], [0.42, 0.98], [0.38, 0.98], [0.28, 0.82], [0.05, 0.78]],
    -25.2,
    TOP,
    41.35,
    {n: 14, c: [BR2, BR]},
  )
  b.bar([[-25.2, TOP + 0.8, 41.35], [-25.2, TOP + 2.3, 41.35]], 0.022, {c: BR2, n: 5})
  b.ball(0.07, -25.2, TOP + 2.34, 41.35, {c: ROSE, glow: true})
}

// ---- lamps for the walls
function lamps(b) {
  const lamp = (x, z, ang, y = 2.7) =>
    b.at(x, TOP + y, z, ang, () => {
      b.slab([[-0.1, -0.3], [0.1, -0.3], [0.14, 0.1], [0, 0.34], [-0.14, 0.1]], 0.05, 0, 0, -0.03, {c: [BR2, BR], bevel: 0.01})
      b.bar([[0, -0.1, -0.05], [0, 0.16, -0.3], [0, 0.3, -0.36], [0, 0.22, -0.42]], 0.022, {c: BR, n: 5, seg: 9})
      shade(b, 0, 0, -0.42, [[0.2, -0.16], [0.16, 0.06], [0.02, 0.24]], [BR2, BR], CREAM, {n: 8, up: 0.11, r: 0.07})
    })
  for (const x of [-18.9, -24.5]) lamp(x, 41.92, 0, x < -20 ? 3.1 : 3.5)
  lamp(-25.92, 40.6, PI / 2)
  for (const x of [-20.4, -24.2, -28.4, -33]) lamp(x, 52.1, PI)
  lamp(-13.92, 44.9, PI / 2)
  lamp(-13.92, 46.9, PI / 2)
  lamp(-29.4, 34.9, 0)
  // the mender's bench: two shaded lamps on one bent brass post
  b.bar(
    [[-18.25, TOP, 37.95], [-18.25, TOP + 1.6, 37.95], [-18.0, TOP + 1.95, 37.9], [-17.6, TOP + 1.92, 37.9]],
    0.028,
    {c: BR2, n: 6, seg: 14},
  )
  b.bar([[-18.25, TOP + 1.45, 37.95], [-18.15, TOP + 1.75, 37.7], [-18.05, TOP + 1.72, 37.5]], 0.022, {c: BR2, n: 5, seg: 9})
  b.cyl(0.13, 0.04, -18.25, TOP + 0.02, 37.95, {c: BR2, n: 10})
  for (const [x, y, z, r] of [[-17.55, 1.7, 37.9, 0.24], [-18.05, 1.52, 37.45, 0.17]]) {
    b.lathe([[r, 0], [r * 0.55, 0.14], [0.04, 0.24]], x, TOP + y, z, {n: 10, c: [MID, LEAF]})
    b.cyl(r * 0.86, 0.03, x, TOP + y + 0.01, z, {c: CREAM, glow: true, n: 10})
  }
}
// ---- the chime tree: shells and bells
const TX = -13,
  TZ = 66.4
// Five hang one above the other: ribbed shells and wide-mouthed bells by turns.
const disc = (b, c, i) => {
  if (i % 2) {
    b.lathe([[0.4, -0.07], [0.33, -0.04], [0.23, 0.03], [0.17, 0.07], [0.04, 0.1]], 0, 0, 0, {n: 16, c: [mix(c, '#ffffff', 0.15), c]})
    b.ring(0.4, 0.018, 0, -0.07, 0, {c: CREAM, glow: true, rx: PI / 2, n: 20, m: 4})
    b.ball(0.07, 0, -0.09, 0, {c: CREAM, glow: true, detail: 0})
    return
  }
  b.lathe(
    [[0.52, -0.03], [0.45, 0.02], [0.3, 0.06], [0.12, 0.09], [0, 0.1]],
    0,
    0,
    0,
    {n: 11, c: [mix(c, '#ffffff', 0.35), mix(c, '#3a1a50', 0.25)]},
  )
  for (let k = 0; k < 11; k++) {
    const a = (k * tau) / 11
    b.bar([[0, 0.105, 0], [0.3 * cos(a), 0.07, 0.3 * sin(a)], [0.54 * cos(a), -0.025, 0.54 * sin(a)]], 0.022, {c: CREAM, n: 4, seg: 4})
  }
  b.ball(0.08, 0, 0.11, 0, {c, detail: 1})
}

function tree(b) {
  b.lathe([[0.5, 0.3], [0.42, 0.2], [0.12, 0.1], [0.05, 0]], TX, TOP + 3.6, TZ, {n: 14, c: [BR, BR2]})
  b.bar([[TX, TOP + 2.2, TZ], [TX, TOP + 3.8, TZ]], 0.03, {c: BR, n: 7})
  b.lathe([[0.02, -0.2], [0.12, -0.1], [0.34, 0], [0.34, 0.05], [0.05, 0.06]], TX, TOP + 2.24, TZ, {n: 14, c: [BR2, BR]})
  b.ball(0.08, TX, TOP + 2.03, TZ, {c: TEAL, glow: true})
  b.bar(
    [[TX + 0.86, TOP + 3.75, TZ], [TX + 0.86, TOP + 2.5, TZ], [TX + 0.7, TOP + 2.42, TZ - 0.1], [TX + 0.36, TOP + 2.4, TZ - 0.24]],
    0.024,
    {c: BR, n: 5, seg: 16},
  )
  b.box(0.12, 0.07, 0.1, TX + 0.36, TOP + 2.4, TZ - 0.24, {c: WINE, bevel: 0.015})
}

export function buildHourShows() {
  setLandMetal('clock')
  chimes()
  // E at the chime post: a brass handle on a cord shows where to pull, and it swings after a pull
  gatherStillModel('Clock Garden · pull arm', 'props1', b => {
    const [x, z] = CHIME,
      y = TOP + 1.72
    b.bar([[x + 0.05, y - 0.16, z], [x + 0.2, y - 0.02, z], [x + 0.42, y + 0.02, z]], 0.024, {c: BR, n: 6})
    b.ball(0.045, x + 0.42, y + 0.02, z, {c: ROSE, detail: 0})
  })
  const bell = gatherMovingModel(
    'Clock Garden · pull',
    'props1',
    [CHIME[0] + 0.42, TOP + 1.62, CHIME[1]],
    b => {
      b.bar([[0, 0, 0], [0, -0.42, 0]], 0.012, {c: CREAM, n: 4})
      b.lathe([[0.01, -0.62], [0.05, -0.6], [0.055, -0.52], [0.02, -0.43], [0.03, -0.41]], 0, 0, 0, {n: 7, c: [ROSE, CREAM]})
      b.ring(0.05, 0.012, 0, 0, 0, {c: BR, n: 8, m: 4})
    },
    (o, t) => {
      const u = chime.at < 0 ? 9 : t - chime.at
      o.position.y = TOP + 1.62 - 0.12 * Math.max(0, 1 - u * 2.2)
      o.rotation.z = 0.3 * Math.exp(-u * 0.9) * sin(u * 6)
    },
  )
  addTouchable({
    name: 'Chime post',
    verb: 'Strike the note',
    level: '1',
    x: CHIME[0] + 0.2,
    y: TOP,
    z: CHIME[1],
    r: 0.45,
    h: 2,
    mesh: {parent: ctx.group('props1')},
    act: () =>
      ring()
        ? {title: 'Chime post', text: 'One note. Three marbles go to carry it up the shelf.'}
        : {title: 'Chime post', text: 'Let the marbles come home first.'},
  })
  gatherStillModel('Loop · the Strike and its row', 'props1', b => {
    strike(b)
    marbles(b)
    lamps(b)
    tree(b)
  })
  const A = () => hourActStrength(SX, SZ, 14),
    H = () => hourActSeconds(SX, SZ, 14)
  // hands: a full turn of the long hand is one hour of the spring, four minutes long
  for (const [w, l, k] of [[0.05, 0.5, 1], [0.07, 0.34, 12]])
    gatherMovingModel(
      'The Strike · hands',
      'props1',
      [SX, TOP + 4.7, SZ - 0.26 - (0.012 * k) / 6],
      b =>
        b.slab([[-w, -0.08], [w, -0.08], [w * 0.8, l * 0.6], [0, l], [-w * 0.8, l * 0.6]], 0.02, 0, 0, 0, {c: '#3a1a10'}),
      (o, t) => {
        o.rotation.z = (-(t - 45) / 240 / k) * tau
      },
    )
  JACK.forEach((c, i) =>
    gatherMovingModel(
      'The Strike · jacks',
      'props1',
      [SX, TOP + 3.09, SZ - 0.42],
      b => jack(b, c, i),
      (o, t) => {
        const h = H(),
          u = (i / 5 + 0.1 + (h < 0 ? 0 : smoothstep(1, 12.5, h))) % 1
        o.visible = u < 0.66
        o.position.x = SX - 1.6 + 3.2 * Math.min(u / 0.62, 1)
        const k = A()
        o.position.y = TOP + 3.09 + 0.05 * k * Math.abs(sin(t * 6 + i))
        o.rotation.y = 0.25 * sin(t * 0.7 + i) * (1 - k) + k * 0.5 * sin(t * 3 + i)
      },
    ),
  )
  for (const s of [-1, 1])
    gatherMovingModel(
      'The Strike · hammers',
      'props1',
      [SX + s * 1.9, TOP + 4.62, SZ - 0.4],
      b => {
        b.bar([[0, 0, 0], [0, 0.36, 0]], 0.016, {c: BR2, n: 4})
        b.cyl(0.05, 0.16, 0, 0.36, 0, {c: WINE, n: 8, rz: PI / 2})
        b.ball(0.03, 0, 0, 0, {c: BR})
      },
      (o, t) => {
        const h = H(),
          u = ((h < 0 ? 0 : h) * 1.1 + (s > 0 ? 0.5 : 0)) % 1
        o.rotation.z = s * (h < 0 || h > 11 ? -0.15 : -0.35 + 0.75 * Math.exp(-u * 5))
      },
    )
  // nine marbles wait in the glass tube; the strike of the chime post lets them go one by one, and the lift brings them back
  gatherMovingCopies(
    'Marble run · marbles',
    'props1',
    9,
    b => b.ball(0.055, 0, 0, 0, {c: ['#ff8f5a', CREAM], detail: 1}),
    (o, t, i) => {
      const s = chime.at < 0 ? -1 : t - chime.at - 1 - i * 0.55,
        rest = TOP + 3.34 - 0.13 * i,
        run = 9.5,
        q = Math.min(1, s / run),
        e = q * q * (3 - 2 * q) * 0.35 + q * 0.65
      if (s < 0 || s >= run + 10) o.position.set(-15, rest, -41.5)
      else if (s < run) {
        const k = Math.min(139, Math.floor(e * 140)),
          f = e * 140 - k,
          a = RUNP[k],
          c = RUNP[k + 1]
        o.position.set(a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f + 0.03, -(a[2] + (c[2] - a[2]) * f))
      } else if (s < run + 4) o.position.set(-25.2 + 0.2 * cos(i * 2.4), TOP + 0.86, -41.35 + 0.2 * sin(i * 2.4))
      else {
        const u = (s - run - 4) / 6
        o.position.set(-15, TOP + 0.2 + (rest - TOP - 0.2) * u, -41.5)
      }
      o.rotation.z = t * 5
    },
  )
  // records: four wait on the spindle, the lowest comes down and plays
  for (let i = 0; i < 5; i++)
    gatherMovingModel(
      'Listening Room · records',
      'props1',
      [TX, TOP + 3.4 - 0.15 * i, TZ],
      b => disc(b, JACK[i], i),
      (o, t) => {
        const h = hourActSeconds(TX, TZ, 14),
          k = h < 0 ? 0 : smoothstep(0.2, 1.1, h) * (1 - smoothstep(12.2, 13.8, h))
        o.rotation.y = -t * (i === 4 ? 0.25 : 0.12) - (i === 4 && h > 0 ? smoothstep(0.8, 13, h) * tau * 7 : 0)
        if (i === 4) o.position.y = TOP + 2.8 - 0.5 * k
      },
    )
  gatherMovingCopies(
    'Listening Room · rings',
    'props1',
    3,
    b => b.ring(0.7, 0.012, 0, 0, 0, {c: TEAL, glow: true, rx: PI / 2, n: 36, m: 3}),
    (o, t, i) => {
      const h = hourActSeconds(TX, TZ, 14),
        u = (h / 2.4 + i / 3) % 1
      o.visible = h > 1.2 && h < 12.4
      o.position.set(TX, TOP + 2.34 + 0.4 * u, -TZ)
      o.scale.setScalar(0.9 + 2.6 * u)
    },
  )
  grin()
}

// ---- the Grin
function grin() {
  setLandMetal('midway')
  const CX = -28.55,
    z = 74.86,
    h = () => hourActSeconds(CX, 72, 15)
  // six eyes light in turn, blink together, and go out in turn
  const E = [[3.92, 5.03], [4.96, 3.71], [5.65, 2.26]].flatMap(([x, y]) => [[CX - x, 1.5 + y], [CX + x, 1.5 + y]])
  gatherMovingCopies(
    'Grin · eyes',
    'propsG',
    6,
    b => {
      b.slab(
        Array.from({length: 20}, (_, k) => {
          const a = (k * tau) / 20
          return [0.66 * cos(a), 0.33 * (1 - 0.5 * Math.abs(cos(a))) * sin(a) + 0.05 * cos(a) ** 2]
        }),
        0.02,
        0,
        0,
        0,
        {c: ['#ff7a1a', '#fff3b0'], glow: true},
      )
      b.cyl(0.075, 0.03, 0, 0, -0.02, {c: '#2a0a10', rx: PI / 2, n: 8, s: [1, 1, 3.2]})
    },
    (o, t, i) => {
      const s = h(),
        k = s < 0 ? 0 : smoothstep(0.6 + i * 0.5, 1 + i * 0.5, s) * (1 - smoothstep(12 + i * 0.35, 12.5 + i * 0.35, s)),
        blink = (s > 6.6 && s < 6.9) || (s > 9.2 && s < 9.5) ? 0.12 : 1
      o.visible = k > 0.02
      o.position.set(E[i][0], E[i][1], -z)
      o.scale.set(k, k * blink, 1)
    },
  )
  // lamps round the smile
  gatherMovingCopies(
    'Grin · lamp chase',
    'propsG',
    34,
    b => b.ball(0.06, 0, 0, 0, {c: WARM, glow: true, detail: 0}),
    (o, t, i) => {
      const a = 0.12 + ((PI - 0.24) * i) / 33,
        k = hourActStrength(CX, 72, 15)
      o.position.set(CX + 5.42 * cos(a), 2.14 + 5.5 * sin(a), -z + 0.02)
      o.scale.setScalar(0.75 + k * (0.4 + 1.9 * Math.max(0, sin(t * 8 - Math.abs(i - 16.5) * 0.7))))
    },
  )
  // the smile grows a lower jaw: eleven teeth rise from the front of the stage
  gatherMovingCopies(
    'Grin · lower teeth',
    'propsG',
    11,
    b =>
      b.lathe([[0.3, 0], [0.33, 0.25], [0.02, 0.86]], 0, 0, 0, {n: 5, c: [CREAM, '#ffffff'], glow: true, s: [1, 1, 0.55]}),
    (o, t, i) => {
      const s = h(),
        k = s < 0 ? 0 : smoothstep(3 + Math.abs(i - 5) * 0.18, 4 + Math.abs(i - 5) * 0.18, s) * (1 - smoothstep(11, 12, s))
      o.visible = k > 0.01
      o.position.set(CX + (i - 5) * 0.86, 1.5 + 0.6 * k + 0.03 * sin(t * 5 + i) * k, -z)
      o.scale.set(1, 0.7 + (0.5 * Math.abs(i - 5)) / 5, 1)
    },
  )
  // the painted smile on the back of the entrance flat opens too
  const lip = [[-1.7, 0.25], [-0.9, -0.25], [0, -0.42], [0.9, -0.25], [1.7, 0.25]]
  for (const s of [-1, 1])
    gatherMovingModel(
      'Grin · painted lips',
      'propsG',
      [-30, 3.22, 62.72],
      b =>
        b.bar(
          lip.map(([x, y]) => [x, y, 0]),
          0.1,
          {c: ['#c22040', '#ff6f7d'], n: 7, seg: 18},
        ),
      (o, t) => {
        const k = hourActStrength(-30, 62.7, 15)
        o.position.y = 3.22 + (s > 0 ? 0.0 : 0) + s * 0.02 + (s > 0 ? 0.34 : -0.3) * k
        o.scale.y = s > 0 ? 1 - 0.75 * k : 1 + 0.35 * k
      },
    )
  gatherMovingModel(
    'Grin · painted teeth',
    'propsG',
    [-30, 3.22, 62.66],
    b => {
      for (let i = 0; i < 9; i++) {
        const x = (i - 4) * 0.3
        b.box(0.25, 0.5 - 0.045 * Math.abs(i - 4), 0.04, x, -0.3 + (0.1 * (x * x)) / 1.2, 0, {
          c: ['#ffd98a', '#fff8e0'],
          glow: true,
          bevel: 0.01,
        })
      }
    },
    (o, t) => {
      const k = hourActStrength(-30, 62.7, 15)
      o.visible = k > 0.05
      o.scale.y = k
    },
  )
}
