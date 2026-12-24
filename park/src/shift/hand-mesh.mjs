// Continuous low-poly gloved Finback crew hands: sculpted palm with thumb base and knuckles,
// three thick two-bend fingers and thumb with soft pale tips, plus a thick seamed cuff,
// wrist sleeve folds and a closed domed sleeve end.
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'

const SKIN = '#7f9ff0',
  SKIN_HI = '#96b4f8',
  SKIN_SHADE = '#6585d8',
  PALM = '#c4d6ff',
  PALM_SHADE = '#acc3f4',
  SLEEVE = '#a9cbe0',
  SLEEVE_HI = '#c2dfef',
  SLEEVE_FOLD = '#8cb5ce',
  SLEEVE_END = '#82a7c0',
  DARK = '#262338'

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const scl = (a, k) => [a[0] * k, a[1] * k, a[2] * k]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const len = a => Math.hypot(a[0], a[1], a[2]) || 1
const norm = a => scl(a, 1 / len(a))
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

function outTri(b, p, q, r, outDir, c) {
  const ax = q[0] - p[0],
    ay = q[1] - p[1],
    az = -(q[2] - p[2])
  const bx = r[0] - p[0],
    by = r[1] - p[1],
    bz = -(r[2] - p[2])
  const nx = ay * bz - az * by,
    ny = az * bx - ax * bz,
    nz = ax * by - ay * bx
  if (nx * outDir[0] + ny * outDir[1] + nz * -outDir[2] >= 0) b.tri(p, q, r, {c})
  else b.tri(p, r, q, {c})
}

function avgRing(ring) {
  const m = [0, 0, 0]
  for (const p of ring) {
    m[0] += p[0]
    m[1] += p[1]
    m[2] += p[2]
  }
  return scl(m, 1 / ring.length)
}

// Loft equal-length rings built in a right = fwd x up frame so winding is strictly outward on every step.
function loft(b, rings, colorFn, {capStart, capEnd} = {}) {
  const m = rings[0].length
  for (let i = 0; i < rings.length - 1; i++) {
    const A = rings[i],
      B = rings[i + 1]
    for (let j = 0; j < m; j++) {
      const k = (j + 1) % m,
        col = colorFn(i, j, m)
      b.tri(A[j], B[j], B[k], {c: col})
      b.tri(A[j], B[k], A[k], {c: col})
    }
  }
  if (capStart) {
    const R = rings[0],
      C = capStart.center || avgRing(R),
      out = capStart.dir || norm(sub(C, avgRing(rings[1])))
    for (let j = 0; j < m; j++) outTri(b, C, R[(j + 1) % m], R[j], out, capStart.c)
  }
  if (capEnd) {
    const R = rings.at(-1),
      C = capEnd.center || avgRing(R),
      out = capEnd.dir || norm(sub(C, avgRing(rings.at(-2))))
    for (let j = 0; j < m; j++) outTri(b, C, R[j], R[(j + 1) % m], out, capEnd.c)
  }
}

