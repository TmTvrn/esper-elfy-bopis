// Shared low-poly sculpting helpers, palette, and anatomical parts (eyes, mittens, boots, scarves)
// for the park's seven guest peoples and crew uniforms.
import * as T from 'three'
import {PI, tau, sin, cos} from '../core/prop-kit.mjs'

export const V3 = (x, y, f) => new T.Vector3(x, y, f)

// Pure-gray cloth tones take the guest coat tint (r === g === b).
// Every other colour MUST stay non-gray so person() leaves it untinted.
export const PAL = {
  CLOTH: '#f2f2f2',
  FOLD: '#d8d8d8',
  UNDER: '#a8a8a8',
  DEEP: '#7e7e7e',

  INK: '#1c0f30',
  BOOT: '#33213f',
  SOLE: '#21152b',
  TOECAP: '#473157',
  GLINT: '#fffdf4',
  GOLD: '#f2bb4c',
  GOLDD: '#c98e2c',
  BRONZE: '#9a5f2e',
  LEATHER: '#6d4124',

  MIST: '#a9cbe0',
  MISTL: '#c8e2f2',
  MISTD: '#7fa3bf',
  MISTU: '#4d6a8c',
  MISTDARK: '#2d425e',
  ORANGE: '#ff8a32',
  ORANGED: '#d6641b',
  CREAM: '#fff1cc',
  STEEL: '#6b7a8c',
  STEELD: '#445060',
  GLOVE: '#ff9638',
  GLOVED: '#d96c1c',
}

