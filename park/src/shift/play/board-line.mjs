// The hoverboard line: round the Station floor under the lands, up the spring's ramp, and home round the Loop.
// Plan meters. A gate is [x, z, x to, z to]: it stands at the first pair and faces the second.
import {RAMP} from '../sim/work-floor.mjs'

const floor = (l, [x, z, tx, tz], half = 1.3) => ({l, x, z, yaw: Math.atan2(tx - x, tz - z), half})
const helix = (s, r, half = 0.85) => ({s, r, half})
/** Meters along the ramp where the Loop's landing is. */
export const TOP = RAMP.run * 10

export const BOARD = {
  id: 'board',
  name: 'The Long Way Up',
  start: {l: '0', x: -16.5, z: 26, yaw: 0},
  /** The way meant, on each floor: chevrons are painted along it. */
  lines: {
    0: [
      [-16.5, 26],
      [-16.2, 38],
      [-10.2, 43],
      [-4.5, 43],
      [-3, 44],
      [2.5, 44.5],
      [6.5, 43],
      [8.5, 43],
      [13, 39],
      [14.5, 35.8],
      [14.5, 34.2],
      [15.8, 33],
      [16.8, 30.8],
      [16.8, 22],
      [11.5, 16.5],
      [10.8, 14.8],
      [5.6, 13],
      [4.95, 13.9],
    ],
    1: [
      [11.2, 38.2],
      [7.8, 41.8],
      [5, 43.2],
      [0, 44],
      [-8, 43.8],
      [-15, 37],
      [-15.8, 30.5],
      [-16.5, 29],
      [-16.5, 23],
      [-14, 20.8],
      [-11, 14],
      [-6.2, 13.2],
      [-4.5, 12],
      [1, 11],
      [8.5, 11.8],
      [10, 13],
    ],
  },
  /** Where the ramp puts you down on the Loop, facing onwards. */
  exit: {l: '1', x: 11, z: 38.4, yaw: -0.76},
  gates: [
    floor('0', [-16.3, 34, -16.2, 38]),
    floor('0', [-7, 43, -3, 43.4]),
    floor('0', [6.5, 43, 11, 41]),
    floor('0', [16.8, 28, 16.8, 22]),
    floor('0', [11.2, 15.6, 7, 13.5]),
    helix(10, 11.9),
    helix(29, 13.1),
    helix(48, 11.9),
    helix(67, 13.1),
    helix(84, 12.3, 1),
    floor('1', [5, 43.2, 0, 44]),
    floor('1', [-11, 41, -15, 37]),
    floor('1', [-16.5, 27, -16.5, 23]),
    floor('1', [-9.5, 14, -6.2, 13.2], 1.4),
    floor('1', [8, 11.7, 10, 13], 1.6),
  ],
  rails: [
    {l: '0', a: [-16.35, 27.5], b: [-16.25, 32.5]},
    {l: '0', a: [-2.6, 43.9], b: [2.4, 44.3]},
    {l: '1', a: [-6.5, 43.85], b: [-1.5, 43.97]},
    {l: '1', a: [-16.5, 23.4], b: [-16.5, 28]},
  ],
  kickers: [{l: '1', x: -2.4, z: 11.5, yaw: 1.71, long: 2.2, half: 0.9, high: 0.42}],
}

/** How high a kicker lifts whoever is on it: up the way it faces, then a short steep back, which is what throws you. */
export function kickerAt(k, x, z) {
  const fx = Math.sin(k.yaw),
    fz = Math.cos(k.yaw),
    along = (x - k.x) * fx + (z - k.z) * fz,
    across = (x - k.x) * fz - (z - k.z) * fx
  if (Math.abs(across) > k.half || along < 0 || along > k.long + BACK) return 0
  return k.high * (along <= k.long ? along / k.long : 1 - (along - k.long) / BACK)
}
const BACK = 0.5
/** What the floor does under a board on this line. The rails are flush enough to ride on and off. */
export const boardGround = (l, x, z) => BOARD.kickers.reduce((h, k) => (k.l === l ? Math.max(h, kickerAt(k, x, z)) : h), 0)

/** The foot of the ramp takes a rider who comes close, and the top puts them off again, so nobody has to thread it. */
export function helpRamp(world, me, next) {
  const gate = BOARD.gates[next]
  if (!gate) return false
  if (!me.ramp && me.l === '0' && gate.s != null) {
    const mouth = world.landings[0]
    if (Math.hypot(me.x - mouth.x, me.z - mouth.z) > 1.7) return false
    me.ramp = {s: 0.05, r: RAMP.mid}
    carry(me, me.yaw)
    return true
  }
  if (me.ramp && gate.s == null && me.ramp.s >= TOP - 0.4) {
    Object.assign(me, {ramp: null, l: BOARD.exit.l, x: BOARD.exit.x, z: BOARD.exit.z, y: world.levels['1']})
    me.yaw = BOARD.exit.yaw
    carry(me, BOARD.exit.yaw)
    return true
  }
  return false
}

/** Keeps the speed through a move the driver did not make: it takes a jump it was not told of for a new start. */
function carry(me, yaw) {
  const ride = me.ride
  if (!ride) return
  ride.heading = ride.way = yaw
  ride.from = [me.x, me.z, me.l]
}
