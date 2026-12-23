// Works Street and Seed Spur: one thing to remember every twenty metres, tied to what is upstairs at that point. From west to
// east: the wire tray where the parcel notes arrive, lost property under the lagoon, the crew's own wall, a float asleep under
// its dust sheet below the Showground. In the Spur the attic's great tree has come through the ceiling, and it is looked after.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {fit} from '../../style/walls.mjs'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'
import {every} from '../../core/clock.mjs'
import {randomAt} from '../../core/random.mjs'
import {drawText} from '../../core/canvas.mjs'
import {LANDS} from '../../core/lands.mjs'
const NAVY = '#2c4560',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  POP = '#ffd54a',
  WARM = '#ffe4a6',
  CREAM = '#fff4da',
  STEEL = '#aeb8c4',
  WOOD = '#c4935c',
  WOOD2 = '#8a5b3a',
  PINK = '#ff7f9f',
  TEAL = '#1f6a6f',
  TEAL2 = '#4cb6b0',
  BRASS = '#e2b45c'
const SKIN = ['#5fb88c', '#8b6fd6', '#ff9a7a', '#4cb6b0', '#ffb845', '#ff7f9f', '#7fc58a', '#6fa8ff'],
  LEAF = ['#2f7565', '#4f9f6a', '#7fc58a', '#3b8a78', '#9ad07a']