/** Low-poly builder in figure space: +x right (viewer's right), +y up, +z (+f) forward toward face. */
export function sculptor(b, low = false) {
  let M = new T.Matrix4(),
    count = 0
  const list = []
  const tag = (info, fn) => {
    const from = count
    fn()
    list.push({...info, from, to: count})
  }
  const tri = (p, q, r, c) => {
    count++
    const P = [p, q, r].map(v => {
      const a = v.clone().applyMatrix4(M)
      return [a.x, a.y, -a.z]
    })
    b.tri(...P, {c})
  }
  const quad = (p, q, r, s, c) => {
    tri(p, q, r, c)
    tri(p, r, s, c)
  }
  // Triangle guaranteed to face along `out`.
  const face = (a, b2, c, col, out) => {
    const n = b2.clone().sub(a).cross(c.clone().sub(a))
    if (n.dot(out) < 0) tri(a, c, b2, col)
    else tri(a, b2, c, col)
  }
  const faceQuad = (a, b2, c, d, col, out) => {
    face(a, b2, c, col, out)
    face(a, c, d, col, out)
  }
  const within = (m, fn) => {
    const old = M
    M = old.clone().multiply(m)
    fn()
    M = old
  }
  // Rotate about a pivot (pitch > 0 tips the top forward) and shift.
  const pose = (pivot, pitch, yaw, shift, fn) =>
    within(
      new T.Matrix4()
        .makeTranslation(pivot.x + shift.x, pivot.y + shift.y, pivot.z + shift.z)
        .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, yaw, 0, 'YXZ')))
        .multiply(new T.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z)),
      fn,
    )
  // Stacked rings {y, rx, rz, f, x}; vertex 0 sits half a step right of front (+z), so face n-1 faces straight ahead.
  function loft(rows, n, color, caps = [false, false]) {
    const R = rows.map(o =>
      Array.from({length: n}, (_, j) => {
        const a = ((j + 0.5) * tau) / n
        return V3((o.x || 0) + o.rx * sin(a), o.y, (o.f || 0) + (o.rz ?? o.rx) * cos(a))
      }),
    )
    for (let i = 1; i < R.length; i++)
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n,
          c = typeof color === 'function' ? color(i - 1, j, n) : color,
          [p, q, r, s] = [R[i - 1][j], R[i - 1][k], R[i][k], R[i][j]]
        if (c === null) continue
        if (p.distanceTo(q) < 1e-5) tri(p, r, s, c)
        else if (r.distanceTo(s) < 1e-5) tri(p, q, s, c)
        else quad(p, q, r, s, c)
      }
    const end = (i, up) => {
      const o = rows[i],
        m = V3(o.x || 0, o.y, o.f || 0),
        c = typeof color === 'function' ? color(Math.max(0, i - 1), 0, n) : color
      if (c === null) return
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n
        up ? tri(R[i][j], R[i][k], m, c) : tri(R[i][k], R[i][j], m, c)
      }
    }
    if (caps[0]) end(0, false)
    if (caps[1]) end(rows.length - 1, true)
  }
  // Swept section along points. radius: number or [across, upright]; 0 closes to a point.
  function tube(pts, radii, n, color, caps = true) {
    const R = pts.map((p, i) => {
      const d = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize()
      const ref = Math.abs(d.y) > 0.93 ? V3(0, 0, 1) : V3(0, 1, 0),
        side = ref.clone().cross(d).normalize(),
        up = d.clone().cross(side)
      const [w, h] = Array.isArray(radii[i]) ? radii[i] : [radii[i], radii[i]]
      return w === 0 && h === 0
        ? null
        : Array.from({length: n}, (_, j) => {
            const a = ((j + 0.5) * tau) / n
            return p.clone().addScaledVector(side, w * cos(a)).addScaledVector(up, h * sin(a))
          })
    })
    for (let i = 1; i < pts.length; i++) {
      const A = R[i - 1],
        B = R[i]
      for (let j = 0; j < n; j++) {
        const c = typeof color === 'function' ? color(i - 1, j, n) : color
        if (c === null) continue
        const k = (j + 1) % n
        if (A && B) quad(A[j], A[k], B[k], B[j], c)
        else if (A) tri(A[j], A[k], pts[i], c)
        else if (B) tri(pts[i - 1], B[k], B[j], c)
      }
    }
    const cap0 = Array.isArray(caps) ? caps[0] : caps,
      cap1 = Array.isArray(caps) ? caps[1] : caps
    for (const [i, flip, on] of [
      [0, true, cap0],
      [pts.length - 1, false, cap1],
    ])
      if (on && R[i]) {
        const c = typeof color === 'function' ? color(Math.max(0, i - 1), 0, n) : color
        if (c === null) continue
        for (let j = 1; j < n - 1; j++)
          flip ? tri(R[i][0], R[i][j + 1], R[i][j], c) : tri(R[i][0], R[i][j], R[i][j + 1], c)
      }
  }
  // Connect explicit rings of Vector3 points (each ring length n), optional bottom/top caps and optional inside wall.
  function rings(listR, color, {closed = true, caps = [false, false], inside = null} = {}) {
    for (let i = 1; i < listR.length; i++) {
      const A = listR[i - 1],
        B = listR[i],
        n = A.length,
        lim = closed ? n : n - 1
      for (let j = 0; j < lim; j++) {
        const k = (j + 1) % n,
          c = typeof color === 'function' ? color(i - 1, j, n) : color
        if (c === null) continue
        quad(A[j], A[k], B[k], B[j], c)
        if (inside) {
          const ic = typeof inside === 'function' ? inside(i - 1, j, n) : inside
          if (ic !== null) quad(A[j], B[j], B[k], A[k], ic)
        }
      }
    }
    const cap = (R, up, idx) => {
      const n = R.length
      const c = typeof color === 'function' ? color(idx, 0, n) : color
      if (c === null) return
      for (let j = 1; j < n - 1; j++) up ? tri(R[0], R[j], R[j + 1], c) : tri(R[0], R[j + 1], R[j], c)
    }
    if (closed && caps[0]) cap(listR[0], false, 0)
    if (closed && caps[1]) cap(listR[listR.length - 1], true, listR.length - 2)
  }
  // Ellipsoid of `rings` middle rings and two poles.
  function blob(C, [a, h, d], n, midRings, color) {
    const rows = []
    for (let i = 0; i <= midRings + 1; i++) {
      const t = -PI / 2 + (PI * i) / (midRings + 1),
        s = i === 0 || i === midRings + 1 ? 0 : cos(t)
      rows.push({x: C.x, f: C.z, y: C.y + h * sin(t), rx: a * s, rz: d * s})
    }
    loft(rows, n, color)
  }
  // Closed box aligned to local axes around centre C with half-extents (hx, hy, hz).
  function box(C, [hx, hy, hz], col, topCol = col, sideCol = col, botCol = sideCol) {
    const P = (sx, sy, sz) => V3(C.x + sx * hx, C.y + sy * hy, C.z + sz * hz)
    quad(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), col)
    quad(P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), col)
    quad(P(1, -1, 1), P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), sideCol)
    quad(P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), sideCol)
    quad(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), topCol)
    quad(P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), botCol)
  }
  // Flat disc or dome facing N: rim sunk by `back`, centre raised by `out`.
  function disc(C, N, rx, ry, out, back, seg, c, turn = 0) {
    const u = V3(0, 1, 0).cross(N).normalize(),
      v = N.clone().cross(u),
      m = C.clone().addScaledVector(N, out)
    const P = Array.from({length: seg}, (_, j) => {
      const a = turn + (j * tau) / seg
      return C.clone().addScaledVector(u, rx * cos(a)).addScaledVector(v, ry * sin(a)).addScaledVector(N, -back)
    })
    for (let j = 0; j < seg; j++) tri(P[j], P[(j + 1) % seg], m, c)
  }
  return {tri, quad, face, faceQuad, loft, tube, rings, blob, box, disc, pose, within, tag, list, low}
}

