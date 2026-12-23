// An empty hall to drive in, for the lab and for measuring without a page: walls, a wide bend, a tight corner, an aisle, a door, and a brass loop.
import {Grid} from '../sim/floor-grid.mjs'

export const HALL = {w: 64, d: 44}
export const WALLS = [
  [22, 8, 6, 0.5],
  [27.5, 8, 0.5, 7],
  [44, 6, 0.6, 12],
  [48, 6, 0.6, 12],
  [30, 30, 10, 0.3],
  [41, 30, 10, 0.3],
  [8, 18, 1.2, 1.2],
  [54, 30, 3, 0.9],
]
export const CONES = [[12, 38], [17, 38], [22, 38], [27, 38], [32, 38], [37, 38]]

/** A rounded loop with one hairpin, and a straight with a hard corner. */
export const LINES = [
  {
    id: 'loop',
    l: '0',
    kind: 'brass',
    closed: true,
    path: [
      ...arc(14, 12, 6, Math.PI, 1.5 * Math.PI),
      ...arc(36, 10, 4, -Math.PI / 2, 0),
      ...arc(36, 20, 4, 0, Math.PI / 2),
      ...arc(20, 27, 3, -Math.PI / 2, -Math.PI, -1),
      ...arc(14, 28, 3, 0, Math.PI),
    ],
  },
  {id: 'lane', l: '0', kind: 'lane', closed: false, path: [[52, 4], [52, 26], [60, 26], [60, 40]]},
]
function arc(x, z, r, a, b) {
  return Array.from({length: 13}, (_, i) => {
    const t = a + ((b - a) * i) / 12
    return [x + r * Math.cos(t), z + r * Math.sin(t)]
  })
}

export function createHall(blocks = WALLS) {
  const grid = new Grid('0', 0, 0, 0, HALL.w, HALL.d)
  grid.open.fill(1)
  for (const b of [[0, 0, HALL.w, 0.4], [0, 0, 0.4, HALL.d], [0, HALL.d - 0.4, HALL.w, 0.4], [HALL.w - 0.4, 0, 0.4, HALL.d], ...blocks])
    grid.rect(b, 0)
  return {levels: {0: 0}, grids: {0: grid}, landings: [], eye: {x: -99, z: -99, r: 1}, breakables: []}
}
export const newcomer = (x = 5, z = 5, yaw = 0) => ({l: '0', x, z, y: 0, yaw, pitch: 0, vx: 0, vz: 0, walked: 0, ramp: null})
