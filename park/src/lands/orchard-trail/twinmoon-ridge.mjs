// Twinmoon Ridge in the High Orchard camp: the plum wall panel with emblem and dusk lens window, and the brushed-gold alien steed.
import {ctx, cos, sin, V} from '../../core/scene-context.mjs'
import {PI, frame, FY, PLUM_N14, GOLD, imgMat, GN, lens, PLUM, CREAM} from './camp-kit.mjs'
import * as T from 'three'
import {times} from '../../core/lists.mjs'
import twinmoonEmblem from '../../../assets/logos/twinmoon-emblem.png?inline'
import twinmoonDusk from '../../../assets/logos/twinmoon-dusk.png?inline'
import {randomAt} from '../../core/random.mjs'
import {mixPoints} from '../../core/points.mjs'
import {tau} from '../../core/math.mjs'

// 088–089 Twinmoon Ridge. Screen-local metres from the floor. +X is the book-rack
// side, +Z is out into the plaza. The rockwork is cantilevered from the screen
// and cap so that the existing half-height plinth is still the only floor contact.
export function twinmoon() {
  const {put, sign} = ctx,
    A = -PI / 2,
    G = frame(20.55, FY, 38, A)
  const block = (x, y, z, w, h, d, c, lit = false) => put('box', ...G(x, y, z), w, h, d, c, 0, A, 0, lit)
  const ink = '#24112e',
    seam = '#472141',
    bronze = '#a54a28',
    gold = '#ffae35',
    honey = '#ffe076',
    glint = '#fffada',
    ice = '#afffff',
    aqua = '#32eddb'
  const positions = [],
    colors = [],
    inks = new Map()

  function rgb(c) {
    if (typeof c !== 'string') return c
    if (!inks.has(c)) inks.set(c, new T.Color(c).toArray())
    return inks.get(c)
  }
  const tint = (c, k) => rgb(c).map(x => x * k)
  function tri(a, b, c, u, v = u, w = u) {
    positions.push(...a, ...b, ...c)
    colors.push(...rgb(u), ...rgb(v), ...rgb(w))
  }
  function quad(a, b, c, d, u, v = u, w = u, x = u) {
    tri(a, b, c, u, v, w)
    tri(a, c, d, u, w, x)
  }

  // Parallel sections transported along each spine. A stripe on the sun-facing
  // facet and reflected cyan below give the cast metal a crisp moving silhouette.
  const alloy = [
    honey,
    '#ffd45b',
    '#fff9cb',
    '#eda039',
    '#9c4821',
    '#663032',
    '#71b5ac',
    '#793c25',
    '#d9781f',
    '#ffbd43',
    '#ffef95',
    '#aa4921',
  ]
  function spine(points, radii, c = alloy, n = 7, depth = 1) {
    let prev,
      ref = new T.Vector3(0, 0, 1)
    const path = points.map(p => new T.Vector3(...p))
    path.forEach((p, i) => {
      const axis = path[Math.min(i + 1, path.length - 1)].clone().sub(path[Math.max(0, i - 1)]).normalize()
      ref.addScaledVector(axis, -ref.dot(axis))
      if (ref.lengthSq() < 0.001) ref.set(0, 1, 0).cross(axis)
      ref.normalize()
      const up = ref.clone().cross(axis),
        r = typeof radii === 'number' ? radii : radii[i]
      const ring = times(n, j => {
        const t = (tau * j) / n
        return p.clone().addScaledVector(up, r * cos(t)).addScaledVector(ref, r * depth * sin(t)).toArray()
      })
      if (prev)
        for (let j = 0; j < n; j++) {
          const k = (j + 1) % n,
            t = (tau * (j + 0.5)) / n
          const f = up.y * cos(t) + ref.y * sin(t),
            z = up.z * cos(t) + ref.z * sin(t)
          const band = Array.isArray(c)
            ? c[Math.floor((Math.atan2(z, f) / tau + 1) * c.length) % c.length]
            : tint(c, 0.79 + 0.31 * f + 0.09 * z)
          const shade = i === 1 ? tint(band, 0.68) : band
          if (typeof radii === 'number' || radii[i - 1]) tri(prev[j], prev[k], ring[j], shade, shade, band)
          if (r) tri(ring[j], prev[k], ring[k], band, shade, band)
        }
      prev = ring
    })
  }
  // Closed faceted pods, lamps, glass and catchlights.
  function pod(x, y, z, w, h, d, c, n = 7, tilt = 0) {
    const point = (j, r, t) => {
      const a = (tau * j) / n,
        u = w * r * cos(a),
        v = h * t
      return [x + u * cos(tilt) - v * sin(tilt), y + v * cos(tilt) + u * sin(tilt), z + d * r * sin(a)]
    }
    const tip = point(0, 0, 1),
      toe = point(0, 0, -1)
    for (let j = 0; j < n; j++) {
      const a = point(j, 0.89, -0.45),
        b = point(j + 1, 0.89, -0.45),
        p = point(j, 1, 0.24),
        q = point(j + 1, 1, 0.24)
      const s = 0.89 + 0.21 * cos((tau * (j + 0.5)) / n - 2.3),
        dark = tint(c, s * 0.5),
        mid = tint(c, s)
      tri(toe, b, a, tint(c, 0.33), dark, dark)
      quad(a, b, q, p, dark, dark, mid, mid)
      tri(p, q, tip, mid, mid, tint(c, 1.42))
    }
  }
  function burst(x, y, z, r, c = glint) {
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        quad([x, y, z + 0.004], [x + a * r, y, z], [x + a * r * 0.25, y + b * r * 0.26, z], [x, y + b * r * 1.36, z], c, honey, c, c)
  }
  function shadow(x, y, z, w, h, c = ink) {
    const rim = j => [x + cos((tau * j) / 9) * w, y, z + sin((tau * j) / 9) * h]
    for (let i = 0; i < 9; i++) tri([x, y, z], rim(i), rim(i + 1), ink, c, c)
  }
  // The two sculpted crescents sit exactly over the printed ones. Convex chased
  // bevels, a hot inner edge and deep copper returns are visible on approach.
  function moon(x, y, z, r, angle = 0.76) {
    const at = (u, v, d) => [x + r * (u * cos(angle) - v * sin(angle)), y + r * (v * cos(angle) + u * sin(angle)), z + d * r]
    let last
    for (let i = 0; i <= 16; i++) {
      const t = i / 16,
        a = 1.16 + (tau - 2.32) * t
      const u = cos(a),
        v = sin(a),
        k = 0.42 * sin(PI * t)
      const row = [at(u, v, 0), at(u, v, 0.13), at(u + k * 0.28, v, 0.26), at(u + k, v, 0.14), at(u + k, v, 0)]
      if (last)
        for (let j = 0; j < 4; j++) {
          const color = [bronze, i % 4 === 1 ? honey : '#fff2ae', glint, '#f98734'][j]
          quad(last[j], row[j], row[j + 1], last[j + 1], color, color, j === 1 ? glint : color, j === 1 ? glint : color)
        }
      last = row
    }
  }
  block(0, 2.7, 0, 2.7, 2.2, 0.1, PLUM_N14)
  block(0, 0.85, 0, 2.7, 1.5, 0.1, '#361c49')
  block(0, 3.82, 0.01, 2.74, 0.04, 0.14, GOLD)
  block(0, 3.841, 0.072, 2.736, 0.009, 0.015, honey, true)
  quad([-1.35, 0.1, 0.052], [1.35, 0.1, 0.052], [1.35, 3.8, 0.052], [-1.35, 3.8, 0.052], '#190e2b', '#281133', PLUM_N14, PLUM_N14)
  // Trim only blank margins of N14. Pixel scale is identical on both UV axes.
  const logoGeo = new T.PlaneGeometry(1.29, 1.93),
    uv = logoGeo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setX(i, 0.5 + ((uv.getX(i) - 0.5) * 1.29) / 1.93)
  function print(geo, url, x, y) {
    const m = new T.Mesh(geo, imgMat(url, T.FrontSide, 0))
    m.position.copy(V(...G(x, y, 0.056)))
    m.rotation.y = A
    ctx.groups[GN].add(m)
  }
  print(logoGeo, twinmoonEmblem, -0.675, 2.79)
  const win = lens(1.12, 1.84),
    geo = new T.ShapeGeometry(new T.Shape(win.map(p => new T.Vector2(...p))))
  const wp = geo.attributes.position
  for (let i = 0; i < wp.count; i++) geo.attributes.uv.setXY(i, 0.5 + wp.getX(i) / ((1.84 * 170) / 256), 0.5 + wp.getY(i) / 1.84)
  print(geo, twinmoonDusk, 0.65, 2.76)
  for (let i = 0; i < win.length; i++) {
    const edge = (j, s, d) => [0.65 + win[j][0] * (1 + 0.088 * s), 2.76 + win[j][1] * (1 + 0.058 * s), d],
      k = (i + 1) % win.length
    const bevel = j => [edge(j, 0, 0.053), edge(j, 0, 0.103), edge(j, 0.35, 0.137), edge(j, 0.98, 0.106), edge(j, 1, 0.052)]
    const p = bevel(i),
      q = bevel(k)
    for (let j = 0; j < 4; j++)
      quad(
        p[j],
        p[j + 1],
        q[j + 1],
        q[j],
        [bronze, honey, i % 3 === 1 ? '#cd782b' : gold, seam][j],
        [bronze, glint, honey, bronze][j],
        [bronze, honey, gold, seam][j],
        [bronze, honey, gold, seam][j],
      )
  }
  moon(0.526, 3.074, 0.057, 0.214, 0.74)
  moon(0.866, 3.32, 0.057, 0.104, 0.61)
  for (const [x, y, r] of [[0.39, 3.32, 0.021], [0.72, 3.48, 0.013], [0.88, 2.95, 0.016], [0.76, 3.04, 0.011]])
    burst(x, y, 0.062, r)
  // Overlapping ridge plates are confined to the two lavender shoulders.
  for (const side of [-1, 1]) {
    const pt = (x, y, z) => [side * x, y, z]
    block(side * 1.382, 2.75, 0.006, 0.025, 2.2, 0.07, bronze)
    block(side * 1.382, 2.75, 0.05, 0.009, 2.2, 0.02, '#ffcd78', true)
    for (let i = 0; i < 5; i++) {
      const p = times(7, j => pt(1.38 + j * 0.101, 1.83 + 0.363 * i + 0.09 * sin(j * 0.82 + i) + j * 0.014, 0.004))
      spine(p, 0.009, i % 2 ? gold : honey, 4)
    }
    for (let k = 0; k < 2; k++) {
      const y = 4.13 - 0.19 * k,
        z = 0.06 + 0.063 * k
      const p = [pt(1.05, y + 0.098, z), pt(1.55, y + 0.17, z), pt(1.89, y + 0.063, z), pt(1.99, y - 0.274, z), pt(1.53, y - 0.035, z)]
      const apex = pt(1.61, y + 0.061, z + 0.13)
      for (let i = 0; i < 5; i++)
        tri(p[i], p[(i + 1) % 5], apex, ['#da8da6', '#ffb47d', '#804972', '#602e56', '#ba7a9f'][i], '#894e79', i === 1 ? honey : '#efa3ba')
      spine(p.slice(2), 0.014, alloy, 5)
    }
  }
  // The edge of the poster breaks up into basalt ribs and split sandstone.
  // Each ledge has a broken top, a thin seam of reflected light, a cut face
  // and a deep shadow course. The front cut stops short of Tallymark.
  const sunset = ['#402144', '#713757', '#de5d56', '#ffb370', '#ffdb89']
  const ravine = ['#241737', '#34304b', '#5e4d70', '#14818b', '#52c9b0']
  const outcrop = ['#301932', '#552745', '#944b68', '#de6a68', '#ffb379']
  function mesa(x, y, z, w, h, d, dye, seed, n = 8) {
    const ring = (t, r) =>
      times(n, j => {
        const a = (tau * j) / n,
          b = r * (0.89 + 0.2 * randomAt(j + seed))
        return [x + b * w * sin(a) + t * 0.038 * sin(seed), y + h * (t - 1) + 0.009 * cos(j + seed), z + b * d * cos(a)]
      })
    const rows = [ring(0, 0.8), ring(0.38, 1.04), ring(0.84, 0.91), ring(0.91, 1), ring(1, 0.84)]
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n,
        s = 0.48 + 0.64 * randomAt(seed * 4 + j)
      for (let i = 0; i < 4; i++) {
        const p = rows[i],
          q = rows[i + 1]
        tri(p[j], p[k], q[j], tint(dye[i], s), tint(dye[i], 0.74 * s), tint(dye[i + 1], s))
        tri(q[j], p[k], q[k], tint(dye[i + 1], s * 0.77), tint(dye[i], s), tint(dye[i + 1], s))
      }
      tri(rows[4][j], rows[4][k], [x, y + 0.01, z], tint(dye[4], s), dye[3], dye[4])
      tri(rows[0][j], rows[0][k], [x, y - h, z], ink)
    }
  }
  block(-0.6, 0.2, 1, 0.95, 0.4, 0.7, '#4a3260')
  block(-0.6, 0.41, 1, 1, 0.04, 0.75, GOLD)
  sign('Twinmoon Ridge', ...G(-0.6, 0.2, 1.355), 0.82, 0.15, PLUM, A, CREAM)
  block(-0.6, 0.405, 1.378, 0.994, 0.015, 0.01, honey, true)
  for (const [i, x, y, w] of [
    [0, 0.855, 2.23, 0.12],
    [1, 0.98, 2.39, 0.092],
    [2, 1.096, 2.45, 0.075],
    [3, 1.16, 2.27, 0.079],
    [4, 1.237, 2.13, 0.056],
    [5, 0.18, 1.986, 0.084],
    [6, 0.095, 1.887, 0.075],
  ])
    mesa(x, y, 0.185, w, 0.89, 0.105, sunset, 7 + i, 6)
  mesa(0.938, 1.91, 0.366, 0.264, 1.19, 0.216, sunset, 29)
  mesa(0.158, 1.87, 0.341, 0.183, 0.936, 0.195, outcrop, 2)
  mesa(0.93, 1.584, 0.521, 0.18, 0.814, 0.171, outcrop, 5)
  mesa(0.811, 1.332, 0.603, 0.204, 0.638, 0.17, ravine, 6)
  mesa(0.536, 1.167, 0.537, 0.302, 0.484, 0.192, ravine, 9)
  mesa(0.118, 0.826, 0.727, 0.254, 0.326, 0.273, ravine, 2)
  mesa(-0.277, 0.731, 0.989, 0.36, 0.362, 0.31, ravine, 14)
  mesa(-0.712, 0.716, 1.021, 0.359, 0.38, 0.319, outcrop, 17)
  mesa(-0.972, 0.628, 0.902, 0.171, 0.28, 0.191, ravine, 7)
  // Dovetailed voussoirs, with fresh fractured ends on both sides of the joint.
  function arch(x, y, z, w, h, thick, d, n, c) {
    const point = (i, j, t) => {
      const a = (i * PI) / n,
        r = j * (0.86 + randomAt(i + 3) * 0.21)
      return [x + (w + r * thick) * cos(a), y + (h + r * thick) * sin(a), z + t * d * (0.86 + randomAt(i + 8) * 0.28)]
    }
    for (let i = 0; i < n; i++) {
      const left = i + 0.008,
        right = i + 1 - 0.008
      const cross = s => [point(s, 0, -1), point(s, 0, 1), point(s, 0.64, 1.11), point(s, 1, 0.83), point(s, 1, -1)]
      const a = cross(left),
        b = cross(right)
      for (let j = 0; j < 5; j++) {
        const k = (j + 1) % 5,
          base = [c[0], c[1], c[3], c[4], c[1]][j],
          q = 0.66 + 0.4 * randomAt(i + 2)
        quad(a[j], a[k], b[k], b[j], tint(base, q), tint(base, q * 1.22), base, tint(base, q * 0.72))
      }
      for (const s of [a, b]) for (let j = 1; j < 4; j++) tri(s[0], s[j], s[j + 1], ink, c[1], ink)
    }
  }
  arch(0.508, 1.55, 0.375, 0.273, 0.389, 0.104, 0.104, 11, sunset)
  arch(0.63, 0.698, 0.716, 0.192, 0.242, 0.077, 0.084, 7, outcrop)
  // Slung footbridge below the stone crossing.
  const step = t => [0.203 + 0.585 * t, 1.544 + 0.05 * t - 0.069 * sin(t * PI), 0.535 + 0.045 * t]
  for (let i = 0; i < 13; i++) {
    const [x, y, z] = step(i / 12)
    block(x, y, z, 0.042, 0.017, 0.105, i % 3 === 1 ? '#cf763d' : honey)
    if (!(i % 3))
      for (const s of [-1, 1])
        spine([[x, y, z + s * 0.048], [x, y + 0.091, z + s * 0.048]], 0.006, gold, 4)
  }
  for (const s of [-1, 1])
    spine(
      times(9, i => {
        const [x, y, z] = step(i / 8)
        return [x, y + 0.09, z + s * 0.048]
      }),
      0.005,
      honey,
      4,
    )
  // Folded strips share the same stream bed. Lighter edges curl over each lip.
  const falls = [
    [0.56, 1.876, 0.094],
    [0.493, 1.833, 0.149],
    [0.5, 1.593, 0.192],
    [0.522, 1.554, 0.243],
    [0.524, 1.217, 0.262],
    [0.56, 1.194, 0.402],
    [0.469, 1.19, 0.668],
    [0.42, 1.143, 0.742],
    [0.365, 0.84, 0.764],
    [0.254, 0.851, 0.873],
    [0.241, 0.854, 0.951],
    [0.219, 0.806, 0.987],
    [0.19, 0.598, 1.004],
  ]
  for (let i = 0; i < 6; i++) {
    const p = falls.map(([x, y, z], j) => [x + (i - 2.5) * (0.026 + 0.005 * sin(j)), y + (i % 2) * 0.005, z + (i % 2) * 0.013])
    if (i)
      for (let j = 1; j < p.length; j++) {
        const a = p[j - 1],
          b = p[j],
          q = v => [v[0] - 0.028, v[1] - 0.003, v[2] + (i % 2 ? -0.013 : 0.013)]
        const stripe = [ice, '#19c8db', '#037baa', aqua, '#46ece7'][i - 1]
        quad(q(a), a, b, q(b), stripe, j % 3 === 0 ? ice : stripe, j % 3 === 1 ? ice : stripe, stripe)
      }
  }
  for (const [x, y, z] of [falls[5], falls[9], falls[12]]) {
    pod(x, y, z, 0.108, 0.014, 0.049, aqua, 9)
    for (let i = 0; i < 7; i++)
      pod(x + 0.024 * (i - 3), y + 0.018 + 0.031 * randomAt(i), z + 0.008, 0.009, 0.024 * randomAt(i) + 0.004, 0.01, ice, 4)
  }
  // Doorway is recessed so the brass lamps and trading trunks read in silhouette.
  quad([0.44, 0.64, 0.681], [0.85, 0.64, 0.681], [0.85, 0.958, 0.681], [0.44, 0.958, 0.681], bronze, bronze, ink, ink)
  block(0.636, 0.677, 0.734, 0.46, 0.035, 0.21, '#c17042')
  function lamp(x, y, z, s) {
    spine([[x, y, z], [x, y + 0.06 * s, z]], 0.007 * s, bronze, 4)
    pod(x, y + 0.046 * s, z, 0.02 * s, 0.036 * s, 0.019 * s, '#fff894', 5)
    pod(x, y + 0.072 * s, z, 0.028 * s, 0.013 * s, 0.028 * s, gold, 5)
    burst(x, y + 0.046 * s, z + 0.022 * s, 0.014 * s)
  }
  for (const x of [0.534, 0.736]) {
    lamp(x, 0.698, 0.776, 1.27)
    block(x + 0.048, 0.718, 0.784, 0.055, 0.054, 0.052, '#824330')
    block(x + 0.048, 0.728, 0.813, 0.055, 0.013, 0.008, gold)
  }
  // Gold switchbacks and tiny ridge beacons climb to the folding shelter.
  const path = [
    [0.734, 1.24, 0.81],
    [0.949, 1.34, 0.775],
    [0.946, 1.398, 0.733],
    [0.758, 1.493, 0.69],
    [0.788, 1.594, 0.58],
    [1.036, 1.684, 0.579],
    [1.051, 1.746, 0.565],
    [0.903, 1.834, 0.557],
    [0.891, 1.926, 0.496],
  ]
  spine(path, 0.019, honey, 5)
  for (const [x, y, z] of path) lamp(x, y, z, 0.68)
  const fly = [0.872, 2.187, 0.315],
    door = [0.957, 2.106, 0.518]
  for (const s of [-1, 1]) {
    const hem = [0.965 + s * 0.165, 1.926, 0.515],
      back = [0.896 + s * 0.15, 1.926, 0.215],
      fold = [0.921 + s * 0.11, 2.04, 0.404]
    tri(fly, back, fold, '#ffb666', '#a62949', '#ff504a')
    tri(hem, back, fold, '#812949', '#641837', '#ff7046')
    tri(fly, door, fold, honey, '#ec462e', '#f95c56')
    tri(hem, door, fold, '#ce2946', gold, '#ff7962')
    tri(hem, door, [0.961, 1.928, 0.49], bronze, '#ff971c', glint)
    spine([fly, door, hem], 0.008, honey, 4)
  }
  lamp(0.966, 1.918, 0.525, 1.35)
  // Three pack-carriers of the ridge caravan. Each carries a different load.
  for (let i = 0; i < 3; i++) {
    const a = 1.41 + 0.395 * i,
      x = 0.508 + 0.378 * cos(a),
      y = 1.55 + 0.49 * sin(a),
      z = 0.417
    for (const s of [-1, 1])
      spine([[x + s * 0.033, y - 0.014, z], [x + s * 0.014, y + 0.044, z]], 0.006, bronze, 3)
    pod(x, y + 0.047, z, 0.044, 0.024, 0.024, '#a64d28', 5)
    spine([[x + 0.026, y + 0.047, z], [x + 0.043, y + 0.085, z], [x + 0.06, y + 0.077, z]], 0.01, bronze, 4)
    pod(x - 0.008, y + 0.069, z, 0.027, 0.019 + 0.008 * i, 0.025, [gold, aqua, '#f64363'][i], 5)
    if (!i) {
      spine([[x, y + 0.055, z], [x, y + 0.194, z]], 0.003, honey, 3)
      tri([x, y + 0.194, z], [x - 0.089, y + 0.18, z], [x, y + 0.139, z], '#f94344', '#ffb329', '#be1c57')
    }
  }
  function glass(x, y, z, s) {
    for (const j of [-1, 0, 1]) {
      const l = s * (1 - 0.33 * Math.abs(j))
      spine(
        [[x, y, z], [x + 0.22 * l * j, y + 0.5 * l, z], [x + 0.54 * l * j, y + l, z]],
        [0.013, l * 0.18, 0],
        ['#ffa7c7', '#b886ff', '#6b40cc', '#63ddec', ice],
        5,
      )
    }
  }
  for (const p of [
    [0.16, 1.9, 0.414, 0.127],
    [0.837, 1.327, 0.789, 0.143],
    [0.815, 0.692, 0.825, 0.099],
    [-0.807, 0.696, 1.177, 0.121],
    [0.044, 0.812, 0.779, 0.103],
  ])
    glass(...p)
  // N39. A suspended seed capsule walks on three very different pairs of stilts.
  // Its neck and horns curl in opposite directions, framing the mask with open air.
  const neck = [
    [-0.395, 1.104, 1.01],
    [-0.47, 1.208, 1.007],
    [-0.48, 1.332, 1.003],
    [-0.499, 1.437, 1.013],
    [-0.578, 1.535, 1.035],
    [-0.691, 1.559, 1.061],
    [-0.78, 1.49, 1.095],
    [-0.838, 1.393, 1.127],
  ]
  const cut = [0.141, 0.125, 0.101, 0.091, 0.088, 0.079, 0.076, 0.065]
  spine(neck, cut, seam, 9)
  for (let i = 1; i < neck.length; i++) {
    const a = neck[i - 1],
      b = neck[i],
      r = cut[i - 1]
    spine([a, mixPoints(a, b, 0.15), mixPoints(a, b, 0.82), b], [r * 0.93, r * 1.13, cut[i] * 1.12, cut[i] * 0.93], alloy, 10)
    if (i <= 5) {
      const [x, y, z] = mixPoints(a, b, 0.47),
        dx = -(a[1] - b[1]) / Math.hypot(a[0] - b[0], a[1] - b[1]),
        dy = (a[0] - b[0]) / Math.hypot(a[0] - b[0], a[1] - b[1])
      spine(
        [[x, y, z], [x + 0.96 * r * dx, y + 0.96 * r * dy, z], [x + 1.41 * r * dx + 0.038, y + 1.41 * r * dy - 0.022, z]],
        [0.043, 0.036, 0],
        ['#ffe59a', '#eaa72e', '#5fe4cb', '#076376'],
        5,
      )
    }
  }
  const trunk = [
    [-0.51, 1.134, 1.012],
    [-0.403, 1.085, 1.01],
    [-0.269, 1.077, 1.003],
    [-0.123, 1.118, 0.992],
    [0.006, 1.151, 0.977],
    [0.099, 1.123, 0.951],
    [0.156, 1.075, 0.939],
  ]
  const bulk = [0.048, 0.154, 0.119, 0.082, 0.106, 0.087, 0.013]
  spine(trunk, bulk, seam, 9)
  for (let i = 1; i < trunk.length; i++) {
    const a = trunk[i - 1],
      b = trunk[i]
    spine(
      [a, mixPoints(a, b, 0.31), mixPoints(a, b, 0.91), b],
      [bulk[i - 1] * 0.95, bulk[i - 1] * 0.91 + bulk[i] * 0.32, bulk[i] * 1.097, bulk[i] * 0.91],
      alloy,
      11,
      0.829,
    )
  }
  // Splayed pads are load-bearing tripods. The sixth reaches forward to greet
  // the expedition leader. Offsetting each elbow keeps the far legs legible.
  function stride(hip, knee, heel, x, y, z, raised = false) {
    const foot = [x, y + 0.046, z]
    spine([hip, mixPoints(hip, knee, 0.38), knee, heel, foot], [0.047, 0.042, 0.02, 0.018, 0.013], alloy, 7)
    for (const [i, p] of [hip, knee, heel, foot].entries()) {
      const r = [0.054, 0.029, 0.022, 0.021][i]
      pod(...p, r, r * 1.12, r, i ? gold : bronze, 6)
      if (i === 0 || i === 1) pod(p[0], p[1], p[2] + r * 0.85, r * 0.49, r * 0.49, r * 0.26, i ? honey : aqua, 5)
    }
    if (!raised) shadow(x, y + 0.003, z, 0.068, 0.049, '#6d3348')
    const fan = [[-0.069, 0], [-0.014, -0.049], [0.043, 0.024], [-0.026, 0.043]].map(([u, v]) => [x + u, y + (raised ? -u * 0.57 : 0), z + v])
    for (let i = 0; i < 4; i++) {
      const p = fan[i],
        q = fan[(i + 1) % 4]
      tri(foot, p, q, honey, i % 2 ? bronze : gold, i % 2 ? gold : honey)
      tri([x, y, z], p, q, '#296880', bronze, seam)
    }
  }
  stride([-0.381, 1.091, 0.943], [-0.52, 0.932, 0.899], [-0.621, 0.886, 0.867], -0.649, 0.701, 0.871)
  stride([-0.191, 1.097, 0.921], [-0.148, 0.934, 0.888], [-0.23, 0.866, 0.844], -0.285, 0.723, 0.867)
  stride([0.046, 1.129, 0.906], [0.151, 0.993, 0.843], [0.108, 0.92, 0.812], 0.054, 0.82, 0.813)
  stride([-0.404, 1.111, 1.091], [-0.532, 0.993, 1.166], [-0.668, 1.103, 1.181], -0.755, 0.969, 1.193, true)
  stride([-0.261, 1.058, 1.084], [-0.287, 0.939, 1.152], [-0.402, 0.885, 1.16], -0.455, 0.714, 1.165)
  stride([0.027, 1.146, 1.064], [0.046, 0.98, 1.092], [-0.077, 0.893, 1.084], -0.033, 0.731, 1.068)
  // A ribbed tidal sail. Each scallop has a recessed jewel line and a brighter
  // inner fan, like a second crescent trapped within the first.
  const tips = [
    [-0.404, 1.494],
    [-0.298, 1.606],
    [-0.161, 1.684],
    [0.004, 1.66],
    [0.151, 1.591],
    [0.235, 1.481],
    [0.296, 1.366],
    [0.319, 1.241],
    [0.28, 1.141],
  ]
  const ribs = tips.map(([x, y], i) => {
    const base = [-0.365 + 0.047 * i, 1.149 + 0.055 * sin(i * 0.4), 1.014],
      tip = [x, y, 1 + 0.047 * sin(i * 0.69)]
    const mid = mixPoints(base, tip, 0.55)
    mid[0] -= 0.056
    mid[1] += 0.032
    mid[2] += 0.026
    spine([base, mid, tip], [0.016, 0.007, 0.004], alloy, 5)
    return [base, mid, tip]
  })
  for (let i = 1; i < ribs.length; i++) {
    const [a, b, c] = ribs[i - 1],
      [d, e, f] = ribs[i],
      scallop = mixPoints(mixPoints(c, f, 0.5), mixPoints(a, d, 0.5), 0.108)
    const fold = mixPoints(b, e, 0.5)
    fold[2] -= 0.022
    quad(a, d, e, b, glint, aqua, '#107788', '#1cbbb2')
    tri(b, e, fold, '#096b75', '#028395', aqua)
    for (const [p, q] of [[b, c], [e, f]])
      quad(p, q, scallop, fold, '#10bab0', '#163151', '#085365', '#17a0a6')
    spine([c, scallop, f], 0.009, alloy, 5)
    const star = mixPoints(fold, scallop, 0.23 + 0.26 * sin(i * 1.27))
    burst(star[0], star[1], star[2] + 0.031, i % 2 ? 0.019 : 0.011)
  }
  // Vermilion and orchid ribbons unspool into two compass stars.
  for (const s of [-1, 1]) {
    const rope = times(13, j => {
      const t = j / 12
      return [
        0.023 + 0.577 * t + s * 0.043 * t,
        1.186 - 0.31 * t + 0.063 * sin(t * 7.9 + s * 0.57) + s * 0.068 * t,
        0.987 + 0.042 * cos(t * 6 + s),
      ]
    })
    spine(
      rope,
      times(13, i => 0.038 - i * 0.0025),
      s > 0 ? ['#ffd373', '#ff6341', '#ac2147', '#761342'] : ['#f55c91', '#ae2450', '#5b2243', '#ffc161'],
      6,
      0.42,
    )
    burst(...rope[12], 0.048)
  }
  // Heart mask: two halves close around a third, sapphire eye. The lower shell
  // curves toward the viewer, putting all three pupils on the same sightline.
  const face = (u, v, w) => [
    -0.856 + u * 0.957 - v * 0.15 - w * 0.252,
    1.375 + v * 0.967 - w * 0.251 + u * 0.08,
    1.127 + u * 0.267 + v * 0.223 + w * 0.937,
  ]
  const outline = [[0, 0.14], [0.124, 0.2], [0.204, 0.143], [0.224, 0.05], [0.171, -0.065], [0.067, -0.187], [0, -0.207]]
  for (const s of [-1, 1]) {
    const edge = outline.map(([u, v]) => face(s * u, v, 0.023)),
      lip = outline.map(([u, v]) => face(s * u * 0.87, v * 0.86, 0.119))
    const cheek = face(0.067 * s, 0.012, 0.152),
      back = face(0, 0, -0.153)
    for (let i = 0; i < 6; i++) {
      tri(back, edge[i], edge[i + 1], bronze, i % 2 ? gold : honey, bronze)
      quad(edge[i], edge[i + 1], lip[i + 1], lip[i], i < 3 ? glint : gold, bronze, i < 3 ? gold : '#ffb256', i === 2 ? glint : honey)
      tri(lip[i], lip[i + 1], cheek, i > 3 ? glint : honey, i > 3 ? glint : gold, '#ffb039')
    }
    // Lacquer bezels, iris, pupil and twin pin lights.
    const eye = (u, v, w, rx, ry, rz, color) => pod(...face(u * s, v, w), rx, ry, rz, color, 9, -s * 0.475)
    eye(0.108, 0.009, 0.146, 0.078, 0.108, 0.034, seam)
    eye(0.108, 0.009, 0.158, 0.066, 0.092, 0.037, '#bb4379')
    eye(0.107, 0.016, 0.169, 0.061, 0.081, 0.037, '#24102e')
    eye(0.106, 0.031, 0.178, 0.054, 0.063, 0.038, '#140a23')
    eye(0.085, 0.057, 0.214, 0.019, 0.019, 0.013, glint)
    eye(0.119, 0.028, 0.216, 0.009, 0.009, 0.007, ice)
    const lift = s > 0 ? 0.03 : 0
    spine(
      [
        face(s * 0.045, 0.074 + lift, 0.168),
        face(s * 0.104, 0.126 + lift, 0.162),
        face(s * 0.184, 0.119 + lift, 0.144),
        face(s * 0.211, 0.159 + lift, 0.119),
      ],
      [0.006, 0.021, 0.017, 0],
      alloy,
      6,
    )
    for (let k = 0; k < 3; k++) pod(...face(s * (0.052 + 0.021 * k), -0.088 + 0.011 * k, 0.145), 0.007, 0.006, 0.005, bronze, 4)
  }
  pod(...face(0, 0.105, 0.146), 0.056, 0.077, 0.033, '#582335')
  pod(...face(0, 0.105, 0.168), 0.045, 0.058, 0.03, '#0472c1')
  pod(...face(0, 0.098, 0.189), 0.026, 0.041, 0.021, aqua)
  burst(...face(0, 0.114, 0.213), 0.015)
  spine(
    [face(-0.037, -0.117, 0.146), face(-0.014, -0.132, 0.147), face(0.024, -0.135, 0.147), face(0.056, -0.111, 0.148)],
    [0.003, 0.006, 0.006, 0.002],
    ink,
    5,
  )
  for (const s of [-1, 1]) {
    const x = -0.802 + s * 0.209,
      y = 1.734 + s * 0.008,
      z = 1.087 + s * 0.035
    const root = face(s * 0.135, 0.138, 0)
    const arc = times(17, j => [x + s * 0.099 * cos((j * tau) / 16), y + 0.102 * sin((j * tau) / 16), z - 0.026 * cos((j * tau) / 16)])
    spine(
      [
        root,
        [x - s * 0.108, 1.63, z],
        [x - s * 0.089, y + 0.049, z],
        [x, y + 0.103, z],
        [x + s * 0.074, y + 0.117, z],
        [x + s * 0.142, y + 0.085, z],
      ],
      [0.043, 0.029, 0.024, 0.014, 0.008, 0],
      alloy,
      7,
    )
    spine(arc, 0.008, alloy, 5)
    spine([arc[4], [x, y, z]], 0.003, honey, 3)
    pod(x, y, z, 0.038, 0.042, 0.037, s > 0 ? '#fff2af' : aqua, 7)
    burst(x - 0.012, y + 0.01, z + 0.033, 0.017)
  }
  // A child-sized expedition figurine on the return, offering a pocket model.
  // All three sampling cartons hang from the left rail, clear of the floor.
  function souvenir(x, y, z, s, dye, pose) {
    pod(x, y + 0.035 * s, z, 0.04 * s, 0.021 * s, 0.017 * s, dye, 5)
    for (const j of [-1, 1])
      spine([[x + 0.022 * j * s, y + 0.034 * s, z], [x + 0.032 * j * s, y, z]], 0.004 * s, dye, 4)
    const head = [x + (0.049 + 0.008 * pose) * s, y + (0.071 + 0.006 * pose) * s, z]
    spine([[x + 0.02 * s, y + 0.04 * s, z], [x + 0.026 * s, y + 0.078 * s, z], head], [0.012 * s, 0.007 * s, 0.01 * s], dye, 4)
    pod(...head, 0.015 * s, 0.012 * s, 0.01 * s, dye, 5)
    tri([x - 0.053 * s, y + 0.072 * s, z], [x + 0.016 * s, y + 0.049 * s, z], [x - 0.026 * s, y + 0.038 * s, z], honey, dye, aqua)
  }
  block(-1.508, 0.912, 0.269, 0.829, 0.064, 0.354, '#cf9659')
  block(-1.508, 0.931, 0.449, 0.829, 0.016, 0.016, honey, true)
  for (let i = 0; i < 3; i++) {
    const x = -1.865 + 0.233 * i,
      c = [gold, '#55dfd2', '#ff645c'][i]
    block(x, 1.135, 0.277, 0.227, 0.377, 0.169, '#422344')
    block(x, 1.137, 0.367, 0.191, 0.328, 0.017, ink)
    for (const s of [-1, 1]) {
      spine([[x + 0.093 * s, 1.01, 0.378], [x + 0.093 * s, 1.221, 0.378], [x, 1.298, 0.378]], 0.006, gold, 4)
      block(x + s * 0.068, 0.997, 0.403, 0.031, 0.044, 0.021, s > 0 ? c : CREAM)
    }
    souvenir(x, 1.044, 0.411, 1.411, c, i - 1)
    moon(x - 0.023, 1.223, 0.38, 0.036)
    block(x, 1.03, 0.39, 0.192, 0.012, 0.019, bronze)
  }
  block(-1.188, 0.579, 0.767, 0.361, 0.068, 0.49, '#5e304d')
  block(-1.188, 0.579, 0.389, 0.361, 0.069, 0.388, '#5e304d')
  shadow(-1.224, 0.614, 0.9, 0.132, 0.1)
  for (const s of [-1, 1]) {
    pod(-1.237 + 0.046 * s, 0.678, 0.902, 0.043, 0.092, 0.053, '#29244c', 6)
    pod(-1.209 + 0.046 * s, 0.631, 0.899, 0.067, 0.032, 0.051, '#ff9856', 6)
  }
  pod(-1.25, 0.791, 0.903, 0.109, 0.164, 0.123, '#166399', 8, 0.22)
  pod(-1.353, 0.783, 0.904, 0.078, 0.113, 0.122, '#23294d')
  spine([[-1.365, 0.883, 0.779], [-1.365, 0.883, 1.022]], 0.051, '#28c2ba', 9)
  pod(-1.365, 0.883, 1.024, 0.052, 0.052, 0.013, '#135269', 8)
  pod(-1.365, 0.883, 1.037, 0.029, 0.027, 0.012, aqua, 8)
  for (let i = 0; i < 3; i++) {
    const y = 1.037 + 0.048 * i
    spine(
      [[-1.25, 1.036, 0.902], [-1.31 + 0.013 * i, y, 0.896], [-1.358 + 0.032 * i, y + 0.03, 0.897], [-1.401 + 0.035 * i, y + 0.008, 0.912]],
      [0.023, 0.037, 0.031, 0.009],
      ['#ffb352', '#ff7943', '#d62245', '#ec3455'],
      7,
    )
  }
  pod(-1.225, 0.995, 0.91, 0.128, 0.127, 0.123, '#ff8a2c', 10)
  for (const s of [-1, 1]) {
    pod(-1.144, 1.023, 0.91 + s * 0.066, 0.038, 0.051, 0.031, ink, 7, 0.424)
    pod(-1.135, 1.046, 0.91 + s * 0.09, 0.013, 0.015, 0.009, glint, 5)
    const hand = [-1.047, 0.988, 1.025 + 0.04 * s]
    spine([[-1.217, 0.81, 0.908 + 0.086 * s], [-1.137, 0.866, 0.961 + 0.089 * s], hand], [0.033, 0.028, 0.017], '#ff963b', 6)
    pod(...hand, 0.045, 0.018, 0.022, '#ffb050', 6)
  }
  souvenir(-1.05, 1.003, 1.034, 1.147, honey, -1)
  // Crescent control and brass detents on the right-hand end of the base.
  block(0.791, 0.519, 0.647, 0.327, 0.312, 0.19, seam)
  pod(0.791, 0.552, 0.748, 0.117, 0.116, 0.033, ink, 12)
  moon(0.791, 0.552, 0.788, 0.084)
  for (let i = 0; i < 13; i++) {
    const a = (i * PI) / 12
    spine(
      [[0.791 + 0.115 * cos(a), 0.552 + 0.115 * sin(a), 0.754], [0.791 + 0.134 * cos(a), 0.552 + 0.134 * sin(a), 0.754]],
      0.004,
      honey,
      3,
    )
  }
  const relief = new T.BufferGeometry()
  relief.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  relief.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const model = new T.Mesh(relief, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
  model.position.copy(V(...G(0, 0, 0)))
  model.rotation.y = A
  model.name = 'Twinmoon Ridge · The last crossing'
  ctx.groups[GN].add(model)
}
