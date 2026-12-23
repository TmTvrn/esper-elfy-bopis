// Signs of use on the Loop: floors worn where people turn and queue, things left behind, a mender's bench, a lost-property
// rail, drawings pinned up by children, a height post with its marks, and a coat on a theatre seat.
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {gatherStillModel, gatherMovingModel, BR, BR2, setLandMetal} from '../../motion/merged-models.mjs'
import {TABLE} from './small-rooms.mjs'
import {TOP} from '../../core/place-model.mjs'
const CREAM = '#fff0cc',
  WARM = '#ffdc98',
  WOOD = '#a5693a',
  WOOD2 = '#5a3420'
const rnd = i => {
  const s = sin(i * 127.1 + 3.7) * 43758.5
  return s - Math.floor(s)
}

// A worn strip: thin, uneven at both edges, and see-through so the pattern below stays.
function worn(b, pts, w, c, k = 1, up = 0.007) {
  if (k >= 11 && k < 24) up = 0.016 // over the dining room's own inlays
  const L = [],
    R = []
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)],
      q = pts[Math.min(pts.length - 1, i + 1)],
      l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1,
      nx = -(q[1] - a[1]) / l,
      nz = (q[0] - a[0]) / l,
      e = i === 0 || i === pts.length - 1 ? 0.03 : 1
    const u = (w / 2) * e * (0.8 + 0.4 * rnd(i * 3 + k)),
      v = (w / 2) * e * (0.8 + 0.4 * rnd(i * 5 + k + 9))
    L.push([p[0] + nx * u, TOP + up, p[1] + nz * u])
    R.push([p[0] - nx * v, TOP + up, p[1] - nz * v])
  })
  for (let i = 1; i < pts.length; i++) {
    b.tri(L[i - 1], L[i], R[i], {c, glass: true})
    b.tri(L[i - 1], R[i], R[i - 1], {c, glass: true})
  }
}
const arc = (x, z, r, a0, a1, n = 24) =>
  Array.from({length: n + 1}, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n
    return [x + r * cos(a), z + r * sin(a)]
  })
const line = (a, c, n = 12) =>
  Array.from({length: n + 1}, (_, i) => {
    const t = i / n
    return [a[0] + (c[0] - a[0]) * t + 0.12 * sin(t * 9), a[1] + (c[1] - a[1]) * t + 0.1 * sin(t * 7 + 1)]
  })
const cup = (b, x, y, z, c) => {
  b.lathe([[0.035, 0], [0.045, 0.02], [0.05, 0.1], [0.042, 0.1]], x, y, z, {n: 8, c})
  b.ring(0.028, 0.008, x + 0.055, y + 0.055, z, {c, n: 8, m: 4})
}
const scarf = (b, x, y, z, c, l = 0.7) => {
  b.bar([[x - 0.14, y, z], [x, y + 0.05, z - 0.05], [x + 0.14, y, z]], 0.045, {c, n: 6})
  for (const s of [-1, 1])
    b.slab(
      [[-0.06, 0], [0.06, 0], [0.07, -l * (s > 0 ? 1 : 0.7)], [-0.07, -l * (s > 0 ? 1 : 0.7)]],
      0.03,
      x + s * 0.1,
      y,
      z - 0.02,
      {c: [mix(c, '#1a1030', 0.35), c]},
    )
}

