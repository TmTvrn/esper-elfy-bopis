// The puppet stage by the south-east stair plays The Moon Who Lost Her Hat, a one-minute show for three puppets of our own:
// Lady Crescent, Bramble (all eyes and tufts) and the Gulp, who has the hat. On the hour all three come out and dance.
import {PI, sin, cos} from '../../core/prop-kit.mjs'
import {gatherStillModel, gatherMovingModel, hourActSeconds, BR, setLandMetal} from '../../motion/merged-models.mjs'
import {smoothstep} from '../../core/math.mjs'
import {TOP} from '../../core/place-model.mjs'
const SX = 38.75,
  SZ = 15.3,
  DECK = TOP + 0.31,
  CREAM = '#fff0d0'
const eye = (b, x, y, z, r) => {
  b.ball(r, x, y, z, {c: CREAM, detail: 1})
  b.ball(r * 0.5, x, y, z - r * 0.75, {c: '#1a1030', detail: 0})
}
const strings = (b, p) => {
  for (const [x, y] of p)
    b.bar([[x, y, 0], [x * 0.7, 1.32, 0]], 0.004, {c: '#e9e2ff', n: 3})
}
const lady = b => {
  // a crescent face in a long blue dress
  const n = 14,
    o = []
  for (let i = 0; i <= n; i++) {
    const a = PI * 0.25 + (PI * 1.5 * i) / n
    o.push([0.19 * cos(a), 0.19 * sin(a)])
  }
  for (let i = n; i >= 0; i--) {
    const a = PI * 0.32 + (PI * 1.36 * i) / n
    o.push([0.07 + 0.15 * cos(a), 0.15 * sin(a)])
  }
  b.slab(o, 0.07, 0, 0.64, 0, {c: ['#ffd15a', '#fff6c8'], bevel: 0.012})
  eye(b, -0.1, 0.68, -0.05, 0.03)
  b.bar([[-0.16, 0.57, -0.05], [-0.11, 0.545, -0.06], [-0.06, 0.56, -0.05]], 0.01, {c: '#e8304a', n: 4})
  b.ball(0.03, -0.03, 0.6, -0.05, {c: '#ff8fb0', detail: 0})
  b.lathe([[0.2, 0], [0.17, 0.06], [0.08, 0.3], [0.05, 0.46]], 0, 0.02, 0, {n: 9, c: ['#2a3f9a', '#6fb0ff']})
  for (let i = 0; i < 5; i++)
    b.ball(0.018, 0.13 * cos(i * 1.25 - 2.6), 0.12 + 0.05 * (i % 2), 0.13 * sin(i * 1.25 - 2.6), {c: '#ffe9a0', glow: true, detail: 0})
  strings(b, [[-0.12, 0.8], [0.1, 0.8]])
}
const bramble = b => {
  // three eyes on stalks, a round tufted body
  b.ball(0.19, 0, 0.28, 0, {c: ['#1f6f5a', '#6fe0a0'], detail: 1})
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4
    b.lathe(
      [[0.045, 0], [0.0, 0.13]],
      0.15 * cos(a),
      0.3 + 0.05 * sin(i * 3),
      0.15 * sin(a),
      {n: 4, c: '#b8f06a', rz: -cos(a) * 0.9, rx: sin(a) * -0.9},
    )
  }
  for (const [x, h] of [[-0.11, 0.6], [0, 0.7], [0.11, 0.58]]) {
    b.bar([[x * 0.5, 0.42, 0], [x, h - 0.04, 0]], 0.018, {c: '#6fe0a0', n: 4})
    eye(b, x, h, -0.01, 0.05)
  }
  b.bar([[-0.07, 0.25, -0.17], [0, 0.21, -0.19], [0.07, 0.25, -0.17]], 0.012, {c: '#1a1030', n: 4})
  for (const s of [-1, 1]) {
    b.bar([[s * 0.07, 0.12, 0], [s * 0.08, 0.02, -0.02]], 0.025, {c: '#1f6f5a', n: 5})
    b.ball(0.045, s * 0.08, 0.02, -0.04, {c: '#ff8a3c', detail: 0})
  }
  strings(b, [[-0.11, 0.66], [0.11, 0.64]])
}
const gulp = b => {
  // mostly mouth
  b.lathe([[0.24, 0], [0.27, 0.12], [0.24, 0.24]], 0, 0.02, 0, {n: 10, c: ['#5a1a6a', '#c04fd0']})
  for (let i = 0; i < 7; i++) {
    const a = -PI / 2 + (i - 3) * 0.32
    b.lathe([[0.035, 0], [0.0, 0.09]], 0.23 * cos(a), 0.25, 0.23 * sin(a), {n: 4, c: CREAM})
  }
  b.cyl(0.2, 0.02, 0, 0.25, 0, {c: '#ff5f8a', n: 10})
  for (const s of [-1, 1])
    b.bar(
      [[s * 0.24, 0.18, 0], [s * 0.36, 0.28, -0.05], [s * 0.33, 0.4, -0.08]],
      t => 0.035 - 0.012 * t,
      {c: '#c04fd0', n: 5},
    )
}
const gulpTop = b => {
  b.lathe([[0.24, 0], [0.25, 0.08], [0.16, 0.2], [0.0, 0.24]], 0, 0, 0, {n: 10, c: ['#c04fd0', '#ff8fe0']})
  for (let i = 0; i < 6; i++) {
    const a = -PI / 2 + (i - 2.5) * 0.34
    b.lathe([[0.0, -0.08], [0.035, 0]], 0.22 * cos(a), 0, 0.22 * sin(a), {n: 4, c: CREAM})
  }
  for (const s of [-1, 1]) eye(b, s * 0.12, 0.2, -0.1, 0.055)
  strings(b, [[0, 0.24]])
}
const hat = b => {
  b.lathe([[0.15, 0], [0.14, 0.015], [0.08, 0.02], [0.07, 0.13], [0.0, 0.15]], 0, 0, 0, {n: 10, c: ['#8f1f4a', '#ff5f8a']})
  b.ring(0.078, 0.012, 0, 0.03, 0, {c: BR, rx: PI / 2, n: 12, m: 4})
}
// where each one is at second u of the show: [across, height, turn, tilt, jaw]

