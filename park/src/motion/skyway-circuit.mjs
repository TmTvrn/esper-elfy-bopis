// The centreline of the Skyway racer circuit in plan space (x east, y up, z north), with the small vector kit that lays
// it out. The scene builds the track along it and the running racers follow it.
import * as T from 'three'
import {cos, sin} from '../core/scene-context.mjs'

export const PI = Math.PI
export const HW = 0.25
// ---- small vector kit in plan space (x east, y up, z north) ----------------------------------------------------------------
export const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const norm = a => a.clone().normalize()
export const UP = v3(0, 1, 0)

export function lineP(a, b, step = 0.14) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]),
    n = Math.max(1, Math.ceil(L / step))
  return Array.from({length: n}, (_, i) => {
    const t = (i + 1) / n
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  })
}

// clockwise (cw=true) or anticlockwise arc round (cx,cz); angles are plan angles from +x towards +z
function arcP(cx, cz, R, a0, a1, y0, y1, step = 0.12) {
  const n = Math.max(2, Math.ceil((Math.abs(a1 - a0) * R) / step))
  return Array.from({length: n}, (_, i) => {
    const t = (i + 1) / n,
      a = a0 + (a1 - a0) * t
    return [cx + R * cos(a), y0 + (y1 - y0) * t, cz + R * sin(a)]
  })
}

export function splP(pts, step = 0.13) {
  const c = new T.CatmullRomCurve3(
    pts.map(p => v3(...p)),
    false,
    'centripetal',
  )
  const L = c.getLength(),
    n = Math.ceil(L / step)
  return Array.from({length: n}, (_, i) => {
    const p = c.getPoint((i + 1) / n)
    return [p.x, p.y, p.z]
  })
}
// ---- the circuit centreline --------------------------------------------------------------------------------------------------
// x0 is the loop's entry lane, LD the lateral drift that separates the strands, Z0 the loop's base-line, R its radius
export const X0 = 27.55,
  LD = 0.65,
  Z0 = 47.25,
  R = 0.85,
  YB = 0.92

export function circuit() {
  const P = [],
    U = [],
    seg = {}
  const push = (arr, tag) => {
    if (tag) seg[tag] = [P.length]
    for (const p of arr) {
      P.push(p)
      U.push(null)
    }
    if (tag) seg[tag].push(P.length - 1)
  }
  // merge: the kid lane (0.66) and the adult lane (0.91) join at the loop entry. The main path starts at the loop lead-in.
  P.push([X0, YB, 46.2])
  U.push(null)
  push(lineP([X0, YB, 46.2], [X0, YB, Z0]), 'lead')
  // vertical loop: forward = north, drifting east by LD over the turn; U points to the loop centre
  {
    seg.loop = [P.length]
    const n = Math.ceil((2 * PI * R) / 0.1)
    for (let i = 1; i <= n; i++) {
      const t = (2 * PI * i) / n
      P.push([X0 + (LD * t) / (2 * PI), YB + R * (1 - cos(t)), Z0 + R * sin(t)])
      U.push([0, cos(t), -sin(t)])
    }
    seg.loop.push(P.length - 1)
  }
  // climb out of the loop and round the north-west niche up to the gantry
  push(
    splP([
      [X0 + LD, YB, Z0],
      [28.3, 0.98, 47.95],
      [28.65, 1.14, 48.85],
      [29.05, 1.48, 49.7],
      [29.65, 1.95, 50.5],
      [30.55, 2.5, 51.1],
      [31.7, 2.84, 51.4],
    ]),
    'climb',
  )
  push(lineP([31.7, 2.84, 51.4], [33.6, 3.1, 51.4]), 'gantry')
  push(arcP(33.6, 50.2, 1.2, PI / 2, 0, 3.1, 3.08), 'ne')
  push(lineP([34.8, 3.08, 50.2], [34.8, 2.8, 44.2]), 'east')
  push(arcP(33.6, 44.2, 1.2, 0, -PI / 2, 2.8, 2.82), 'se')
  push(lineP([33.6, 2.82, 43.0], [27.2, 2.86, 43.0]), 'south')
  push(arcP(27.2, 43.9, 0.9, -PI / 2, -PI, 2.86, 2.84), 'sw')
  push(
    [...lineP([26.3, 2.84, 43.9], [26.3, 0.64, 49.6], 0.16),...splP([[26.3, 0.64, 49.6], [26.32, 0.57, 49.9], [26.53, 0.55, 50.28]])],
    'dive',
  )
  return {P, U, seg}
}