export function buildSignsOfUse() {
  setLandMetal('clock')
  gatherStillModel('Loop · signs of use', 'props1', b => {
    const [X, Z] = TABLE
    // floors
    worn(b, arc(X, Z, 1.95, 0, tau, 40), 0.55, '#c79a6a', 1)
    worn(b, line([-28.4, 21.6], [-28.9, 31]), 0.9, '#c79a6a', 2)
    worn(b, line([-34, 17.6], [-14.5, 16.6], 20), 1.1, '#e0a27c', 3)
    worn(b, line([-12.8, 9.2], [-9, 9.3], 6), 0.8, '#e0a27c', 4)
    for (const s of [-1, 1]) worn(b, line([-5.4 + s * 0.24, 86.6], [-5.4 + s * 0.24, 61], 20), 0.07, '#1c1230', 5 + s)
    // Dining: the long lane between the tables, the gaps where chairs are pulled out, and the way to the counters
    worn(b, line([-15.6, 3.9], [20, 3.8], 30), 0.9, '#5a2618', 11)
    for (let i = 0; i < 9; i++) worn(b, line([-10 + 3.7 * i, 0.9], [-9.95 + 3.7 * i, 6.9], 8), 0.42, '#5a2618', 12 + i)
    worn(b, line([-16.8, 2.2], [-16.7, 10.2], 10), 0.8, '#5a2618', 22)
    worn(b, line([-13.4, 9.2], [-16.6, 8.4], 5), 0.9, '#5a2618', 23)
    worn(b, line([-18.8, 12.75], [-16, 12.75], 5), 0.4, '#5a2430', 24)
    worn(b, line([31.4, 33.4], [31.4, 37.2], 6), 0.9, '#9a72b8', 7)
    worn(b, arc(22.6, 18.7, 3.35, PI * 0.7, PI * 1.3, 12), 0.5, '#9a72b8', 8)
    worn(b, line([31, 19.7], [35.8, 19.7], 8), 0.55, '#9a72b8', 9)
    // Market: today's pot on an easel, and a cup and a scarf on the bench by the portholes
    b.at(-13.15, TOP, 12.75, PI, () => {
      for (const s of [-1, 1])
        b.bar([[s * 0.36, 0, -0.14], [s * 0.26, 1.45, 0.06]], 0.03, {c: WOOD, n: 5})
      b.bar([[0, 0, 0.42], [0, 1.35, 0.08]], 0.025, {c: WOOD2, n: 5})
      b.box(0.74, 0.92, 0.04, 0, 0.92, -0.03, {c: ['#1c3530', '#2b4f48'], rx: -0.13})
      b.box(0.82, 0.05, 0.08, 0, 0.45, -0.1, {c: WOOD})
      b.lathe([[0.1, 0], [0.17, 0.05], [0.18, 0.14], [0.15, 0.17]], 0, 0.72, -0.09, {n: 9, c: ['#d2573a', '#ffa35c'], s: [1, 1, 0.3]})
      for (let i = 0; i < 3; i++)
        b.bar([[-0.1 + i * 0.1, 0.95, -0.09], [-0.13 + i * 0.1, 1.03, -0.1], [-0.08 + i * 0.1, 1.12, -0.11]], 0.009, {c: CREAM, n: 4})
      for (let i = 0; i < 2; i++) b.box(0.4 - 0.12 * i, 0.025, 0.01, 0, 0.62 - 0.07 * i, -0.11, {c: CREAM})
      b.ball(0.025, 0.3, 0.5, -0.13, {c: CREAM, detail: 0})
    })
    cup(b, -28.3, TOP + 0.5, 24.25, '#56d6b4')
    scarf(b, -27.0, TOP + 0.96, 24.52, '#f7a35c', 0.5)
    // Clockwork Row: the mender's bench. A toy with its back open, tags on the mended ones, spectacles, tea.
    b.at(-17.6, TOP, 37.9, PI * 0.85, () => {
      b.box(1.35, 0.07, 0.62, 0, 0.82, 0, {c: [WOOD2, WOOD], bevel: 0.02})
      for (const x of [-0.58, 0.58])
        for (const z of [-0.24, 0.24])
          b.lathe([[0.05, 0], [0.035, 0.1], [0.03, 0.7], [0.05, 0.8]], x, 0, z, {n: 6, c: BR2})
      b.box(1.2, 0.2, 0.5, 0, 0.68, 0, {c: ['#173f39', '#2b6c5e']})
      for (const x of [-0.36, 0, 0.36]) {
        b.box(0.33, 0.14, 0.02, x, 0.68, -0.255, {c: WOOD})
        b.ball(0.02, x, 0.68, -0.275, {c: BR, detail: 0})
      }
      b.box(1.3, 0.34, 0.05, 0, 1.02, 0.28, {c: ['#173f39', '#2b6c5e']})
      for (let i = 0; i < 7; i++) {
        b.bar([[-0.52 + i * 0.17, 1.12, 0.24], [-0.52 + i * 0.17, 0.95 - 0.02 * (i % 3), 0.23]], 0.012, {c: i % 2 ? BR : '#c9d2dd', n: 4})
        b.ball(0.02, -0.52 + i * 0.17, 1.13, 0.24, {c: ['#d2573a', '#7d6cf2', '#f3b14a'][i % 3], detail: 0})
      }
      b.chamfer(0.2, 0.22, 0.15, -0.08, 0.97, -0.05, {c: ['#7d2a4a', '#e0668a'], r: 0.03})
      b.box(0.13, 0.13, 0.02, -0.08, 0.98, -0.135, {c: '#1a1030'})
      for (let i = 0; i < 3; i++) b.cyl(0.03, 0.02, -0.11 + i * 0.035, 0.96 + 0.03 * (i % 2), -0.15, {c: BR, n: 8, rx: PI / 2})
      b.box(0.13, 0.13, 0.012, 0.1, 0.865, -0.17, {c: '#e0668a', ry: 0.4})
      for (let i = 0; i < 3; i++) {
        const x = 0.28 + i * 0.14
        b.lathe(
          [[0.05, 0], [0.06, 0.05], [0.035, 0.12], [0.05, 0.17], [0.01, 0.22]],
          x,
          0.86,
          0.06,
          {n: 7, c: ['#38b6c9', '#f3b14a', '#7fe08a'][i]},
        )
        b.bar([[x, 1.0, 0.0], [x + 0.03, 0.93, -0.07]], 0.004, {c: CREAM, n: 3})
        b.box(0.05, 0.07, 0.006, x + 0.03, 0.9, -0.08, {c: CREAM, rz: 0.2})
      }
      for (const s of [-1, 1]) b.ring(0.034, 0.006, -0.4 + s * 0.04, 0.865, -0.14, {c: BR, n: 10, m: 3, rx: PI / 2})
      cup(b, -0.54, 0.855, 0.02, '#f3b14a')
      b.bar([[-0.6, 0.86, 0.2], [-0.62, 1.35, 0.18], [-0.38, 1.5, -0.02]], 0.016, {c: BR, n: 5})
      b.lathe([[0.13, 0], [0.08, 0.09], [0.03, 0.12]], -0.36, 1.38, -0.04, {n: 9, c: ['#2b6c5e', '#6fb39a']})
      b.ball(0.055, -0.36, 1.39, -0.04, {c: WARM, glow: true})
      b.lathe([[0.19, 0], [0.17, 0.05], [0.05, 0.09], [0.045, 0.5], [0.19, 0.55], [0.2, 0.61]], 0.1, 0, 0.75, {n: 10, c: [BR2, '#2b6c5e']})
    })
    // Sky Gate: lost property on a rail by the wall, and the flag and lamp of whoever meets the train
    b.at(-9.1, TOP, 80.42, PI, () => {
      b.box(2.2, 1.75, 0.05, 0, 1.42, 0.05, {c: ['#241038', '#4a2a62'], bevel: 0.02})
      for (const [w, h, x, y] of [[2.28, 0.07, 0, 2.3], [2.28, 0.07, 0, 0.54], [0.07, 1.8, -1.1, 1.42], [0.07, 1.8, 1.1, 1.42]])
        b.box(w, h, 0.09, x, y, 0.03, {c: [BR2, BR]})
      b.box(1.9, 0.16, 0.06, 0, 1.62, 0, {c: [BR2, BR]})
      b.box(1.5, 0.3, 0.05, 0, 1.98, 0, {c: '#4a1838'})
      for (let i = 0; i < 5; i++)
        b.slab([[0, -0.07], [0.05, 0], [0, 0.07], [-0.05, 0]], 0.02, -0.5 + i * 0.25, 1.98, -0.04, {c: i % 2 ? BR : '#8ff5e0'})
      for (let i = 0; i < 6; i++) {
        const x = -0.78 + i * 0.31
        b.bar([[x, 1.6, -0.03], [x, 1.56, -0.13], [x, 1.62, -0.16]], 0.014, {c: BR, n: 4})
        b.bar([[x, 1.56, -0.13], [x + 0.02, 1.46, -0.12]], 0.005, {c: CREAM, n: 3})
        b.box(0.07, 0.09, 0.006, x + 0.02, 1.42, -0.13, {c: CREAM, rz: 0.15 * (i % 2 ? 1 : -1)})
      }
      scarf(b, -0.78, 1.5, -0.15, '#ff7fae')
      b.lathe([[0.17, 0], [0.16, 0.02], [0.1, 0.03], [0.09, 0.16], [0.03, 0.2]], -0.47, 1.26, -0.15, {n: 9, c: ['#1f6a4d', '#62d8a0']})
      b.chamfer(0.24, 0.22, 0.1, -0.16, 1.24, -0.15, {c: ['#8a3d12', '#ffb04a'], r: 0.03})
      b.bar([[-0.25, 1.35, -0.15], [-0.16, 1.55, -0.15], [-0.07, 1.35, -0.15]], 0.012, {c: BR2, n: 4})
      b.bar(
        [[0.15, 1.5, -0.15], [0.13, 1.2, -0.16], [0.16, 1.0, -0.18], [0.24, 0.97, -0.26]],
        t => 0.055 + 0.02 * t,
        {c: '#5bc6f2', n: 6},
      )
      b.ball(0.1, 0.46, 1.35, -0.15, {c: '#a46bff'})
      for (const s of [-1, 1]) {
        b.bar([[0.46 + s * 0.05, 1.42, -0.15], [0.46 + s * 0.12, 1.55, -0.15]], 0.014, {c: '#a46bff', n: 4})
        b.ball(0.03, 0.46 + s * 0.12, 1.56, -0.15, {c: '#ffd15a', detail: 0})
        b.ball(0.02, 0.46 + s * 0.035, 1.37, -0.245, {c: CREAM, detail: 0})
      }
      b.bar([[0.77, 1.55, -0.15], [0.77, 0.78, -0.12]], 0.016, {c: WOOD, n: 5})
      b.slab([[0, 0], [0.34, -0.06], [0.3, -0.2], [0, -0.26]], 0.015, 0.78, 1.5, -0.15, {c: '#8dff9a'})
    })
    // Figure Nook: children's drawings of the figures, pinned above the round seat
    b.at(5.2, TOP, 58.1, PI / 2, () => {
      for (let i = 0; i < 9; i++) {
        const x = -1.1 + (i % 5) * 0.52 + (i > 4 ? 0.24 : 0),
          y = 1.35 + (i > 4 ? 0.5 : 0) + 0.05 * sin(i * 3),
          c = ['#62d8c0', '#ff9a5c', '#a48bff', '#ffd15a', '#ff7fa8'][i % 5],
          t = 0.09 * sin(i * 5.3)
        b.box(0.4, 0.42, 0.008, x, y, -0.02, {c: i % 3 ? CREAM : '#ffe2ea', rz: t})
        b.ball(0.022, x, y + 0.18, -0.035, {c: '#d2573a', detail: 0})
        b.cyl(0.075, 0.008, x - 0.02, y - 0.02, -0.03, {c, n: 9, rx: PI / 2, s: [1, 1.25, 1]})
        for (const s of [-1, 1]) {
          b.bar([[x - 0.02 + s * 0.03, y + 0.07, -0.033], [x - 0.02 + s * 0.07, y + 0.14, -0.033]], 0.006, {c, n: 3})
          b.ball(0.012, x - 0.02 + s * 0.028, y + 0.01, -0.04, {c: '#1a1030', detail: 0})
        }
        b.bar(
          [[x - 0.1, y - 0.13, -0.03], [x - 0.02, y - 0.165, -0.03], [x + 0.07, y - 0.13, -0.03]],
          0.008,
          {c: mix(c, '#1a1030', 0.3), n: 3},
        )
      }
    })
    // Showground: height post with old marks, sweets on the floor, a ring that missed, a balloon that got away
    setLandMetal('midway')
    b.at(19.15, TOP, 17.0, -PI / 2, () => {
      b.lathe([[0.2, 0], [0.17, 0.06], [0.05, 0.1]], 0, 0, 0, {n: 9, c: BR2})
      b.box(0.2, 1.5, 0.05, 0, 0.82, 0, {c: ['#1c6a8e', '#5ff0e0']})
      for (let i = 0; i < 13; i++) b.box(i % 4 ? 0.07 : 0.14, 0.012, 0.012, -0.04, 0.2 + i * 0.1, -0.032, {c: CREAM})
      b.slab([[-0.3, 0], [0.3, 0], [0.4, 0.17], [0.12, 0.12], [-0.12, 0.12], [-0.4, 0.17]], 0.07, 0, 1.12, -0.02, {c: '#ff9a3d'})
      b.ball(0.12, 0, 1.68, 0, {c: '#7fe08a'})
      for (const s of [-1, 1]) {
        b.ball(0.033, s * 0.05, 1.71, -0.1, {c: CREAM, detail: 0})
        b.bar([[s * 0.05, 1.78, 0], [s * 0.1, 1.9, 0]], 0.012, {c: '#7fe08a', n: 4})
      }
      for (let i = 0; i < 9; i++)
        b.box(0.05, 0.008, 0.01, 0.06, 0.35 + 0.075 * i + 0.03 * rnd(i), -0.03, {
          c: ['#ff5fa0', '#ffd23f', '#c9ff4a'][i % 3],
          rz: 0.1 * (rnd(i + 4) - 0.5),
        })
    })
    for (let i = 0; i < 9; i++)
      b.ball(0.032, 27.1 + 0.5 * rnd(i), TOP + 0.03, 30.2 + 0.7 * rnd(i + 20), {
        c: ['#ff5fa0', '#ffd23f', '#5ff0e0', '#ff9a3d'][i % 4],
        detail: 0,
      })
    b.ring(0.1, 0.014, 32.1, TOP + 0.015, 19.3, {c: '#3fd8a4', rx: PI / 2, n: 12, m: 4})
    b.ball(0.21, 29.7, 11.35, 34.2, {c: '#ff5fa0', s: [1, 1.15, 1]})
    b.bar([[29.7, 11.1, 34.2], [29.74, 10.6, 34.23], [29.68, 10.1, 34.18], [29.73, 9.7, 34.2]], 0.006, {c: CREAM, n: 3})
  })
  // Market: a basket of fruit rides a rope from the ring to the kitchen corner, waits, and comes back
  const [x0, x1, zb, yb] = [-10.5, -32.5, 15.3, TOP + 4.1]
  setLandMetal('market')
  gatherStillModel('Canopy Market · basket line', 'props1', b => {
    b.bar([[x0, yb, zb], [(x0 + x1) / 2, yb - 0.16, zb], [x1, yb, zb]], 0.018, {c: WOOD2, n: 5, seg: 16})
    for (const x of [x0, x1]) {
      b.cyl(0.16, 0.07, x, yb, zb, {c: [BR2, BR], n: 12, rx: PI / 2})
      b.ring(0.16, 0.025, x, yb, zb, {c: BR, n: 14, m: 4})
      b.bar([[x, yb, zb], [x, yb + 1.3, zb]], 0.03, {c: BR2, n: 5})
    }
  })
  gatherMovingModel(
    'Canopy Market · basket',
    'props1',
    [x0, yb, zb],
    b => {
      b.ring(0.06, 0.016, 0, 0, 0, {c: BR, n: 10, m: 4})
      b.bar([[-0.22, -0.62, 0], [0, -0.05, 0], [0.22, -0.62, 0]], 0.012, {c: WOOD2, n: 4, smooth: false})
      b.lathe([[0.17, -0.92], [0.25, -0.62], [0.23, -0.62], [0.14, -0.86]], 0, 0, 0, {n: 10, c: [WOOD2, '#d99a52']})
      for (let i = 0; i < 9; i++)
        b.ball(0.075, (0.14 * cos(i * 2.4) * (i % 3)) / 2, -0.6 + 0.05 * (i % 2), (0.14 * sin(i * 2.4) * (i % 3)) / 2, {
          c: ['#ff6f4a', '#ffd15a', '#56d6b4'][i % 3],
          detail: 1,
        })
      b.bar([[0.02, -0.55, 0.05], [0.08, -0.4, 0.08]], 0.02, {c: '#86c95d', n: 4})
    },
    (o, t) => {
      const u = ((t + 9) % 50) / 50,
        k = u < 0.4 ? u / 0.4 : u < 0.5 ? 1 : u < 0.9 ? (0.9 - u) / 0.4 : 0,
        e = k * k * (3 - 2 * k)
      o.position.set(x0 + (x1 - x0) * e, yb - 0.17 * sin(e * PI) - 0.02, -zb)
      o.rotation.z = 0.07 * sin(t * 2.1) * (k > 0 && k < 1 ? 1 : 0.2)
    },
  )
  setLandMetal('midway')
  gatherStillModel('Grin · left behind', 'propsG', b => {
    const y = 1.52
    // a coat over a seat, a programme on the floor, a tub of corn under the last row
    {
      const C = '#2f9aa6',
        D = '#125260',
        L = '#f2b65a',
        cx = -32.7,
        zb = 67.05,
        yb = y + 1.085
      // the shoulders hang over the chair's back, the body falls behind it in four folds, open at the front with an orange lining
      const at = (u, v) => {
        const f = 0.035 * sin(u * 13 + 0.6) * v,
          w = 0.3 + 0.1 * v + 0.03 * sin(v * 5)
        return v < 0.16
          ? [cx + u * 0.33, yb + 0.035 * (1 - u * u) - 0.05 * u * u, zb + 0.2 - 1.25 * v + 0.02 * u]
          : [
              cx + u * w,
              yb - 0.02 - (v - 0.16) * 0.98 - 0.05 * u * u - (v > 0.95 ? 0.05 * Math.abs(sin(u * 6)) : 0),
              zb - 0.045 - 0.07 * sin((v - 0.16) * 2.6) - f,
            ]
      }
      const nu = 9,
        nv = 6
      for (let i = 0; i < nu; i++)
        for (let k = 0; k < nv; k++) {
          const V = q => [0, 0.08, 0.16, 0.38, 0.62, 0.84, 1][q],
            U = q => -1 + (2 * q) / nu,
            a = at(U(i), V(k)),
            c = at(U(i + 1), V(k)),
            d = at(U(i + 1), V(k + 1)),
            e = at(U(i), V(k + 1)),
            p = i % 2 ? C : mix(C, D, 0.45)
          b.tri(a, c, d, {c: L})
          b.tri(a, d, e, {c: L})
          b.tri(a, d, c, {c: p})
          b.tri(a, e, d, {c: p})
        }
      // the hood has fallen back: a soft pouch with its lining showing, and two drawstrings
      b.lathe(
        [[0.02, -0.3], [0.12, -0.24], [0.19, -0.08], [0.17, 0.03], [0.15, 0.0]],
        cx,
        yb - 0.0,
        zb - 0.12,
        {n: 10, c: [D, C], rx: 0.35, s: [1, 1, 0.62]},
      )
      b.ball(0.145, cx, yb + 0.0, zb - 0.11, {c: '#d98a35', s: [1, 0.16, 0.6]})
      for (const s of [-1, 1]) {
        b.bar(
          [[cx + s * 0.1, yb - 0.03, zb - 0.2], [cx + s * 0.12, yb - 0.17, zb - 0.23], [cx + s * 0.1, yb - 0.3, zb - 0.21]],
          0.009,
          {c: '#fff0cc', n: 3},
        )
        b.ball(0.02, cx + s * 0.1, yb - 0.31, zb - 0.21, {c: '#fff0cc', detail: 0})
      }
      // one sleeve hangs down beside the seat, the other lies over the back with its cuff up
      b.bar(
        [
          [cx + 0.3, yb - 0.04, zb - 0.05],
          [cx + 0.42, yb - 0.2, zb - 0.09],
          [cx + 0.45, yb - 0.5, zb - 0.1],
          [cx + 0.43, yb - 0.72, zb - 0.08],
        ],
        t => 0.075 + 0.012 * t,
        {c: [D, C], n: 7, seg: 8},
      )
      b.lathe([[0.09, -0.05], [0.1, 0.03], [0.08, 0.04]], cx + 0.43, yb - 0.72, zb - 0.08, {n: 8, c: L})
      b.bar(
        [[cx - 0.28, yb + 0.0, zb + 0.05], [cx - 0.38, yb - 0.04, zb + 0.2], [cx - 0.36, yb - 0.22, zb + 0.29]],
        t => 0.07 + 0.01 * t,
        {c: [D, C], n: 7, seg: 6},
      )
      b.slab([[-0.09, 0], [0.09, 0], [0.09, 0.15], [-0.09, 0.15]], 0.012, cx - 0.16, yb - 0.62, zb - 0.18, {c: D})
      b.slab(
        [[0, -0.06], [0.02, -0.01], [0.06, 0], [0.02, 0.02], [0, 0.07], [-0.02, 0.02], [-0.06, 0], [-0.02, -0.01]],
        0.012,
        cx - 0.16,
        yb - 0.54,
        zb - 0.19,
        {c: '#ffd15a'},
      )
    }
    for (const [x, w] of [[-30, 1.5], [-36.6, 1.1]]) {
      const n = 10
      for (let i = 0; i < n; i++) {
        const z0 = 63.2 + i * 1.02,
          q = (k, m) => (w / 2) * (0.8 + 0.35 * rnd(k + m)),
          A = [x - q(i, 1), y + 0.006, z0],
          B = [x + q(i, 5), y + 0.006, z0],
          C = [x + q(i + 1, 5), y + 0.006, z0 + 1.02],
          D = [x - q(i + 1, 1), y + 0.006, z0 + 1.02]
        b.tri(A, C, B, {c: '#7a3350', glass: true})
        b.tri(A, D, C, {c: '#7a3350', glass: true})
      }
    }
    b.box(0.2, 0.012, 0.28, -29.0, y + 0.012, 67.9, {c: CREAM, ry: 0.5})
    b.box(0.12, 0.006, 0.12, -29.0, y + 0.02, 67.9, {c: '#b3203f', ry: 0.5})
    b.lathe([[0.08, 0], [0.11, 0.22], [0.1, 0.22]], -31.2, y, 69.1, {n: 8, c: ['#b3203f', CREAM]})
    for (let i = 0; i < 9; i++)
      b.ball(0.03, -31.2 + 0.07 * cos(i * 2.4), y + 0.22 + 0.015 * (i % 3), 69.1 + 0.07 * sin(i * 2.4), {c: '#ffe7a0', detail: 0})
    for (let i = 0; i < 6; i++) b.ball(0.025, -31.1 + 0.35 * rnd(i), y + 0.02, 69.3 + 0.3 * rnd(i + 8), {c: '#ffe7a0', detail: 0})
  })
}