function frames(pts, upHint) {
  const N = pts.length,
    T = []
  for (let i = 0; i < N; i++) {
    const prev = pts[Math.max(0, i - 1)],
      next = pts[Math.min(N - 1, i + 1)]
    T.push(norm(sub(next, prev)))
  }
  const F = []
  let u0 = sub(upHint, scl(T[0], dot(upHint, T[0])))
  if (len(u0) < 1e-4) u0 = Math.abs(T[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
  let u = norm(u0)
  let r = norm(cross(T[0], u))
  u = norm(cross(r, T[0]))
  F.push([T[0], r, u])
  for (let i = 1; i < N; i++) {
    let r2 = sub(r, scl(T[i], dot(r, T[i])))
    if (len(r2) < 1e-4) r2 = cross(T[i], u)
    r = norm(r2)
    u = norm(cross(r, T[i]))
    F.push([T[i], r, u])
  }
  return F
}

// Continuous glove-like finger or thumb with explicit double-loops at every bend and a pillowy rounded pale tip.
export function buildDigit(b, pts, rBase, dorsalDir, {sides = 8, taper = 0.2, tipPad = true, thumb = false} = {}) {
  const spine = [],
    radii = [],
    tags = []
  const N = pts.length
  const radAt = t => rBase * (1 - taper * t)
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1)
    if (i === 0) {
      spine.push(pts[0])
      radii.push(thumb ? rBase * 1.38 : rBase * 1.12)
      tags.push('base')
    } else if (i < N - 1) {
      const a = pts[i - 1],
        p = pts[i],
        c = pts[i + 1]
      spine.push(lerp3(a, p, 0.76))
      radii.push(radAt(t) * 1.03)
      tags.push('bend')
      spine.push(lerp3(p, c, 0.24))
      radii.push(radAt(t) * 1.02)
      tags.push('shaft')
    } else {
      const a = pts[i - 1],
        p = pts[i],
        dir = norm(sub(p, a)),
        rt = radAt(1)
      // Two rounded rings into a soft pale dome tip
      spine.push(lerp3(a, p, 0.72))
      radii.push(rt * 0.98)
      tags.push('tip')
      spine.push(p)
      radii.push(rt * 0.82)
      tags.push('tipcap')
      spine.push(add(p, scl(dir, rt * 0.45)))
      radii.push(rt * 0.46)
      tags.push('tipcap')
    }
  }
  const F = frames(spine, dorsalDir)
  const rings = spine.map((c, idx) => {
    const [, right, up] = F[idx],
      rx = radii[idx],
      ry = rx * (tags[idx] === 'base' ? 0.98 : 0.92)
    return Array.from({length: sides}, (_, j) => {
      const a = (tau * j) / sides
      return add(c, add(scl(right, sin(a) * rx), scl(up, cos(a) * ry)))
    })
  })
  const lastF = F.at(-1)
  const tipCenter = add(spine.at(-1), scl(lastF[0], radii.at(-1) * 0.45))
  loft(
    b,
    rings,
    (seg, j, m) => {
      const tag = tags[seg]
      const a = (tau * (j + 0.5)) / m,
        ca = cos(a)
      if (tag === 'tip' || tag === 'tipcap') return tipPad ? PALM : ca < -0.15 ? PALM : SKIN
      if (ca < -0.16) return tag === 'bend' ? PALM_SHADE : PALM
      if (tag === 'bend' && ca > 0.35) return SKIN_SHADE
      if (ca > 0.5 && tag === 'shaft') return SKIN_HI
      return SKIN
    },
    {
      capStart: {c: SKIN},
      capEnd: {center: tipCenter, dir: lastF[0], c: PALM},
    },
  )
}

// Continuous sculpted palm connecting wrist to knuckle bridge, with integrated thumb base eminence and knuckle crests.
export function buildPalm(b, {wrist, knuckle, right, dorsal, width = 0.104, thick = 0.044, thumbSign = -1, curl = 0.008}) {
  const fwd = norm(sub(knuckle, wrist)),
    L = len(sub(knuckle, wrist)),
    u0 = sub(dorsal, scl(fwd, dot(dorsal, fwd))),
    up = norm(len(u0) > 1e-4 ? u0 : [0, 1, 0]),
    rAxis = norm(cross(fwd, up)),
    tSign = dot(rAxis, right) >= 0 ? thumbSign : -thumbSign
  const sides = 12
  const stations = [
    {t: -0.12, wx: width * 0.7, wy: thick * 0.92, offU: 0, offR: 0, thumbBulge: 0.0},
    {t: 0.2, wx: width * 0.9, wy: thick * 1.06, offU: -curl * 0.15, offR: tSign * 0.006, thumbBulge: 0.32},
    {t: 0.55, wx: width * 1.02, wy: thick * 1.04, offU: curl * 0.35, offR: tSign * 0.004, thumbBulge: 0.2},
    {t: 0.88, wx: width * 1.05, wy: thick * 0.96, offU: curl * 0.72, offR: 0, thumbBulge: 0.0},
    {t: 1.06, wx: width * 0.94, wy: thick * 0.7, offU: curl * 0.5, offR: 0, thumbBulge: 0.0},
  ]
  const rings = stations.map((st, si) => {
    const base = add(add(lerp3(wrist, knuckle, st.t), scl(up, st.offU)), scl(rAxis, st.offR))
    return Array.from({length: sides}, (_, j) => {
      const a = (tau * j) / sides,
        sa = sin(a),
        ca = cos(a)
      let rx = sa * (st.wx * 0.5)
      let ry = ca * (st.wy * 0.5) * (ca < 0 ? 0.82 : 1.08)
      if (st.thumbBulge > 0 && sa * tSign > 0.1) {
        const k = Math.max(0, sa * tSign)
        rx += tSign * st.thumbBulge * width * 0.3 * k
        if (ca < 0.3) ry -= st.thumbBulge * thick * 0.32 * k
      }
      if (si === 3 && ca > 0.22) {
        const kn = 0.5 + 0.5 * cos(sa * PI * 3)
        ry += 0.0055 * kn * ca
      }
      return add(base, add(scl(rAxis, rx), scl(up, ry)))
    })
  })
  const knCap = add(knuckle, add(scl(fwd, L * 0.12), scl(up, curl * 0.2)))
  loft(
    b,
    rings,
    (seg, j, m) => {
      const a = (tau * (j + 0.5)) / m,
        ca = cos(a)
      if (ca < -0.14) return seg === 1 ? PALM_SHADE : PALM
      if (seg === 3 && ca > 0.38) return SKIN_HI
      if (seg === 0) return SKIN
      return SKIN
    },
    {
      capStart: {c: SKIN_SHADE},
      capEnd: {center: knCap, dir: fwd, c: SKIN_SHADE},
    },
  )
}

