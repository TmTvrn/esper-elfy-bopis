// The Listening Room's front on the street: a bowed marquee with a sunburst of record grooves, a scalloped border with lamps,
// tied curtains, padded side walls with framed discs, and footlights sunk flush in the floor. Also the trellis on the dining
// room's south wall.
import {PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {gatherStillModel, gatherMovingCopies, hourActStrength, BR, BR2, setLandMetal} from '../../motion/merged-models.mjs'
import {TOP} from '../../core/place-model.mjs'
const NIGHT = '#2a1650',
  VIO = '#5c2f94',
  LILAC = '#a06fe0',
  GREEN = '#1f6b50',
  LEAF = '#3b9d6c',
  WARM = '#ffdf9c',
  CREAM = '#fff0cc',
  TEAL = '#4fe3cf',
  PINK = '#ff5fa8',
  PEACH = '#ffa86a'
const CX = -13,
  W = 11.9,
  Z = 59.98

function front(b) {
  // local: x east, front -z is the street
  const y0 = 2.78,
    y1 = 5.3,
    h = y1 - y0
  b.box(W, h, 0.1, 0, y0 + h / 2, -0.05, {c: [NIGHT, VIO]})
  // grooves of a giant record rise behind the name; pleats fill the wings
  for (let i = 0; i < 5; i++)
    b.bar(
      Array.from({length: 13}, (_, k) => {
        const a = (PI * k) / 12,
          r = 1.0 + i * 0.36
        return [r * 1.32 * cos(a), y0 + 0.12 + Math.min(2.3, r * 0.94 * sin(a)), -0.14]
      }),
      0.035,
      {c: i % 2 ? LILAC : BR, n: 3, seg: 12},
    )
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++)
      b.slab(
        [[-0.2, -1.02], [0.2, -1.02], [0.17, 0.98], [0, 1.1], [-0.17, 0.98]],
        0.07,
        s * (3.52 + i * 0.37),
        y0 + 1.32,
        -0.12,
        {c: [[GREEN, LEAF], [NIGHT, LILAC]][i % 2]},
      )
  for (const y of [y0 + 0.06, y1 - 0.07]) b.box(W, 0.12, 0.2, 0, y, -0.1, {c: [BR2, BR], bevel: 0.02})
  // bowed canopy with a lit rim
  const bow = (r, d) =>
    Array.from({length: 13}, (_, k) => {
      const x = -r + (2 * r * k) / 12
      return [x, -d * (1 - (x / r) ** 2)]
    })
  for (const [r, d, y, t, c] of [[3.3, 0.86, y0 + 0.1, 0.16, [BR2, BR]], [3.1, 0.76, y0 + 0.26, 0.14, NIGHT]]) {
    const p = bow(r, d)
    for (let k = 0; k < 12; k++) {
      const [x0, z0] = p[k],
        [x1, z1] = p[k + 1]
      b.tri([x0, y, z0], [x0, y + t, z0], [x1, y + t, z1], {c: Array.isArray(c) ? c[1] : c})
      b.tri([x0, y, z0], [x1, y + t, z1], [x1, y, z1], {c: Array.isArray(c) ? c[1] : c})
      for (const [yy, f] of [[y, 1], [y + t, 0]])
        f ? b.tri([x0, yy, z0], [x1, yy, z1], [0, yy, 0], {c: VIO}) : b.tri([x0, yy, z0], [0, yy, 0], [x1, yy, z1], {c: VIO})
    }
  }
  // scalloped border, hung along the whole opening, with a lamp at every point
  const n = 22,
    w = W / n
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + w * (i + 0.5),
      z = Math.abs(x) < 3.2 ? -0.8 * (1 - (x / 3.3) ** 2) - 0.05 : -0.16
    b.slab(
      Array.from({length: 6}, (_, k) => {
        const a = (PI * k) / 5
        return [w * 0.5 * cos(a), -0.3 * sin(a)]
      }),
      0.03,
      x,
      y0 + 0.08,
      z,
      {c: i % 2 ? [PINK, '#ff9ac0'] : [GREEN, TEAL]},
    )
  }
  // tied curtains frame the opening
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      b.bar(
        [
          [s * (5.85 - 0.05 * i), y0, -0.04 - 0.05 * (i % 2)],
          [s * (5.62 - 0.13 * i), 1.9, -0.08],
          [s * (5.8 - 0.05 * i), 1.15, -0.1],
          [s * (5.7 - 0.1 * i), 0.05, -0.06],
        ],
        t => 0.075 - 0.03 * sin(PI * t),
        {c: i % 2 ? LILAC : VIO, n: 4, seg: 6},
      )
    b.ring(0.17, 0.035, s * 5.75, 1.16, -0.1, {c: BR, rx: PI / 2, n: 10, m: 3})
  }
}