/** Point and outward normal on an ellipsoid head in the direction given by yaw and pitch from straight ahead (+z). */
export function onHead(C, r, yaw, pitch) {
  const d = V3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)),
    t = 1 / Math.hypot(d.x / r[0], d.y / r[1], d.z / r[2]),
    p = d.multiplyScalar(t)
  const N = V3(p.x / r[0] ** 2, p.y / r[1] ** 2, p.z / r[2] ** 2).normalize()
  return [p.add(C), N]
}

/** Big bright eye readable at 4 m: dark rim, coloured iris, pupil, single glint, and expressive brow. */
export function eye(S, p, N, r, iris, brow, side, child, bar) {
  const u = V3(0, 1, 0).cross(N).normalize(),
    v = N.clone().cross(u)
  const at = (o, dx, dy, out) => o.clone().addScaledVector(u, dx).addScaledVector(v, dy).addScaledVector(N, out)
  const rimSeg = 8,
    pupSeg = 6
  S.disc(at(p, 0, 0, 0.006), N, r * 1.24, r * 1.32, 0.006, 0.022, rimSeg, PAL.INK, PI / 8)
  S.disc(at(p, 0, 0, 0.015), N, r * 1.02, r * 1.08, 0.014, 0, rimSeg, iris, PI / 8)
  if (bar) S.disc(at(p, 0, -r * 0.03, 0.032), N, r * 0.86, r * 0.34, 0.004, 0, pupSeg, PAL.INK, 0)
  else S.disc(at(p, -side * r * 0.12, -r * 0.04, 0.032), N, r * 0.56, r * 0.72, 0.004, 0, pupSeg, PAL.INK, PI / 2)
  const g = at(p, r * 0.24, r * 0.3, 0.042)
  S.tri(at(g, -r * 0.24, 0, 0), at(g, r * 0.07, -r * 0.24, 0), at(g, r * 0.22, r * 0.22, 0), PAL.GLINT)
  if (brow) {
    const y = r * (child ? 1.66 : 1.58),
      w = r * 1.12,
      t = r * 0.36
    const a = at(p, -w, y - (side < 0 ? r * 0.26 : 0), 0.01),
      m = at(p, 0, y + r * 0.22, 0.032),
      c = at(p, w, y - (side > 0 ? r * 0.26 : 0), 0.01)
    S.quad(a, m, at(m, 0, t, -0.006), at(a, 0, t * 0.62, -0.008), brow)
    S.quad(m, c, at(c, 0, t * 0.62, -0.008), at(m, 0, t, -0.006), brow)
  }
}

