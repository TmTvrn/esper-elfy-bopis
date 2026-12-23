// Colours and small box, disc and mirror builders shared by the working crew rooms.
import {ctx} from '../core/scene-context.mjs'
export const INK = '#231d40',
  IVORY = '#fff2cd',
  BRASS = '#f8cc73',
  STEEL = '#e8eef2',
  GLASS = '#d2f2fb'
export const SUN = '#ff964d',
  BUTTER = '#ffd9a0',
  RUST = '#c2552b',
  BLUE = '#365876',
  MIST = '#b5cfd2'
export const TEAL = '#2f9a98',
  TEAL2 = '#4fc0b8',
  TEALD = '#1b6663',
  SKY = '#bfe9f5',
  SKY2 = '#8fd2ea',
  SKYD = '#5aa6c4',
  INDIGO = '#4b4fa8',
  INDIGO2 = '#6a6fc9',
  INDIGOD = '#2d2f73'
export const PLUM = '#6e3863',
  PLUM2 = '#8a4a7e',
  PLUMD = '#4a2644',
  ROSE = '#c993af',
  GOLD = '#f6db83'
export const AQUA = '#6fe0d4',
  AQUA2 = '#a4e9d9',
  AQUAD = '#297990',
  WHITE = '#f4fbfb'
export const CORAL = '#ff9a73',
  HAZ = '#ffd54a',
  SIG = '#58e6f0',
  GREEN = '#6dff9a',
  AMBER = '#ffb845',
  RED = '#ff5a5f'
export const JEWEL = ['#ff8063', '#39c6cb', '#ad73db', '#f9bd44', '#d84178', '#4da1d9', '#95dba3']
export const mixc = (p, q, t) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(p.slice(i, i + 2), 16) * (1 - t) + parseInt(q.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0'),
    )
    .join('')
export const PI = Math.PI

export const SLATE = '#2c3550',
  STEELD = '#8a96a8',
  FIREQ = '#d9433f',
  FIREQD = '#9a2a28',
  WATER = '#2f78e6',
  PAPER = '#eef3f2'

export function createRoomKit() {
  const {put, box} = ctx
  // extents box: x0..x1, y0..y1, z0..z1 (absolute), optional lit and yaw
  const bx = (x0, x1, y0, y1, z0, z1, c, lit = false, ry = 0) =>
    box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, c, 0, ry, 0, lit)
  const cyl = (x, y0, y1, z, r, c, lit = false) => put('post', x, (y0 + y1) / 2, z, r, y1 - y0, r, c, 0, 0, 0, lit)
  const dot = (x, y, z, r, c, lit = false) => put('seed', x, y, z, r, r, r, c, 0, 0, 0, lit)
  const discX = (x, y, z, r, t, c, lit = false) => put('post', x, y, z, r, t, r, c, 0, 0, PI / 2, lit) // flat disc, face on x
  const discZ = (x, y, z, r, t, c, lit = false) => put('post', x, y, z, r, t, r, c, PI / 2, 0, 0, lit) // flat disc, face on z

  // chevron lying on the floor and pointing east (+x) when dir=1, west when dir=-1
  const chevron = (x, y, z, len, wid, c, dir = 1, lit = false) =>
    put('tri', x + (dir > 0 ? 0 : 0), y, z, wid, len, 0.014, c, PI / 2, 0, dir > 0 ? -PI / 2 : PI / 2, lit)
  const rect = (a, b, y, c, h = 0.012, lit = false) => bx(a[0], b[0], y, y + h, a[1], b[1], c, lit)
  // wall mirror facing north or south with brass frame and dressing-room bulbs
  function mirror(x0, x1, y0, y1, z, face, bulbs = true) {
    const s = face > 0 ? 1 : -1
    bx(x0 - 0.07, x1 + 0.07, y0 - 0.07, y1 + 0.07, Math.min(z, z + s * 0.06), Math.max(z, z + s * 0.06), BRASS)
    bx(x0, x1, y0, y1, Math.min(z + s * 0.06, z + s * 0.075), Math.max(z + s * 0.06, z + s * 0.075), GLASS, true)
    // two soft diagonal reflection streaks, flat colour
    for (const k of [0.3, 0.62]) {
      box((x0 + x1) / 2 + (x1 - x0) * (k - 0.5), (y0 + y1) / 2, z + s * 0.08, 0.12, y1 - y0, 0.004, '#eefcff', 0, 0, 0.5)
    }
    if (bulbs) {
      const n = Math.max(4, Math.round((x1 - x0) / 0.5))
      for (let i = 0; i <= n; i++) dot(x0 + ((x1 - x0) * i) / n, y1 + 0.14, z + s * 0.1, 0.065, '#ffe9b4', true)
    }
  }

  // the same, on a wall that faces east (face=1) or west (face=-1)
  function mirrorX(z0, z1, y0, y1, x, face) {
    const s = face > 0 ? 1 : -1
    bx(Math.min(x, x + s * 0.06), Math.max(x, x + s * 0.06), y0 - 0.06, y1 + 0.06, z0 - 0.06, z1 + 0.06, BRASS)
    bx(Math.min(x + s * 0.06, x + s * 0.075), Math.max(x + s * 0.06, x + s * 0.075), y0, y1, z0, z1, GLASS, true)
    box(x + s * 0.08, (y0 + y1) / 2, (z0 + z1) / 2, 0.004, y1 - y0, 0.1, '#eefcff', 0, 0, 0)
    for (let i = 0; i <= 3; i++) dot(x + s * 0.1, y1 + 0.12, z0 + ((z1 - z0) * i) / 3, 0.055, '#ffe9b4', true)
  }
  return {bx, cyl, dot, discX, discZ, chevron, rect, mirror, mirrorX}
}
