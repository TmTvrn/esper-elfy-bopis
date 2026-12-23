// Flat inlays in the paving: borders, the way home, parking rows and glowing water lines.
import {nightly, envMap, landOf, tone} from './surface-paint.mjs'
import * as T from 'three'
import {batch} from './batching.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {LANDS} from '../../core/lands.mjs'
import {mix} from '../../core/prop-kit.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {ribbon} from '../../render/water.mjs'
import {cachedColor} from '../../core/colors.mjs'
import {PI} from '../../core/math.mjs'

// ---------------------------------------------------------------- flat inlays: borders, routes, streams, medallions
let inlayMat, paintMat, haloMat
const inlayMaterial = () =>
  (inlayMat ??= nightly(
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.26,
      metalness: 0.62,
      envMap: envMap(),
      envMapIntensity: 1.1,
      emissive: '#3a2410',
      emissiveIntensity: 0.35,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 0,
      polygonOffsetUnits: -2,
    }),
  ))
const paintMaterial = () =>
  (paintMat ??= nightly(
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.4,
      metalness: 0.1,
      envMap: envMap(),
      envMapIntensity: 0.6,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 0,
      polygonOffsetUnits: -4,
    }),
    {inlay: 1},
  ))
const flatBatch = (level, key, mat) => batch(ctx.group('pave' + level), key, mat, {position: 3, normal: 3, color: 3})

function tri(B, pts, color) {
  const [a, b, c] = pts.map(([x, y, z]) => new T.Vector3(x, y, -z)),
    n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(),
    flip = n.y < 0
  if (flip) n.negate()
  const k = cachedColor(color)
  for (const p of flip ? [a, c, b] : [a, b, c]) {
    B.data.position.push(p.x, p.y, p.z)
    B.data.normal.push(n.x, n.y, n.z)
    B.data.color.push(k.r, k.g, k.b)
  }
}
const quad = (B, a, b, c, d, color) => {
  tri(B, [a, b, c], color)
  tri(B, [a, c, d], color)
}

// Mitred frame along a polyline: at(i,offset) gives the point offset metres to the left of vertex i.
export function frame(path, closed) {
  const P = path.filter((p, i) => !i || Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) > 1e-4),
    n = P.length
  const dir = (i, j) => {
    const x = P[j][0] - P[i][0],
      z = P[j][1] - P[i][1],
      l = Math.hypot(x, z) || 1
    return [x / l, z / l, l]
  }
  const M = P.map((_, i) => {
    const a = closed || i > 0 ? dir((i - 1 + n) % n, i) : null,
      b = closed || i < n - 1 ? dir(i, (i + 1) % n) : null,
      u = a || b,
      v = b || a
    const nx = -u[1] - v[1],
      nz = u[0] + v[0],
      l = Math.hypot(nx, nz) || 1,
      c = (nx * -u[1] + nz * u[0]) / l
    return [nx / l / Math.max(0.35, c), nz / l / Math.max(0.35, c)]
  })
  const segs = Array.from({length: closed ? n : n - 1}, (_, i) => [i, (i + 1) % n, dir(i, (i + 1) % n)])
  return {P, segs, at: (i, o) => [P[i][0] + M[i][0] * o, P[i][1] + M[i][1] * o]}
}

// A strip between two offsets, at two heights (so a chamfer is just a sloping strip).
function strip(B, F, o0, h0, o1, h1, color) {
  for (const [i, j] of F.segs) {
    const a = F.at(i, o0),
      b = F.at(j, o0),
      c = F.at(j, o1),
      d = F.at(i, o1)
    quad(B, [a[0], h0, a[1]], [b[0], h0, b[1]], [c[0], h1, c[1]], [d[0], h1, d[1]], color)
  }
}

function every(F, step, fn) {
  let carry = step / 2,
    n = 0
  for (const [i, , [dx, dz, l]] of F.segs) {
    let s = carry
    for (; s < l; s += step) fn(F.P[i][0] + dx * s, F.P[i][1] + dz * s, dx, dz, n++)
    carry = s - l
  }
}
const diamond = (B, x, z, dx, dz, y, l, w, color) =>
  quad(B, [x + dx * l, y, z + dz * l], [x - dz * w, y, z + dx * w], [x - dx * l, y, z - dz * l], [x + dz * w, y, z - dx * w], color)