function lost(level, y) {
  const X = -20,
    Z = 47.2,
    W = 5.5
  fit(
    'st|lost',
    b => {
      b.box(W, 2.5, 0.06, 0, 1.65, 0, {c: ['#4a3a66', '#6f5a90']})
      b.box(W + 0.12, 0.1, 0.16, 0, 2.92, -0.03, {c: ORANGE})
      b.box(W + 0.12, 0.1, 0.2, 0, 0.42, -0.04, {c: ORANGE})
      for (const s of [-1, 1]) b.box(0.1, 2.6, 0.14, s * (W / 2 + 0.01), 1.67, -0.02, {c: [WOOD2, WOOD]})
      for (const h of [1.02, 1.7, 2.38]) b.box(W - 0.1, 0.07, 0.05, 0, h, -0.04, {c: [WOOD2, WOOD]})
      for (const u of [-1.6, 0, 1.6]) {
        b.box(0.8, 0.06, 0.1, u, 3.02, -0.32, {c: INK})
        b.box(0.7, 0.03, 0.07, u, 2.98, -0.32, {c: WARM, glow: true})
        b.bar([[u, 3.02, -0.3], [u, 3.06, -0.04]], 0.018, {c: INK, n: 4})
      }
      const peg = (u, h) => b.cyl(0.022, 0.2, u, h, -0.12, {c: BRASS, rx: PI / 2, n: 6}),
        tag = (u, h, c, r = 0.1) => {
          b.bar([[u - 0.1, h + 0.16, -0.16], [u, h + 0.05, -0.18]], 0.006, {c: CREAM, n: 3})
          b.slab([[-0.07, -0.12], [0.07, -0.12], [0.07, 0.05], [0, 0.12], [-0.07, 0.05]], 0.012, u, h - 0.04, -0.19, {c, rz: r})
        }
      // one shoe, for somebody four metres tall
      b.at(-1.95, 0, -0.42, PI / 2 - 0.25, () => {
        b.chamfer(0.52, 0.12, 1.35, 0, 0.53, 0, {c: CREAM, r: 0.05})
        b.chamfer(0.48, 0.34, 0.8, 0, 0.74, 0.22, {c: ['#a8261c', '#e8432f'], r: 0.1})
        b.ball(0.29, 0, 0.7, -0.36, {c: ['#c43325', '#ff6a4f'], detail: 1, s: [0.86, 0.75, 1.15]})
        b.lathe([[0.21, 0], [0.25, 0.36], [0.29, 0.42]], 0, 0.84, 0.36, {c: ['#a8261c', '#e8432f'], n: 12})
        b.ring(0.27, 0.035, 0, 1.27, 0.36, {c: CREAM, rx: PI / 2, n: 12, m: 4})
        for (let k = 0; k < 4; k++) {
          b.bar([[-0.16, 0.93 + k * 0.05, -0.02 + k * 0.09], [0.16, 0.95 + k * 0.05, 0.03 + k * 0.09]], 0.022, {c: CREAM, n: 4})
        }
        for (const s of [-1, 1])
          b.bar([[0, 1.02, 0.05], [s * 0.2, 1.1, -0.02], [s * 0.28, 0.96, -0.05], [0, 1.0, 0.05]], 0.02, {c: CREAM, n: 4})
      })
      tag(-1.3, 0.86, CREAM, -0.2)
      // one tail, long, striped, still a little pleased with itself
      peg(-1.0, 2.38)
      b.bar(
        [[-1.0, 2.42, -0.16], [-1.25, 1.9, -0.17], [-0.82, 1.55, -0.18], [-1.1, 1.18, -0.2], [-0.72, 1.02, -0.22], [-0.6, 1.25, -0.2]],
        t => 0.105 - 0.07 * t,
        {c: '#8b6fd6', n: 8, seg: 18},
      )
      for (const [u, h] of [[-1.16, 2.12], [-1.12, 1.82], [-0.9, 1.62], [-0.97, 1.36], [-1.07, 1.17]])
        b.ring(0.085, 0.028, u, h, -0.18, {c: POP, rx: PI / 2, n: 9, m: 4})
      b.ball(0.11, -0.6, 1.32, -0.2, {c: '#ffb8e8', detail: 1})
      tag(-0.72, 2.2, '#ffd9a0')
      // one very small umbrella, on a full-sized peg
      peg(-0.28, 2.38)
      b.bar([[-0.28, 2.36, -0.18], [-0.28, 2.14, -0.18]], 0.008, {c: WOOD, n: 4})
      b.lathe([[0.1, 0], [0.07, 0.05], [0.001, 0.08]], -0.28, 2.1, -0.18, {c: PINK, n: 7, rx: PI})
      tag(-0.12, 2.2, CREAM)
      // three gloves of a set of four, a swim ring from upstairs, one flipper, a crown, a set of teeth in a glass
      for (let k = 0; k < 3; k++) {
        const u = 0.12 + k * 0.3
        peg(u, 2.38)
        b.slab(
          [
            [-0.07, -0.02],
            [0.07, -0.02],
            [0.1, -0.2],
            [0.12, -0.36],
            [0.05, -0.33],
            [0.02, -0.42],
            [-0.03, -0.34],
            [-0.09, -0.4],
            [-0.1, -0.2],
          ],
          0.05,
          u,
          2.35,
          -0.16,
          {c: [TEAL, TEAL2]},
        )
      }
      peg(1.02, 2.38)
      tag(1.02, 2.3, CREAM, 0)
      peg(1.75, 2.5)
      b.ring(0.3, 0.12, 1.75, 2.16, -0.18, {c: '#7ef3ff', n: 18, m: 7})
      for (let k = 0; k < 5; k++) {
        const a = (k * tau) / 5
        b.ball(0.1, 1.75 + 0.3 * cos(a), 2.16 + 0.3 * sin(a), -0.24, {c: CREAM, detail: 0})
      }
      tag(2.3, 2.3, '#bfe9ff')
      peg(0.05, 1.7)
      b.slab(
        [[-0.07, 0], [0.07, 0], [0.17, -0.5], [0.06, -0.46], [0, -0.54], [-0.06, -0.46], [-0.17, -0.5]],
        0.06,
        0.05,
        1.68,
        -0.16,
        {c: ['#c79a1e', POP]},
      )
      tag(0.26, 1.52, CREAM)
      peg(0.72, 1.7)
      b.lathe([[0.16, 0], [0.17, 0.1], [0.15, 0.12]], 0.72, 1.42, -0.2, {c: BRASS, n: 10})
      for (let k = 0; k < 5; k++) {
        const a = (k * tau) / 5
        b.slab([[-0.05, 0], [0.05, 0], [0, 0.16]], 0.02, 0.72 + 0.15 * cos(a), 1.52, -0.2 + 0.15 * sin(a), {c: BRASS})
      }
      tag(0.98, 1.5, '#ffd9a0')
      peg(1.4, 1.7)
      b.box(0.36, 0.5, 0.12, 1.4, 1.4, -0.14, {c: ['#7a2430', PINK], bevel: 0.04})
      b.ring(0.1, 0.018, 1.4, 1.68, -0.14, {c: INK, n: 9, m: 4})
      for (const s of [-1, 1]) b.ball(0.045, 1.4 + s * 0.08, 1.46, -0.21, {c: CREAM, detail: 1})
      tag(1.75, 1.5, CREAM, 0.2)
      b.box(3.3, 0.06, 0.42, 0.95, 1.0, -0.2, {c: [WOOD2, WOOD]})
      b.cyl(0.1, 0.22, 0.0, 1.14, -0.22, {c: '#bfeef0', glass: true, n: 10})
      b.box(0.13, 0.045, 0.07, 0, 1.1, -0.22, {c: '#ff8fa8'})
      b.box(0.12, 0.035, 0.06, 0, 1.14, -0.22, {c: CREAM})
      for (let k = 0; k < 5; k++) {
        const u = 0.35 + k * 0.42,
          c = [PINK, TEAL2, POP, '#8b6fd6', '#ff9a52'][k]
        if (k % 2)
          b.lathe([[0.17, 0], [0.17, 0.03], [0.1, 0.05], [0.09, 0.2], [0.001, 0.22]], u, 1.03, -0.2, {c, n: 10})
        else {
          b.ball(0.12, u, 1.15, -0.2, {c, detail: 1})
          for (const s of [-1, 1]) {
            b.ball(0.05, u + s * 0.09, 1.27, -0.2, {c, detail: 0})
            b.ball(0.02, u + s * 0.045, 1.18, -0.31, {c: INK, detail: 0})
          }
        }
      }
      // the box for whatever does not hang, and an unclaimed egg being kept warm
      b.chamfer(1.1, 0.5, 0.55, 0.3, 0.25, -0.34, {c: [NAVY, '#3f6a86'], r: 0.04})
      for (const [u, r, c] of [[0, 0.16, PINK], [0.35, 0.2, POP], [0.62, 0.14, TEAL2]])
        b.ball(r, u, 0.55, -0.34, {c, detail: 1})
      b.box(0.9, 0.16, 0.6, 1.95, 0.1, -0.36, {c: [WOOD2, WOOD], bevel: 0.03})
      b.ball(0.26, 1.95, 0.42, -0.36, {c: ['#7fc58a', '#dff5c8'], detail: 2, s: [0.85, 1.15, 0.85]})
      for (let k = 0; k < 6; k++)
        b.ball(0.05, 1.95 + 0.2 * cos(k * 2.1), 0.36 + 0.05 * k, -0.36 - 0.17, {c: '#4f9f6a', detail: 0, s: [1, 1, 0.4]})
      b.bar([[2.35, 0.2, -0.3], [2.42, 0.9, -0.3], [2.1, 1.0 - 0.05, -0.34]], 0.02, {c: INK, n: 5})
      b.lathe([[0.13, 0], [0.04, 0.1]], 2.06, 0.84, -0.34, {c: ORANGE, n: 8})
      b.ball(0.05, 2.06, 0.84, -0.34, {c: WARM, glow: true, detail: 0})
    },
    'under',
    level,
    X,
    y,
    Z,
    PI,
    false,
  )
  board({
    key: 'stlost',
    level,
    x: X,
    y,
    z: Z,
    ang: PI,
    p: {x: 0, y: 2.7, w: 3.0, h: 0.34, z: -0.06},
    bg: '#251e40',
    px: 200,
    draw: (g, W, H, L) => L(g, 'Lost and waiting', W / 2, H / 2, H * 0.72, W * 0.95, POP, '#251e40', '#251e40'),
  })
}