const pose = (t, k) => {
  const h = hourActSeconds(SX, SZ, 15),
    u = (t + 12) % 60
  if (h >= 0) {
    const a = h * 2.6 + k * 2.1
    return [
      0.62 * cos(a) * 0.9,
      0.07 * Math.abs(sin(h * 6 + k)),
      h * 3 * (k === 1 ? -1 : 1),
      0.15 * sin(h * 6),
      k === 2 ? 0.5 + 0.5 * sin(h * 9) : 0,
      0.22 * sin(a),
    ]
  }
  const hop = 0.05 * Math.abs(sin(t * 5)),
    L = -0.5 + 0.25 * sin(u * 0.5)
  if (k === 0) return [L, hop * (sin(u * 0.5) > 0 ? 1 : 0.3), 0.35 * sin(u * 0.8), 0.12 * sin(t * 2.2), 0, 0]
  if (k === 1)
    return [
      0.62 - 0.75 * smoothstep(18, 22, u) + 0.75 * smoothstep(44, 48, u),
      hop * 0.8,
      -0.4 + 0.6 * sin(u * 0.7),
      0.1 * sin(t * 3),
      0,
      -0.12,
    ]
  return [
    0.55 - 0.45 * smoothstep(26, 29, u) + 0.45 * smoothstep(52, 56, u),
    -0.62 + 0.62 * smoothstep(24, 27, u) - 0.62 * smoothstep(54, 58, u),
    0.2 * sin(t),
    0.05 * sin(t * 2),
    u > 26 && u < 54 ? 0.5 + 0.5 * sin(t * 5) : 0,
    0.12,
  ]
}

