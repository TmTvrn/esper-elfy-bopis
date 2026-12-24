// Shared low-poly sculptural helpers for the try-it creatures.
// Keeps clean flat color borders on edges, outward-verified normals, socketed alien eyes
// readable at 4 m, distinct feet/hands, and tight triangle budgets (every stand <= 3,200 tris total).
import {shaded, sunlit, PI, sin, cos} from '../core/prop-kit.mjs'

export const INK = '#2b2740'
export const CREAM = '#fff1cc'
export const WHITE = '#fff8ee'
export const WOOD = '#9a6a45'

export const ball = (b, r, x, y, z, c, o = {}) => b.ball(r, x, y, z, {c, detail: o.detail ?? (r > 0.16 ? 1 : 0), ...o})
export const disc = (b, r, h, x, y, z, c, o = {}) => b.cyl(r, h, x, y, z, {c, n: o.n || 8, ...o})
export const rod = (b, pts, r, c, n = 5, o = {}) =>
  b.bar(pts, r, {c, n, seg: o.seg || Math.max(2, (pts.length - 1) * 2), ...o})
export const lathe = (b, prof, c, x = 0, y = 0, z = 0, o = {}) => b.lathe(prof, x, y, z, {c, n: o.n || 9, ...o})

// Emit a single triangle with verified outward normal relative to interior point `center`.
// Coordinates are in prop-kit model space (z negated inside b.tri).
export function triOut(b, p0, p1, p2, center, o = {}) {
  const ax = p0[0], ay = p0[1], az = -p0[2]
  const bx = p1[0], by = p1[1], bz = -p1[2]
  const cx = p2[0], cy = p2[1], cz = -p2[2]
  const ux = bx - ax, uy = by - ay, uz = bz - az
  const vx = cx - ax, vy = cy - ay, vz = cz - az
  const nx = uy * vz - uz * vy
  const ny = uz * vx - ux * vz
  const nz = ux * vy - uy * vx
  const mx = (ax + bx + cx) / 3 - center[0]
  const my = (ay + by + cy) / 3 - center[1]
  const mz = (az + bz + cz) / 3 - -center[2]
  if (nx * mx + ny * my + nz * mz >= 0) b.tri(p0, p1, p2, o)
  else b.tri(p0, p2, p1, o)
}

export function quadOut(b, p0, p1, p2, p3, center, o = {}) {
  triOut(b, p0, p1, p2, center, o)
  triOut(b, p0, p2, p3, center, o)
}

// Closed faceted loft along a stack of elliptical/shaped cross-section rings.
// Each ring: {y, x=0, z=0, rx, rz=rx, c?, twist=0, pinchFront=1, pinchBack=1}
// Color borders lie cleanly on ring edges.
export function loft(b, rings, {n = 8, c = CREAM, capBottom = true, capTop = true, rot = 0} = {}) {
  const pts = rings.map(r => {
    const cx = r.x || 0, cy = r.y, cz = r.z || 0
    const rx = r.rx, rz = r.rz ?? r.rx
    const tw = (r.twist || 0) + rot
    const pf = r.pinchFront ?? 1, pb = r.pinchBack ?? 1
    const ring = []
    for (let i = 0; i < n; i++) {
      const a = tw + (i * PI * 2) / n
      const ca = cos(a), sa = sin(a)
      const zScale = sa < 0 ? pf : pb
      ring.push([cx + rx * ca, cy, cz + rz * sa * zScale])
    }
    return ring
  })
  const midCenter = (i0, i1) => [
    ((rings[i0].x || 0) + (rings[i1].x || 0)) * 0.5,
    (rings[i0].y + rings[i1].y) * 0.5,
    ((rings[i0].z || 0) + (rings[i1].z || 0)) * 0.5,
  ]
  for (let k = 0; k < rings.length - 1; k++) {
    const A = pts[k], B = pts[k + 1]
    const ctr = midCenter(k, k + 1)
    const col = rings[k].band || rings[k + 1].c || rings[k].c || c
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      quadOut(b, A[i], A[j], B[j], B[i], ctr, {c: col})
    }
  }
  if (capBottom && rings.length > 1) {
    const r0 = rings[0], R = pts[0]
    const capC = [r0.x || 0, r0.y, r0.z || 0]
    const inside = [r0.x || 0, r0.y + 0.05, r0.z || 0]
    const col = r0.cap || r0.c || c
    for (let i = 0; i < n; i++) triOut(b, capC, R[i], R[(i + 1) % n], inside, {c: col})
  }
  if (capTop && rings.length > 1) {
    const r1 = rings.at(-1), R = pts.at(-1)
    const capC = [r1.x || 0, r1.y, r1.z || 0]
    const inside = [r1.x || 0, r1.y - 0.05, r1.z || 0]
    const col = r1.cap || r1.c || c
    for (let i = 0; i < n; i++) triOut(b, capC, R[i], R[(i + 1) % n], inside, {c: col})
  }
}