// ---- The note post: glass marbles with a note inside roll from the Showground lifts to the tray by the pack room lift.
const RUN = [
  [12.2, 3.06, 50.2],
  [6, 2.98, 50.2],
  [-2, 2.91, 50.2],
  [-8.6, 2.84, 50.25],
  [-10.0, 2.82, 51.62],
  [-14.2, 2.78, 51.62],
  [-15.6, 2.76, 50.25],
  [-22, 2.7, 50.2],
  [-28, 2.65, 50.2],
  [-33.6, 2.6, 50.2],
]

function notes(level, y) {
  const curve = new T.CatmullRomCurve3(
      RUN.map(([x, h, z]) => new T.Vector3(x, h, z)),
      false,
      'catmullrom',
      0.25,
    ),
    L = curve.getLength(),
    N = 64
  fit(
    'st|run',
    b => {
      const P = curve.getSpacedPoints(N)
      for (const s of [-1, 1]) {
        const q = P.map((p, i) => {
          const a = P[Math.max(0, i - 1)],
            c = P[Math.min(N, i + 1)],
            dx = c.x - a.x,
            dz = c.z - a.z,
            l = Math.hypot(dx, dz)
          return [p.x - (dz / l) * s * 0.085, p.y - 0.05, p.z + (dx / l) * s * 0.085]
        })
        b.bar(q, 0.018, {c: s < 0 ? BRASS : '#ffcf82', n: 4, seg: N, smooth: false})
      }
      for (let i = 1; i < N; i += 2) {
        const p = P[i]
        b.box(0.05, 0.03, 0.26, p.x, p.y - 0.09, p.z, {c: INK})
      }
      for (let i = 2; i < N; i += 6) {
        const p = P[i]
        for (const s of [-1, 1])
          b.bar(
            [[p.x, p.y - 0.09, p.z + s * 0.14], [p.x, p.y + 0.32, p.z + s * 0.05], [p.x, 3.75, p.z]],
            0.012,
            {c: STEEL, n: 4, smooth: false},
          )
      }
      // the start: a brass hopper under the ceiling with a funnel mouth
      b.lathe([[0.1, -0.02], [0.14, 0.1], [0.3, 0.34], [0.32, 0.4]], 12.35, 3.06, 50.2, {c: [ORANGE, BRASS], n: 14})
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  // the tray: a wire basket on a post, a bell, notes in pigeon holes behind it
  fit(
    'st|tray',
    b => {
      b.lathe([[0.3, 0], [0.24, 0.06], [0.05, 0.12], [0.045, 1.0]], 0, 0, 0, {c: [INK, NAVY], n: 10})
      for (let k = 0; k < 4; k++) b.ring(0.26 + 0.045 * k, 0.012, 0, 1.02 + k * 0.1, 0, {c: BRASS, rx: PI / 2, n: 18, m: 4})
      for (let k = 0; k < 12; k++) {
        const a = (k * tau) / 12
        b.bar(
          [[0.1 * cos(a), 1.0, 0.1 * sin(a)], [0.26 * cos(a), 1.02, 0.26 * sin(a)], [0.4 * cos(a), 1.34, 0.4 * sin(a)]],
          0.01,
          {c: BRASS, n: 3, smooth: false},
        )
      }
      for (let k = 0; k < 7; k++)
        b.ball(0.085, 0.15 * cos(k * 2.4) * (k ? 1 : 0), 1.09 + 0.02 * k, 0.15 * sin(k * 2.4) * (k ? 1 : 0), {
          c: ['#7ef3ff', PINK, POP, '#9dff8a'][k % 4],
          detail: 1,
        })
      for (let k = 0; k < 5; k++) b.ring(0.13, 0.014, 0.1 + 0.0 * k, 2.42 - k * 0.22, 0, {c: '#ffcf82', rx: PI / 2, n: 12, m: 3})
      for (const s of [-1, 1])
        b.bar([[0.1 + s * 0.13, 2.55, 0], [0.1 + s * 0.13, 1.5, 0]], 0.012, {c: BRASS, n: 4})
      b.bar([[0, 1.0, 0.3], [0, 1.7, 0.38], [0, 1.75, 0.2]], 0.016, {c: INK, n: 5})
      b.lathe([[0.1, 0], [0.09, 0.08], [0.03, 0.12]], 0, 1.62, 0.18, {c: POP, n: 10})
    },
    'under',
    level,
    -33.75,
    y,
    50.2,
    0,
    false,
  )
  fit(
    'st|holes',
    b => {
      b.box(1.3, 1.1, 0.24, 0, 1.45, 0.12, {c: [WOOD2, WOOD]})
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 4; k++) {
          b.box(0.27, 0.28, 0.02, -0.45 + k * 0.3, 1.1 + r * 0.35, -0.005, {c: INK})
          if ((r * 3 + k * 5) % 4)
            b.box(0.16, 0.2, 0.03, -0.45 + k * 0.3, 1.08 + r * 0.35, -0.03, {
              c: [CREAM, '#ffd9a0', '#bfe9ff'][(r + k) % 3],
              rz: 0.1 * ((k % 3) - 1),
            })
        }
      for (const s of [-1, 1]) b.box(0.07, 0.95, 0.07, s * 0.55, 0.47, 0.12, {c: WOOD2})
    },
    'under',
    level,
    -35.2,
    y,
    49.2,
    PI / 2,
    false,
  )
  board({
    key: 'stnote',
    level,
    x: -35.2,
    y,
    z: 49.2,
    ang: PI / 2,
    p: {x: 0, y: 2.2, w: 1.5, h: 0.34, z: 0.0},
    bg: '#251e40',
    px: 220,
    draw: (g, W, H, Lb) => Lb(g, 'Notes for packers', W / 2, H / 2, H * 0.6, W * 0.94, POP, '#251e40', '#251e40'),
  })
  const n = 7,
    m = new T.InstancedMesh(new T.IcosahedronGeometry(0.085, 1), new T.MeshBasicMaterial(), n),
    o = new T.Object3D(),
    q = new T.Color(),
    p = new T.Vector3()
  m.name = 'note marbles'
  m.userData.plan = m.userData.moving = true
  m.frustumCulled = false
  for (let i = 0; i < n; i++) m.setColorAt(i, q.set(['#7ef3ff', PINK, POP, '#9dff8a', '#c8a4ff'][i % 5]))
  ctx.group('walls' + level).add(m)
  const D = 44
  every(t => {
    for (let i = 0; i < n; i++) {
      const s = (t + (i * D) / n + (i % 2) * 1.7) % D,
        u = Math.min(1, s / (D - 2.2)),
        e = 0.25 * u + 0.75 * Math.pow(u, 1.25)
      let h = 0
      if (u < 1) curve.getPointAt(e, p)
      else {
        const k = (s - (D - 2.2)) / 2.2
        p.set(-33.65 + 0.12 * cos(k * 22) * (1 - k * 0.3), 2.55 - 1.35 * Math.min(1, k * 1.25), 50.2 + 0.12 * sin(k * 22))
        if (k > 0.8) h = 0.09 * Math.abs(sin((k - 0.8) * 22))
      }
      o.position.copy(V(p.x, y + p.y + 0.06 + h, p.z))
      o.rotation.set(0, 0, (e * L) / 0.085)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })(0)
}

// ---- The crew's own wall: height chart, photographs, bunting, wet shoes.
function ours(level, y) {
  const X = 7.0,
    Z = 47.2
  fit(
    'st|ours',
    b => {
      const W = 10.6
      b.box(W, 2.6, 0.05, 0, 1.7, 0.01, {c: ['#1f6a6f', '#3f9a98']})
      b.box(W, 0.09, 0.12, 0, 0.42, -0.02, {c: POP})
      b.box(W, 0.09, 0.12, 0, 3.0, -0.02, {c: POP})
      // bunting that has been up since somebody's birthday
      const P = []
      for (let k = 0; k <= 24; k++) {
        const t = k / 24
        P.push([-5.1 + 10.2 * t, 2.95 - 0.16 * Math.abs(sin(t * PI * 4)), -0.14])
      }
      b.bar(P, 0.01, {c: INK, n: 3, smooth: false})
      for (let k = 0; k < 24; k++) {
        const [u, h] = P[k]
        b.slab([[-0.13, 0], [0.13, 0], [0, -0.26]], 0.012, u + 0.2, h, -0.15, {c: [PINK, POP, '#8b6fd6', CREAM, ORANGE][k % 5]})
      }
      for (const [u, h, c] of [[-4.9, 2.5, PINK], [-4.7, 2.62, POP], [4.95, 2.55, '#7ef3ff']]) {
        b.ball(0.15, u, h, -0.3, {c, detail: 1, s: [1, 1.2, 1]})
        b.bar([[u, h - 0.18, -0.3], [u + 0.05, h - 0.6, -0.25], [u - 0.03, h - 1.0, -0.28]], 0.006, {c: CREAM, n: 3})
      }
      // height chart: a plank as tall as the tallest, a mark for each species, three of them painted life size
      b.box(1.0, 2.75, 0.05, -3.9, 1.6, -0.05, {c: [CREAM, '#ffe9c0']})
      for (let k = 0; k <= 13; k++) b.box(k % 5 ? 0.16 : 0.34, 0.022, 0.012, -3.4 - (k % 5 ? 0.08 : 0.17), 0.3 + k * 0.2, -0.082, {c: INK})
      const who = (u, h, c, n, w) => {
        b.slab([[-w, 0], [w, 0], [w * 0.7, h * 0.55], [-w * 0.7, h * 0.55]], 0.03, u, 0.3, -0.09, {c: mix(c, INK, 0.3)})
        b.ball(w * 1.15, u, 0.3 + h * 0.55 + w * 0.8, -0.1, {c, detail: 1, s: [1, h > 1.6 ? 1.35 : 0.95, 0.16]})
        for (let i = 0; i < n; i++) {
          const e = u + (i - (n - 1) / 2) * w * 0.62
          b.ball(w * 0.27, e, 0.3 + h * 0.6 + w * 0.8, -0.13, {c: CREAM, detail: 0, s: [1, 1, 0.3]})
          b.ball(w * 0.13, e, 0.3 + h * 0.6 + w * 0.8, -0.15, {c: INK, detail: 0, s: [1, 1, 0.3]})
        }
      }
      who(-4.18, 0.8, '#ff9a7a', 1, 0.13)
      who(-3.95, 1.35, '#5fb88c', 3, 0.16)
      who(-3.66, 2.0, '#8b6fd6', 2, 0.17)
      // shoe rack over a warm pipe: pairs, one set of six, one pair of fins
      b.at(3.2, 0, -0.3, 0, () => {
        for (const h of [0.35, 0.8, 1.25]) {
          b.box(2.9, 0.05, 0.36, 0, h, 0.0, {c: [WOOD2, WOOD], rx: 0.16})
          b.box(2.9, 0.06, 0.05, 0, h + 0.0, -0.2, {c: WOOD2})
        }
        for (const s of [-1, 1]) b.box(0.07, 1.5, 0.4, s * 1.46, 0.75, 0, {c: WOOD2})
        b.bar([[-1.35, 0.12, -0.05], [1.35, 0.12, -0.05]], 0.05, {c: '#ff8a5c', n: 8})
        for (const s of [-1, 1])
          b.bar([[s * 1.35, 0.12, -0.05], [s * 1.38, 0.05, 0.2]], 0.05, {c: ORANGE, n: 6})
        const shoe = (u, h, c, s = 1) => {
          b.box(0.11 * s, 0.05, 0.28 * s, u, h + 0.05, -0.02, {c: INK})
          b.ball(0.075 * s, u, h + 0.1, -0.1 * s, {c, detail: 0, s: [0.85, 0.75, 1.2]})
          b.lathe([[0.05 * s, 0], [0.055 * s, 0.13 * s]], u, h + 0.1, 0.06 * s, {c, n: 8})
        }
        for (let r = 0; r < 3; r++) {
          let u = -1.25,
            k = r * 3
          while (u < 1.2) {
            const s = 0.85 + 0.35 * randomAt(k + r),
              n = (k + r) % 5 === 3 ? 3 : 1
            for (let j = 0; j < n * 2; j++) {
              shoe(u, 0.36 + r * 0.45, SKIN[(k * 3 + r) % 8], s)
              u += 0.145 * s
            }
            u += 0.12
            k++
          }
        }
        b.box(1.0, 0.06, 0.08, 0, 2.0, 0.1, {c: INK})
      })
      // a birthday cake box, a kettle on a shelf, mugs with ears
      b.box(2.4, 0.06, 0.32, 0.1, 1.02, -0.18, {c: [WOOD2, WOOD]})
      for (const s of [-1, 1])
        b.bar([[0.1 + s * 1.0, 1.0, -0.3], [0.1 + s * 1.0, 0.72, -0.03]], 0.022, {c: INK, n: 4})
      for (let k = 0; k < 5; k++) {
        const u = -0.9 + k * 0.3
        b.lathe([[0.06, 0], [0.07, 0.14], [0.075, 0.15]], u, 1.05, -0.18, {c: SKIN[(k * 3 + 1) % 8], n: 8})
        b.ring(0.04, 0.012, u + 0.09, 1.12, -0.18, {c: SKIN[(k * 3 + 1) % 8], n: 7, m: 3})
      }
      b.cyl(0.2, 0.12, 0.85, 1.11, -0.18, {c: [PINK, CREAM], n: 14})
      b.cyl(0.2, 0.025, 0.85, 1.18, -0.18, {c: '#ffb8d0', n: 14})
      for (let k = 0; k < 4; k++) {
        b.cyl(0.01, 0.09, 0.85 + 0.09 * cos(k * 1.57), 1.23, -0.18 + 0.09 * sin(k * 1.57), {c: POP, n: 4})
        b.ball(0.02, 0.85 + 0.09 * cos(k * 1.57), 1.29, -0.18 + 0.09 * sin(k * 1.57), {c: '#ffd9a0', glow: true, gem: 1})
      }
    },
    'under',
    level,
    X,
    y,
    Z,
    PI,
    false,
  )
  board({
    key: 'stours',
    level,
    x: X,
    y,
    z: Z,
    ang: PI,
    p: {x: 0.1, y: 1.93, w: 5.2, h: 1.3, z: -0.06},
    bg: '#14575a',
    px: 170,
    draw: (g, W, H) => {
      drawText(g, 'Us', W * 0.015, H * 0.12, H * 0.16, POP)
      drawText(g, 'Happy 90th, Oona. Again.', W * 0.98, H * 0.1, H * 0.09, CREAM, 'right', '700')
      for (let i = 0; i < 12; i++) {
        const c = i % 6,
          r = (i / 6) | 0,
          x = W * (0.095 + c * 0.163),
          h = H * (0.4 + r * 0.4),
          w = H * (0.3 + 0.06 * randomAt(i)),
          t = H * 0.33
        g.save()
        g.translate(x, h)
        g.rotate((randomAt(i * 3) - 0.5) * 0.14)
        g.fillStyle = CREAM
        g.fillRect(-w / 1.6, -t / 2, w * 1.25, t)
        g.fillStyle = ['#5a3f86', '#ffb36b', '#2f4a7a', '#8d3f5c', '#7fc58a', '#24102c'][(i * 5) % 6]
        g.fillRect(-w / 1.6 + H * 0.015, -t / 2 + H * 0.015, w * 1.25 - H * 0.03, t * 0.78)
        const n = 1 + ((i * 7) % 4)
        for (let k = 0; k < n; k++) {
          const u = (k - (n - 1) / 2) * w * 0.27,
            v = t * (0.1 + 0.05 * (k % 2)),
            q = w * (0.12 + 0.03 * randomAt(i + k)),
            s = SKIN[(i * 3 + k * 5) % 8]
          g.fillStyle = s
          g.beginPath()
          g.ellipse(u, v, q, q * 1.1, 0, 0, tau)
          g.fill()
          for (let e = 0; e < 1 + ((k + i) % 3); e++) {
            const a = u + (e - ((k + i) % 3) / 2) * q * 0.6
            g.fillStyle = CREAM
            g.beginPath()
            g.arc(a, v - q * 0.2, q * 0.26, 0, tau)
            g.fill()
            g.fillStyle = INK
            g.beginPath()
            g.arc(a, v - q * 0.2, q * 0.12, 0, tau)
            g.fill()
          }
          g.strokeStyle = INK
          g.lineWidth = H * 0.007
          g.beginPath()
          g.arc(u, v + q * 0.25, q * 0.35, 0.2, PI - 0.2)
          g.stroke()
        }
        drawText(
          g,
          [
            'float night',
            'first shift',
            'the flood',
            'cake',
            'new boots',
            'Tuk asleep',
            'team photo',
            'the big box',
            'moving day',
            'Pell wins',
            'snow',
            'last train',
          ][i],
          0,
          t * 0.38,
          H * 0.052,
          INK,
          'center',
          '700',
        )
        g.restore()
      }
    },
  })
}

// ---- A Showground float at rest: chocks under the wheels, a dust sheet somebody has already started to pull off.
function asleep(level, y) {
  const L = LANDS.midway,
    X = 32.9,
    Z = 48.75
  fit(
    'st|float',
    B => {
      const flip = f => (typeof f === 'number' ? f : f.map(([u, h, v]) => [-u, h, v])),
        b = new Proxy(B, {
          get: (t, k) =>
            k === 'bar'
              ? (p, ...a) => t.bar(flip(p), ...a)
              : k === 'tri'
                ? (p, q, w, o) => t.tri(...flip([p, w, q]), o)
                : k === 'slab'
                  ? (P, d, x, ...a) => t.slab(P.map(([u, h]) => [-u, h]).reverse(), d, -x, ...a)
                  : k === 'box'
                    ? (w, h, d, x, ...a) => t.box(w, h, d, -x, ...a)
                    : k === 'chamfer'
                      ? (w, h, d, x, ...a) => t.chamfer(w, h, d, -x, ...a)
                      : (p, x, ...a) =>
                          k === 'cyl'
                            ? t.cyl(p, x, -a[0], ...a.slice(1))
                            : k === 'ring'
                              ? t.ring(p, x, -a[0], ...a.slice(1))
                              : t[k](p, -x, ...a),
        }) // drawn once for the other side and mirrored
      b.chamfer(4.3, 0.34, 1.9, 0, 0.52, 0, {c: [INK, L.wall[0]], r: 0.08})
      b.box(4.34, 0.1, 1.94, 0, 0.7, 0, {c: L.metal[0]})
      for (const u of [-1.35, 1.35])
        for (const s of [-1, 1]) {
          b.cyl(0.3, 0.16, u, 0.3, s * 0.82, {c: INK, rx: PI / 2, n: 14})
          b.cyl(0.16, 0.18, u, 0.3, s * 0.82, {c: POP, rx: PI / 2, n: 8})
          for (const q of [-1, 1])
            b.slab([[0, 0], [q * 0.24, 0], [0, 0.17]], 0.2, u + q * 0.3, 0, s * 0.82, {c: ORANGE})
        }
      for (let i = 0; i < 15; i++) b.ball(0.05, -2.05 + i * 0.293, 0.52, -0.97, {c: WARM, glow: true, detail: 0})
      for (let i = 0; i < 10; i++)
        b.slab(
          [[-0.2, 0], [0.2, 0], [0.12, -0.2], [0, -0.27], [-0.12, -0.2]],
          0.03,
          -1.94 + i * 0.43,
          0.68,
          -0.99,
          {c: i % 2 ? L.wall[2] : L.pop},
        )
      // what shows: the front third, a grinning moon with a party collar
      b.ball(0.78, -1.2, 1.42, -0.05, {c: ['#ffb845', '#ffe9a0'], detail: 2, s: [0.95, 0.95, 0.8]})
      for (const s of [-1, 1]) {
        b.ball(0.16, -1.5 + s * 0.27 - 0.05, 1.58, -0.6 + 0.03 * s, {c: CREAM, detail: 1, s: [1, 1.15, 0.5]})
        b.bar([[-1.68 + s * 0.27, 1.62, -0.68], [-1.55 + s * 0.27, 1.54, -0.7], [-1.42 + s * 0.27, 1.62, -0.68]], 0.03, {c: INK, n: 5})
      }
      b.bar([[-1.85, 1.28, -0.52], [-1.55, 1.1, -0.66], [-1.2, 1.16, -0.68]], 0.045, {c: '#c43325', n: 6})
      for (let k = 0; k < 9; k++)
        b.slab(
          [[-0.13, 0], [0.13, 0], [0, 0.32]],
          0.03,
          -1.2 + 0.72 * cos((k * tau) / 9),
          0.78 + 0.06 * (k % 2),
          -0.05 + 0.6 * sin((k * tau) / 9),
          {c: k % 2 ? PINK : TEAL2, ry: (k * tau) / 9 + PI / 2, rx: -0.5},
        )
      // the sheet: one soft tent over the rest, its hem in folds, a corner pulled down to the floor
      const S = (i, k) => {
        const t = i / 12,
          q = (k / 10) * 2 - 1,
          u = -0.85 + 3.1 * t,
          top = 1.95 + 0.22 * sin(t * 5 + 0.6) - 0.35 * t * t,
          w = 1.06 + 0.05 * sin(i * 2.1),
          e = Math.abs(q),
          fall = e < 0.55 ? 0 : (e - 0.55) / 0.45,
          h = top - 0.12 * e * e - fall * (top - 0.3 - 0.12 * sin(i * 1.9) - (i === 0 ? 0.2 : 0))
        return [
          u + 0.04 * sin(k * 1.7 + i),
          h,
          (q < 0 ? -1 : 1) * Math.min(w, (e / 0.55) * w) + (fall > 0 ? (q < 0 ? -1 : 1) * 0.06 * sin(i * 2.4) : 0),
        ]
      }
      for (let i = 0; i < 12; i++)
        for (let k = 0; k < 10; k++) {
          const a = S(i, k),
            p = S(i + 1, k),
            d = S(i + 1, k + 1),
            e = S(i, k + 1),
            c = mix('#d6ccdf', '#efe7f0', 0.5 + 0.5 * sin(k * 1.9 + i * 0.35))
          b.tri(a, p, d, {c})
          b.tri(a, d, e, {c})
          b.tri(d, p, a, {c: '#a99cc0'})
          b.tri(e, d, a, {c: '#a99cc0'})
        }
      for (let k = 0; k < 10; k++) {
        const a = S(12, k),
          e = S(12, k + 1),
          c = '#ddd3e6',
          m = [a[0] + 0.02, 0.3, a[2]],
          n = [e[0] + 0.02, 0.3, e[2]]
        b.tri(a, m, n, {c})
        b.tri(a, n, e, {c})
      }
      b.bar(
        [[-0.88, 1.95, -0.3], [-1.0, 1.4, -1.05], [-1.25, 0.5, -1.12], [-1.6, 0.03, -1.2]],
        t => 0.05 + 0.05 * t,
        {c: '#e6dcec', n: 6},
      )
      b.ball(0.2, -1.68, 0.09, -1.2, {c: '#f4ecf4', detail: 1, s: [1.5, 0.5, 1]})
      // a tag on a string, a step, a tow bar
      b.bar([[-2.15, 0.5, 0], [-2.6, 0.32, 0]], 0.05, {c: INK, n: 6})
      b.ring(0.1, 0.03, -2.68, 0.32, 0, {c: STEEL, n: 10, m: 4, rx: PI / 2})
    },
    'under',
    level,
    X,
    y,
    Z,
    PI,
    false,
  )
  fit(
    'st|fsign',
    b => {
      for (const s of [-1, 1]) b.box(0.05, 0.9, 0.05, s * 0.42, 0.45, 0, {c: WOOD2, rx: 0.12})
      b.chamfer(1.15, 0.62, 0.05, 0, 0.86, 0, {c: [WOOD2, WOOD], r: 0.03})
    },
    'under',
    level,
    30.0,
    y,
    50.5,
    PI,
    false,
  )
  board({
    key: 'stfloat',
    level,
    x: 30.0,
    y,
    z: 50.5,
    ang: PI,
    p: {x: 0, y: 0.86, w: 1.05, h: 0.52, z: -0.03},
    bg: '#251e40',
    px: 240,
    draw: (g, W, H) => {
      drawText(g, 'Moon Two', W / 2, H * 0.32, H * 0.32, POP, 'center')
      drawText(g, 'The Midway, Saturday 21:00', W / 2, H * 0.72, H * 0.15, CREAM, 'center', '700')
    },
  })
}

// ---- Seed Spur: the roots of the attic's great tree, and the corner of whoever waters them.
export function buildRootCorner({level = 'B', y = 0}) {
  fit(
    'st|roots',
    b =>
      b.at(0, 0, -2.4, 0, () => {
        const B = ['#6b4a34', '#a8784e'],
          R = (p, r, q = 7) => b.bar(p, t => r * (1 - 0.72 * t), {c: B, n: q, sides: q > 5 ? 6 : 3, seg: q > 5 ? 14 : 6})
        // where it broke through: a collar of cracked plaster, then six thick roots along the vault and down the east wall
        for (let k = 0; k < 9; k++) {
          const a = (k * tau) / 9
          b.slab(
            [[-0.3, 0], [0.28, 0.05], [0.2, 0.3], [-0.12, 0.36]],
            0.05,
            12.0 + 0.95 * cos(a),
            3.5 - 0.12 * Math.abs(cos(a)),
            66.2 + 1.1 * sin(a),
            {c: ['#d8c4e0', '#b9a4c8'][k % 2], rx: -PI / 2, rz: a},
          )
        }
        R([[12, 3.75, 66.2], [12.7, 3.34, 65.6], [13.4, 3.0, 64.9], [13.62, 2.0, 64.6], [13.5, 0.9, 64.4], [13.55, 0.05, 64.1]], 0.34, 9)
        R([[12, 3.75, 66.2], [12.8, 3.34, 67.1], [13.5, 2.8, 67.8], [13.65, 1.7, 68.4], [13.5, 0.6, 69.0], [13.3, 0.05, 69.6]], 0.3, 9)
        R([[12, 3.75, 66.2], [11.2, 3.36, 65.2], [10.1, 3.38, 63.6], [9.2, 3.3, 62.6], [8.6, 2.9, 61.4]], 0.28)
        R([[12, 3.75, 66.2], [11.3, 3.36, 67.6], [10.4, 3.38, 69.4], [9.3, 3.3, 70.8], [8.5, 2.7, 71.8]], 0.27)
        R([[12, 3.75, 66.2], [12.3, 3.34, 68.4], [12.0, 3.36, 70.8], [12.6, 3.3, 72.2]], 0.2)
        R([[12, 3.75, 66.2], [12.4, 3.34, 64], [12.9, 3.2, 62.8], [13.4, 2.9, 61.8]], 0.2)
        // hair roots that hang over the edge of the path, each with a seed lamp; none lower than 2.5 m over the walk
        for (let i = 0; i < 15; i++) {
          const z = 62.4 + i * 0.62,
            x = i % 2 ? 12.7 + 0.5 * randomAt(i) : 9.6 + 1.6 * randomAt(i),
            h = 2.55 + 0.35 * randomAt(i + 4)
          R([[x, 3.55, z], [x + 0.1 * sin(i * 2), 3.1, z + 0.08], [x - 0.06 * sin(i), h, z]], 0.045, 5)
          if (i % 2 === 0) b.ball(0.075, x - 0.06 * sin(i), h - 0.05, z, {c: [WARM, '#a6fff2', '#ffc27a'][i % 3], glow: true, detail: 1})
        }
        for (let i = 0; i < 26; i++) {
          const t = randomAt(i * 3),
            z = 64.2 + 4.6 * t
          b.ball(0.14 + 0.09 * randomAt(i), 13.6, 0.5 + 2.4 * randomAt(i + 7), z, {c: LEAF[i % 5], detail: 0, s: [0.4, 0.8, 1]})
        }
        // the corner: a chair with a cushion and a shawl, a can, buckets under the drips, a stool with a book and a cup, a rug
        b.box(1.3, 0.015, 3.4, 13.05, 0.03, 66.7, {c: ['#8d3f5c', '#c8567f']})
        for (const s of [-1, 1]) b.box(1.3, 0.018, 0.12, 13.05, 0.032, 66.7 + s * 1.6, {c: POP})
        for (let k = 0; k < 5; k++) b.box(0.5, 0.019, 0.1, 13.05, 0.033, 65.6 + k * 0.55, {c: [TEAL2, POP][k % 2]})
        b.at(13.2, 0, 66.5, -PI / 2 + 0.25, () => {
          for (const s of [-1, 1])
            for (const v of [-1, 1])
              b.bar([[s * 0.25, 0, v * 0.23], [s * 0.22, 0.44, v * 0.2]], 0.03, {c: WOOD2, n: 5})
          b.box(0.56, 0.06, 0.52, 0, 0.46, 0, {c: [WOOD2, WOOD], bevel: 0.02})
          b.chamfer(0.5, 0.1, 0.46, 0, 0.54, 0, {c: ['#c43f6a', PINK], r: 0.04})
          for (const s of [-1, 1])
            b.bar([[s * 0.24, 0.48, 0.24], [s * 0.27, 1.15, 0.34]], 0.028, {c: WOOD2, n: 5})
          for (const h of [0.75, 0.95, 1.13]) b.box(0.54, 0.08, 0.03, 0, h, 0.3, {c: WOOD, rx: -0.14})
          b.box(0.4, 0.5, 0.05, 0.02, 1.0, 0.345, {c: TEAL2, rx: -0.14})
          for (let k = 0; k < 6; k++) b.box(0.03, 0.1, 0.02, -0.15 + k * 0.068, 0.72, 0.38, {c: POP})
        })
        b.at(13.25, 0, 67.45, 0, () => {
          b.cyl(0.2, 0.05, 0, 0.46, 0, {c: [WOOD2, WOOD], n: 10})
          for (let k = 0; k < 3; k++)
            b.bar(
              [[0.14 * cos(k * 2.1), 0.45, 0.14 * sin(k * 2.1)], [0.19 * cos(k * 2.1), 0, 0.19 * sin(k * 2.1)]],
              0.022,
              {c: WOOD2, n: 4},
            )
          b.box(0.2, 0.04, 0.15, -0.03, 0.5, 0, {c: '#8b6fd6', ry: 0.4})
          b.lathe([[0.045, 0], [0.055, 0.1]], 0.1, 0.485, -0.08, {c: CREAM, n: 8})
        })
        b.at(12.95, 0, 65.35, 0.9, () => {
          b.cyl(0.17, 0.3, 0, 0.17, 0, {c: [TEAL, TEAL2], n: 12})
          b.bar([[0.15, 0.12, 0], [0.38, 0.36, 0], [0.44, 0.42, 0]], 0.03, {c: TEAL2, n: 6})
          b.lathe([[0.03, 0], [0.09, 0.07]], 0.45, 0.42, 0, {c: BRASS, n: 8, rz: -0.9})
          b.bar([[-0.14, 0.1, 0], [-0.3, 0.26, 0], [-0.12, 0.42, 0], [0.1, 0.36, 0]], 0.018, {c: BRASS, n: 5})
        })
        for (const [x, z0, c] of DRIP) {
          const z = z0 + 2.4
          b.lathe([[0.15, 0], [0.21, 0.3], [0.23, 0.32]], x, 0, z, {c: [mix(c, INK, 0.35), c], n: 12})
          b.cyl(0.195, 0.015, x, 0.25, z, {c: '#3fb6d0', n: 12})
          b.bar([[x - 0.21, 0.3, z], [x - 0.12, 0.42, z - 0.12], [x + 0.12, 0.42, z - 0.12], [x + 0.21, 0.3, z]], 0.01, {c: STEEL, n: 4})
        }
        b.lathe([[0.13, 0], [0.16, 0.2]], 13.3, 0, 68.35, {c: ['#c4633f', '#ee8a55'], n: 9})
        b.bar([[13.3, 0.2, 68.35], [13.3, 0.5, 68.33], [13.24, 0.72, 68.36]], 0.02, {c: LEAF[0], n: 4})
        for (let k = 0; k < 5; k++)
          b.ball(0.08, 13.3 + 0.1 * cos(k * 2.4), 0.42 + k * 0.08, 68.35 + 0.1 * sin(k * 2.4), {c: LEAF[k], detail: 0, s: [1.2, 0.5, 1]})
      }),
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  fit(
    'st|rsign',
    b => {
      b.chamfer(1.15, 0.5, 0.05, 0, 0, 0, {c: [WOOD2, WOOD], r: 0.04})
      for (const s of [-1, 1])
        b.bar([[s * 0.4, 0.25, 0], [s * 0.2, 0.5, 0.05]], 0.012, {c: CREAM, n: 4})
    },
    'under',
    level,
    13.6,
    y + 1.95,
    64.3,
    -PI / 2,
    false,
  )
  board({
    key: 'stroot',
    level,
    x: 13.6,
    y,
    z: 64.3,
    ang: -PI / 2,
    p: {x: 0, y: 1.95, w: 1.05, h: 0.4, z: -0.03},
    bg: '#2f5a4a',
    px: 240,
    draw: (g, W, H) => {
      drawText(g, 'The attic\u2019s tree', W / 2, H * 0.3, H * 0.3, POP, 'center')
      drawText(g, 'Watered Mondays. Talk to it.', W / 2, H * 0.72, H * 0.19, CREAM, 'center', '700')
    },
  })
  // drips: a drop swells, falls, and a ring spreads in the bucket
  const n = DRIP.length,
    mk = (g, c, op) => {
      const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({color: c, transparent: true, opacity: op}), n)
      m.name = 'root drips'
      m.userData.plan = m.userData.moving = true
      m.frustumCulled = false
      ctx.group('walls' + level).add(m)
      return m
    },
    d = mk(new T.IcosahedronGeometry(0.035, 1), '#bff4ff', 0.95),
    r = mk(new T.RingGeometry(0.8, 1, 18).rotateX(-PI / 2), '#e8feff', 0.8),
    o = new T.Object3D()
  every(t => {
    DRIP.forEach(([x, z], i) => {
      const D = 2.6 + i * 0.9,
        s = (t + i * 1.3) % D,
        f = s - 1.4,
        h = f < 0 ? 2.62 : 2.62 - 4.9 * f * f,
        hit = f > 0.695,
        k = hit ? Math.min(1, (f - 0.695) / 0.5) : 0
      o.position.copy(V(x, y + Math.max(0.26, h), z))
      o.scale.setScalar(hit ? 0.001 : Math.min(1, 0.2 + s * 0.6))
      o.updateMatrix()
      d.setMatrixAt(i, o.matrix)
      o.position.copy(V(x, y + 0.262, z))
      o.scale.setScalar(hit && k < 1 ? 0.03 + 0.15 * k : 0.001)
      o.updateMatrix()
      r.setMatrixAt(i, o.matrix)
    })
    d.instanceMatrix.needsUpdate = r.instanceMatrix.needsUpdate = true
  })(0)
}
const DRIP = [[12.95, 62.3, '#c79a1e'], [12.9, 66.5, '#4cb6b0'], [13.25, 66.95, '#ff7f9f']]

export function buildWorksStreet({level = 'B', y = 0}) {
  lost(level, y)
  notes(level, y)
  ours(level, y)
  asleep(level, y)
}