/** Metal-edged inlay band along a line, w metres wide. */
export function border({land, level = '0', y = 0, path, w = 0.4, closed = false}) {
  const k = landOf(land),
    L = LANDS[k],
    B = flatBatch(level, 'inlay', inlayMaterial()),
    F = frame(path, closed),
    h = w / 2,
    e = Math.min(0.07, w * 0.17)
  y += 0.002
  const gold = L.metal[0],
    deep = mix(L.floor[2], '#120a1e', 0.25),
    line = L.floor[3]
  for (const s of [-1, 1]) {
    strip(B, F, s * h, y + 0.002, s * (h - e * 0.3), y + 0.014, L.metal[1])
    strip(B, F, s * (h - e * 0.3), y + 0.014, s * (h - e), y + 0.014, gold)
    strip(B, F, s * (h - e), y + 0.014, s * (h - e * 1.25), y + 0.004, L.metal[1])
    strip(B, F, s * (h - e * 1.9), y + 0.008, s * (h - e * 1.55), y + 0.008, mix(gold, '#fff0d0', 0.35))
  }
  strip(B, F, -(h - e * 1.25), y + 0.005, h - e * 1.25, y + 0.005, deep)
  const r = h - e * 2
  every(F, Math.max(0.36, w * 1.2), (x, z, dx, dz, n) => {
    if (n % 2) diamond(B, x, z, dx, dz, y + 0.009, r * 0.42, r * 0.42, L.pop)
    else {
      diamond(B, x, z, dx, dz, y + 0.009, r * 1.7, r * 0.82, line)
      diamond(B, x, z, dx, dz, y + 0.011, r * 0.8, r * 0.38, deep)
    }
  })
  B.flush()
}
/** The way home: a thin brass line set in a dark groove, with an arrowhead every 4 m. Corners are rounded. */
export const HOMEWARD = {groove: '#150e22', brass: '#c08428', bead: '#ffdf9c'}

function rounded(path) {
  // short pieces first, then cut the corners three times: straights stay straight
  let P = [path[0]]
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5))
    for (let k = 1; k <= n; k++) P.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n])
  }
  const turn = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]))
  for (let k = 0; k < 3; k++) {
    const Q = [P[0]]
    for (let i = 1; i < P.length - 1; i++) {
      const a = P[i - 1],
        b = P[i],
        c = P[i + 1]
      if (turn(a, b, c) < 1e-3) Q.push(b)
      else Q.push([b[0] + (a[0] - b[0]) * 0.28, b[1] + (a[1] - b[1]) * 0.28], [b[0] + (c[0] - b[0]) * 0.28, b[1] + (c[1] - b[1]) * 0.28])
    }
    Q.push(P.at(-1))
    P = Q
  }
  return P
}

export function route({level = '0', y = 0, path}) {
  const B = flatBatch(level, 'route', paintMaterial()),
    closed = Math.hypot(path[0][0] - path.at(-1)[0], path[0][1] - path.at(-1)[1]) < 0.01
  const P = rounded(path)
  if (closed) P.pop()
  const F = frame(P, closed),
    {groove, brass, bead} = HOMEWARD
  strip(B, F, -0.075, y + 0.011, 0.075, y + 0.011, groove)
  strip(B, F, -0.05, y + 0.015, 0.05, y + 0.015, brass)
  strip(B, F, 0.008, y + 0.017, 0.03, y + 0.017, bead)
  every(F, 4, (x, z, dx, dz) => {
    const at = (u, v, h) => [x + dx * u - dz * v, y + h, z + dz * u + dx * v],
      head = (k, h, color) =>
        quad(B, at(0.2 * k, 0, h), at(-0.11 * k, 0.13 * k, h), at(-0.03 * k, 0, h), at(-0.11 * k, -0.13 * k, h), color)
    head(1.36, 0.019, groove)
    head(1, 0.022, bead)
  })
  B.flush()
}

