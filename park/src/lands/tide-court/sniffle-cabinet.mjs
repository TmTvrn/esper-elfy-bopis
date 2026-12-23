// The tide-collector: Sniffle's cabinet at the west end of the Agate Lagoon aisle. Local x runs north across the cabinet and z
// points into the aisle. The original cast, chimes, water games, signs and scheduled stock stay in place.
import * as T from 'three'
import {ctx, V, cos, sin} from '../../core/scene-context.mjs'
import {sniffleShapes} from './sniffle-shapes.mjs'
import {buildSniffleWaterMachines} from './sniffle-water-machines.mjs'
import {buildSniffleSurround} from './sniffle-surround.mjs'

export function buildSniffleCabinet() {
  const {
    floor,
    group,
    paint,
    glass,
    dapples,
    guest,
    sides,
    pi,
    gold,
    sun,
    copper,
    brown,
    ink,
    cherry,
    berry,
    plum,
    cream,
    pink,
    aqua,
    blue,
    mist,
    white,
    violet,
    colour,
    shade,
    face,
    useBatch,
    useFrame,
    seeThrough,
    dapple,
    mount,
    spin,
    bead,
    drop,
    sparkle,
    box,
    cut,
    pipe,
    brass,
    disc,
    arc,
    shell,
  } = sniffleShapes()
  // The accessories pick out the original fists, eyes, pooling silver and the three little lenses.
  for (const s of sides) {
    bead(0.051 * s, 0.718, 0.16, 0.009, 0.011, 0.007, white)
    bead(0.087 * s, 0.634, 0.149, 0.025, 0.012, 0.006, 0xe68ac8, pink)
    bead(0.111 * s, 0.612, 0.118, 0.027, 0.032, 0.023, 0x807fdf, 0xc3dcff)
    pipe([[0.117 * s, 0.59, 0.108], [0.111 * s, 0.547, 0.09], [0.09 * s, 0.51, 0.06]], 0.021, 0x9886df)
    for (let i = 0; i < 3; i++) {
      const x = s * (0.012 + 0.033 * i)
      face([[x - 0.025, 0.511, 0.116], [x, 0.42 + i * 0.012, 0.141 - i * 0.01], [x + 0.027, 0.514, 0.118]], [cream, 0xdfaf9c, white])
    }
    pipe([[0.025 * s, 0.69, 0.162], [0.053 * s, 0.673, 0.164], [0.08 * s, 0.689, 0.154]], 0.004, mist, 4)
  }
  bead(0, 0.523, 0.13, 0.018, 0.018, 0.01, gold, sun)
  for (const [x, y] of [[0.065, 0.834], [0, 1.016], [-0.065, 1.172]]) {
    drop(x, y, 0.131, 0.032)
    sparkle(x - 0.025, y + 0.012, 0.159, 0.018, white)
  }
  spin(
    0,
    1.315,
    0,
    [
      [-0.033, 0.118, 0.079, 0x8c9ebe],
      [-0.014, 0.247, 0.191, 0x8caed6],
      [0.002, 0.266, 0.202, mist],
      [0.013, 0.248, 0.194, 0xdceaff],
      [0.03, 0.145, 0.103, white],
    ],
    14,
  )
  for (const x of [-0.17, 0.14]) sparkle(x, 1.319, 0.161, 0.035, white)
  for (let i = 0; i < 7; i++) {
    const a = -pi * 0.4 + (i * pi * 0.8) / 6,
      x = 0.6 * sin(a),
      y = 1.55 - 0.1 * cos(a * 1.4)
    pipe([[x, 1.795, -0.038], [x, y, -0.038]], 0.006, brass)
    bead(x, 1.786, -0.038, 0.014, 0.014, 0.014, gold, sun, 6)
    bead(x, y, -0.038, 0.032, 0.035, 0.032, 0xbe94e1, cream)
    bead(x - 0.012, y + 0.01, -0.01, 0.009, 0.008, 0.005, white)
  }
  // Gilded chime rail & recessed velvet side liners with mint-violet up-bounce (leaves Sniffle & tears completely clear).
  pipe([[-0.61, 1.788, -0.038], [0, 1.796, -0.038], [0.61, 1.788, -0.038]], 0.01, brass)
  for (const s of sides) {
    const wx = s * 0.712
    for (let j = 0; j < 4; j++) {
      const y0 = 0.085 + j * 0.42,
        y1 = y0 + 0.42
      const cLo = [0x4c2f7a, 0x362064, 0x24194d, 0x19123a][j],
        cHi = [0x362064, 0x24194d, 0x19123a, 0x161032][j]
      face([[wx, y0, -0.226], [wx, y0, 0.218], [wx, y1, 0.218], [wx, y1, -0.226]], [cLo, shade(cLo, 1.15), shade(cHi, 1.1), cHi])
    }
  }
  // Beveled glass specular diagonal sheen kept strictly on outer corners & perimeter so Sniffle & tears stay 100% readable.
  dapple(() => {
    face([[-0.64, 1.38, 0.256], [-0.55, 1.38, 0.256], [-0.23, 1.75, 0.256], [-0.34, 1.75, 0.256]], [aqua, mist, white, aqua])
    face([[-0.64, 1.16, 0.256], [-0.6, 1.16, 0.256], [-0.4, 1.39, 0.256], [-0.44, 1.39, 0.256]], [aqua, white, mist, aqua])
    face([[0.34, 0.14, 0.256], [0.42, 0.14, 0.256], [0.64, 0.4, 0.256], [0.64, 0.49, 0.256]], [aqua, mist, white, aqua])
    face([[-0.655, 1.752, 0.256], [0.655, 1.752, 0.256], [0.655, 1.772, 0.256], [-0.655, 1.772, 0.256]], [mist, white, white, mist])
    face([[-0.655, 0.12, 0.256], [-0.636, 0.12, 0.256], [-0.636, 1.755, 0.256], [-0.655, 1.755, 0.256]], [aqua, mist, white, aqua])
  })
  for (let i = 0; i < 17; i++) {
    const x = (i % 2 ? 1 : -1) * (0.22 + 0.371 * (0.5 + 0.5 * cos(i * 8.6)))
    sparkle(x, 0.34 + ((i * 0.413) % 1.05), -0.221, i % 3 ? 0.012 : 0.023, i % 3 ? 0x79b9df : cream)
  }

  // Brass heels, carved gilded scroll corner pilasters, shell-relief base plinth, and finished lagoon-side back.
  box(0, 0.935, -0.321, 1.465, 1.732, 0.021, plum, berry)
  shell(0, 0.59, -0.336, 0.55, 0xe4afd4)
  box(0, 0.066, 0.264, 1.46, 0.124, 0.078, brown, cherry)
  box(0, 0.076, 0.304, 1.34, 0.082, 0.018, plum, berry)
  box(0, 0.128, 0.274, 1.44, 0.024, 0.072, copper, sun)
  box(0, 0.018, 0.282, 1.46, 0.022, 0.078, copper, gold)
  // Hero central pearlescent scallop shell & symmetrical gilded C-scroll filigree along the base plinth.
  shell(0, 0.028, 0.324, 0.145, 0xf0b2eb)
  for (const s of sides) {
    pipe(
      [[s * 0.13, 0.076, 0.316], [s * 0.22, 0.106, 0.318], [s * 0.33, 0.102, 0.318], [s * 0.41, 0.064, 0.317], [s * 0.48, 0.058, 0.316]],
      0.011,
      brass,
    )
    pipe(arc(s * 0.36, 0.078, 0.318, 0.044, 0.034, -2.4, 0.9, 6), 0.009, brass)
    bead(s * 0.49, 0.074, 0.322, 0.022, 0.022, 0.014, gold, sun, 6)
    // Carved gilded scroll corner pilasters & fluted brass stile ribs.
    box(s * 0.74, 0.93, 0.241, 0.123, 1.73, 0.081, 0x5e122b, cherry)
    box(s * 0.743, 0.976, 0.285, 0.068, 1.61, 0.013, berry, 0xf4593f)
    box(s * 0.68, 0.942, 0.265, 0.021, 1.65, 0.065, copper, sun)
    box(s * 0.789, 0.952, 0.29, 0.018, 1.66, 0.016, copper, gold)
    pipe([[s * 0.706, 0.3, 0.296], [s * 0.706, 1.61, 0.296]], 0.011, brass)
    pipe([[s * 0.778, 0.3, 0.296], [s * 0.778, 1.61, 0.296]], 0.011, brass)
    for (let j = 0; j < 5; j++) {
      const ry = 0.44 + j * 0.265
      bead(s * 0.742, ry, 0.302, 0.022, 0.026, 0.014, copper, sun, 6)
      bead(s * 0.742, ry, 0.313, 0.009, 0.009, 0.008, cream, white, 5)
    }
    for (const [cy, dir] of [[0.32, 1], [1.59, -1]]) {
      pipe(arc(s * 0.742, cy, 0.304, 0.044, 0.044, 0, pi * 1.35 * dir, 7), 0.012, brass)
      bead(s * 0.742, cy, 0.312, 0.018, 0.018, 0.012, gold, sun, 6)
    }
    box(s * 0.724, 0.928, -0.01, 0.019, 1.711, 0.444, 0x542553, 0x361d45)
    box(s * 0.71, 0.925, -0.336, 0.025, 1.716, 0.018, copper, gold)
    for (const h of [0.195, 1.725]) {
      const sign = h < 1 ? 1 : -1
      cut(
        [
          [0.56, -0.091],
          [0.607, -0.125],
          [0.809, -0.125],
          [0.809, 0.106],
          [0.759, 0.145],
          [0.69, 0.052],
          [0.65, 0.015],
        ].map(([x, y]) => [s * x, h + y * sign]),
        0.31,
        0.046,
        gold,
        copper,
        sun,
      )
      pipe(arc(s * 0.695, h - 0.01 * sign, 0.32, 0.056, 0.056, -0.4, 2.2, 6), 0.011, brass)
      bead(s * 0.744, h - 0.036 * sign, 0.324, 0.041, 0.041, 0.025, copper, sun, 8)
      pipe([[s * 0.731, h - 0.049 * sign, 0.348], [s * 0.757, h - 0.023 * sign, 0.348]], 0.005, brown, 4)
    }
    // Flared faceted brass fishtail feet with sunlit gold bevels.
    for (const z of [-0.21, 0.223])
      spin(
        s * 0.723,
        0,
        z,
        [
          [0.002, 0.146, 0.132, copper],
          [0.028, 0.138, 0.128, gold],
          [0.078, 0.112, 0.106, sun],
          [0.124, 0.082, 0.092, copper],
          [0.158, 0.098, 0.102, sun],
        ],
        6,
      )
    shell(s * 0.57, 0.034, 0.317, 0.109, 0xe698c8)
  }
  // Scallop fan crest: seven iridescent coral/apricot/gold folded panes with gilded ribs, pearl valleys & backlit halo.
  dapple(() => {
    const halo = arc(0, 2.24, 0.07, 0.86, 0.82, -0.12, pi + 0.12, 14)
    for (let k = 0; k < halo.length - 1; k++) face([[0, 2.24, 0.07], halo[k], halo[k + 1]], [sun, 0xffbe68, 0xff94b8])
  })
  for (let i = -3; i <= 3; i++) {
    const mid = 0.366 * i,
      h = 0.775 - 0.022 * Math.abs(i)
    const fan = (k, r, z) => [0.96 * sin(mid + k * 0.183) * r, 2.234 + cos(mid + k * 0.183) * r, z]
    const rim = [
      fan(-1, h - 0.113, 0.103),
      fan(-0.75, h - 0.038, 0.108),
      fan(-0.36, h - 0.007, 0.113),
      fan(0, h, 0.12),
      fan(0.36, h - 0.007, 0.113),
      fan(0.75, h - 0.038, 0.108),
      fan(1, h - 0.113, 0.103),
    ]
    const hue = [0xff618c, 0xffa64e, 0xff749e, 0xffbe5c, 0xff749e, 0xffa64e, 0xff618c][i + 3]
    const tipHue = i % 2 ? 0xffe88c : 0xffc2e6
    const root = fan(0, 0.035, 0.152),
      peak = fan(0, h * 0.62, 0.206)
    for (let k = 0; k < 6; k++) {
      face([rim[k], rim[k + 1], peak], [k === 2 || k === 3 ? tipHue : hue, shade(hue, k % 2 ? 1.28 : 0.96), k < 3 ? sun : 0xffc58c])
      face([rim[k], rim[k + 1], fan(0, 0.01, 0.05)], [berry, pink, copper])
    }
    for (const edge of [rim[0], rim[6]]) face([root, edge, peak], [white, hue, sun])
    pipe([root, peak, rim[3]], 0.011, brass)
    pipe([root, ...rim, root], 0.021, brass)
    if (i < 3) bead(...fan(1, h - 0.11, 0.135), 0.024, 0.024, 0.02, gold, sun, 6)
  }
  const outline = [
    [0, 2.411],
    [0.25, 2.393],
    [0.374, 2.422],
    [0.488, 2.375],
    [0.555, 2.313],
    [0.702, 2.285],
    [0.787, 2.211],
    [0.81, 2.086],
    [0.769, 1.96],
    [0.692, 1.884],
    [0.524, 1.882],
    [0.388, 1.912],
    [0.295, 1.855],
    [0.237, 1.82],
    [0, 1.811],
  ]
  const scroll = outline.concat(
    outline.slice(1, -1).reverse()
      .map(([x, y]) => [-x, y]),
  )
  cut(scroll, 0.312, 0.36, 0x310e2c, berry, 0x6b1741)
  pipe(
    [...scroll, scroll[0]].map(([x, y]) => [x, y, 0.317]),
    0.025,
    brass,
  )
  for (const s of sides) {
    shell(s * 0.702, 1.917, 0.336, 0.142, 0xd884e6)
    pipe([[s * 0.025, 2.398, 0.338], ...arc(s * 0.155, 2.443, 0.338, 0.051, 0.052, -1.9, 0.96, 6)], 0.018, brass)
    // Crown bezel petals cradling the opalescent teardrop jewel.
    pipe([[s * 0.03, 2.365, 0.334], [s * 0.12, 2.41, 0.348], [s * 0.165, 2.505, 0.332]], 0.016, brass)
    bead(s * 0.165, 2.508, 0.336, 0.024, 0.024, 0.018, gold, sun, 6)
  }
  // Glowing opalescent cyan-aquamarine teardrop jewel at the crest peak.
  spin(
    0,
    2.515,
    0.319,
    [
      [-0.15, 0, 0, 0x40f8ff],
      [-0.085, 0.135, 0.108, 0x00d4f0],
      [0.02, 0.152, 0.118, 0x7efaff],
      [0.11, 0.095, 0.076, 0xccfaff],
      [0.34, 0, 0, white],
    ],
    8,
  )
  face([[-0.11, 2.52, 0.398], [-0.03, 2.67, 0.402], [-0.055, 2.47, 0.428]], [white, mist, 0x9efcff])
  face([[0.04, 2.47, 0.418], [0.105, 2.54, 0.388], [0.03, 2.63, 0.398]], [0xffb8f2, 0x86f6ff, white])
  sparkle(-0.098, 2.565, 0.425, 0.078, white)
  sparkle(0.086, 2.495, 0.412, 0.042, mist)
  // Hand-cut book serifs. Unit height 10 with separate side bearings, set on a shallow arch.
  const glyph = {
    S: [
      [8, 10],
      [8, 6.8],
      [7, 6.8],
      [6, 8.28],
      [3.2, 8.38],
      [2.63, 7.35],
      [3.26, 6.7],
      [6.5, 5.48],
      [8, 4.18],
      [8, 1.89],
      [6.36, 0.29],
      [4.3, -0.19],
      [1.5, 0.26],
      [0, 0],
      [0, 3.43],
      [1, 3.43],
      [2.2, 1.83],
      [5, 1.75],
      [5.67, 2.72],
      [5, 3.65],
      [1.39, 5.02],
      [0.1, 6.55],
      [0.26, 8.58],
      [2, 9.92],
      [4.26, 10.22],
      [6.67, 9.71],
    ],
    N: [
      [0, 0],
      [0, 1],
      [1, 1.4],
      [1, 8.55],
      [0, 9],
      [0, 10],
      [3.3, 10],
      [7, 4],
      [7, 8.55],
      [6, 9],
      [6, 10],
      [10, 10],
      [10, 9],
      [9, 8.6],
      [9, 0],
      [7, 0],
      [3, 6.22],
      [3, 1.38],
      [4, 1],
      [4, 0],
    ],
    I: [[0, 0], [0, 1], [1.3, 1.45], [1.3, 8.55], [0, 9], [0, 10], [5, 10], [5, 9], [3.7, 8.55], [3.7, 1.45], [5, 1], [5, 0]],
    F: [
      [0, 0],
      [0, 1],
      [1, 1.42],
      [1, 8.53],
      [0, 9],
      [0, 10],
      [8, 10],
      [8, 6.88],
      [7, 6.88],
      [6.3, 8.34],
      [3.4, 8.34],
      [3.4, 5.9],
      [4.72, 5.9],
      [5.3, 6.5],
      [6, 6.5],
      [6, 3.6],
      [5.2, 3.6],
      [4.7, 4.23],
      [3.4, 4.23],
      [3.4, 1.4],
      [4.6, 1],
      [4.6, 0],
    ],
    L: [
      [0, 0],
      [0, 1],
      [1, 1.38],
      [1, 8.52],
      [0, 9],
      [0, 10],
      [4.7, 10],
      [4.7, 9],
      [3.4, 8.5],
      [3.4, 1.65],
      [6, 1.65],
      [7, 3.3],
      [8, 3.3],
      [7.7, 0],
    ],
    E: [
      [0, 0],
      [0, 1],
      [1, 1.52],
      [1, 8.55],
      [0, 9],
      [0, 10],
      [8, 10],
      [8, 7],
      [7, 7],
      [6, 8.34],
      [3.35, 8.34],
      [3.35, 5.96],
      [4.8, 5.96],
      [5.26, 6.61],
      [6, 6.61],
      [6, 3.5],
      [5.26, 3.5],
      [4.8, 4.22],
      [3.35, 4.22],
      [3.35, 1.67],
      [6, 1.67],
      [7, 3.3],
      [8, 3.3],
      [8, 0],
    ],
  }
  let bx = -31.7
  for (const ch of 'SNIFFLE') {
    const w = Math.max(...glyph[ch].map(([u]) => u))
    const pts = glyph[ch].map(([u, v]) => {
      const x = (bx + u) * 0.0194
      return [x + 0.23 * x * (v - 5) * 0.019, 2.086 + v * 0.0215 - 0.24 * x * x]
    })
    cut(pts, 0.362, 0.052, 0xffdf9f, 0xb85731, white)
    bx += w + 1.4
  }
  const emblem = ctx.groups.detailsG?.getObjectByName('Cabinet 13')
  if (emblem) {
    const badge = new T.Mesh(new T.PlaneGeometry(0.636, 0.225), emblem.material)
    badge.name = 'Sniffle · Cabinet 13'
    badge.position.copy(V(-34.619, floor + 1.965, 48.3))
    badge.rotation.y = pi / 2
    group.add(badge)
  }
  const {hose} = buildSniffleWaterMachines({
    mist,
    blue,
    aqua,
    sides,
    seeThrough,
    pipe,
    bead,
    white,
    brass,
    spin,
    copper,
    gold,
    sun,
    cream,
    cherry,
    dapple,
    face,
    box,
    berry,
    sparkle,
    brown,
    plum,
    shell,
    pink,
    ink,
    arc,
    pi,
    useBatch,
    guest,
    disc,
    violet,
    drop,
  })
  buildSniffleSurround({
    useBatch,
    paint,
    box,
    mist,
    pipe,
    brass,
    sides,
    spin,
    copper,
    gold,
    sun,
    bead,
    sparkle,
    white,
    blue,
    hose,
    aqua,
    useFrame,
    berry,
    cream,
    plum,
    pink,
    ink,
    face,
    seeThrough,
    arc,
    shade,
    drop,
    shell,
    disc,
    colour,
    dapple,
    pi,
    mount,
    glass,
    group,
    dapples,
    guest,
  })
}