// Expressive socketed alien eye (~110 tris, crisp at 4 m):
// recessed socket bezel, faceted eyeball, sculpted upper/lower lids, angled brow, dark pupil, glowing glint.
export function socketEye(
  b,
  x,
  y,
  z,
  r,
  {
    side = 0,
    socket = INK,
    lid = null,
    brow = null,
    iris = null,
    mood = 'happy', // happy | curious | sleepy | cross | proud | calm | wide
    ry = 0,
    rx = 0,
    glasses = null,
  } = {},
) {
  const s = side || 1
  const lidColor = lid || shaded(socket, 0.15)
  const browColor = brow || shaded(lidColor, 0.25)
  b.at(x, y, z, ry, () => {
    // Dark recessed socket bezel (n=7 -> 28 tris)
    b.cyl(r * 1.18, r * 0.42, 0, 0, r * 0.12, {c: socket, rx: PI / 2 + rx, n: 7})
    // Eyeball seated in socket (detail:0 = 20 tris, crisp low-poly facets)
    b.ball(r, 0, 0, -r * 0.08, {c: WHITE, detail: 0, s: [1, 1, 0.72], rx})
    if (iris && mood !== 'calm') {
      b.cyl(r * 0.62, r * 0.16, 0, -r * 0.02, -r * 0.62, {c: iris, rx: PI / 2 + rx, n: 6})
    }
    if (mood === 'calm') {
      b.ball(r * 1.07, 0, r * 0.14, -r * 0.1, {c: lidColor, detail: 0, s: [1.05, 0.85, 0.82]})
      b.box(r * 1.45, r * 0.2, r * 0.24, 0, -r * 0.18, -r * 0.78, {c: INK, rz: side * 0.12})
    } else {
      const py = mood === 'sleepy' ? -r * 0.16 : -r * 0.03
      // Crisp dark pupil (n=6 -> 24 tris) + single glowing octahedral glint (8 tris)
      b.cyl(r * 0.48, r * 0.16, 0, py, -r * 0.68, {c: INK, rx: PI / 2 + rx, n: 6})
      b.ball(r * 0.2, r * 0.2, py + r * 0.2, -r * 0.84, {c: WHITE, gem: true, glow: true})
      // Sculpted upper eyelid hood (12 tris)
      const lidDrop =
        mood === 'sleepy' ? 0.24 : mood === 'cross' ? 0.34 : mood === 'proud' ? 0.36 : mood === 'wide' ? 0.62 : 0.48
      const lidTilt =
        mood === 'cross' ? -s * 0.36 : mood === 'curious' ? s * 0.14 : mood === 'proud' ? -s * 0.12 : 0
      b.box(r * 2.1, r * 0.68, r * 1.25, 0, r * lidDrop, -r * 0.12, {c: lidColor, rz: lidTilt, rx: rx + 0.12})
      if (mood === 'sleepy') {
        b.box(r * 1.65, r * 0.14, r * 0.22, 0, r * 0.04, -r * 0.82, {c: INK})
      }
      // Subtle lower cheek-lid rim (12 tris)
      b.box(r * 1.8, r * 0.28, r * 0.98, 0, -r * 0.76, -r * 0.06, {c: lidColor})
    }
    // Expressive brow ridge readable at 4 m (12 tris)
    const browY = mood === 'cross' ? r * 0.94 : mood === 'curious' ? r * 1.12 : r * 1.04
    const browRz =
      mood === 'cross'
        ? -s * 0.44
        : mood === 'happy'
          ? s * 0.16
          : mood === 'curious'
            ? s * 0.26
            : mood === 'sleepy'
              ? -s * 0.14
              : mood === 'proud'
                ? -s * 0.18
                : 0
    b.box(r * 2.1, r * 0.32, r * 0.52, 0, browY, -r * 0.48, {c: browColor, rz: browRz})
    if (glasses) {
      b.ring(r * 1.24, r * 0.16, 0, 0, -r * 0.52, {c: glasses, n: 8, m: 3})
    }
  })
}

export function eyePair(b, dx, y, z, r, opts = {}) {
  socketEye(b, -dx, y, z, r, {...opts, side: -1, ry: opts.ry ? -opts.ry : 0})
  socketEye(b, dx, y, z, r, {...opts, side: 1, ry: opts.ry || 0})
}

