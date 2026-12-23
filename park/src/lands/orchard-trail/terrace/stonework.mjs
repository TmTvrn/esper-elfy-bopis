// Drifting Terrace: three stepped stone terraces with steps, niches and pools under them, and the painted-mesh helpers the planting uses.
import {cos, sin} from '../../../core/scene-context.mjs'
import * as T from 'three'
import {FY, QY, QZ, PI, AMBER} from './palette.mjs'
import {randomAt} from '../../../core/random.mjs'
import {tau} from '../../../core/math.mjs'

export function buildTerraceStonework({group, box, put}) {
  // =====================================================================================================================
  // 2. DRIFTING TERRACE, the Attic plaza's north nook, x 7.6-13.6, z 47.5-51.95, behind the ridge screen (x 6.8-12.8, z 45).
  //    Three stepped, curving stone terraces (0.5 m a tier) with a zig-zag path of steps, mossy shrubs, grass tufts, walnut niches
  //    and the #122 broad twisted tree on the top bed. The Noah's Ark hull, post and lettering are left behind.
  // =====================================================================================================================
  // Three courses rise by half a metre each. Local y is above the Attic floor.
  group('landscape2')
  group('nightL2')
  group('landscape2')
  const ink = '#311635',
    gold = '#ffb53b',
    sun = '#fff2a5',
    green = '#0d4949',
    jade = '#29bc94',
    rose = '#ff4585'
  const plus = ([x, y, z], [a, b, c]) => [x + a, y + b, z + c]
  const offset = ([x, y, z], a, b, c) => [x + a, y + b, z + c]
  // The instruments, characters and fruit have a local right, up, forward frame.
  const local =
    ([x, y, z], angle = 1.09) =>
    (u, h, d = 0) => [x + cos(angle) * u + sin(angle) * d, y + h, z + sin(angle) * u - cos(angle) * d]
  const xyz = [],
    rgb = [],
    paints = new Map()
  function pigment(c, k) {
    if (!paints.has(c)) paints.set(c, new T.Color(c))
    const v = paints.get(c)
    rgb.push(v.r * k, v.g * k, v.b * k)
  }
  function tri(a, b, c, A, B = A, C = B, f = 1) {
    for (const p of [a, b, c]) xyz.push(p[0], FY + p[1], -p[2])
    pigment(A, f)
    pigment(B, f)
    pigment(C, f)
  }
  function quad(a, b, c, d, A, B = A, f = 1) {
    tri(a, b, c, A, A, B, f)
    tri(a, c, d, A, B, B, f)
  }
  function facet(p, q, r, s, c, d = c) {
    tri(p, q, r, c, d, d, 0.75)
    tri(p, r, s, c, d, d)
  }
  // Baked radial shading with a warm rim. Each ring can move and taper independently.
  function loft(rows, n = 8, twist = 0, palette = null) {
    let prev
    rows.forEach(([p, r, d, c], j) => {
      const ring = Array.from({length: n}, (_, i) => offset(p, r * cos((i * tau) / n + twist * j), 0, d * sin((i * tau) / n + twist * j)))
      if (prev)
        ring.forEach((a, i) => {
          const b = (i + 1) % n,
            t = ((i + 0.5) * tau) / n + twist * j,
            shade = 0.77 + 0.23 * cos(t + 0.85)
          const k = palette?.[i % palette.length],
            A = k || rows[j - 1][3],
            B = k || c
          if (rows[j - 1][1]) tri(prev[i], prev[b], ring[b], A, A, B, shade)
          if (r) tri(prev[i], ring[b], a, A, B, B, shade * 0.96)
        })
      prev = ring
    })
  }
  function gem(p, w, h, d, c, n = 7, cap = c) {
    if (n < 7 || Math.max(w, h, d) < 0.027) {
      loft([[offset(p, 0, -h, 0), 0, 0, c], [p, w, d, c], [offset(p, 0, h, 0), 0, 0, cap]], Math.min(5, n))
      return
    }
    loft(
      [
        [offset(p, 0, -h, 0), 0, 0, ink],
        [offset(p, 0, -h * 0.42, 0), w * 0.9, d * 0.9, c],
        [offset(p, 0, h * 0.35, 0), w, d, c],
        [offset(p, 0, h, 0), 0, 0, cap],
      ],
      n,
      0.12,
    )
  }
  function rod(a, b, r, c, s = r, n = 5) {
    if (r < 0.019) n = 3
    const v = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const u = new T.Vector3().crossVectors(v, Math.abs(v.y) < 0.9 ? QY : QZ).normalize()
    const w = new T.Vector3().crossVectors(v, u)
    const at = (p, i, f) =>
      plus(p, u.clone().multiplyScalar(f * cos((tau * i) / n)).addScaledVector(w, f * sin((tau * i) / n)).toArray())
    for (let i = 0; i < n; i++) quad(at(a, i, r), at(a, i + 1, r), at(b, i + 1, s), at(b, i, s), c, c, 0.7 + 0.3 * cos((i * tau) / n))
  }
  function line(pts, r, c, n = 5) {
    for (let i = 1; i < pts.length; i++) rod(pts[i - 1], pts[i], r, c, r, n)
  }
  function shade([x, y, z], w, d, c = '#502840') {
    for (let i = 0; i < 10; i++) {
      const a = t => [x + cos((t * tau) / 10) * w, y, z + sin((t * tau) / 10) * d]
      tri([x, y, z], a(i), a(i + 1), c)
    }
  }
  const block = (x, y, z, w, h, d, c, angle = 0, lit = false) => box(x, FY + y, z, w, h, d, c, 0, angle, 0, lit)
  const chip = (p, w, h, d, c, angle = 0, roll = 0, lit = false) => put('stone', p[0], FY + p[1], p[2], w, h, d, c, 0, angle, roll, lit)
  const XW = 7.6,
    XE = 13.6,
    ZS = [48.3, 49.4, 50.5],
    BACK = 51.85
  const zc = (k, x) => ZS[k] + 0.2 * sin((x - XW) * 0.8 + k * 1.7)
  const gaps = [[8, 9.2], [12, 13.2], [8.6, 9.8]]
  const sand = ['#c97054', '#d9815a', '#e5916a', '#c76252', '#d8816d', '#ed9d76'],
    caps = ['#ffdfac', '#ffd0a0', '#fff0cd', '#ffc091']
  // Raked caps with worn-off corners, warm cream bevel rims, and crisp under-lip shadow ledges.
  function flag(x, y, z, w, h, d, a, top, base = '#df8e6c') {
    const p = local([x, y, z], a),
      u = w / 2,
      v = d / 2,
      r = Math.min(0.05, u * 0.24, v * 0.24)
    if (h <= 0.042 || z > 51.92) {
      const corner = j => [j % 4 === 0 || j % 4 === 3 ? -u : u, j % 4 < 2 ? v : -v]
      for (let i = 0; i < 4; i++) {
        const [s, t] = corner(i),
          [b, c] = corner(i + 1)
        quad(p(s, -h, t), p(b, -h, c), p(b, 0, c), p(s, 0, t), base, top, 0.74)
        quad(p(s, 0, t), p(b, 0, c), p(b * 0.93, 0.02, c * 0.93), p(s * 0.93, 0.02, t * 0.93), top, '#fff3cf')
        tri(p(0, 0.02), p(b * 0.93, 0.02, c * 0.93), p(s * 0.93, 0.02, t * 0.93), top, top, top, 0.93 + 0.07 * sin(i))
      }
      return
    }
    const rim = [[-u + r, -v], [u - r, -v], [u, -v + r], [u, v - r], [u - r, v], [-u + r, v], [-u, v - r], [-u, -v + r]]
    rim.forEach(([s, t], i) => {
      const [b, c] = rim[(i + 1) % 8]
      const A = p(s, 0, t),
        B = p(b, 0, c)
      const C = p(b * 0.93, 0.022, c * 0.93),
        D = p(s * 0.93, 0.022, t * 0.93)
      quad(p(s, -h, t), p(b, -h, c), B, A, base, top, 0.62 + 0.2 * cos(i * 1.9))
      quad(A, B, C, D, top, '#fff4d0', 0.88 + 0.12 * sin(i * 1.6))
      tri(p(0, 0.022), C, D, top, top, top, 0.96 + 0.04 * sin(i * 2.2))
      if (h >= 0.065)
        quad(p(s * 0.92, -h - 0.014, t * 0.92), p(b * 0.92, -h - 0.014, c * 0.92), p(b, -h, c), p(s, -h, t), '#4e2137', '#7b3944', 0.78)
    })
  }
  function guide(p) {
    gem(p, 0.082, 0.027, 0.055, '#ffb72a', 6, sun)
    gem(offset(p, 0, -0.012, 0), 0.064, 0.022, 0.044, sun, 5, '#ffffff')
  }
  function blade(p, a, l, rise, w, c, tip, arch = 0.12) {
    const f = local(p, a),
      k = rise * 0.52 + arch
    const r = f(l * 0.46, k + 0.15 * w),
      t = f(l, rise),
      L = f(l * 0.48, k, -w),
      R = f(l * 0.48, k, w)
    tri(p, L, r, green, c, tip)
    tri(p, r, R, ink, c, c)
    tri(L, r, t, c, tip, tip)
    tri(r, R, t, c, c, tip, 0.77)
    const v = f(0.44 * l, k - 0.35 * w)
    tri(p, L, v, ink, c, green, 0.63)
    tri(p, v, R, ink, green, c, 0.83)
    tri(L, v, t, c, ink, tip, 0.86)
    tri(v, R, t, green, c, tip, 0.62)
  }
  // Sculpted mossy crevice wedge tucked into horizontal masonry seams and coping corners.
  function creviceMoss(p, w, h, d, a = 0, tone = 0) {
    const f = local(p, a)
    const cols = [['#467c32', '#8cc638', '#d7f04c'], ['#1c6e69', '#3ac2a8', '#88f2d4'], ['#6e982c', '#b7de3b', '#f3f974']][tone % 3]
    for (let i = 0; i < 3; i++) {
      const u = (i - 1) * w * 0.34,
        s = 1 - 0.18 * Math.abs(i - 1)
      gem(f(u, h * 0.45 * s, d * 0.25), w * 0.38 * s, h * 0.75 * s, d * 0.65 * s, cols[0], 5, cols[1])
      tri(f(u - w * 0.22, h * 0.35, d * 0.5), f(u + w * 0.22, h * 0.35, d * 0.5), f(u, h * 1.15 * s, d * 0.18), cols[1], cols[2], cols[2])
    }
  }
  // Painted contact shadow strip on the floor or stone coping.
  function shadowStrip(x0, z0, x1, z1, y, w, c = '#54273a') {
    const dx = x1 - x0,
      dz = z1 - z0,
      l = Math.hypot(dx, dz) || 1,
      nx = (-dz / l) * w,
      nz = (dx / l) * w
    quad([x0, y, z0], [x1, y, z1], [x1 + nx, y, z1 + nz], [x0 + nx, y, z0 + nz], c, '#8b4c57', 0.88)
  }
  // Flush brass route diamond inlaid into the warm Attic plaza floor (zero walkway obstruction).
  function routeDiamond(x, z, r = 0.11) {
    const y = 0.009,
      o = r * 1.18
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2,
        b = a + PI / 2
      const A = [x + cos(a) * r, y + 0.003, z + sin(a) * r],
        B = [x + cos(b) * r, y + 0.003, z + sin(b) * r]
      const Ao = [x + cos(a) * o, y, z + sin(a) * o],
        Bo = [x + cos(b) * o, y, z + sin(b) * o]
      quad(Ao, Bo, B, A, '#5a2d36', '#b8712c')
      tri([x, y + 0.006, z], A, B, i % 2 ? sun : gold, gold, i < 2 ? sun : '#d98c2e')
    }
  }
  // Shallow botanical reflecting pool with beveled stone coping, submerged pebbles and sunlit turquoise-gold facets.
  function waterPool(x0, x1, z0, z1, y) {
    const cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2,
      w = x1 - x0,
      d = z1 - z0,
      rim = 0.075
    // Beveled stone curb framing the shallow basin.
    flag(cx, y + 0.006, z0, w + rim, 0.055, rim * 1.4, 0, caps[2], '#c97352')
    flag(cx, y + 0.006, z1, w + rim, 0.055, rim * 1.4, 0, caps[0], '#c97352')
    flag(x0, y + 0.006, cz, rim * 1.4, 0.055, d, 0, caps[1], '#c97352')
    flag(x1, y + 0.006, cz, rim * 1.4, 0.055, d, 0, caps[3], '#c97352')
    // Deep shaded teal-indigo bed + submerged pebbles.
    const bx0 = x0 + rim * 0.5,
      bx1 = x1 - rim * 0.5,
      bz0 = z0 + rim * 0.5,
      bz1 = z1 - rim * 0.5
    quad([bx0, y - 0.032, bz0], [bx1, y - 0.032, bz0], [bx1, y - 0.032, bz1], [bx0, y - 0.032, bz1], '#0d3b4d', '#196678')
    for (let i = 0; i < 5; i++) {
      const px = bx0 + (bx1 - bx0) * (0.18 + 0.64 * randomAt(i * 13 + x0 * 7)),
        pz = bz0 + (bz1 - bz0) * (0.18 + 0.64 * randomAt(i * 19 + z0 * 5))
      gem([px, y - 0.024, pz], 0.045 + 0.025 * randomAt(i), 0.016, 0.038, i % 2 ? '#d69462' : '#388c8c', 5, '#ffe2a6')
    }
    // Multi-faceted water surface: turquoise shade to luminous aqua with diagonal golden sun shimmer.
    const nx = 4,
      nz = 3,
      wy = y - 0.006
    for (let ix = 0; ix < nx; ix++)
      for (let iz = 0; iz < nz; iz++) {
        const u0 = bx0 + ((bx1 - bx0) * ix) / nx,
          u1 = bx0 + ((bx1 - bx0) * (ix + 1)) / nx
        const v0 = bz0 + ((bz1 - bz0) * iz) / nz,
          v1 = bz0 + ((bz1 - bz0) * (iz + 1)) / nz
        const sunBand = (ix + iz) % 3 === 1
        const cA = sunBand ? '#78f0dc' : '#1d8f9d',
          cB = sunBand ? '#ffeaa2' : '#48d8d0'
        tri([u0, wy, v0], [u1, wy, v0], [u1, wy, v1], cA, cB, sunBand ? '#fff6cc' : '#6df0e4', 0.94)
        tri([u0, wy, v0], [u1, wy, v1], [u0, wy, v1], cA, sunBand ? '#ffe394' : '#2ea9b4', cA, 0.9)
      }
  }
  // Carved brass-lipped stone weir spilling a faceted cascading water sheet onto the tier below.
  function waterSpill(x, zTop, yTop, zBot, yBot, w) {
    // Carved sandstone + brass spill lip.
    flag(x, yTop - 0.008, zTop + 0.02, w + 0.12, 0.048, 0.16, 0, caps[2], '#b96548')
    quad(
      [x - w * 0.52, yTop + 0.012, zTop - 0.04],
      [x + w * 0.52, yTop + 0.012, zTop - 0.04],
      [x + w * 0.48, yTop + 0.016, zTop + 0.06],
      [x - w * 0.48, yTop + 0.016, zTop + 0.06],
      gold,
      sun,
    )
    // Arched faceted water ribbon (4 vertical bands with white foam crest & aqua shimmer).
    const segs = 4
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs,
        t1 = (i + 1) / segs
      const y0 = yTop - (yTop - yBot) * t0 * t0,
        y1 = yTop - (yTop - yBot) * t1 * t1
      const za = zTop + (zBot - zTop) * t0,
        zb = zTop + (zBot - zTop) * t1
      const wa = w * (0.48 + 0.08 * sin(t0 * PI)),
        wb = w * (0.48 + 0.08 * sin(t1 * PI))
      quad(
        [x - wa, y0, za],
        [x + wa, y0, za],
        [x + wb, y1, zb],
        [x - wb, y1, zb],
        i === 0 ? '#f6fff9' : i === segs - 1 ? '#d9fff7' : '#52e6de',
        i % 2 ? '#92f7ed' : '#fff8df',
        0.96,
      )
      // Vertical specular streak down center of cascade.
      quad(
        [x - wa * 0.28, y0, za - 0.004],
        [x + wa * 0.28, y0, za - 0.004],
        [x + wb * 0.24, y1, zb - 0.004],
        [x - wb * 0.24, y1, zb - 0.004],
        '#ffffff',
        '#b8fff6',
        1,
      )
    }
    // Foaming splash ring on the receiving pool surface.
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4,
        b = a + PI / 4,
        r1 = w * 0.42,
        r2 = w * 0.78
      tri(
        [x, yBot + 0.004, zBot],
        [x + cos(a) * r1, yBot + 0.005, zBot + sin(a) * r1 * 0.65],
        [x + cos(b) * r1, yBot + 0.005, zBot + sin(b) * r1 * 0.65],
        '#ffffff',
        '#e4fff9',
        '#fff7da',
      )
      quad(
        [x + cos(a) * r1, yBot + 0.004, zBot + sin(a) * r1 * 0.65],
        [x + cos(b) * r1, yBot + 0.004, zBot + sin(b) * r1 * 0.65],
        [x + cos(b) * r2, yBot + 0.002, zBot + sin(b) * r2 * 0.65],
        [x + cos(a) * r2, yBot + 0.002, zBot + sin(a) * r2 * 0.65],
        '#b6fbf2',
        '#47d8d2',
        0.85,
      )
    }
  }
  // Bespoke Esper Elfy standing amber garden lantern on a hooked copper-bronze botanical stem.
  function lantern(x, y, z, h = 0.52, yaw = 1.05) {
    const f = local([x, y, z], yaw)
    shade([x, y + 0.005, z], 0.17, 0.14, '#472235')
    // Beveled dark-teal & brass plinth foot.
    loft(
      [[0, 0.11, '#5e2c33'], [0.04, 0.095, green], [0.075, 0.075, gold], [0.095, 0.052, sun]].map(([dy, r, c]) => [f(0, dy), r, r, c]),
      6,
    )
    // Hooked fluted bronze stem curving gently forward toward the steps/pool.
    line([f(0, 0.08), f(0, h * 0.55, -0.02), f(0, h * 0.92, 0.01), f(0, h * 1.04, 0.08), f(0, h * 0.94, 0.16)], 0.018, '#9d5232', 6)
    gem(f(0, h * 0.55, -0.02), 0.03, 0.022, 0.03, gold, 6, sun)
    blade(f(0, h * 0.82, -0.01), yaw + PI, 0.13, 0.08, 0.038, jade, '#d7f661', 0.03)
    // Hanging 6-sided faceted bronze cage + celadon cap + glowing lit amber core.
    const c = f(0, h * 0.74, 0.16)
    rod(f(0, h * 0.94, 0.16), offset(c, 0, 0.11, 0), 0.008, gold, 0.008, 4)
    loft(
      [[0.12, 0, gold], [0.095, 0.095, jade], [0.07, 0.125, green], [0.055, 0.11, gold]].map(([dy, r, col]) => [offset(c, 0, dy, 0), r, r, col]),
      6,
    )
    loft(
      [[-0.085, 0.075, gold], [-0.125, 0.055, green], [-0.155, 0, gold]].map(([dy, r, col]) => [offset(c, 0, dy, 0), r, r, col]),
      6,
    )
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3,
        ux = cos(a) * 0.082,
        uz = sin(a) * 0.082
      rod(offset(c, ux, 0.065, uz), offset(c, ux * 0.88, -0.085, uz * 0.88), 0.006, gold, 0.005, 3)
    }
    gem(c, 0.056, 0.078, 0.056, '#ffaa22', 6, sun)
    chip(c, 0.054, 0.074, 0.054, AMBER, yaw, 0, true)
    chip(offset(c, 0, 0.012, 0), 0.034, 0.044, 0.034, sun, yaw + 0.5, 0, true)
  }
  for (let k = 0; k < 3; k++) {
    const height = (k + 1) / 2,
      [xa, xb] = gaps[k],
      xm = (xa + xb) / 2
    for (const [left, right] of [[XW, xa], [xb, XE]]) {
      const count = Math.ceil((right - left) / 0.64),
        w = (right - left) / count
      for (let i = 0; i < count; i++) {
        const x = left + (i + 0.5) * w,
          z = zc(k, x),
          a = Math.atan2(zc(k, x + w / 2) - zc(k, x - w / 2), w)
        const p = local([x, height, z], a)
        for (let j = 0; j < 2; j++) {
          const [bx, , bz] = p(j ? 0.012 : 0, 0, 0)
          block(bx, height - 0.407 + j * 0.21, bz, w + 0.006, 0.205, 0.39, sand[(i + 2 * j + k) % 6], a)
        }
        flag(x, height - 0.018, z, w - 0.003, 0.075, 0.46, a, caps[(i + 2 * k) % 4])
        if (i % 2 === 0) guide(p(0, -0.107, 0.223))
        if ((i + k) % 2 === 1) creviceMoss(p(((i % 3) - 1) * 0.11, -0.302, 0.206), 0.19, 0.042, 0.075, a, i + k)
        if ((i + k * 2) % 3 === 0) creviceMoss(p(w * 0.34, -0.096, 0.218), 0.14, 0.034, 0.065, a, i + k + 1)
      }
    }
    // The fill starts behind the risers, including inside each stair cut.
    for (const [a, b] of [[XW, xa], [xa, xb], [xb, XE]]) {
      const n = Math.ceil((b - a) / 0.64),
        w = (b - a) / n
      for (let i = 0; i < n; i++) {
        const x = a + (i + 0.5) * w,
          z0 = a === xa ? zc(k, xm) + 0.167 : zc(k, x),
          z1 = k === 2 ? BACK : zc(k + 1, x) + 0.22
        block(x, (height - 0.04) / 2, (z0 + z1) / 2, w + 0.001, height - 0.04, z1 - z0, k === 2 ? '#694336' : '#603d43')
      }
    }
    for (let i = 0; i < 3; i++) {
      const z = zc(k, xm) - 0.68 + i * 0.34,
        top = height - 0.5 + (i + 1) / 6
      block(xm, top - 0.102, z, 1.19, 0.205, 0.34, '#ce7954')
      flag(xm, top - 0.018, z, 1.195, 0.045, 0.343, 0, caps[i])
      block(xm, top - 0.054, z - 0.174, 1.14, 0.024, 0.01, gold, 0, true)
      for (const dx of [-0.535, 0.535]) block(xm + dx, top - 0.053, z - 0.181, 0.056, 0.025, 0.012, sun, 0, true)
    }
  }
  for (let k = 0; k < 3; k++) {
    const za = [47.96, 49.18, 50.29][k],
      zb = [49.18, 50.29, 52.05][k],
      h = (k + 1) / 2
    for (const x of [7.55, 13.65]) {
      const near = x > 10
      for (let j = 0; j <= k * 2 + 1; j++) {
        let a = za,
          i = 0
        while (a < zb - 0.01) {
          const b = Math.min(zb, a + (i === 0 && j % 2 ? 0.34 : 0.61))
          const n = k === 1 && near && j >= 2
          const col = sand[(i + 2 * j + k) % 6],
            u = x + (near ? 0.201 : -0.201),
            y = 0.247 * j
          block(x - (n ? 0.095 : 0), y + 0.12, (a + b) / 2, n ? 0.21 : 0.4, 0.239, b - a - 0.009, n ? '#703348' : col)
          if (!n && near && j <= 1 && (i + k) % 2 === 0)
            creviceMoss([u + 0.008, y + 0.012, (a + b) / 2], 0.16, 0.032, 0.05, PI / 2, i + j + k)
          a = b
          i++
        }
      }
      const count = Math.ceil((zb - za) / 0.52),
        d = (zb - za) / count
      for (let i = 0; i < count; i++) flag(x, h - 0.018, za + d * (i + 0.5), 0.46, 0.072, d - 0.006, 0, caps[(i + k) % 4])
    }
  }
  // Grounded painted floor contact shadows along the east and south terrace masonry footings + inlaid brass route diamonds.
  shadowStrip(13.86, 47.92, 13.86, 52.08, 0.006, 0.34, '#4d2236')
  shadowStrip(13.86, 48.02, 7.55, 48.02, 0.006, -0.32, '#4d2236')
  for (let i = 0; i < 6; i++) routeDiamond(14.38, 47.42 + i * 0.86, 0.105)
  for (let i = 0; i < 4; i++) routeDiamond(15.22, 48.12 + i * 0.94, 0.11)
  for (let i = 0; i < 5; i++) routeDiamond(10.65 + i * 0.78, 46.12, 0.095)
  for (let i = 0; i < 10; i++) {
    const x = XW + 0.3 + i * 0.6
    for (let j = 0; j < 5; j++) block(x + (j % 2 ? 0.065 : 0), j * 0.285 + 0.14, BACK, 0.595, 0.28, 0.38, sand[(i + j * 3) % 6])
    flag(x, 1.482, BACK, 0.595, 0.079, 0.42, 0, caps[i % 4])
  }
  return {
    blade,
    ink,
    gold,
    sun,
    green,
    jade,
    rose,
    offset,
    local,
    xyz,
    rgb,
    tri,
    quad,
    facet,
    loft,
    gem,
    rod,
    line,
    shade,
    block,
    chip,
    XW,
    zc,
    gaps,
    sand,
    caps,
    flag,
    guide,
    creviceMoss,
    waterPool,
    waterSpill,
    lantern,
  }
}