function sides(b) {
  // padded walls just inside, floor to ceiling
  for (const [x, s] of [[-18.93, 1], [-7.07, -1]])
    for (let i = 0; i < 3; i++)
      b.at(x, TOP, 61.05 + i * 1.72, s > 0 ? PI / 2 : -PI / 2, () => {
        b.box(1.6, 2.7, 0.07, 0, 1.45, 0, {c: i % 2 ? [GREEN, LEAF] : [NIGHT, VIO]})
        b.box(1.72, 0.14, 0.12, 0, 0.12, -0.02, {c: BR})
        b.box(1.72, 0.09, 0.12, 0, 2.76, -0.02, {c: BR})
        for (const u of [-0.86, 0.86]) b.box(0.07, 2.7, 0.13, u, 1.45, -0.02, {c: [BR2, BR]})
        b.cyl(0.52, 0.03, 0, 1.62, -0.05, {c: '#1a1030', n: 14, rx: PI / 2})
        b.ring(0.5, 0.02, 0, 1.62, -0.07, {c: BR, n: 14, m: 3})
        b.cyl(0.2, 0.03, 0, 1.62, -0.07, {c: [PEACH, PINK, TEAL][i], n: 10, rx: PI / 2, glow: true})
      })
}

// Trellis of moon arches with climbing leaves, one per bay between the orchard trunks.
function trellis(b) {
  for (const [x, w] of [[-8.25, 2.1], [-3.9, 2.5], [-1.3, 2.5], [1.3, 2.5], [3.9, 2.5], [8.25, 2.1], [12.75, 2.1], [17.25, 2.1]])
    b.at(x, TOP, 0.2, PI, () => {
      // faces north
      const r = w / 2 - 0.08,
        arc = (q, y) => Array.from({length: 7}, (_, k) => [q * cos((PI * k) / 6), y + q * 0.8 * sin((PI * k) / 6), -0.05])
      b.box(w, 0.3, 0.12, 0, 0.17, -0.02, {c: ['#2c1430', '#5b2a4e']})
      b.box(w, 2.72, 0.04, 0, 1.66, 0, {c: ['#1b4a45', '#2f8c74']})
      b.bar([[r, 0.3, -0.05], ...arc(r, 1.95), [-r, 0.3, -0.05]], 0.045, {c: '#ffc158', n: 3, smooth: false})
      for (const k of [0.62, 0.28]) b.bar(arc(r * k, 1.95), 0.022, {c: '#9c421f', n: 3, smooth: false})
      for (const u of [-0.6, -0.2, 0.2, 0.6]) b.box(0.035, 1.63, 0.03, u * r, 1.135, -0.04, {c: '#e9a24a'})
      for (const y of [0.8, 1.4, 1.95]) b.box(r * 2, 0.035, 0.03, 0, y, -0.05, {c: '#e9a24a'})
      for (let i = 0; i < 11; i++) {
        const u = -r + 2 * r * ((i * 0.37 + x * 0.13 + 10) % 1),
          y = 0.5 + ((i * 0.61) % 1) * 1.75
        b.slab(
          [[-0.2, 0], [-0.03, -0.1], [0.2, 0.02], [0.0, 0.1]],
          0.02,
          u,
          y,
          -0.09,
          {c: ['#18a87b', '#69b438', '#118f81'][i % 3], rz: i, rx: 0.3},
        )
        if (i % 4 === 1) b.ball(0.055, u + 0.1, y + 0.1, -0.14, {c: '#ff92cf', detail: 0})
      }
      b.ball(0.11, 0, 2.12, -0.1, {c: '#fff49a', glow: true, gem: true})
    })
}