export function stalkEye(b, pts, r, {c, collar, lid, brow, mood = 'happy', side = 0, iris = null} = {}) {
  const tip = pts.at(-1)
  rod(b, pts, t => r * (0.58 - 0.18 * t), c, 5, {seg: Math.max(3, (pts.length - 1) * 2)})
  if (collar) b.ring(r * 0.65, r * 0.18, pts[0][0], pts[0][1], pts[0][2], {c: collar, rx: PI / 2, n: 8, m: 3})
  b.ball(r * 1.32, tip[0], tip[1], tip[2] + r * 0.22, {c: lid || c, detail: 0, s: [1.05, 1.02, 1.1]})
  socketEye(b, tip[0], tip[1], tip[2] - r * 0.25, r, {
    side,
    socket: shaded(c, 0.45),
    lid: lid || c,
    brow: brow || shaded(c, 0.3),
    iris,
    mood,
  })
}

// Expressive low-poly alien mouths (~40-85 tris): open, grin, smile, o, yawn, frown
export function mouth(b, x, y, z, w, h, {kind = 'smile', lip, teeth = 0, tongue = null} = {}) {
  const lipC = lip || '#6b3350'
  if (kind === 'open' || kind === 'grin') {
    b.box(w, h, 0.055, x, y, z + 0.01, {c: INK})
    b.box(w * 1.12, h * 0.28, 0.05, x, y + h * 0.52, z - 0.005, {c: lipC})
    b.box(w * 1.06, h * 0.28, 0.05, x, y - h * 0.52, z - 0.005, {c: lipC})
    if (teeth > 0) {
      const tw = (w * 0.72) / teeth
      for (let i = 0; i < teeth; i++) {
        const tx = x - w * 0.36 + tw * (i + 0.5)
        b.box(tw * 0.78, h * 0.34, 0.024, tx, y + h * 0.25, z - 0.025, {c: WHITE})
        if (kind === 'open' && i % 2 === 0) b.box(tw * 0.72, h * 0.26, 0.022, tx, y - h * 0.28, z - 0.022, {c: CREAM})
      }
    }
    if (tongue) b.ball(Math.min(w, h) * 0.34, x, y - h * 0.22, z - 0.02, {c: tongue, detail: 0, s: [1.3, 0.6, 0.7]})
  } else if (kind === 'o' || kind === 'yawn') {
    const r = Math.max(w, h) * 0.5
    b.cyl(r * 0.85, 0.05, x, y, z + 0.01, {c: INK, rx: PI / 2, n: 8})
    b.ring(r, r * 0.28, x, y, z - 0.01, {c: lipC, n: 8, m: 3})
    if (tongue) b.ball(r * 0.45, x, y - r * 0.32, z - 0.015, {c: tongue, detail: 0, s: [1.1, 0.55, 0.7]})
  } else if (kind === 'frown') {
    b.box(w * 0.58, h * 0.65, 0.032, x - w * 0.24, y - h * 0.15, z, {c: INK, rz: 0.28})
    b.box(w * 0.58, h * 0.65, 0.032, x + w * 0.24, y - h * 0.15, z, {c: INK, rz: -0.28})
    if (teeth > 0) {
      for (let i = 0; i < teeth; i++) {
        const tx = x - w * 0.28 + (w * 0.56 * i) / Math.max(1, teeth - 1)
        b.box(0.024, h * 0.55, 0.025, tx, y - h * 0.05, z - 0.012, {c: WHITE})
      }
    }
  } else {
    b.box(w * 0.48, h, 0.028, x, y - h * 0.4, z, {c: INK})
    b.box(w * 0.36, h * 0.85, 0.026, x - w * 0.34, y + h * 0.12, z + 0.008, {c: INK, rz: -0.45})
    b.box(w * 0.36, h * 0.85, 0.026, x + w * 0.34, y + h * 0.12, z + 0.008, {c: INK, rz: 0.45})
  }
}

// Sculpted low-poly alien hand / mitten / claw / inky fingers (~36-64 tris).
export function hand(b, x, y, z, {c, cuff, side = 1, kind = 'mitten', s = 1} = {}) {
  const k = s
  if (cuff) b.cyl(0.044 * k, 0.038 * k, x, y + 0.01 * k, z + 0.04 * k, {c: cuff, rx: PI / 2, n: 6})
  if (kind === 'claw') {
    b.box(0.08 * k, 0.062 * k, 0.075 * k, x, y, z, {c})
    for (const dx of [-0.028, 0, 0.028])
      b.cyl(0.014 * k, 0.045 * k, x + dx * k, y - 0.01 * k, z - 0.045 * k, {c: CREAM, r2: 0.003, rx: PI / 2, n: 5})
  } else if (kind === 'inky') {
    b.box(0.09 * k, 0.065 * k, 0.072 * k, x, y, z + 0.01 * k, {c})
    for (const dx of [-0.032, 0, 0.032])
      b.box(0.022 * k, 0.026 * k, 0.055 * k, x + dx * k, y - 0.005 * k, z - 0.035 * k, {c: INK})
  } else {
    b.chamfer(0.085 * k, 0.072 * k, 0.072 * k, x, y, z + 0.005 * k, {c, r: 0.02 * k})
    b.ball(0.028 * k, x - side * 0.042 * k, y + 0.022 * k, z - 0.025 * k, {c: sunlit(c, 0.12), gem: true})
  }
}

