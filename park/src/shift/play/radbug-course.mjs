// The Radbug meadow: a dirt loop south of the guest lot, two laps of bumps, mud and barrels. Plan meters. Plain numbers;
// the height of the meadow under it is handed in by whoever can see it.
/** Corners of the loop, in the order driven. It starts on the north side, heading west. */
const LOOP = [
  [-108, -47.5],
  [-120, -47],
  [-129, -49.5],
  [-132, -55],
  [-127.5, -60.5],
  [-120, -59.5],
  [-115, -53.5],
  [-108, -52.5],
  [-103, -57.5],
  [-96, -61.5],
  [-89.5, -57],
  [-90, -50],
  [-97, -46.5],
]
export const HALF = 2.3
/** Where the track is walled off: well outside it, so only the lost ever meet it. */
export const FIELD = {x0: -137, x1: -84, z0: -65.5, z1: -43}

// A smooth closed curve through the corners, in even little steps.
function loop(steps = 16) {
  const at = i => LOOP[(i + LOOP.length) % LOOP.length]
  const points = []
  for (let i = 0; i < LOOP.length; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let k = 0; k < steps; k++) {
      const t = k / steps
      points.push(
        [0, 1].map(
          j =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * (b[j] - c[j]) + d[j] - a[j]) * t * t * t),
        ),
      )
    }
  }
  let long = 0
  return points.map((p, i) => {
    const q = points[(i + 1) % points.length],
      here = {x: p[0], z: p[1], yaw: Math.atan2(q[0] - p[0], q[1] - p[1]), s: long}
    long += Math.hypot(q[0] - p[0], q[1] - p[1])
    return here
  })
}
export const TRACK = loop()
export const LENGTH = TRACK.at(-1).s + Math.hypot(TRACK[0].x - TRACK.at(-1).x, TRACK[0].z - TRACK.at(-1).z)

/** The point s meters round the loop, `side` meters to the right of its middle. */
export function along(s, side = 0) {
  s = ((s % LENGTH) + LENGTH) % LENGTH
  const p = TRACK.findLast(p => p.s <= s),
    on = s - p.s
  return {x: p.x + Math.sin(p.yaw) * on + Math.cos(p.yaw) * side, z: p.z + Math.cos(p.yaw) * on - Math.sin(p.yaw) * side, yaw: p.yaw}
}

// Mounds as [meters round, meters to the right, radius, height]: a washboard, one big crest to fly off, and a few lumps.
export const MOUNDS = [
  ...[0, 1, 2, 3].map(i => [13 + i * 2.6, 0, 1.25, 0.2]),
  [44, 0, 2.6, 0.75],
  [78, -1, 1.6, 0.4],
  [82, 1, 1.6, 0.4],
  [LENGTH - 14, 0, 2.8, 0.6],
].map(([s, side, r, h]) => ({...along(s, side), r, h}))
export const MUD = [[31, 0.6, 2.4], [64, -0.5, 2.1], [LENGTH - 27, 0.8, 1.9]].map(([s, side, r]) => ({...along(s, side), r}))
/** Barrels stand in little stacks where the greedy line goes. */
export const BARRELS = [
  [22, 1.7],
  [22.9, 2.3],
  [38, -1.6],
  [52, 1.5],
  [52.6, 0.8],
  [53.2, 2.1],
  [70, -1.8],
  [71, -1.3],
  [91, 1.6],
  [LENGTH - 21, -1.5],
  [LENGTH - 20, -0.8],
  [LENGTH - 6, 1.9],
].map(([s, side]) => along(s, side))

export function bumps(x, z) {
  let h = 0
  for (const m of MOUNDS) {
    const d = Math.hypot(x - m.x, z - m.z) / m.r
    if (d < 1) h = Math.max(h, m.h * Math.cos((d * Math.PI) / 2) ** 2)
  }
  return h
}
export const inMud = (x, z) => MUD.some(m => Math.hypot(x - m.x, z - m.z) < m.r)
export const mudAt = (l, x, z) => (inMud(x, z) ? {drag: 0.55, grip: 0.6} : null)

const GATES = 8
const start = along(0)
export const RADBUG_COURSE = {
  id: 'radbug',
  name: 'Radbug Meadow',
  laps: 2,
  // You start a car's length behind the line that finishes each lap.
  start: {l: '0', ...along(LENGTH - 2.5)},
  gates: Array.from({length: GATES}, (_, i) => {
    const p = i === GATES - 1 ? start : along(((i + 1) * LENGTH) / GATES)
    return {l: '0', x: p.x, z: p.z, yaw: p.yaw, half: HALF + 0.5}
  }),
}

/** True on the dirt and its kerbs, where the meadow plants nothing. */
export const onTrack = (x, z) =>
  x > FIELD.x0 && x < FIELD.x1 && z > FIELD.z0 - 1 && z < FIELD.z1 + 1 && TRACK.some(p => Math.hypot(p.x - x, p.z - z) < HALF + 0.8)
