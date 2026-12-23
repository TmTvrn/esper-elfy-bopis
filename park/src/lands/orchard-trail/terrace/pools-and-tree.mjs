// Drifting Terrace: the reflecting pools and cascades, lanterns and the broad twisted tree.
import {FY, PI, STONE} from './palette.mjs'
import {cos, sin, V} from '../../../core/scene-context.mjs'
import * as T from 'three'
import {randomAt} from '../../../core/random.mjs'
import {tau} from '../../../core/math.mjs'

export function buildTerracePoolsAndTree({
  blade,
  waterPool,
  waterSpill,
  block,
  sand,
  shade,
  creviceMoss,
  lantern,
  glow,
  quad,
  gold,
  loft,
  rod,
  guide,
  local,
  tri,
  gem,
  sun,
  line,
  add,
  put,
  sign,
  green,
  ink,
  offset,
  chip,
  jade,
  rose,
}) {
  // Three-tier shallow reflecting pools & cascading water steps descending diagonally from the twisted tree's skylight.
  waterPool(10.96, 11.66, 50.34, 50.68, 1.5)
  waterSpill(11.3, 50.34, 1.49, 50.14, 0.99, 0.24)
  waterPool(10.74, 11.76, 49.42, 50.22, 1.0)
  waterSpill(11.24, 49.42, 0.99, 49.18, 0.49, 0.26)
  waterPool(10.72, 11.64, 48.36, 49.18, 0.5)
  waterSpill(10.88, 48.36, 0.49, 48.14, 0.15, 0.2)
  // Ground-level stone catch basin (clear of Plant Room tiles x>=11.2 and Tier 0 stairs x<=9.2).
  block(10.83, 0.061, 47.98, 0.72, 0.122, 0.48, sand[1])
  shade([10.83, 0.005, 47.98], 0.44, 0.32, '#492134')
  waterPool(10.5, 11.16, 47.76, 48.2, 0.16)
  creviceMoss([10.52, 0.17, 47.78], 0.18, 0.045, 0.08, 0.4, 0)
  creviceMoss([11.15, 0.17, 47.82], 0.16, 0.042, 0.08, -0.3, 1)
  // Four glowing amber botanical garden lanterns framing the terrace corners, stairs and reflecting cascade.
  lantern(13.52, 0.5, 48.16, 0.48, 0.92)
  lantern(11.96, 1.0, 49.48, 0.52, 1.15)
  lantern(9.56, 1.5, 50.62, 0.56, 0.85)
  lantern(10.18, 0, 47.82, 0.64, 1.02)
  glow(11.24, FY + 0.55, 48.82, 1.55)
  glow(13.52, FY + 0.65, 48.16, 1.15)
  // Three miniature fruit in the recessed east return, warmly backlit inside an amber-glowing carved stone alcove.
  // (Back wall at x=13.662 is clad in M15F sage planter tile above with warm amber vertex backlight.)
  quad([13.662, 0.955, 49.19], [13.662, 0.955, 50.28], [13.86, 0.955, 50.28], [13.86, 0.955, 49.19], '#ffdc7a', '#fff5be', 1)
  quad([13.662, 0.51, 49.19], [13.86, 0.51, 49.19], [13.86, 0.955, 49.19], [13.662, 0.955, 49.19], '#6d2c3a', '#e08a42', 0.92)
  quad([13.662, 0.51, 50.28], [13.662, 0.955, 50.28], [13.86, 0.955, 50.28], [13.86, 0.51, 50.28], '#6d2c3a', '#e08a42', 0.92)
  block(13.73, 0.944, 49.735, 0.12, 0.024, 1.04, gold, 0, true)
  for (let i = 0; i < 3; i++) {
    const z = 49.375 + i * 0.356,
      c = ['#c4589f', '#ffbb15', '#ff493f'][i],
      edge = ['#732953', '#cc6812', '#ac1734'][i]
    const row = [[0.53, 0], [0.553, 0.083], [0.631, 0.12], [0.713, 0.1], [0.797, 0.045], [0.85, 0]]
    block(13.78, 0.514, z, 0.28, 0.045, 0.329, '#ed9260')
    shade([13.779, 0.538, z], 0.13, 0.13, '#582136')
    loft(
      row.map(([h, r]) => [[13.779, h, z], r, r, c]),
      16,
      0,
      [edge, c, c, c],
    )
    for (let j = 0; j < 8; j++) {
      const p = (h, r) => [13.779 + cos((j * PI) / 4) * r, h, z + sin((j * PI) / 4) * r]
      for (let q = 1; q < row.length - 1; q++) rod(p(...row[q]), p(...row[q + 1]), 0.006, edge, 0.004, 3)
    }
    rod([13.779, 0.845, z], [13.785, 0.872, z], 0.009, gold, 0.005, 4)
    guide([13.785, 0.904, z])
  }
  // Cast enamel shield. The crest is modelled in relief, as is the bevel round the plate.
  const plaque = local([13.857, 0.836, 51.18], PI / 2)
  const rim = [
    [-0.757, 0.307],
    [-0.56, 0.403],
    [-0.25, 0.468],
    [0.25, 0.468],
    [0.56, 0.403],
    [0.757, 0.307],
    [0.757, -0.282],
    [0.38, -0.428],
    [0, -0.559],
    [-0.38, -0.428],
    [-0.757, -0.282],
  ]
  for (let i = 0; i < rim.length; i++) {
    const [a, b] = rim[i],
      [c, d] = rim[(i + 1) % rim.length]
    const point = (u, h) => plaque(u * 0.951, h * 0.929, 0.044)
    quad(plaque(a, b), plaque(c, d), point(c, d), point(a, b), '#ac572b', gold)
    tri(plaque(0, 0, 0.044), point(a, b), point(c, d), '#123639', '#115049', '#10433f')
  }
  for (const s of [-1, 1]) for (const t of [-1, 1]) gem(plaque(0.678 * s, 0.236 * t, 0.057), 0.025, 0.025, 0.025, gold, 5, sun)
  for (const s of [-1, 0, 1]) {
    const p = t =>
      plaque(0.144 * s * sin(t / 2) + 0.054 * sin(t), -0.353 + (0.19 - 0.095 * Math.abs(s)) * sin(t / 2) - 0.034 * s * sin(t), 0.067)
    line(
      Array.from({length: 11}, (_, i) => p((i * tau) / 10)),
      0.011,
      gold,
      4,
    )
  }
  gem(plaque(0, -0.399, 0.067), 0.025, 0.047, 0.023, gold, 7, sun)
  {
    const cv = document.createElement('canvas')
    cv.width = 512
    cv.height = 144
    const a = cv.getContext('2d')
    a.textBaseline = 'middle'
    a.textAlign = 'center'
    for (const shadow of [true, false]) {
      a.fillStyle = shadow ? '#361922' : '#ffedba'
      a.font = 'bold 56px serif'
      ;[...'STILLGROVE'].forEach((ch, i) => {
        const f = i - 4.5
        a.save()
        a.translate(256 + f * 47, 34 + f * f * 1.47 + (shadow ? 5 : 0))
        a.rotate(f * 0.061)
        a.fillText(ch, 0, 0, 47)
        a.restore()
      })
      a.font = 'bold 47px serif'
      a.fillText('Drifting Terrace', 256, shadow ? 116 : 112, 455)
    }
    const t = new T.CanvasTexture(cv)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    const m = new T.Mesh(new T.PlaneGeometry(1.346, 0.426), new T.MeshBasicMaterial({map: t, alphaTest: 0.36, side: T.DoubleSide}))
    m.position.copy(V(13.911, FY + 0.932, 51.18))
    m.rotation.y = PI / 2
    add('landscape2', m)
  }
  put('stone', 7.95, FY + 0.3, 47.55, 0.5, 0.38, 0.34, STONE[2])
  put('box', 7.95, FY + 0.42, 47.37, 0.6, 0.5, 0.06, STONE[0])
  sign('Drifting Terrace', 7.95, FY + 0.46, 47.33, 0.58, 0.3, '#e6d8bb', 0, '#33503a')
  // Faceted leaves are folded up the midrib. The underside picks up the violet light below the canopy.
  function curl(p, dir, w, h, breadth, beads = false) {
    const f = local(p, dir),
      pairs = [
        [0, 0],
        [0.25, 0.09],
        [0.61, 0.14],
        [0.86, 0.23],
        [1, 0.42],
        [0.98, 0.66],
        [0.84, 0.85],
        [0.61, 0.99],
        [0.36, 0.99],
        [0.14, 0.86],
        [0.024, 0.66],
        [-0.028, 0.42],
        [0, 0],
      ]
    // Twist each fluted strap through the opening, showing its broad face along the guest sightline.
    const at = (i, j) => {
      const [u, v] = pairs[i],
        a = pairs[(i + 11) % 12],
        b = pairs[(i + 1) % 12]
      const angle = Math.atan2((b[1] - a[1]) * h, (b[0] - a[0]) * w)
      const t = j / 4 - 1,
        q = breadth * (0.46 + 0.54 * sin((i * PI) / 12))
      const roll = 0.44 + 0.29 * sin((i * tau) / 12),
        r = t * q * sin(roll) + (0.018 + 0.005 * cos(j * PI)) * (1 - t * t)
      return f(w * u - r * sin(angle), h * v + r * cos(angle), q * t * cos(roll) + 0.095 * w * sin((i * tau) / 12))
    }
    for (let i = 1; i <= 12; i++)
      for (let j = 0; j < 8; j++) {
        const tint = k => (k < 4 ? '#cadb66' : k < 8 ? '#69a95e' : '#207668')
        const rim = j === 0 || j === 7
        quad(
          at(i - 1, j),
          at(i - 1, j + 1),
          at(i, j + 1),
          at(i, j),
          rim ? '#ffd777' : tint(i - 1),
          rim ? '#ffe492' : tint(i),
          j % 2 ? 0.72 : 1,
        )
      }
    if (beads)
      for (const [i, s] of [[1, 0.039], [2, 0.069], [3, 0.05]]) {
        const q = offset(at(i, 4), 0, s, 0)
        gem(q, s, s, s, '#ff9216', 7, sun)
        chip(offset(q, s * 0.83, s * 0.4, -s * 0.2), s * 0.24, s * 0.26, s * 0.2, sun, 0, 0, true)
      }
  }
  // Two fluted ribbons of copper bark bow wide around an open almond skylight before exchanging sides into arched bough windows.
  const tree = local([11.2, 1.46, 51], 1.02)
  shade(tree(0, 0.015, 0), 0.95, 0.75, '#4b2334')
  const bark = [
    '#963f35',
    '#d46542',
    '#ff9d62',
    '#ad4933',
    '#6d2c40',
    '#501e36',
    '#bd5641',
    '#f28755',
    '#712d44',
    '#4c1e34',
    '#c55645',
    '#e67b4d',
  ]
  for (const s of [-1, 1]) {
    const trunk = [
      [0, 0.18, 0.08, 0.44],
      [0.28, 0.16, 0.1, 0.36],
      [0.64, 0.24, 0.1, 0.27],
      [1.04, 0.52, 0.07, 0.22],
      [1.42, 0.58, 0.02, 0.2],
      [1.78, 0.42, -0.04, 0.185],
      [2.12, 0.1, -0.08, 0.175],
      [2.42, -0.18, -0.09, 0.16],
      [2.86, -0.48, -0.07, 0.13],
      [3.42, -0.62, -0.16, 0.085],
      [3.72, -0.8, -0.22, 0],
    ]
    loft(
      trunk.map(([h, u, d, r]) => [tree(s * u, h, d * s), r, r, ink]),
      12,
      0.26 * s,
      bark,
    )
    // Flared sculptural root buttresses gripping the upper terrace stone and spring basin.
    for (let i = 0; i < 3; i++) {
      const a = (i - 1) * 0.84 + (s === 1 ? 0.38 : PI + 0.38)
      loft(
        [[-0.01, 0.82, 0.155], [0.1, 0.66, 0.15], [0.28, 0.43, 0.165], [0.68, 0.12, 0.175]].map(([h, r, w]) => [tree(r * cos(a), h, r * 0.74 * sin(a)), w, w, '#cb6641']),
        6,
        0.2,
        ['#6f2d3e', '#e87c4b', '#a0433b'],
      )
    }
    // Polished brass graft rings accenting the spiraling almond window and upper crossover.
    for (const idx of s > 0 ? [4, 6] : [3, 7]) {
      const [h, u, d, r] = trunk[idx]
      const band = q => [tree(s * (u - q * 0.42), h + q, s * d), r + 0.028, r + 0.028, gold]
      loft([band(-0.048), band(0.012), [...band(0.044).slice(0, 3), sun]], 12, 0.03)
    }
  }
  // Graceful arched sculptural boughs sweep outward from the twisted knot, leaving wide sky sightlines between lobes.
  const leaves = [['#087d71', '#b5ed61'], ['#21648b', '#58dec5'], ['#25875b', '#f3fb64'], ['#423264', '#9658af'], ['#057c93', '#73ee93']]
  const fans = [
    [-1.92, 2.92, 0.26, 1.14], // far left-lower shelf
    [1.72, 3.18, -0.32, 1.08], // far right-lower shelf (stays south of z=54)
    [-0.72, 3.18, 1.05, 0.96], // left-front mid shelf
    [0.72, 3.62, -0.96, 1.18], // right-back high shelf
    [0.06, 4.28, 0.08, 1.38], // lifted central crown arch (opens sculptural sky window beneath!)
    [-1.34, 3.88, -0.42, 1.12], // upper left canopy shelf
    [1.36, 4.08, 0.36, 1.16], // upper right canopy shelf
    [-0.22, 4.78, 0.02, 0.92], // crown crest
    [-0.95, 3.45, 1.55, 0.88], // low front-left shelf, fills the gap over the steps
    [0.5, 4.5, 0.9, 1.0], // high front shelf
    [1.15, 3.5, 0.65, 0.82], // right front shelf, stays clear of the train side
    [-1.6, 4.3, 0.4, 0.9], // far-left upper shelf
  ]
  fans.forEach(([u, h, d, r], i) => {
    const rootU = Math.sign(u || 1) * 0.18,
      rootH = h > 3.7 ? 2.55 : 2.18
    const p0 = tree(rootU, rootH, d * 0.18)
    const p1 = tree(u * 0.44, rootH + (h - rootH) * 0.42 + 0.18, d * 0.48)
    const p2 = tree(u * 0.76, h - 0.16, d * 0.78)
    const a = tree(u, h, d)
    rod(p0, p1, 0.142, '#8d3e38', 0.105, 7)
    rod(p1, p2, 0.108, '#b7583e', 0.074, 6)
    rod(p2, a, 0.076, '#d16f48', 0.044, 5)
    for (let j = 0; j < 8; j++) {
      const angle = (j * tau) / 8 + i * 1.95
      blade(
        offset(a, 0, 0.068 * (j % 3), 0),
        angle,
        r * (0.86 + 0.3 * randomAt(i * 6 + j)),
        r * (0.14 - 0.38 * randomAt(i * 7 + j)),
        0.405 * r,
        ...leaves[(j + i * 4) % 5],
        r * 0.34,
      )
    }
  })
  // Four iconic ribbed spiral curl loops framing the outer wind-swept canopy silhouette.
  curl(tree(-2.08, 2.96, 0.36), 1.02 + PI, 0.98, 0.74, 0.29)
  curl(tree(-1.32, 2.86, 0.88), 1.26 + PI, 0.52, 0.49, 0.17)
  curl(tree(1.88, 3.24, -0.28), 1.11, 0.85, 0.62, 0.24)
  curl(tree(-0.92, 3.96, -0.36), 1.02 + PI, 0.62, 0.52, 0.19)
  function pendant(p, d, kind) {
    const f = local(p),
      q = f(0, -d)
    line([p, f(0.095, -0.047), f(0.072, -0.143), f(0, -0.19), q], 0.015, gold, 4)
    for (let i = 0; i < 3; i++) gem(f(0, -0.22 - ((d - 0.22) * i) / 3), 0.032, 0.044, 0.032, i === 1 ? jade : gold, 4, sun)
    const a = local(q)
    if (kind === 0) {
      // Little stepped islands of schist in a green saucer.
      loft(
        [
          [-0.188, 0, gold],
          [-0.146, 0.135, green],
          [-0.03, 0.301, jade],
          [0, 0.319, gold],
          [0.011, 0.316, sun],
          [0.034, 0.24, '#779d36'],
          [0.095, 0.135, '#ccdf54'],
          [0.096, 0, '#addc44'],
        ].map(([y, r, c]) => [a(0, y), r, r, c]),
        10,
      )
      for (const s of [-1, 1]) line([a(0, 0.25), a(0.275 * s, 0.041), a(0.298 * s, 0.002)], 0.009, gold, 3)
      line([a(-0.067, 0.056), a(-0.104, 0.161), a(0.027, 0.25), a(-0.014, 0.352)], 0.023, '#84413b')
      for (const [x, y] of [[-0.017, 0.34], [0.09, 0.235], [-0.152, 0.213]])
        gem(a(x, y), 0.117, 0.071, 0.095, '#98c53a', 6, '#ffef6a')
    } else {
      const b = kind === 2 ? 0.29 : 0.211
      gem(a(0, -0.237), 0.125, 0.214, 0.124, '#ffad39', 7, sun)
      gem(a(0.008, -0.255, 0.103), 0.088, 0.136, 0.078, rose, 7, '#fff1ac')
      chip(a(0.01, -0.24, 0.12), 0.042, 0.056, 0.038, sun, 0, 0, true)
      for (const s of [-1, 1]) {
        const arc = [[0, 0], [0.15, -0.16], [b, -0.279], [b * 0.88, -0.411], [kind === 2 ? b * 1.15 : 0.04, -0.498]]
        for (let j = 1; j < arc.length; j++) {
          const pt = (i, u) => a((arc[i][0] + 0.032 * Math.abs(u)) * s, arc[i][1], u * (i === 0 ? 0.026 : 0.136))
          for (const u of [-1, 1])
            quad(pt(j - 1, u), pt(j - 1, 0), pt(j, 0), pt(j, u), j === 1 ? green : jade, j === 4 ? '#cefc47' : green, u < 0 ? 0.7 : 1)
          rod(pt(j - 1, 1), pt(j, 1), 0.008, gold, 0.008, 3)
        }
      }
    }
    for (const s of [-1, 0, 1]) {
      const y = kind ? -0.406 : -0.142
      const v = a(s * 0.09, y - 0.155 - 0.055 * (s === 0))
      rod(a(s * 0.044, y), v, 0.006, gold, 0.003, 3)
      gem(v, 0.022, 0.039, 0.022, gold, 5, sun)
    }
  }
  // Hang living seed gardens along the outer branch arcs with wide breathing room around the central skylight window.
  for (const [i, u, h, d, drop, kind] of [
    [0, -2.08, 2.82, 0.34, 0.6, 1],
    [0, -1.38, 2.84, 0.72, 1.12, 2],
    [0, -1.76, 2.68, -0.42, 1.18, 0],
    [2, -0.82, 3.04, 1.12, 0.68, 0],
    [1, 1.16, 3.02, -0.16, 1.32, 0],
    [1, 1.98, 3.12, -0.42, 0.68, 1],
    [6, 2.04, 3.62, 0.14, 0.92, 0],
  ]) {
    const anchor = tree(u, h, d)
    rod(tree(...fans[i]), anchor, 0.045, '#b36537', 0.024)
    pendant(anchor, drop, kind)
  }
  glow(11.2, FY + 1.55, 50.8, 2.1)
  return {curl, tree, pendant}
}