/** Crisp mouth that reads at 4 m and is detected by shift/guests/face.mjs via INK color. */
export function smile(S, p, N, w, c = PAL.INK) {
  const u = V3(0, 1, 0).cross(N).normalize(),
    v = N.clone().cross(u),
    P = (x, y, o = 0.012) => p.clone().addScaledVector(u, x).addScaledVector(v, y).addScaledVector(N, o)
  const L = P(-w, w * 0.34, 0.01),
    R = P(w, w * 0.34, 0.01),
    B = P(0, -w * 0.44, 0.022),
    T1 = P(0, -w * 0.02, 0.024)
  S.tri(L, B, T1, c)
  S.tri(B, R, T1, c)
}

/**
 * Sculpted low-poly boot/shoe with a distinct flat dark sole, rounded toe cap, heel counter, and ankle cuff.
 * Stands flush on y when y = 0. (~36 tris adult, ~28 tris child)
 */
export function shoe(S, x, y, fz, w, l, trimCol, tilt = 0, bootCol = PAL.BOOT, ch = false) {
  const soleH = 0.024 * l,
    heelH = w * 1.15,
    cuffH = w * 1.68
  // Clockwise from top starting at front-right (matches sin(a), cos(a) used in rCuff):
  const plan = ch
    ? [
        [w * 0.88, 0.115 * l, 0.56],
        [w * 0.86, -0.075 * l, 0.92],
        [-w * 0.86, -0.075 * l, 0.92],
        [-w * 0.88, 0.115 * l, 0.56],
      ]
    : [
        [w * 0.95, 0.055 * l, 0.7],
        [w * 0.82, -0.08 * l, 0.94],
        [-w * 0.82, -0.08 * l, 0.94],
        [-w * 0.95, 0.055 * l, 0.7],
        [0, 0.145 * l, 0.55],
      ]
  const n = plan.length
  const pt = (px, py, pz) => V3(x + px, y + py + (pz < 0 ? tilt : 0), fz + pz)
  const rSole0 = plan.map(([px, pz]) => pt(px * 0.96, 0, pz * 0.97))
  const rSole1 = plan.map(([px, pz]) => pt(px * 1.04, soleH, pz * 1.02))
  const rUpper = plan.map(([px, pz, hf]) => pt(px * 0.78, soleH + (heelH - soleH) * hf, pz * 0.86))
  const rCuff = Array.from({length: n}, (_, j) => {
    const a = ((j + 0.5) * tau) / n
    return pt(w * 0.8 * sin(a), cuffH, -0.015 * l + w * 0.82 * cos(a))
  })
  const isToe = (j, m) => (ch ? j === m - 1 : j === m - 1 || j === m - 2)
  S.rings(
    [rSole0, rSole1, rUpper, rCuff],
    (i, j, m) => (i === 0 ? PAL.SOLE : i === 2 ? trimCol : isToe(j, m) ? PAL.TOECAP : bootCol),
    {caps: [true, true]},
  )
}

/**
 * Sculpted low-poly mitten with a distinct thumb and finger split. (~24 tris per hand)
 * `wrist` -> `hand` sets reach axis; `side` (-1 left, +1 right) puts thumb on inner/top side.
 * `mode`: 'open' | 'grip' | 'push' | 'wave'
 */
