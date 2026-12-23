// The Orchard station in the Attic: the six-door train (its cars stay hollow) and gantries dressed as an orchard.
// Coordinates: x, height, north (plan metres). Holds the painted-mesh helpers the station parts share.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {addScaled, cross} from '../../core/points.mjs'
import {aroundCircle} from '../../core/lists.mjs'
import {decorateStation} from './station-decorations.mjs'
import {seatStationRiders} from './station-riders.mjs'
import {buildStationKiosk} from './station-kiosk.mjs'
import {buildStationCanopy} from './station-canopy.mjs'
import {buildOrchardTrain} from './orchard-train.mjs'
import {buildStationPlatform} from './station-platform.mjs'

export function buildOrchardStation() {
  const {box, put, sign} = ctx,
    site = ctx.group('Site')
  const ink = '#241936',
    mul = '#772747',
    gold = '#ffa528',
    cream = '#fff4bd',
    aqua = '#69ffe1',
    teal = '#07535a'
  const pos = [],
    rgb = [],
    tpos = [],
    trgb = [],
    paint = new Map()
  const col = c => {
    if (!paint.has(c)) paint.set(c, new T.Color(c))
    return paint.get(c)
  }
  const P = (p, c) => {
    pos.push(p[0], p[1], -p[2])
    const v = col(c)
    rgb.push(v.r, v.g, v.b)
  }
  const TP = (p, c) => {
    tpos.push(p[0], p[1], -p[2])
    const v = col(c)
    trgb.push(v.r, v.g, v.b)
  }

  const sub = (a, b) => addScaled(a, b, -1)
  const unit = a => a.map(v => v / (Math.hypot(...a) || 1))

  function tri(a, b, c, A, B = A, C = A) {
    P(a, A)
    P(b, B)
    P(c, C)
  }
  function quad(a, b, c, d, A, B = A, C = A, D = A) {
    tri(a, b, c, A, B, C)
    tri(a, c, d, A, C, D)
  }
  function ttri(a, b, c, A, B = A, C = A) {
    TP(a, A)
    TP(b, B)
    TP(c, C)
  }
  function tquad(a, b, c, d, A, B = A, C = A, D = A) {
    ttri(a, b, c, A, B, C)
    ttri(a, c, d, A, C, D)
  }

  function band(a, b, c, d = c) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length
      const A = Array.isArray(c) ? c[i % c.length] : c,
        B = Array.isArray(d) ? d[i % d.length] : d
      quad(a[i], a[j], b[j], b[i], A, A, B, B)
    }
  }
  function tband(a, b, c, d = c) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length
      const A = Array.isArray(c) ? c[i % c.length] : c,
        B = Array.isArray(d) ? d[i % d.length] : d
      tquad(a[i], a[j], b[j], b[i], A, A, B, B)
    }
  }
  function disc(p, a, c) {
    a.forEach((q, i) => tri(p, q, a[(i + 1) % a.length], c))
  }
  function tdisc(p, a, c, edge = c) {
    a.forEach((q, i) => ttri(p, q, a[(i + 1) % a.length], c, edge, edge))
  }
  function hoop(x, y, z, w, d, n = 10, t = 0) {
    return aroundCircle(n, a => [x + w * cos(a + t), y, z + d * sin(a + t)])
  }
  function fhoop(x, y, z, w, d, n = 24, amp = 0.068, t = 0) {
    return aroundCircle(n, (a, i) => {
      const s = 1 + (i % 2 ? -amp : amp)
      return [x + w * s * cos(a + t), y, z + d * s * sin(a + t)]
    })
  }
  // Low-sided turned shapes. Each horizontal station supplies its own underside / highlight colour.
  function loft(x, z, rows, n = 10, t = 0) {
    let last, l
    for (const [y, w, d, c, u = 0, v = 0] of rows) {
      const a = hoop(x + u, y, z + v, w, d, n, t)
      if (last) band(last, a, l, c)
      else disc([x + u, y, z + v], a, Array.isArray(c) ? c[0] : c)
      last = a
      l = c
    }
    const [y, , , c, u = 0, v = 0] = rows.at(-1)
    disc([x + u, y, z + v], last, Array.isArray(c) ? c[0] : c)
  }
  function tloft(x, z, rows, n = 10, t = 0) {
    let last, l
    for (const [y, w, d, c, u = 0, v = 0] of rows) {
      const a = hoop(x + u, y, z + v, w, d, n, t)
      if (last) tband(last, a, l, c)
      last = a
      l = c
    }
    const [y, , , c, u = 0, v = 0] = rows.at(-1)
    tdisc([x + u, y, z + v], last, Array.isArray(c) ? c[0] : c)
  }
  const gem = (x, y, z, w, h, d, c) => put('stone', x, y, z, w, h, d, c, 0, 0, 0, true)
  const lamp = (x, y, z, w, h, d, c) => box(x, y, z, w, h, d, c, 0, 0, 0, true)
  function orb(x, y, z, w, h, d, c, dark, hi, n = 9) {
    loft(
      x,
      z,
      [
        [y - h, w * 0.27, d * 0.27, dark],
        [y - h * 0.54, w * 0.87, d * 0.87, c],
        [y + h * 0.26, w, d, c],
        [y + h * 0.78, w * 0.7, d * 0.7, hi],
        [y + h, w * 0.28, d * 0.28, hi],
      ],
      n,
    )
  }
  const brass = ['#99422b', '#db6725', '#ffab30', '#fff4a6', '#ffc748', '#c5631d', '#703544']
  function line(points, r, c = brass, n = 6) {
    let ring, u
    // Transport the section along the bend to avoid a seam at each elbow.
    for (let i = 0; i < points.length; i++) {
      const p = points[i],
        v = unit(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]))
      const w = unit(cross(v, u || (Math.abs(v[1]) < 0.85 ? [0, 1, 0] : [0, 0, 1])))
      u = unit(cross(w, v))
      const R = Array.isArray(r) ? r[i] : r
      const next = aroundCircle(n, a => addScaled(addScaled(p, u, cos(a) * R), w, sin(a) * R))
      if (ring) band(ring, next, c)
      if (i === 0 || i === points.length - 1) disc(p, next, Array.isArray(c) ? c[1] : c)
      ring = next
    }
  }
  const rod = (p, q, r, c, n) => line([p, q], r, c, n)
  const shade = (x, y, z, w, d, c = '#71384a') => disc([x, y, z], hoop(x, y, z, w, d, 14), c)
  const yellow = ['#af4930', '#e87716', '#ffca33', '#ffed82', '#ffa825']
  // A folded blade with a dark throat, a serrated outer edge and a gold midrib.
  const greens = [
    ['#113d4c', '#08796a', '#39bf8f', '#a1f691', '#f5ed86'],
    ['#214744', '#669631', '#bcdc29', '#e6f851', '#fff998'],
    ['#46204f', '#992253', '#e23268', '#ff7b85', '#ffac65'],
    ['#193456', '#135968', '#169eae', '#70eadc', '#ffe48b'],
  ]
  function leaf(p, q, w, k, lift = 0.13, detail = false) {
    const pal = greens[k],
      axis = unit(sub(q, p)),
      side = unit(cross(axis, [0, 1, 0]))
    const mid = (t, h) => addScaled(addScaled(p, sub(q, p), t), [0, h, 0])
    const spine = [p, mid(0.31, lift), mid(0.68, lift * 0.81), q]
    for (const s of [-1, 1]) {
      const edge = [
        p,
        addScaled(mid(0.29, lift + w * 0.34), side, s * w),
        addScaled(mid(0.67, lift * 0.86 + w * 0.24), side, s * w * 0.8),
        q,
      ]
      tri(p, edge[1], spine[1], pal[0], pal[2], pal[1])
      tri(spine[1], edge[1], spine[2], pal[1], pal[2], pal[s < 0 ? 2 : 1])
      tri(edge[1], edge[2], spine[2], pal[2], pal[3], pal[s < 0 ? 2 : 1])
      tri(spine[2], edge[2], q, pal[2], pal[3], pal[4])
      if (detail) {
        for (let j = 0; j < 3; j++)
          quad(edge[j], edge[j + 1], addScaled(edge[j + 1], side, -s * 0.022), addScaled(edge[j], side, -s * 0.022), pal[4])
        tri(mid(0.25, lift * 0.73 - 0.02), addScaled(edge[2], [0, -0.012, 0]), mid(0.32, lift - 0.016), pal[3])
        tri(mid(0.46, lift * 0.84 - 0.018), addScaled(edge[2], side, -s * 0.24 * w), mid(0.54, lift * 0.8 - 0.014), pal[4])
      }
    }
    if (detail) line(spine, 0.016, '#ffd275', 4)
  }
  buildStationPlatform({quad, aqua, cream, tri, hoop, disc, gem, mul, ink, lamp})
  buildOrchardTrain({quad, gem, line, brass, sub, tri, tquad, ink, rod, tdisc, box, lamp, aqua, orb, loft, disc, hoop, mul, gold})
  const {postX} = buildStationCanopy({line, loft, tri, quad, brass, gem, tdisc, leaf, shade, mul, gold, fhoop, band, tquad})
  buildStationKiosk({box, teal, quad, lamp, gold, disc, sign, rod, gem, aqua, line, cream, loft, ink, leaf, tloft, tquad, orb})
  seatStationRiders({orb, gem, box, lamp, loft, hoop, tri, cream, line, yellow, rod, shade, ink, sub, gold, brass, teal, aqua, mul, leaf})
  const {tmesh} = decorateStation({quad, gem, box, rod, brass, postX, line, orb, pos, rgb, site, tpos, trgb})
  tmesh.name = 'TREE / glass cloches, headlamp halos and sunlit shafts'
  site.add(tmesh)
}