/** A half-round of second paving in front of a show, for the people who stop. Its flat side faces the show: `ang` 0 looks north. */
export function court({land, level = '0', y = 0, x, z, ang = 0, r = 3, rows = 4}) {
  const k = landOf(land),
    L = LANDS[k],
    B = flatBatch(level, 'court', paintMaterial()),
    C = Math.cos(ang),
    S = Math.sin(ang)
  const light =
    (parseInt(L.floor[0].slice(1, 3), 16) + parseInt(L.floor[0].slice(3, 5), 16) + parseInt(L.floor[0].slice(5, 7), 16)) / 3 > 110
  const base = light ? mix(L.floor[2], L.wall[1], 0.35) : mix(L.floor[1], L.wall[2], 0.5),
    joint = mix(L.floor[2], '#120a1e', 0.35)
  const at = (q, a) => {
    const u = q * Math.cos(a),
      v = -q * Math.sin(a)
    return [x + u * C - v * S, z + u * S + v * C]
  } // a runs from 0 (east) round the south to PI
  const fan = (q0, q1, a0, a1, h, color) => {
    const n = Math.max(1, Math.ceil(((a1 - a0) * q1) / 0.4))
    for (let i = 0; i < n; i++) {
      const u = a0 + ((a1 - a0) * i) / n,
        v = a0 + ((a1 - a0) * (i + 1)) / n,
        [p, q, s_, t] = [at(q0, u), at(q1, u), at(q1, v), at(q0, v)]
      quad(B, [p[0], y + h, p[1]], [q[0], y + h, q[1]], [s_[0], y + h, s_[1]], [t[0], y + h, t[1]], color)
    }
  }
  fan(0, r, 0, PI, 0.004, joint)
  const first = 0.62,
    step = (r - 0.16 - first) / rows
  fan(0, first - 0.03, 0, PI, 0.008, L.metal[0])
  fan(0, first - 0.1, 0, PI, 0.01, mix(base, L.pop, 0.3))
  for (let i = 0; i < rows; i++) {
    const q0 = first + i * step,
      q1 = q0 + step,
      n = Math.max(4, Math.round((PI * (q0 + q1)) / 2 / 0.62)),
      turn = ((i % 2) * 0.5) / n
    for (let j = 0; j <= n; j++) {
      const a0 = Math.max(0, ((j - (i % 2 ? 0.5 : 0)) / n) * PI),
        a1 = Math.min(PI, ((j + 1 - (i % 2 ? 0.5 : 0)) / n) * PI)
      if (a1 - a0 < 0.05) continue
      const g = 0.018 / q1
      fan(
        q0 + 0.014,
        q1 - 0.014,
        a0 + g,
        a1 - g,
        0.008,
        tone(base, (randomAt2Offset(i * 13 + x, j + z) - 0.5) * 0.2 + (i % 2 ? 0.03 : -0.02)),
      )
    }
  }
  B.flush()
  border({land, level, y, w: 0.18, path: Array.from({length: 25}, (_, i) => at(r, (PI * i) / 24))})
  border({land, level, y, w: 0.12, path: [at(r, 0), at(r, PI)]})
}
const halo = () =>
  (haloMat ??= new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 0,
    polygonOffsetUnits: -4,
  }))

/** The glowing water line: water w metres wide between raised warm metal banks, with a soft spill of light on the floor. */
export function stream({level = '0', y = 0, path, w = 0.6}) {
  const F = frame(path, false),
    g = ctx.group('pave' + level),
    h = w / 2
  y += 0.002
  const B = flatBatch(level, 'inlay', inlayMaterial()),
    H = batch(g, 'water_halo', halo(), {position: 3, color: 4})
  ribbon({level, path: F.P, y: y + 0.01, w, tone: 'tide', foam: 0.16})
  for (const t of [-1, 1]) {
    strip(B, F, t * h, y + 0.006, t * (h + 0.025), y + 0.034, '#8d5a2b')
    strip(B, F, t * (h + 0.025), y + 0.034, t * (h + 0.085), y + 0.034, '#e0a34a')
    strip(B, F, t * (h + 0.085), y + 0.034, t * (h + 0.12), y + 0.002, '#a8692f')
    strip(B, F, t * (h + 0.15), y + 0.004, t * (h + 0.19), y + 0.004, '#e2ac4f')
    for (const [i, j] of F.segs) {
      const a = F.at(i, t * (h + 0.1)),
        b = F.at(j, t * (h + 0.1)),
        c = F.at(j, t * (h + 0.65)),
        d = F.at(i, t * (h + 0.65))
      for (const [p, al] of [[a, 0.34], [b, 0.34], [c, 0], [a, 0.34], [c, 0], [d, 0]]) {
        H.data.position.push(p[0], y + 0.012, -p[1])
        H.data.color.push(0.1, 0.62, 0.8, al)
      }
    }
  }
  // Small bronze bridges of light-catching studs along the banks.
  every(F, 1.2, (x, z, dx, dz) => {
    for (const t of [-1, 1]) diamond(B, x - dz * t * (h + 0.055), z + dx * t * (h + 0.055), dx, dz, y + 0.037, 0.05, 0.03, '#ffe0a0')
  })
  B.flush()
  H.flush()
}