export function mitten(S, wrist, hand, side, r, col, shadeCol, mode = 'open', ch = false) {
  const fwd = hand.clone().sub(wrist)
  const len = fwd.length()
  if (len < 1e-4) fwd.set(0, -1, 0)
  else fwd.divideScalar(len)
  const ref = Math.abs(fwd.y) > 0.92 ? V3(0, 0, 1) : V3(0, 1, 0)
  let across = ref.clone().cross(fwd).normalize()
  if (across.x * side < 0) across.negate()
  const thick = fwd.clone().cross(across).normalize()

  const L = r * (mode === 'wave' ? 2.45 : 2.05)
  const base = hand.clone().addScaledVector(fwd, -r * 0.5)
  const curl = mode === 'grip' ? -0.48 : mode === 'push' ? -0.58 : -0.1
  const tipBend = across
    .clone()
    .multiplyScalar(-side * (mode === 'grip' ? r * 0.55 : 0))
    .addScaledVector(thick, r * curl)

  const mid = base.clone().addScaledVector(fwd, L * 0.52).addScaledVector(tipBend, 0.3)
  const tip = base.clone().addScaledVector(fwd, L).addScaledVector(tipBend, 1.0)

  const n = 4
  const ring = (c, wa, wt) =>
    Array.from({length: n}, (_, j) => {
      const a = ((j + 0.5) * tau) / n
      return c.clone().addScaledVector(across, wa * cos(a)).addScaledVector(thick, wt * sin(a))
    })

  S.rings([ring(base, r * 0.78, r * 0.66), ring(mid, r * 1.0, r * 0.64), ring(tip, r * 0.48, r * 0.26)], (i, j) => (i === 1 && j % 2 ? shadeCol : col), {
    caps: [true, true],
  })

  // Distinct sculpted thumb sprouting from the inner side (-across)
  const thRoot = base.clone().addScaledVector(fwd, L * 0.25).addScaledVector(across, -r * 0.66)
  const thDir = fwd
    .clone()
    .multiplyScalar(mode === 'wave' ? 0.52 : 0.72)
    .addScaledVector(across, mode === 'wave' ? -0.84 : -0.6)
    .addScaledVector(thick, mode === 'grip' ? 0.28 : 0.14)
    .normalize()
  S.tube([thRoot, thRoot.clone().addScaledVector(thDir, r * 1.25)], [r * 0.44, 0], 3, shadeCol, [true, false])

  // Extra fanned finger split for wave pose so greeting hand silhouette reads clearly at 6 m
  if (mode === 'wave') {
    const fDir = fwd.clone().addScaledVector(across, 0.44).normalize()
    const fRoot = mid.clone().addScaledVector(across, r * 0.52)
    S.tube([fRoot, fRoot.clone().addScaledVector(fDir, r * 1.25)], [r * 0.34, 0], 3, col, [true, false])
  }
}

/** Sculpted 3D scarf collar with thickness and a thick folded hanging tail (not a flat ribbon). */
export function scarfWrap(S, neckY, rx, rz, s, col, darkCol, {tail = true, frontZ = rz * 1.15, tailLen = 0.24, ch = false} = {}) {
  const n = ch ? 6 : 8
  S.loft(
    [
      {y: neckY - 0.036 * s, rx: rx * 1.06, rz: rz * 1.02},
      {y: neckY + 0.018 * s, rx: rx * 1.28, rz: rz * 1.2, f: 0.01 * s},
      {y: neckY + 0.072 * s, rx: rx * 0.84, rz: rz * 0.8, f: 0.004 * s},
    ],
    n,
    (i, j) => ((i + j) % 2 ? col : darkCol),
    [false, false],
  )
  if (tail) {
    const p0 = V3(-0.04 * s, neckY - 0.01 * s, rz * 1.14),
      p2 = V3(-0.055 * s, neckY - tailLen * s, frontZ + 0.02 * s)
    S.tube([p0, p2], [[0.048 * s, 0.018 * s], [0.044 * s, 0.012 * s]], 4, col, true)
  }
}