// Sculpted low-poly alien feet (~48-80 tris each).
export function alienFoot(b, x, y, z, {c, sole = INK, trim = null, kind = 'boot', side = 1, ry = 0, s = 1} = {}) {
  const k = s
  b.at(x, y, z, ry, () => {
    if (kind === 'boot') {
      b.box(0.13 * k, 0.04 * k, 0.22 * k, 0, 0.022 * k, -0.02 * k, {c: sole})
      b.chamfer(0.12 * k, 0.085 * k, 0.19 * k, 0, 0.075 * k, -0.015 * k, {c, r: 0.026 * k, top: [0.82, 0.78]})
      b.cyl(0.058 * k, 0.06 * k, 0, 0.125 * k, 0.02 * k, {c: trim || sunlit(c, 0.15), n: 7})
    } else if (kind === 'curl') {
      b.box(0.11 * k, 0.042 * k, 0.18 * k, 0, 0.024 * k, -0.01 * k, {c: sole})
      b.box(0.105 * k, 0.068 * k, 0.16 * k, 0, 0.066 * k, -0.01 * k, {c})
      rod(b, [[0, 0.05 * k, -0.07 * k], [0, 0.085 * k, -0.14 * k], [0, 0.14 * k, -0.13 * k]], 0.024 * k, c, 5, {seg: 4})
      if (trim) b.ball(0.026 * k, 0, 0.15 * k, -0.13 * k, {c: trim, gem: true})
    } else if (kind === 'claw') {
      b.box(0.135 * k, 0.058 * k, 0.125 * k, 0, 0.032 * k, 0, {c})
      for (const a of [-0.55, 0, 0.55]) {
        const tx = sin(a) * 0.095 * k, tz = -cos(a) * 0.095 * k
        b.box(0.046 * k, 0.042 * k, 0.085 * k, tx, 0.024 * k, tz, {c: trim || sole, ry: -a})
      }
    } else if (kind === 'clog') {
      b.box(0.14 * k, 0.055 * k, 0.21 * k, 0, 0.03 * k, -0.02 * k, {c: sole})
      b.chamfer(0.125 * k, 0.06 * k, 0.16 * k, 0, 0.075 * k, 0, {c, r: 0.02 * k})
    } else if (kind === 'pad') {
      b.chamfer(0.135 * k, 0.052 * k, 0.16 * k, 0, 0.03 * k, -0.01 * k, {c, r: 0.02 * k, top: [0.85, 0.85]})
      for (const sx of [-1, 1])
        b.box(0.056 * k, 0.042 * k, 0.072 * k, sx * 0.048 * k, 0.024 * k, -0.09 * k, {c: trim || sunlit(c, 0.15)})
    } else {
      b.box(0.14 * k, 0.052 * k, 0.22 * k, 0, 0.03 * k, 0, {c: sole})
      b.box(0.11 * k, 0.068 * k, 0.15 * k, 0, 0.074 * k, 0, {c})
      if (trim) disc(b, 0.035 * k, 0.15 * k, 0, 0.045 * k, 0, trim, {rz: PI / 2, n: 6})
    }
  })
}

export function star(b, n, r, x, y, z, c, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = PI / 2 + (i * PI * 2) / n
    const w = PI / n
    b.slab(
      [[0, 0], [r * 0.45 * cos(a - w), r * 0.45 * sin(a - w)], [r * cos(a), r * sin(a)], [r * 0.45 * cos(a + w), r * 0.45 * sin(a + w)]],
      0.026,
      x,
      y,
      z,
      {c, ...o},
    )
  }
}

// Articulated limb connecting shoulder -> elbow -> wrist with crisp mitred or low-seg joints.
export function arm(b, pts, r, c, {cuff = null, rEnd = null, n = 5} = {}) {
  const r1 = rEnd ?? r * 0.82
  b.bar(pts, t => r + (r1 - r) * t, {c, n, smooth: false})
  if (cuff) {
    const p0 = pts[0], pe = pts.at(-1)
    b.ball(r * 1.15, p0[0], p0[1], p0[2], {c: cuff, detail: 0})
    b.ball(r1 * 1.15, pe[0], pe[1], pe[2], {c: cuff, detail: 0})
  }
}