export function buildPuppetStage() {
  setLandMetal('midway')
  // across the stage is north-south; the front looks west
  const put = (o, [a, y, r, q, , d = 0]) => {
    o.position.set(SX + 0.22 - d, DECK + y, -(SZ - a))
    o.rotation.y = -PI / 2 + r
    o.rotation.z = q
    o.visible = y > -0.6
  }
  gatherMovingModel('Puppets · Lady Crescent', 'props1', [SX, DECK, SZ], lady, (o, t) => put(o, pose(t, 0)))
  gatherMovingModel('Puppets · Bramble', 'props1', [SX, DECK, SZ], bramble, (o, t) => put(o, pose(t, 1)))
  gatherMovingModel('Puppets · the Gulp', 'props1', [SX, DECK, SZ], gulp, (o, t) => put(o, pose(t, 2)))
  gatherMovingModel('Puppets · the Gulp', 'props1', [SX, DECK, SZ], gulpTop, (o, t) => {
    const p = pose(t, 2)
    put(o, p)
    o.position.y += 0.27 + 0.12 * p[4]
  })
  // the hat rides in the Gulp's mouth, and goes back to the Lady near the end
  gatherMovingModel('Puppets · hat', 'props1', [SX, DECK, SZ], hat, (o, t) => {
    const u = (t + 12) % 60,
      g = pose(t, 2),
      l = pose(t, 0),
      q = hourActSeconds(SX, SZ, 15) >= 0 ? 1 : smoothstep(46, 49, u) * (1 - smoothstep(57, 59.5, u))
    put(o, g)
    const y = DECK + Math.max(-0.6, g[1]) + 0.3
    o.visible = q > 0 || g[1] > -0.55
    o.position.y = y + (DECK + l[1] + 0.8 - y) * q + 0.4 * sin(q * PI)
    o.position.z += (-(SZ - l[0]) - o.position.z) * q
  })
  gatherStillModel('Puppets · house', 'props1', b => {
    // painted cloth at the back, footlights, seven floor cushions, and the board with the next show
    b.at(SX, DECK, SZ, -PI / 2, () => {
      for (let i = 0; i < 9; i++)
        b.ball(0.035, -0.72 + i * 0.18, 0.03, -0.98 + 0.0 * i + 0.16 * Math.abs((i - 4) / 4) ** 2, {
          c: i % 2 ? '#ffd9a0' : '#5ff0e0',
          glow: true,
          detail: 0,
        })
      b.slab(
        [[-0.75, 0], [-0.75, 0.45], [-0.4, 0.32], [-0.1, 0.55], [0.25, 0.3], [0.55, 0.5], [0.75, 0.35], [0.75, 0]],
        0.03,
        0,
        0,
        0.62,
        {c: ['#2a4a9a', '#6f5fd0']},
      )
      b.cyl(0.13, 0.02, -0.42, 0.78, 0.66, {c: '#fff0b0', glow: true, rx: PI / 2, n: 14})
      b.bar([[-0.95, 1.05, -0.05], [0.95, 1.05, -0.05]], 0.018, {c: BR, n: 5})
      b.box(1.5, 0.03, 0.16, 0, 1.2, -0.12, {c: '#ffe2ae', glow: true})
    })
    for (const [x, z, c] of [[35.34, 14.4, 0]]) // along the lift: the way to the stair runs between them and the stage
    {
      b.lathe(
        [[0.27, 0], [0.3, 0.1], [0.26, 0.36], [0.2, 0.44], [0.0, 0.46]],
        x,
        TOP,
        z,
        {
          n: 10,
          c: [['#5a1a6a', '#d44bb0'], ['#1f5a8a', '#5bc6f2'], ['#8a5a1a', '#ffd15a'], ['#1f6f5a', '#6fe0a0'], ['#8a2a3a', '#ff8a6a']][c],
        },
      )
      b.ring(0.29, 0.02, x, TOP + 0.12, z, {c: BR, rx: PI / 2, n: 14, m: 4})
    }
    b.at(38.5, TOP, 17.25, -PI / 2 + 0.35, () => {
      for (const s of [-1, 1])
        b.bar([[s * 0.24, 0, -0.1], [s * 0.2, 1.05, 0.05]], 0.022, {c: BR, n: 5})
      b.bar([[0, 0, 0.3], [0, 1.0, 0.06]], 0.02, {c: BR, n: 4})
      b.box(0.52, 0.7, 0.03, 0, 0.68, -0.02, {c: ['#241038', '#4a1f6a'], bevel: 0.01, rx: 0.14})
      b.slab(
        Array.from({length: 14}, (_, i) => {
          const a = PI * 0.25 + PI * 1.5 * (i < 7 ? i / 6 : (13 - i) / 6)
          return i < 7 ? [0.14 * cos(a), 0.14 * sin(a)] : [0.05 + 0.11 * cos(a), 0.11 * sin(a)]
        }),
        0.015,
        0,
        0.8,
        -0.055,
        {c: '#ffe08a', glow: true, rx: 0.14},
      )
      for (let i = 0; i < 2; i++) b.box(0.34 - 0.1 * i, 0.05, 0.012, 0, 0.56 - 0.1 * i, -0.065 + 0.013 * i, {c: CREAM, rx: 0.14})
    })
  })
}