// Two shadow-box pictures on the lift wall in Vault Cross: a moon boat and a comet over hills.
function pictures(b) {
  for (const [x, k] of [[-2.15, 0], [2.3, 1]])
    b.at(x, TOP + 1.95, 52.2, PI, () => {
      const oval = (r, q, n = 16) => Array.from({length: n}, (_, i) => [r * cos((tau * i) / n), q * sin((tau * i) / n)])
      b.slab(oval(0.86, 1.08), 0.1, 0, 0, 0, {c: [BR2, BR]})
      b.slab(oval(0.74, 0.96), 0.06, 0, 0, -0.04, {c: k ? ['#2d2a7a', '#ff8fb0'] : ['#125a6a', '#7fd6c8']})
      b.slab(
        [[-0.66, -0.42], [-0.3, -0.1], [0.05, -0.38], [0.4, -0.16], [0.67, -0.4], [0.4, -0.78], [0, -0.93], [-0.4, -0.78]],
        0.05,
        0,
        0,
        -0.08,
        {c: k ? ['#3a1766', LILAC] : ['#0f3f5a', '#2fa7a0']},
      )
      if (k) {
        b.ball(0.13, 0.24, 0.42, -0.09, {c: WARM, glow: true, s: [1, 1, 0.3]})
        b.slab([[0.14, 0.5], [0.2, 0.32], [-0.56, 0.02]], 0.02, 0, 0, -0.09, {c: PEACH})
      } else {
        b.slab(
          Array.from({length: 9}, (_, i) => {
            const a = PI + (PI * i) / 8
            return [0.34 * cos(a), 0.2 * sin(a)]
          }),
          0.05,
          0,
          -0.12,
          -0.11,
          {c: [PINK, PEACH]},
        )
        b.box(0.025, 0.6, 0.03, 0, 0.14, -0.1, {c: BR})
        b.slab([[0.03, 0.42], [0.03, -0.04], [0.32, -0.02]], 0.02, 0, 0, -0.11, {c: CREAM})
        b.ball(0.12, -0.32, 0.5, -0.09, {c: CREAM, glow: true, s: [1, 1, 0.3]})
      }
      b.box(0.5, 0.05, 0.2, 0, 1.2, -0.1, {c: BR})
      b.box(0.44, 0.02, 0.12, 0, 1.165, -0.12, {c: WARM, glow: true})
      b.box(0.42, 0.1, 0.03, 0, -1.22, -0.02, {c: BR})
    })
}

export function buildListeningRoomFront() {
  setLandMetal('clock')
  gatherStillModel('Listening Room · front', 'props1', b => {
    b.at(CX, TOP, Z, 0, () => front(b))
    sides(b)
    trellis(b)
    pictures(b)
  })
  // lamps at the scallop points and flush footlights: a slow chase, faster on the hour
  const n = 22,
    w = W / n,
    run = t => t * 1.6
  gatherMovingCopies(
    'Listening Room · border lamps',
    'props1',
    n + 14,
    b => b.ball(0.055, 0, 0, 0, {c: WARM, glow: true, detail: 0}),
    (o, t, i) => {
      const k = hourActStrength(CX, Z, 12)
      if (i < n) {
        const x = -W / 2 + w * (i + 0.5),
          z = Math.abs(x) < 3.2 ? 0.8 * (1 - (x / 3.3) ** 2) + 0.05 : 0.16
        o.position.set(CX + x, TOP + 2.53, -(Z - z))
        o.scale.setScalar(0.7 + 0.5 * Math.max(0, sin(run(t) + t * k * 3 - i * 0.9)))
      } else {
        const x = -5 + ((i - n) * 10) / 13
        o.position.set(CX + x, TOP + 0.004, -(Z - 0.5))
        o.scale.set(2.1, 0.12, 1.1 + 0.5 * Math.max(0, sin(run(t) + t * k * 3 - i * 1.2)))
      }
    },
  )
}
