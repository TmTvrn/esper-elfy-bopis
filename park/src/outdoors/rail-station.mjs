// The Rail station and its two garden terraces, x 40..68, z 0..55. Everything here is boxes, posts and stones
// shared with the rest of the site, plus kit parts that already stand elsewhere. Furniture with a footprint is in plan_out.py.
import {ctx} from '../core/scene-context.mjs'
import {place} from '../core/prop-kit.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {moonRow, flaps} from './hour-show.mjs'
import {ribbon, fall} from '../render/water.mjs'
import {crowd} from '../people/travellers.mjs'
import {randomAt2} from '../core/random.mjs'

const DOORS = [-8.8, -5.2, -1.8, 1.8, 5.2, 8.8].map(u => 18 + u)

const pick = (list, a, b) => list[Math.floor(randomAt2(a, b) * list.length)]
const EAST = Math.PI / 2

export function buildRailStation() {
  const {put, box, beam, group} = ctx
  group('Site')
  const slab = (x0, x1, z0, z1, y0, y1, c, lit = false) =>
    box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, c, 0, 0, 0, lit)
  // laid stones: a jointed floor in a few close tones
  const paving = (x0, x1, z0, z1, y, tones, joint, sx = 1.2, sz = 1.2) => {
    slab(x0, x1, z0, z1, y - 0.2, y - 0.012, joint)
    for (let z = z0, j = 0; z < z1 - 0.05; z += sz, j++)
      for (let x = x0 - ((j % 2) * sx) / 2; x < x1 - 0.05; x += sx) {
        const a = Math.max(x0, x),
          b = Math.min(x1, x + sx)
        if (b - a > 0.1) slab(a + 0.02, b - 0.02, z + 0.02, Math.min(z1, z + sz) - 0.02, y - 0.02, y, pick(tones, x, z))
      }
  }
  const stones = (x0, z0, x1, z1, y0, y1, tones, cap) => {
    // a low dry rock wall with a smooth seat on top
    const len = Math.hypot(x1 - x0, z1 - z0),
      u = (x1 - x0) / len,
      v = (z1 - z0) / len,
      a = Math.atan2(v, u),
      rows = 2,
      rh = (y1 - 0.09 - y0) / rows
    for (let r = 0; r < rows; r++)
      for (let t = -r * 0.25, i = 0; t < len - 0.05; i++) {
        const w = 0.45 + randomAt2(x0 + i, z0 + r) * 0.45,
          s = Math.max(0, t),
          e = Math.min(len, t + w),
          m = (s + e) / 2
        t = e
        if (e - s < 0.1) continue
        box(
          x0 + u * m,
          y0 + rh * (r + 0.5),
          z0 + v * m,
          e - s - 0.03,
          rh - 0.02,
          0.4 + randomAt2(i, r + z0) * 0.14,
          pick(tones, x0 + i * 3, z0 + r),
          0,
          a,
          0,
        )
      }
    box((x0 + x1) / 2, y1 - 0.045, (z0 + z1) / 2, len + 0.06, 0.09, 0.54, cap, 0, a, 0)
  }

  // ---- ground ----
  // the meadow runs under everything here; raised beds are planted in its own greens
  const soil = OUT.moss,
    soil2 = OUT.moss2
  // the forecourt in front of the station door, then the way to the platform
  paving(40.3, 45.9, 12.6, 21.2, 0.008, ['#cf9680', '#d9a58c', '#c58b7a', '#e0ae94'], '#8a6478', 1.12, 1.075)
  paving(45.9, 57.8, 12.6, 19.4, 0.008, ['#d9a58c', '#e6b89a', '#cf9680', '#eec4a0'], '#8a6478', 1.5, 1.13)
  paving(57.8, 60.8, 12.6, 52, 0.012, ['#cdb3bd', '#bfa3b6', '#dcc4c2'], '#7d678a', 1, 1.3)
  paving(49.6, 52.8, 9.9, 12.6, 0.006, ['#cf9680', '#d9a58c', '#c58b7a', '#e0ae94'], '#8a6478', 1.6, 1.35)
  for (const [x0, x1, z] of [[40.3, 57.8, 12.75], [45.84, 57.8, 19.25], [40.3, 45.9, 21.05]])
    slab(x0, x1, z - 0.06, z + 0.06, 0, 0.016, '#f0bd55')
  slab(45.78, 45.9, 19.19, 21.11, 0, 0.016, '#f0bd55')
  slab(45.78, 45.9, 12.75, 19.25, 0, 0.014, '#8a6478')

  // and on from it to the Coral gate
  paving(48.9, 51.7, 19.25, 21.6, 0.01, ['#d9a58c', '#e6b89a', '#cf9680', '#eec4a0'], '#8a6478', 1.4, 1.17)

  // ---- platform ----
  paving(60.8, 67.3, 1, 35, 0.016, ['#f2c58f', '#f7d3a0', '#eab27f', '#f9dcae'], '#a5705c', 1.3, 1.4)
  slab(60.6, 60.8, 1, 35, -0.2, 0.05, '#c4633f')
  // edge: cream tactile strip, lit line, dark lip with amber studs
  slab(67.3, 67.75, 1, 35, -0.2, 0.024, '#f4e3c0')
  for (let z = 1.3; z < 35; z += 0.36) for (const x of [67.42, 67.62]) slab(x - 0.05, x + 0.05, z - 0.09, z + 0.09, 0.02, 0.034, '#c99a6a')
  slab(67.75, 67.83, 1, 35, -0.2, 0.03, '#69ffe1', true)
  slab(67.83, 68.36, 1, 35, -0.4, 0.02, '#2c2348') // 7 cm short of the coaches' side
  for (let z = 1.7; z < 34.6; z += 1.4)
    if (!DOORS.some(d => Math.abs(z - d) < 0.9)) slab(68.05, 68.21, z - 0.08, z + 0.08, 0.02, 0.045, '#ffb735', true)
  // the line beside it: ballast, sleepers and two rails
  slab(68.36, 71.6, 0, 55, -1.35, -0.02, '#5a4668')
  for (let z = 0.4; z < 55; z += 0.85) slab(68.8, 71.2, z, z + 0.28, -0.04, 0, '#62412f')
  for (const x of [69.35, 70.65]) slab(x - 0.05, x + 0.05, 0, 55, -0.02, 0.07, '#b39cb0')
  // ramps to the doors, and arrows that say where to stand
  for (const d of DOORS) {
    const x0 = 63.6,
      x1 = 68.36,
      rise = 0.23,
      a = Math.atan2(rise, x1 - x0)
    box((x0 + x1) / 2, rise / 2 + 0.004, d, Math.hypot(x1 - x0, rise), 0.05, 1.4, '#d8876e', 0, 0, a)
    for (const s of [-1, 1]) box((x0 + x1) / 2, rise / 2 + 0.036, d + s * 0.66, Math.hypot(x1 - x0, rise), 0.02, 0.08, '#8c3f30', 0, 0, a)
    box(67.9, 0.205, d, 0.9, 0.02, 1.2, '#22506a', 0, 0, a)
    for (const s of [-1, 1]) box(68.27, 0.245, d + s * 0.5, 0.14, 0.02, 0.14, '#69ffe1', 0, 0, a, true)
    for (const k of [0, 0.42]) for (const s of [-1, 1]) box(62.6 + k, 0.025, d + s * 0.17, 0.1, 0.012, 0.48, '#ff9238', 0, s * 0.75, 0)
  }

  // ---- canopy: five arched bays in the orange livery, posts behind the waiting strip ----
  const posts = [3, 10.5, 18, 25.5, 33],
    steel = '#1a9196',
    gold = '#f0bd55'
  // the roof section, west eave to east tip
  const arc = [[60.9, 3.55], [61.8, 4.05], [63, 4.4], [64.4, 4.5], [65.8, 4.35], [66.8, 4.02], [67.5, 3.62]]
  const roof = (z0, z1, c, lift = 0, t = 0.09) => {
    for (let i = 0; i < arc.length - 1; i++) {
      const [ax, ay] = arc[i],
        [bx, by] = arc[i + 1]
      box(
        (ax + bx) / 2,
        (ay + by) / 2 + lift,
        (z0 + z1) / 2,
        Math.hypot(bx - ax, by - ay) + 0.03,
        t,
        z1 - z0,
        c,
        0,
        0,
        Math.atan2(by - ay, bx - ax),
      )
    }
  }
  for (let z = 1.5, i = 0; z < 34.4; z += 1.4, i++) roof(z, Math.min(34.5, z + 1.4), i % 2 ? '#f3d9a4' : '#e37a3a')
  for (const z of [1.5, ...posts.slice(1, -1), 34.5]) {
    roof(z - 0.09, z + 0.09, gold, 0.07, 0.12)
  }
  for (const [x, y] of [arc[0], arc[6]]) {
    slab(x - 0.07, x + 0.07, 1.4, 34.6, y - 0.1, y + 0.08, steel)
    for (let z = 1.7, i = 0; z < 34.4; z += 0.42, i++)
      box(x, y - 0.19, z, 0.04, 0.22, 0.22, i % 2 ? '#f3d9a4' : '#c4633f', Math.PI / 4, 0, 0)
    slab(x - 0.03, x + 0.03, 1.5, 34.5, y - 0.13, y - 0.1, '#ffcf6e', true)
  }
  slab(64.3, 64.5, 1.5, 34.5, 4.34, 4.46, steel)
  for (let z = 2.6; z < 34; z += 2.5) slab(64.22, 64.58, z, z + 1.3, 4.31, 4.34, '#ffe7ae', true)
  for (const z of posts) {
    box(61.7, 0.09, z, 0.5, 0.18, 0.5, '#6d4a7a')
    box(61.7, 0.42, z, 0.3, 0.5, 0.3, '#c4633f')
    beam([61.7, 0.6, z], [61.7, 3.95, z], 0.17, steel)
    for (const y of [0.72, 2.9, 3.92]) box(61.7, y, z, 0.26, 0.09, 0.26, gold)
    // curved arms out to the roof
    const curve = (pts, r, c) => {
      for (let i = 1; i < pts.length; i++) beam([pts[i - 1][0], pts[i - 1][1], z], [pts[i][0], pts[i][1], z], r, c)
    }
    curve([[61.7, 2.9], [62.3, 3.75], [63.3, 4.22], [64.4, 4.4]], 0.09, gold)
    curve([[61.7, 3.3], [61.2, 3.6], [60.95, 3.5]], 0.07, gold)
    curve([[64.4, 4.4], [65.7, 4.25], [66.7, 3.9], [67.45, 3.55]], 0.07, steel)
    put('stone', 61.7, 4.2, z, 0.26, 0.38, 0.26, '#ff8fc0', 0, 0, 0, true)
  }
  // hanging lanterns between the posts
  for (let i = 0; i < 4; i++) {
    const z = (posts[i] + posts[i + 1]) / 2
    beam([64.4, 4.4, z], [64.4, 3.85, z], 0.03, gold)
    box(64.4, 3.83, z, 0.34, 0.07, 0.34, gold)
    put('stone', 64.4, 3.62, z, 0.38, 0.42, 0.38, '#ffe39a', 0, 0, 0, true)
    put('stone', 64.4, 3.38, z, 0.1, 0.14, 0.1, gold)
  }
  // the station name on a fascia at each end (the letters are signs in the plan)
  for (const z of [2.2, 33.8]) {
    slab(62.3, 66.5, z - 0.05, z + 0.05, 3.05, 3.85, '#2c2348')
    slab(62.2, 66.6, z - 0.09, z + 0.09, 3.85, 3.93, gold)
    slab(62.2, 66.6, z - 0.09, z + 0.09, 2.97, 3.05, gold)
    for (const x of [62.5, 66.3]) beam([x, 3.9, z], [x, 4.25, z], 0.05, gold)
  }

  // ---- luggage waiting by the benches ----
  const bag = (x, y, z, w, hh, d, c, a = 0) => {
    box(x, y + hh / 2, z, w, hh, d, c, 0, a, 0)
    for (const s of [-0.28, 0.28])
      box(x + Math.cos(a) * s * w, y + hh / 2, z - Math.sin(a) * s * w, 0.05, hh + 0.012, d + 0.012, '#f3d9a4', 0, a, 0)
    box(x, y + hh + 0.035, z, w * 0.34, 0.07, 0.06, '#2c2348', 0, a, 0)
  }
  for (const [x, z, a] of [[62.9, 9.2, 0.3], [63.1, 23.3, -0.2], [62.7, 30.9, 1.4]]) {
    bag(x, 0.015, z, 0.72, 0.44, 0.34, '#8a2560', a)
    bag(x + 0.05, 0.455, z, 0.52, 0.3, 0.3, '#1c5f6e', a + 0.2)
    bag(x - 0.1, 0.015, z + 0.55, 0.42, 0.56, 0.28, '#e37a3a', a - 0.3)
  }
  // ---- waiting for the train: everybody stays behind the edge strip at x 67.3 ----
  const G = (x, z, pose, age, ang = EAST, s) => ({x, z, ang, pose, age, s})
  // a family with far too much luggage
  crowd('0', 0.016, [G(65.7, 10.3, 'carry', 'adult'), G(65.65, 11.4, 'stand', 'child', EAST + 0.4)], 941)
  for (const [x, z, y, w, hh, d, c, a] of [
    [64.75, 10.25, 0, 0.75, 0.5, 0.4, '#c9486a', 0.1],
    [64.75, 10.25, 0.5, 0.62, 0.34, 0.36, '#1f8f86', -0.15],
    [64.75, 10.25, 0.84, 0.4, 0.3, 0.28, '#e0a14a', 0.3],
    [64.85, 11.0, 0, 0.46, 0.7, 0.3, '#6d5aa6', -0.2],
    [64.7, 11.6, 0, 0.55, 0.36, 0.55, '#e37a3a', 0.5],
    [64.7, 11.6, 0.36, 0.4, 0.3, 0.3, '#4a7fb5', 0.2],
  ])
    bag(x, 0.016 + y, z, w, hh, d, c, a)
  // somebody who sat down on a case and did not stay awake
  bag(64.5, 0.016, 21.5, 0.42, 0.44, 0.7, '#1c5f6e', 0)
  crowd('0', 0.016, [{...G(64.55, 21.5, 'sit', 'adult', -EAST), species: 'finn'}], 942)
  for (const [u, y, z, s] of [[0, 1.6, 21.3, 0.14], [-0.06, 1.84, 21.08, 0.18], [-0.14, 2.12, 20.8, 0.24]]) {
    box(64.45 + u, y + s / 2, z, 0.025, 0.028, s, '#cfefff')
    box(64.45 + u, y - s / 2, z, 0.025, 0.028, s, '#cfefff')
    box(64.45 + u, y, z, 0.025, 0.028, s * 1.35, '#cfefff', Math.PI / 4, 0, 0)
  }
  // a child on tiptoe to see the train come, a grown-up's step behind
  crowd('0', 0.09, [G(66.95, 18.0, 'look', 'child')], 943)
  crowd('0', 0.016, [G(66.2, 18.5, 'stand', 'adult', EAST - 0.3)], 944)
  // the platform hand, watching down the line with the signal disc up
  place('crew_host_stand', 'out', 66.55, 0.016, 6.4, Math.PI, 1)
  beam([66.92, 0.8, 6.42], [66.98, 1.72, 6.42], 0.035, '#35215a')
  for (const r of [0, Math.PI / 4]) {
    box(66.99, 1.86, 6.42, 0.3, 0.3, 0.035, '#e8482f', 0, 0, r)
    box(66.99, 1.86, 6.42, 0.15, 0.15, 0.05, '#fff0cf', 0, 0, r)
  }

  // ---- platform ends: a buffer planter, and a railing beside the line north of the platform ----
  for (let z = 35.6; z < 54; z += 2) place('guard_out', 'out', 66.6, 0, z + 0.4, EAST)
  for (let z = 36; z < 54; z += 1.6) {
    place(
      pick(['shrub_a', 'shrub_c', 'boulder_c'], z, 3),
      'out',
      63 + randomAt2(z) * 2.4,
      0,
      z,
      randomAt2(z, 2) * 6,
      0.55 + randomAt2(z, 4) * 0.3,
    )
    place('tuft', 'out', 61.6 + randomAt2(z, 5) * 3.6, 0, z + 0.8, randomAt2(z, 6) * 6, 1.4)
  }

  // ---- two garden terraces, 0.3 m up, behind low rock walls ----
  const terrace = (x0, x1, z0, z1, tones, joint, rock, cap, gaps) => {
    paving(x0, x1, z0, z1, 0.014, tones, joint, 1.15, 1.15)
    const run = (ax, az, bx, bz, side) => {
      const len = Math.hypot(bx - ax, bz - az),
        P = t => [ax + ((bx - ax) * t) / len, az + ((bz - az) * t) / len]
      let s = 0
      for (const [g0, g1] of [...(gaps[side] || []), [len, len]]) {
        if (g0 - s > 0.2) stones(...P(s), ...P(g0), 0, 0.72, rock, cap)
        s = g1
      }
    }
    run(x0, z0, x1, z0, 's')
    run(x0, z1, x1, z1, 'n')
    run(x0, z0, x0, z1, 'w')
    run(x1, z0, x1, z1, 'e')
  }
  const rocks = ['#8b5a8e', '#6d4a7a', '#a96f86', '#5d3b86', '#c67a50'],
    blues = ['#6b5b92', '#5d4f8a', '#8579b0', '#4a3f72', '#7a86b8']
  // Coral: warm. Steps and a ramp from the walk, a plank bridge north over the brook.
  terrace(45, 57.6, 21.6, 31.6, ['#e98f77', '#f2a88b', '#dd7f72', '#f7bb98'], '#8c3f30', rocks, '#e6a56a', {
    s: [[3.9, 6.7]],
    n: [[4.6, 7.4]],
  })
  // Moon: cool, with its own steps and ramp from the path.
  terrace(45, 57.6, 37, 50.6, ['#a6abdc', '#bcc2ea', '#9196ca', '#cdd2f2'], '#4a3f72', blues, '#c9c2e8', {
    s: [[4.6, 7.4]],
    e: [[3, 5.6], [7, 9.6]],
  })
  // gate posts with a name over each way in
  const gate = (x0, x1, z, c) => {
    for (const x of [x0, x1]) {
      box(x, 0.55, z, 0.34, 1.1, 0.42, c)
      beam([x, 1.1, z], [x, 2.75, z], 0.09, steel)
      put('stone', x, 2.95, z, 0.24, 0.34, 0.24, '#ffe39a', 0, 0, 0, true)
    }
    slab(x0, x1, z - 0.05, z + 0.05, 2.3, 2.78, '#2c2348')
    slab(x0 - 0.1, x1 + 0.1, z - 0.08, z + 0.08, 2.78, 2.86, gold)
  }
  gate(48.8, 51.7, 21.55, '#c4633f')
  gate(49.6, 52.4, 37.05, '#6b5b92')
  // a flush plank bridge over the brook, 2.4 m wide
  for (let z = 31.6, i = 0; z < 36.95; z += 0.3, i++) {
    const m = Math.min(37, z + 0.285),
      top = Math.min(0.062, 0.016 + 0.05 * Math.max(0, Math.min(z + 0.15 - 31.6, 37 - z - 0.15)))
    slab(49.8, 52.2, z + 0.015, m, top - 0.032, top, i % 2 ? '#9a6a48' : '#b58258')
  }
  for (const x of [49.75, 52.25]) {
    for (let z = 31.7; z < 37; z += 1.7) {
      beam([x, 0, z], [x, 1.0, z], 0.08, '#62412f')
      put('stone', x, 1.06, z, 0.14, 0.14, 0.14, gold)
    }
    beam([x, 0.94, 31.7], [x, 0.94, 36.8], 0.07, gold)
    beam([x, 0.55, 31.7], [x, 0.55, 36.8], 0.04, '#62412f')
  }

  // ---- the brook ----
  const brook = [[41.3, 34.5], [43, 34.2], [45.5, 34.6], [48, 33.9], [51, 34.4], [53.5, 33.9], [56, 34.6], [58.4, 34.3], [60.2, 34.3]]
  ribbon({level: '0', y: 0.04, path: brook, w: 1.2, speed: 0.7, tone: 'spring', foam: 0.25})
  for (let i = 1; i < brook.length; i++) {
    const [ax, az] = brook[i - 1],
      [bx, bz] = brook[i]
    for (let t = 0; t < 1; t += 0.19)
      for (const s of [-1, 1]) {
        const x = ax + (bx - ax) * t,
          z = az + (bz - az) * t + s * (0.7 + randomAt2(x, s) * 0.16)
        if ((x > 57.7 && x < 60.8) || Math.abs(x - 51) < 1.45) continue
        put(
          'stone',
          x,
          0.05,
          z,
          0.26 + randomAt2(x, z) * 0.32,
          0.12 + randomAt2(z, x) * 0.16,
          0.22 + randomAt2(x, 7) * 0.24,
          pick([...rocks, '#b39cb0'], x, z),
          0,
          randomAt2(x, z) * 6,
          0,
        )
      }
  }
  // the path crosses on a slab
  slab(57.8, 60.8, 33.4, 35.2, 0.05, 0.1, '#dcc4c2')
  for (const x of [57.9, 60.7]) slab(x - 0.08, x + 0.08, 33.3, 35.3, 0.1, 0.22, '#6d4a7a')
  // it ends in a grate under the platform
  slab(60.2, 60.8, 33.55, 35.05, 0.02, 0.07, '#2c2348')
  for (let z = 33.65; z < 35; z += 0.2) slab(60.22, 60.78, z, z + 0.06, 0.07, 0.09, gold)
  // and starts from a spout in the rock by the building
  for (const [x, y, z, s, c] of [[41, 0, 33.3, 1.5, '#6d4a7a'], [40.9, 0, 35.9, 1.8, '#5d3b86'], [40.7, 1, 34.5, 1.7, '#8b5a8e']])
    put('stone', x, y + s * 0.42, z, s, s * 1.15, s * 1.1, c, 0, randomAt2(x, z) * 3, 0)
  slab(40.8, 41.85, 34.2, 34.8, 1.28, 1.42, '#b39cb0')
  fall({level: '0', from: [41.85, 1.4, 34.5], to: [42.5, 0.05, 34.5], w: 0.55, tone: 'spring'})
  for (const [n, x, z, s] of [
    ['reed', 42.6, 33.3, 1],
    ['reed', 43.8, 35.5, 1.1],
    ['reed', 47, 35.4, 0.8],
    ['reed', 55, 33.1, 0.9],
    ['reed', 57, 35.6, 1],
    ['tuft', 45, 33.2, 1.6],
    ['tuft', 53, 35.6, 1.5],
    ['tuft', 49, 33, 1.3],
  ])
    place(n, 'out', x, 0, z, x, s)

  // ---- tables and planting ----
  for (const [x, z] of [[47.6, 24.4], [54.4, 25.2], [50.6, 28.8]])
    place('picnic_out', 'out', x, 0.014, z, randomAt2(x, z) * 6)
  for (const [x, z] of [[48, 40.6], [54.3, 41.2], [47.8, 46.8], [54.2, 47]])
    place('picnic_out', 'out', x, 0.014, z, randomAt2(x, z) * 6)
  // raised beds in the terrace corners, one small tree each
  for (const [x, z, n, s] of [
    [46.2, 30.2, 'otree_b', 0.5],
    [56.3, 30.2, 'shrub_b', 0.8],
    [46.2, 23, 'shrub_a', 0.8],
    [46.3, 49.2, 'otree_b', 0.55],
    [56.2, 49.2, 'otree_c', 0.45],
    [56.3, 38.5, 'shrub_c', 0.7],
  ]) {
    slab(x - 0.8, x + 0.8, z - 0.8, z + 0.8, 0, 0.36, '#6d4a7a')
    slab(x - 0.72, x + 0.72, z - 0.72, z + 0.72, 0.36, 0.4, soil)
    place(n, 'out', x, 0.38, z, randomAt2(x, z) * 6, s)
    for (let i = 0; i < 4; i++) place('tuft', 'out', x + (i % 2 ? 0.6 : -0.6), 0.38, z + (i < 2 ? 0.6 : -0.6), i, 1)
  }
  // coral garden: a branching sculpture in a bed of its own
  const branch = (x, y, z, dx, dz, len, r, c, n) => {
    const q = [x + dx * len, y + len, z + dz * len]
    beam([x, y, z], q, r, c)
    if (n) {
      for (const s of [-1, 1]) branch(...q, dx + s * 0.55, dz + s * 0.3 * (n % 2 ? 1 : -1), len * 0.74, r * 0.68, c, n - 1)
    } else put('stone', ...q, r * 2.6, r * 2.6, r * 2.6, '#ffd0c0', 0, 0, 0, true)
  }
  stones(51.6, 25.8, 53.6, 25.8, 0, 0.36, rocks, '#e6a56a')
  stones(51.6, 27.4, 53.6, 27.4, 0, 0.36, rocks, '#e6a56a')
  slab(51.6, 53.6, 25.8, 27.4, 0, 0.26, soil2)
  branch(52.2, 0.24, 26.6, -0.15, 0, 0.75, 0.17, '#ff7a70', 2)
  branch(53.1, 0.24, 26.5, 0.2, 0.1, 0.55, 0.12, '#ff8fc0', 2)
  // moon garden: a crescent standing in a pool of pale stones
  slab(49.9, 52.5, 43.2, 45.6, 0, 0.27, '#6b5b92')
  slab(50.05, 52.35, 43.35, 45.45, 0.27, 0.3, '#dfe3fa')
  for (let i = 0; i <= 16; i++) {
    const t = 0.75 + (i / 16) * 4.5,
      r = 1.05,
      w = 0.12 + 0.34 * Math.sin((Math.PI * i) / 16)
    box(51.2 + Math.cos(t) * r, 1.47 + Math.sin(t) * r, 44.4, 0.34, w, 0.2, '#ffe9a8', 0, 0, t + Math.PI / 2, true)
  }
  for (const [x, y] of [[52.1, 2.22], [52.35, 1.42], [51.6, 1.77]])
    put('stone', x, y, 44.4, 0.12, 0.18, 0.12, '#bde8ff', 0, 0, 0, true)

  // ---- on the hour: moon lamps along the Moon terrace, and the departure flaps turn over ----
  const moons = []
  for (let i = 0; i < 9; i++) {
    const x = 46 + i * 1.35
    if (x > 49.4 && x < 52.6) continue
    moons.push([x, 0.98, 37])
    beam([x, 0.7, 37], [x, 0.9, 37], 0.04, gold)
  }
  moonRow(moons, [51, 37])
  slab(62.1, 62.24, 15.55, 17.25, 2.36, 2.66, gold)
  flaps(
    [0, 1, 2, 3, 4, 5, 6, 7].map(i => [62.28, 2.51, 15.71 + i * 0.2]),
    EAST,
  )

  // ---- trellises with climbers over the plain stretches of the building's wall ----
  for (const [z0, z1] of [[22.6, 27.6], [28.2, 32.4], [37.4, 42.2], [43, 47.8], [48.6, 53.4]]) {
    const x = 40.5,
      m = (z0 + z1) / 2,
      w = z1 - z0
    slab(x - 0.06, x + 0.04, z0, z1, 0.15, 0.55, '#6d4a7a')
    slab(x, x + 0.3, z0 + 0.1, z1 - 0.1, 0.4, 0.55, soil)
    for (const z of [z0, z1]) {
      slab(x, x + 0.12, z - 0.07, z + 0.07, 0, 3.3, '#1a9196')
      put('stone', x + 0.06, 3.45, z, 0.2, 0.3, 0.2, '#f0bd55')
    }
    for (let k = 0; k <= 8; k++) {
      const z = z0 + (w * k) / 8
      beam([x + 0.06, 0.5, z0 + (w * k) / 8], [x + 0.06, 3.1, Math.min(z1, z + 1.5)], 0.035, '#c67a50')
      beam([x + 0.06, 0.5, z], [x + 0.06, 3.1, Math.max(z0, z - 1.5)], 0.035, '#c67a50')
    }
    // an arched cap
    for (let k = 0; k < 8; k++) {
      const P = i => [x + 0.06, 3.2 + 0.55 * Math.sin((Math.PI * i) / 8), z0 + (w * i) / 8]
      beam(P(k), P(k + 1), 0.08, '#f0bd55')
    }
    for (let k = 0; k < 46; k++) {
      const u = randomAt2(k, z0),
        v = randomAt2(z0, k),
        z = z0 + 0.25 + u * (w - 0.5),
        y = 0.6 + v * v * 2.9 + Math.sin(u * 9) * 0.2
      put(
        'stone',
        x + 0.14,
        y,
        z,
        0.12,
        0.22 + randomAt2(k) * 0.22,
        0.3 + randomAt2(k, 3) * 0.3,
        randomAt2(k, 5) > 0.5 ? OUT.moss2 : OUT.moss,
        randomAt2(k, 6) * 2,
        0,
        0,
      )
      if (k % 6 === 0) put('stone', x + 0.24, y + 0.1, z, 0.16, 0.16, 0.16, k % 12 ? OUT.pink : '#ffd98a', 0, 0, 0, k % 18 === 0)
    }
  }

  // ---- garden strips south of the walk and along the building ----
  for (let x = 41.5; x < 57; x += 1.7) {
    if (x > 48.6 && x < 53.6) continue
    const z = (x < 46.4 ? 7.6 : 11.4) - randomAt2(x) * 1.2
    place(pick(['shrub_a', 'shrub_b', 'shrub_c', 'boulder_c'], x, 1), 'out', x, 0, z, randomAt2(x, 3) * 6, 0.6 + randomAt2(x, 4) * 0.35)
    place('tuft', 'out', x + 0.8, 0, z + 0.7, randomAt2(x, 5) * 6, 1.3)
  }
  for (const [x, z, s] of [[45, 5, 0.75], [52, 3.4, 0.9], [48, 9, 0.55], [55.5, 7.5, 0.6]])
    place('otree_b', 'out', x, 0, z, randomAt2(x) * 6, s)
  for (let z = 23.1; z < 53; z += 2.1) {
    if (z > 32.5 && z < 36.5) continue
    place(
      pick(['shrub_a', 'shrub_c', 'boulder_c'], z, 8),
      'out',
      42.3 + randomAt2(z) * 1.2,
      0,
      z,
      randomAt2(z) * 6,
      0.6 + randomAt2(z, 9) * 0.4,
    )
    place('tuft', 'out', 43.9, 0, z + 1, z, 1.4)
  }
  for (let x = 43; x < 60; x += 1.9)
    place(
      pick(['shrub_a', 'shrub_b', 'boulder_b'], x, 11),
      'out',
      x,
      0,
      52.8 + randomAt2(x) * 1.6,
      randomAt2(x, 12) * 6,
      0.7 + randomAt2(x, 13) * 0.5,
    )
  for (const z of [23, 27.5, 39.5, 47.5]) place('tuft', 'out', 59.2 + randomAt2(z) * 0.4, 0, z, z, 1.2)
}