// Continuous forearm, thick seamed orange cuff, wrist sleeve folds, and a closed gently domed sleeve end.
export function buildSleeve(b, from, to, dorsalHint, orange, orange2) {
  const dir = sub(to, from),
    fwd = norm(dir),
    L = len(dir)
  const up0 = sub(dorsalHint, scl(fwd, dot(dorsalHint, fwd)))
  const up = norm(len(up0) > 1e-4 ? up0 : [0, 1, 0])
  const right = norm(cross(fwd, up))
  const sides = 12
  // Each entry's color `c` colors the band between this ring and the NEXT ring!
  const prof = [
    {t: -0.06, rx: 0.036, ry: 0.029, c: SKIN, pleat: 0}, // wrist smoothly inside palm
    {t: 0.16, rx: 0.037, ry: 0.031, c: SKIN_SHADE, pleat: 0}, // wrist entering cuff
    {t: 0.35, rx: 0.036, ry: 0.03, c: DARK, pleat: 0}, // recessed shadow inside cuff mouth
    {t: 0.31, rx: 0.047, ry: 0.042, c: orange, pleat: 0}, // cuff inner edge -> front lip (orange!)
    {t: 0.3, rx: 0.055, ry: 0.049, c: orange, pleat: 0}, // cuff front bevel
    {t: 0.35, rx: 0.058, ry: 0.052, c: orange2, pleat: 0}, // crisp recessed seam groove
    {t: 0.385, rx: 0.056, ry: 0.05, c: orange, pleat: 0}, // rear half of cuff
    {t: 0.44, rx: 0.058, ry: 0.052, c: orange2, pleat: 0}, // rear cuff lip stepping to sleeve
    {t: 0.46, rx: 0.051, ry: 0.047, c: SLEEVE_FOLD, pleat: 0.0025}, // tucked wrist seam
    {t: 0.56, rx: 0.058, ry: 0.054, c: SLEEVE_HI, pleat: 0.0055}, // wrist fabric fold crest 1
    {t: 0.67, rx: 0.053, ry: 0.049, c: SLEEVE_FOLD, pleat: -0.0045}, // wrist fold trough
    {t: 0.79, rx: 0.06, ry: 0.056, c: SLEEVE, pleat: 0.004}, // wrist fabric fold crest 2
    {t: 1.18, rx: 0.066, ry: 0.062, c: SLEEVE, pleat: 0}, // forearm body
    {t: 1.56, rx: 0.072, ry: 0.068, c: SLEEVE_FOLD, pleat: 0}, // bevel into closed sleeve end
    {t: 1.64, rx: 0.054, ry: 0.051, c: SLEEVE_END, pleat: 0}, // closed domed back end
  ]
  const rings = prof.map(p => {
    const center = add(from, scl(fwd, L * p.t))
    return Array.from({length: sides}, (_, j) => {
      const a = (tau * j) / sides
      const wave = p.pleat ? p.pleat * (cos(a * 3 + p.t * 5) + 0.4 * sin(a * 2)) : 0
      return add(center, add(scl(right, sin(a) * (p.rx + wave)), scl(up, cos(a) * (p.ry + wave))))
    })
  })
  const endCenter = add(from, scl(fwd, L * 1.67))
  loft(
    b,
    rings,
    (seg, j, m) => {
      const col = prof[seg].c
      const ca = cos((tau * (j + 0.5)) / m)
      if (col === SLEEVE && ca < -0.25) return SLEEVE_FOLD
      if (col === SKIN && ca < -0.25) return PALM_SHADE
      return col
    },
    {
      capStart: {c: SKIN_SHADE},
      capEnd: {center: endCenter, dir: fwd, c: SLEEVE_END},
    },
  )
}

export {SKIN, PALM, mix}
