// Small builder shapes (chamfered box, rod, tub, wheel, carton) and the fixed colors of everyday fittings.
import {PI, cos, tau, sin} from './prop-kit.mjs'

// ---------- shared colours
export const BODY = '#e9e1d0',
  BODY2 = '#c9bfae',
  BASE = '#342d44',
  DARK = '#1c1826',
  STEEL = '#b7bfc7',
  STEEL2 = '#77818e'
export const WATER = '#39d8e6',
  RED = '#d2363c',
  RED2 = '#8f1f2b',
  GREEN = '#2f9d5d',
  WHITE = '#f7f5ee'
export const CARD = '#c79a66',
  CARD2 = '#a87c4e',
  TAPE = '#e8d3a6',
  WOOD = '#c4935c',
  WOOD2 = '#8a6440'

// ---------- small builders (all in park coordinates)
// Box with all twelve edges chamfered, 44 triangles. top:[sx,sz] tapers the upper face.
// A chamfer on anything 8 cm thin cannot be seen from a few steps, so those stay 12-triangle boxes.
export function chamferBox(b, w, h, d, x, y, z, c, o = {}) {
  if (!o.top && Math.min(w, h, d) <= 0.08) return box(b, w, h, d, x, y, z, c, {rx: o.rx, ry: o.ry, rz: o.rz})
  b.chamfer(w, h, d, x, y, z, {...o, c})
}
export const box = (b, w, h, d, x, y, z, c, o = {}) => b.box(w, h, d, x, y, z, {c, ...o})
export const rod = (b, a, d, r, c, n = 5) => b.bar([a, d], r, {c, n, smooth: false, seg: 1})
export const run = (b, pts, r, c, n = 5) => {
  for (let i = 1; i < pts.length; i++) rod(b, pts[i - 1], pts[i], r, c, n)
}
export const disc = (b, r, t, x, y, z, c, o = {}) => b.cyl(r, t, x, y, z, {c, rx: PI / 2, n: o.n || 12, ...o})
// flat plate facing south: a quad just in front of a surface (2 triangles)
export const face = (b, w, h, x, y, z, c, o = {}) =>
  b.tri(
    [x - w / 2, y - h / 2, z],
    [x + w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z],
    [x - w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z],
    [x - w / 2, y + h / 2, z],
    {c, ...o},
  )
export const quad = (b, p, q, r, s, c, o = {}) => b.tri(p, q, r, p, r, s, {c, ...o})
// flat shape facing south from [x,y] points (convex or star about its centre)
export const fan = (b, pts, x, y, z, c, o = {}) => {
  const v = [],
    cx = pts.reduce((n, p) => n + p[0], 0) / pts.length,
    cy = pts.reduce((n, p) => n + p[1], 0) / pts.length
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length]
    const a = [x + cx, y + cy, z],
      m = [x + p[0], y + p[1], z],
      n = [x + q[0], y + q[1], z]
    const ccw = (p[0] - cx) * (q[1] - cy) - (p[1] - cy) * (q[0] - cx) > 0
    v.push(a, ...(ccw ? [m, n] : [n, m]))
  })
  b.tri(...v, {c, ...o})
}
// the same plate facing north, for the backs
export const rear = (b, w, h, x, y, z, c) =>
  b.tri(
    [x - w / 2, y - h / 2, z],
    [x + w / 2, y + h / 2, z],
    [x + w / 2, y - h / 2, z],
    [x - w / 2, y - h / 2, z],
    [x - w / 2, y + h / 2, z],
    [x + w / 2, y + h / 2, z],
    {c},
  )
export const ngon = (n, r, a0 = 0) => Array.from({length: n}, (_, i) => [r * cos(a0 + (i * tau) / n), r * sin(a0 + (i * tau) / n)])
export const star = (n, R, r) =>
  Array.from({length: n * 2}, (_, i) => {
    const a = PI / 2 + (i * PI) / n,
      q = i & 1 ? r : R
    return [q * cos(a), q * sin(a)]
  })
export const wheel = (b, x, z, r = 0.07, w = 0.05) => {
  b.cyl(r, w, x, r, z, {c: DARK, rz: PI / 2, n: 8})
  b.cyl(r * 0.45, w + 0.012, x, r, z, {c: STEEL, rz: PI / 2, n: 6})
}
// swivel caster: wheel, two fork cheeks and a top plate; top of plate at y=h
export const caster = (b, x, z, r = 0.065, h = 0.17) => {
  wheel(b, x, z, r, 0.045)
  for (const s of [-1, 1]) box(b, 0.012, h - r, 0.05, x + s * 0.032, (h + r) / 2, z, STEEL2)
  box(b, 0.09, 0.025, 0.09, x, h - 0.012, z, STEEL2)
}

// Open tub: tapered walls with real thickness, rim on top, floor inside.
export function tub(b, x, y, z, w0, d0, w1, d1, h, c, inner, rim, t = 0.022) {
  const R = (w, d, yy) => [[x - w / 2, yy, z - d / 2], [x + w / 2, yy, z - d / 2], [x + w / 2, yy, z + d / 2], [x - w / 2, yy, z + d / 2]]
  const o0 = R(w0, d0, y),
    o1 = R(w1, d1, y + h),
    i0 = R(w0 - 2 * t, d0 - 2 * t, y + t),
    i1 = R(w1 - 2 * t, d1 - 2 * t, y + h)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    quad(b, o0[i], o0[j], o1[j], o1[i], c)
    quad(b, i0[j], i0[i], i1[i], i1[j], inner)
    quad(b, o1[i], o1[j], i1[j], i1[i], rim)
  }
  quad(b, i0[0], i0[1], i0[2], i0[3], inner)
  quad(b, o0[1], o0[0], o0[3], o0[2], c)
}
// rectangular rim of four bars
export const rimRect = (b, w, d, x, y, z, r, c, n = 4) =>
  run(
    b,
    [[x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2], [x - w / 2, y, z - d / 2]],
    r,
    c,
    n,
  )

export function carton(b, w, h, d, x, y, z, o = {}) {
  b.at(x, y, z, o.ry || 0, () => {
    chamferBox(b, w, h, d, 0, h / 2, 0, o.c || CARD, {r: 0.012})
    // tape over the top and down the front, and a label
    box(b, w * 0.16, 0.006, d * 1.005, 0, h, 0, TAPE)
    face(b, w * 0.16, h * 0.28, 0, h * 0.86, -d / 2 - 0.003, TAPE)
    if (o.label !== false) face(b, w * 0.34, h * 0.24, -w * 0.2, h * 0.36, -d / 2 - 0.003, WHITE)
  })
}
