// Riftwick rock and mineral pocket in Understone (level 0, x -1.6..2.0, z 57.6..58.8): Amber Forge bench, the Bench with
// its tools and Riftwick on a crystal plinth. Products 322, 337 and 339.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import {tau, PI} from '../../core/math.mjs'
import {thin} from '../../core/thin-mesh.mjs'
const L0 = ctx.D.levels['0'] + 0.08

// The shop is drawn in metres from its south wall. +u runs to the
// visitor's right, +d approaches the aisle. One two-sided vertex-colour
// batch for the cut rock, lacquer, tools and baked pools of reflected light.
export function buildRiftwickMineralStand() {
  const group = ctx.group('art30'),
    pos = [],
    rgb = [],
    inks = new Map()
  const plum = ['#251339', '#55316b', '#8750a8', '#472961', '#2e1e4d', '#634591']
  const slate = ['#20213e', '#484b72', '#8399b7', '#495071', '#2b2945', '#242039']
  const copper = ['#692633', '#af4528', '#ff9952', '#ffe28d', '#ce613c', '#84362b']
  const gold = ['#8a391f', '#e7902e', '#fff7ae', '#ffd352', '#cf7022', '#8f3b25']
  const red = ['#770826', '#ba081c', '#ff2219', '#ff8450', '#f32013', '#89041b']
  const aqua = ['#175066', '#1ab7b7', '#96fff9', '#45e5d6', '#19718e', '#104557']
  const amethyst = ['#512285', '#ab37da', '#ffa4ff', '#a16cff', '#6e29b3', '#481464']
  const cherry = ['#660d43', '#ff2168', '#ffbdca', '#ff7389', '#b02a68', '#951043']
  const rose = ['#6e194c', '#e84495', '#ffd0eb', '#ff7ec2', '#ae2c72', '#4b1035']
  const citrine = ['#8c3d0c', '#f49a16', '#fff8a6', '#ffd53d', '#cc7012', '#6a2a08']
  const emerald = ['#0d5246', '#17ab82', '#a4ffe4', '#3eeeb8', '#127e64', '#0a3c35']
  const fire = ['#fa5a11', '#ffa718', '#fffac1', '#ffed61', '#ff9833', '#dd4214']
  const oak = ['#512131', '#864023', '#f9a151', '#ca7035', '#9a4b27', '#673326']
  const ink = '#18132c',
    mint = '#9effef'
  const seq = (n, fn) => Array.from({length: n}, (_, i) => fn(i, (tau * i) / n))
  const color = (c, i) => (Array.isArray(c) ? c[(i + c.length) % c.length] : c)
  function vertex(p, c) {
    if (!inks.has(c)) inks.set(c, new T.Color(c).toArray())
    pos.push(...p)
    rgb.push(...inks.get(c))
  }
  function tri(a, b, c, x, y = x, z = x) {
    vertex(a, x)
    vertex(b, y)
    vertex(c, z)
  }
  function quad(a, b, c, d, x, y = x, z = x, w = z) {
    tri(a, b, c, x, y, z)
    tri(c, d, a, z, w, x)
  }
  function join(a, b, p, q = p, closed = true) {
    for (let i = 0; i < a.length - (closed ? 0 : 1); i++) {
      const j = (i + 1) % a.length
      quad(a[i], a[j], b[j], b[i], color(p, i), color(p, i), color(q, i), color(q, i))
    }
  }
  function fan(a, b, p, q = color(p, 0)) {
    a.forEach((v, i) => tri(v, a[(i + 1) % a.length], b, color(p, i), color(p, i), q))
  }
  const rim = (u, v, d, w, h, n = 8, r = 0) => seq(n, (i, a) => [u + w * cos(a + r), v + h * sin(a + r), d])
  const base = (u, v, d, w, l, n = 8, r = 0) => seq(n, (i, a) => [u + w * cos(a + r), v, d + l * sin(a + r)])
  const bevel = (u, v, w, h, t) =>
    [[-w + t, -h], [w - t, -h], [w, -h + t], [w, h - t], [w - t, h], [-w + t, h], [-w, h - t], [-w, -h + t]].map(([x, y]) => [u + x, v + y])
  const profile = (points, d) => points.map(([x, y]) => [x, y, d])
  const top = (points, y) => points.map(([x, z]) => [x, y, z])
  function box(x, y, z, w, h, l, p, b = 0) {
    const rect = b
      ? bevel(x, z, w / 2, l / 2, b)
      : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + (w * i) / 2, z + (l * j) / 2])
    const a = top(rect, y - h / 2),
      c = top(rect, y + h / 2)
    join(a, c, color(p, 0), color(p, 4))
    if (b) {
      fan(c, [x, y + h / 2, z], color(p, 3), color(p, 2))
      fan(a, [x, y - h / 2, z], color(p, 0))
    } else {
      quad(...c, color(p, 4), color(p, 4), color(p, 2), color(p, 3))
      quad(...a, color(p, 0))
    }
  }
  function face(u, y, d, w, h, r, p, t = 0.025, n = 8) {
    const a = rim(u, y, d, w, h, n, r),
      b = rim(u, y, d - t, w * 1.1, h * 1.1, n, r)
    join(b, a, p)
    fan(a, [u, y, d + 0.003], color(p, 3), color(p, 2))
    fan(b, [u, y, d - t], color(p, 0))
  }
  // Swept tubes share the same six painted facets, even on the helix.
  function line(points, r, p, n = 6, ends = false) {
    let prev, tangent
    for (let i = 0; i < points.length; i++) {
      const pt = new T.Vector3(...points[i])
      const axis = new T.Vector3(...points[Math.min(i + 1, points.length - 1)]).sub(new T.Vector3(...points[Math.max(0, i - 1)]))
        .normalize()
      tangent ??= Math.abs(axis.z) > 0.94 ? new T.Vector3(0, 1, 0) : new T.Vector3(0, 0, 1)
      const side = new T.Vector3().crossVectors(tangent, axis).normalize()
      tangent = new T.Vector3().crossVectors(axis, side)
      const row = seq(n, (j, a) =>
        pt.clone().addScaledVector(tangent, r * cos(a - PI * 0.8)).addScaledVector(side, r * sin(a - PI * 0.8)).toArray(),
      )
      if (prev) join(prev, row, p)
      if (ends && (!i || i === points.length - 1)) fan(row, points[i], color(p, 3))
      prev = row
    }
  }
  const rod = (a, b, r, p) => line([a, b], r, p, 6, true)
  function gem(u, v, d, h, r, p = amethyst, s = 0, tip = '#e8e7ff') {
    const lo = base(u, v, d, r * 0.62, r * 0.64, 6, 0.35),
      hi = base(u + s * 0.67, v + h * 0.67, d, r, r * 0.86, 6, 0.35)
    join(lo, hi, [p[0], p[4], p[5], p[0], p[1], p[5]], p)
    fan(hi, [u + s, v + h, d], p, tip)
    tri(hi[1], hi[0], [u + s * 0.27, v + h * 0.23, d + r * 0.79], p[2], p[1], p[4])
    tri(hi[1], [u + s, v + h, d], [u + s * 0.58 - r * 0.23, v + h * 0.68, d + r], tip, tip, p[2])
    tri(hi[2], hi[1], [u + s, v + h, d], p[2], tip, '#ffffff')
  }
  function cluster(x, y, z, h, p, tilt = 1, tip = mint) {
    gem(x, y, z, h, h * 0.19, p, 0.1 * h * tilt, tip)
    gem(x - 0.13 * h, y, z + 0.085 * h, h * 0.68, h * 0.17, p, -h * 0.23, tip)
    gem(x + 0.13 * h, y, z + 0.115 * h, h * 0.49, h * 0.14, p, h * 0.16, '#fff4ff')
    gem(x - 0.04 * h, y, z + 0.135 * h, h * 0.34, h * 0.11, p, -0.06 * h * tilt, tip)
  }
  function puck(x, y, z, r, h = 0.036) {
    join(base(x, y, z, r, r, 10), base(x, y + h, z, r * 0.92, r * 0.92, 10), copper, gold)
    fan(base(x, y + h, z, r * 0.92, r * 0.92, 10), [x, y + h + 0.003, z], gold, '#fff2a6')
    join(base(x, y + h * 0.72, z, r * 1.04, r * 1.04, 10), base(x, y + h * 0.92, z, r * 1.01, r * 1.01, 10), gold, '#fff5b2')
  }
  function label(str, x, y, z, w, h, bg = '#291634', fg = '#ffe6aa') {
    const rect = bevel(x, y, w / 2, h / 2, Math.min(0.045, h * 0.18))
    join(profile(rect, z - 0.065), profile(rect, z), copper)
    const edge = profile(rect, z),
      inner = profile(bevel(x, y, w / 2 - 0.014, h / 2 - 0.014, 0.018), z + 0.009)
    join(edge, inner, ['#713331', '#a84c2a', '#fa9a4a', '#ffe19e', '#ffbf6e', '#ffcc89', '#bc5e38', '#702331'])
    fan(inner, [x, y, z + 0.009], bg)
    ctx.sign(str, 1.35 - x, L0 + y, 57.6 + z + 0.011, w - 0.058, h - 0.03, bg, PI, fg)
  }

  // ---- Base shop slab, Deep Glow faceted purple-basalt step apron & continuous molten-amber guide strip ----
  box(1.15, 0.05, 0.6, 3.6, 0.1, 1.2, ['#190f21', '#493449', '#644259', '#39283b', '#39213c'])
  // Extend the sculpted purple-basalt bevel front apron and continuous amber guide light cleanly under Deep Glow
  box(-2.02, 0.108, 1.21, 2.74, 0.216, 0.11, ['#2b1644', '#5a2c7c', '#8c4ec4', '#4a2468', '#34194d'], 0.028)
  box(-2.02, 0.218, 1.1, 2.72, 0.024, 0.3, ['#3f2062', '#6c3696', '#9b5cd6', '#55297a', '#371a52'], 0.022)
  // Continuous glowing orange-to-lemon floor-edge light strip spanning Deep Glow, Riftwick, Bench and Amber Forge
  box(-0.2, 0.09, 1.215, 6.3, 0.034, 0.014, '#fb6120')
  box(-0.2, 0.099, 1.224, 6.3, 0.014, 0.01, '#fff2a0')
  // Deep recessed painted floor-contact shadow hugging the entire shop toe-kick
  quad([-3.42, 0.006, 1.22], [2.98, 0.006, 1.22], [2.98, 0.006, 1.38], [-3.42, 0.006, 1.38], '#160b22', '#160b22', '#2c1b3b', '#2c1b3b')

  // ---- Riftwick's glowing cyan-edged crystal plinth with scattered amethyst shards & contact shadows ----
  box(0, 0.18, 0.6, 1.19, 0.16, 1.09, slate, 0.06)
  box(0, 0.262, 0.6, 1.208, 0.034, 1.102, '#19d8de', 0.06)
  box(0, 0.264, 0.6, 1.216, 0.014, 1.11, '#c6ffff', 0.06) // bright luminous white-cyan inner groove core
  box(0, 0.319, 0.6, 1.22, 0.09, 1.12, ['#166276', ink, '#58c1be', '#375e78', '#353256'], 0.064)
  box(0, 0.365, 1.135, 1.08, 0.012, 0.024, '#78fff8') // crisp front turquoise bevel catchlight
  box(0, 0.379, 0.645, 0.86, 0.03, 0.81, slate, 0.08)
  // Painted violet & cyan bounce pools + tight dark contact shadow beneath Riftwick's splayed feet
  for (const s of [-1, 1]) {
    fan(base(s * 0.48, 0.367, 0.94, 0.22, 0.18, 8), [s * 0.48, 0.367, 0.94], ['#243d59', '#4b3678', '#29697d'], '#a658e8')
    cluster(s * 0.493, 0.364, 0.965, s < 0 ? 0.31 : 0.26, amethyst, s, mint)
    gem(s * 0.56, 0.364, 0.841, 0.205, 0.036, aqua, -s * 0.022, '#d4ffff')
    gem(s * 0.39, 0.364, 1.04, 0.11, 0.026, rose, s * 0.03, '#ffe4ff') // extra tiny rose-amethyst foreground shard
    gem(s * 0.54, 0.364, 0.71, 0.125, 0.028, amethyst, -s * 0.02, '#e8e0ff')
  }
  // Scattered loose amethyst & turquoise micro-shards resting on the slate plinth deck
  for (const [sx, sz, sh, sp] of [
    [-0.32, 1.05, 0.065, amethyst],
    [0.3, 1.06, 0.058, aqua],
    [-0.45, 0.66, 0.072, amethyst],
    [0.44, 0.64, 0.068, rose],
  ]) {
    gem(sx, 0.366, sz, sh, sh * 0.36, sp, sx * 0.08, '#fff4ff')
  }
  fan(base(0, 0.395, 0.695, 0.42, 0.33, 10), [0, 0.395, 0.695], ['#233b50', '#244a5c', '#1e2c44'], ink)

  // ---- Hero RIFTWICK: splayed turquoise-toed feet, cut-stone cup, coiled crimson-brass spring, indigo hood & 4 honey visor eyes ----
  for (const a of [-1.23, 0, 1.23, PI]) {
    const foot = (r, y, b) => [r * sin(a) + b * cos(a), y, 0.65 + r * cos(a) - b * sin(a)]
    const row = (r, y, w, l) => [foot(r - l, y, -w), foot(r - l, y, w), foot(r + l, y, w), foot(r + l, y, -w)]
    const sole = row(0.286, 0.396, 0.066, 0.07),
      toe = row(0.271, 0.452, 0.054, 0.064),
      knee = row(0.195, 0.536, 0.06, 0.046),
      mount = row(0.143, 0.612, 0.05, 0.05)
    join(sole, toe, aqua)
    join(toe, knee, [ink, '#472771', '#8258c4', '#332053'])
    join(knee, mount, plum)
    tri(toe[2], toe[3], sole[2], '#d4fff6', '#36ffe0', '#00b4b6')
    tri(toe[3], sole[3], sole[2], '#52fff0', '#0f8f96', '#00c2c4') // crisp chisel-toe highlight facet
  }
  const cup = (y, r) => base(0, y, 0.65, r, r, 8, PI / 8)
  join(cup(0.528, 0.171), cup(0.598, 0.232), plum)
  join(cup(0.598, 0.232), cup(0.682, 0.194), ['#9b5ad6', '#7442a6', '#c488ff', '#5c387a', '#7d54bc'])
  join(cup(0.682, 0.194), cup(0.684, 0.144), '#cc88ff')
  fan(cup(0.684, 0.144), [0, 0.684, 0.65], ink)
  // Gleaming copper-and-brass collar rings seating the crimson spring at bottom cup & under chin
  join(cup(0.676, 0.196), cup(0.702, 0.176), copper, gold)
  join(base(-0.032, 1.015, 0.65, 0.142, 0.132, 8, PI / 8), base(-0.035, 1.048, 0.65, 0.162, 0.148, 8, PI / 8), copper, gold)
  rod([0, 0.668, 0.65], [-0.023, 1.05, 0.65], 0.049, slate)
  rod([0, 0.665, 0.65], [-0.01, 0.835, 0.65], 0.066, copper)
  // Visible copper arm-socket hubs with brass cap bolts on both sides of the spring core
  for (const [sx, sy, sz] of [[-0.104, 0.881, 0.653], [0.096, 0.901, 0.643]]) {
    face(sx, sy, sz + 0.028, 0.044, 0.044, 0, copper, 0.058, 6)
    face(sx, sy, sz + 0.036, 0.022, 0.022, 0, gold, 0.012, 6)
  }
  // Continuous open 3.5-turn lacquer-crimson helical spring + hot scarlet/gold outer rim highlight
  const coil = seq(65, i => {
    const t = i / 64,
      a = t * PI * 7 - 0.7
    return [0.126 * sin(a) - 0.035 * t, 0.692 + 0.346 * t - 0.008 * sin(a), 0.65 + 0.126 * cos(a)]
  })
  line(coil, 0.04, ['#6a031d', '#d80c1d', '#ff2516', '#ff7744', '#fff6bf', '#ff2e1c', '#bf0610', '#5d0620'], 8)
  // Subtle brass spring-clamp bands at first and final half-turn
  for (const idx of [4, 60]) {
    const p = coil[idx],
      q = coil[idx + 1]
    rod(p, q, 0.046, gold)
  }
  // Chiselled indigo-slate face, deep violet-indigo swept wide-brimmed hood/quiff & 5-point amethyst crown tuft
  const contour = [
    [-0.455, 1.29],
    [-0.342, 1.392],
    [-0.17, 1.4],
    [0.045, 1.464],
    [0.228, 1.408],
    [0.385, 1.315],
    [0.324, 1.266],
    [0.272, 1.142],
    [0.113, 1.058],
    [0.002, 0.988],
    [-0.172, 1.038],
    [-0.324, 1.11],
  ]
  const cut = (scale, z) => contour.map(([x, y], i) => [x * scale, 1.237 + (y - 1.237) * scale, z + 0.019 * sin(i * 3.4)])
  const back = cut(0.82, 0.466),
    belt = cut(1.09, 0.625),
    front = cut(1, 0.774),
    inset = cut(0.85, 0.806)
  join(back, belt, slate)
  fan(back, [-0.03, 1.26, 0.412], slate)
  join(belt, front, [
    '#4892a8',
    '#7d56b0',
    '#495e92',
    '#7ca2c8',
    '#92b6ca',
    '#1f1a3e',
    '#1e546d',
    '#ffa46a',
    '#24546e',
    '#563a82',
    '#623c9c',
    '#4a2678',
  ])
  join(front, inset, [
    '#374f68',
    '#273a62',
    '#4f648d',
    '#5f82a8',
    '#525b90',
    '#212438',
    '#166a88',
    '#188c9e',
    '#255274',
    '#156478',
    '#2a3c62',
    '#314764',
  ])
  fan(
    inset,
    [-0.012, 1.19, 0.822],
    ['#1d274e', '#252037', '#181328', '#171e31', '#171a32', '#1a3446', '#24536e', '#1e6272', '#1e5262', '#242d58', '#252348', '#1d324d'],
    '#1b2340',
  )
  // Sweeping deep violet-indigo wide-brimmed crest/hood with vivid lavender & cyan rim catchlights
  const outer = [[-0.406, 1.174, 0.648], [-0.514, 1.318, 0.632], [-0.442, 1.494, 0.652], [-0.35, 1.566, 0.65], [-0.232, 1.628, 0.662]]
  const fold = [[-0.402, 1.238, 0.764], [-0.438, 1.394, 0.778], [-0.348, 1.49, 0.764], [-0.288, 1.534, 0.736], [-0.232, 1.628, 0.676]]
  const curl = [[-0.334, 1.274, 0.768], [-0.294, 1.364, 0.812], [-0.148, 1.375, 0.794], [-0.272, 1.49, 0.786], [-0.226, 1.622, 0.696]]
  join(outer, fold, ['#1d3858', '#2b7494', '#448ca8', '#9c86ec'], ['#5c3aa8', '#3f82a8', '#925ee8', '#f696ff'], false)
  join(fold, curl, ['#2a1550', '#4f2b8a', '#a460ff', '#c472ff'], ['#522a82', '#844ee0', '#542e92', '#ff9eff'], false)
  const aft = outer.map(([x, y, z]) => [x + 0.054, y - 0.042, z - 0.128])
  join(outer, aft, slate, plum, false)
  for (let i = 0; i < 4; i++) quad(curl[i], curl[i + 1], aft[i + 1], aft[i], plum[i], plum[i + 1], slate[i])
  tri(curl[2], curl[3], [-0.052, 1.404, 0.648], '#a63cff', '#8c3fc4', '#4c3b84')
  // Crisp luminous violet-lavender crest highlight ridge & teal-mint chin bounce bevel
  line([outer[1], outer[2], outer[3], outer[4]], 0.011, ['#7b58cc', '#b67eff', '#f0a4ff'], 4)
  line([[-0.28, 1.08, 0.78], [-0.13, 1.032, 0.8], [0.004, 0.994, 0.804], [0.125, 1.05, 0.795], [0.23, 1.12, 0.782]], 0.011, aqua, 4)
  // Five-shard faceted amethyst-and-ice crown tuft inset on right brow (stays well clear below the sign rail)
  gem(0.125, 1.418, 0.666, 0.175, 0.056, amethyst, 0.029, '#ffffff')
  gem(0.184, 1.398, 0.682, 0.128, 0.042, amethyst, 0.062, '#fff2ff')
  gem(0.096, 1.416, 0.704, 0.106, 0.038, amethyst, -0.046, mint)
  gem(0.228, 1.372, 0.696, 0.082, 0.028, rose, 0.052, '#ffe4ff')
  gem(0.062, 1.425, 0.692, 0.072, 0.025, aqua, -0.032, '#e0ffff')
  // Sculpted copper visor brow with beveled golden rim & end bolts
  line(
    [[-0.332, 1.302, 0.834], [-0.164, 1.368, 0.858], [0.001, 1.396, 0.864], [0.124, 1.394, 0.848], [0.242, 1.352, 0.834]],
    0.021,
    copper,
    6,
    true,
  )
  line(
    [[-0.322, 1.314, 0.842], [-0.162, 1.379, 0.866], [0.001, 1.407, 0.872], [0.122, 1.404, 0.856], [0.232, 1.362, 0.842]],
    0.008,
    gold,
    4,
  )
  for (const [bx, by, bz] of [[-0.328, 1.302, 0.844], [0.238, 1.352, 0.844]])
    face(bx, by, bz, 0.022, 0.022, 0, gold, 0.016, 6)
  // Four luminous honey-amber visor eyes in one horizontal row (small-large-large-small) with molten-gold iris & crisp double catchlights
  for (const [x, w] of [[-0.257, 0.117], [-0.109, 0.166], [0.073, 0.167], [0.218, 0.117]]) {
    const y = 1.245 + x * 0.112,
      z = 0.858 - 0.055 * Math.abs(x)
    const eye = (k, d) => profile(bevel(x, y, w * k * 0.5, w * k * 0.464, w * k * 0.132), d)
    join(eye(1, 0.786), eye(1, z - 0.012), '#592022')
    join(eye(1, z - 0.012), eye(0.884, z), ['#ffa65e', '#9e482e', '#be5624', '#ffecba', '#ffa658', '#ffe384', '#b55231'])
    join(eye(0.884, z), eye(0.78, z + 0.003), '#862810')
    fan(
      eye(0.78, z + 0.003),
      [x, y - 0.018, z + 0.012],
      ['#fff994', '#ffe138', '#ffb50e', '#f27e08', '#ee7009', '#ffa008', '#ffd418', '#ffef70'],
      '#fff854',
    )
    const px = x + w * 0.165,
      py = y - 0.072 * w
    face(px, py, z + 0.022, w * 0.154, w * 0.214, 0, ['#140620', '#561233', '#22112e', '#2b0824'], 0.012)
    face(px + 0.054 * w, py + w * 0.104, z + 0.027, w * 0.052, w * 0.052, 0, '#ffffff', 0.005, 5)
    face(px - 0.062 * w, py - w * 0.078, z + 0.027, w * 0.024, w * 0.024, 0, '#fff7b8', 0.004, 4)
  }
  // Crisp delighted luminous mint zigzag smile
  const smile = [
    [-0.188, 1.126, 0.826],
    [-0.147, 1.108, 0.828],
    [-0.126, 1.119, 0.829],
    [-0.072, 1.087, 0.832],
    [-0.037, 1.101, 0.834],
    [0.001, 1.088, 0.832],
    [0.102, 1.132, 0.829],
    [0.119, 1.13, 0.827],
    [0.166, 1.159, 0.827],
  ]
  line(smile, 0.012, '#14b5a6', 4)
  line(
    smile.map(([x, y, z]) => [x, y, z + 0.007]),
    0.008,
    '#dcffbe',
    4,
  )
  // Articulated copper flex arms with brass knuckle collars, pinned crescent pincers & glowing amethyst crystal
  function arm(path, angle) {
    line(path, 0.026, copper)
    for (let i = 1; i < path.length - 1; i++) {
      const p = path[i],
        q = path[i + 1].map((v, j) => p[j] + 0.16 * (v - p[j]))
      rod(p, q, 0.032, i % 2 ? gold : '#8a392a')
    }
    const [x, y, z] = path.at(-1)
    const jaw = (u, v, d) => [x + u * cos(angle) + v * sin(angle), y + v * cos(angle) - u * sin(angle), z + d]
    for (const s of [-1, 1]) {
      const a = [[0, 0.0], [0.067, 0.009], [0.099, 0.061], [0.084, 0.128], [0.046, 0.165]]
      const b = [[0.0, 0.018], [0.037, 0.043], [0.059, 0.07], [0.059, 0.115], [0.041, 0.157]]
      const edge = (pts, d) => pts.map(([u, v]) => jaw(u * s, v, d))
      join(edge(a, 0.025), edge(b, 0.028), copper, gold, false)
      join(edge(a, -0.021), edge(b, -0.021), copper, copper, false)
      for (const row of [a, b]) join(edge(row, -0.021), edge(row, 0.025), copper, gold, false)
    }
    face(x, y, z + 0.034, 0.041, 0.04, 0, copper, 0.07)
    face(x, y, z + 0.043, 0.024, 0.024, 0, gold, 0.01, 6)
  }
  arm(
    [
      [-0.099, 0.881, 0.653],
      [-0.183, 0.836, 0.69],
      [-0.222, 0.781, 0.705],
      [-0.29, 0.759, 0.733],
      [-0.348, 0.789, 0.749],
      [-0.379, 0.847, 0.76],
    ],
    -0.39,
  )
  // Luminous multi-faceted amethyst hero crystal held in Riftwick's left claw
  gem(-0.397, 0.892, 0.759, 0.205, 0.064, amethyst, -0.082, '#ffffff')
  gem(-0.428, 0.904, 0.774, 0.118, 0.034, rose, -0.062, '#fff2ff')
  gem(-0.366, 0.896, 0.772, 0.096, 0.028, aqua, -0.028, '#e0ffff')
  arm(
    [
      [0.091, 0.901, 0.643],
      [0.201, 0.882, 0.661],
      [0.295, 0.902, 0.712],
      [0.366, 0.963, 0.745],
      [0.394, 1.028, 0.766],
      [0.436, 1.072, 0.767],
    ],
    0.35,
  )

  // ---- THE BENCH: Oak maker's trestle bench, brass mineral-working pegboard tools & illuminated benchtop props ----
  for (const x of [0.796, 1.698])
    for (const z of [0.397, 1.105]) {
      box(x, 0.479, z, 0.105, 0.74, 0.119, oak, 0.011)
      for (const y of [0.164, 0.843]) box(x, y, z, 0.138, 0.123, 0.145, copper, 0.011)
      face(x, 0.843, z + 0.084, 0.024, 0.024, PI / 4, gold, 0.021, 4)
      face(x, 0.164, z + 0.082, 0.019, 0.019, PI / 4, gold, 0.016, 4) // lower brass foot corner stud
    }
  // Recessed knee-space shadow & warm orange forge-bounce backing under the bench
  quad([0.85, 0.105, 0.46], [1.65, 0.105, 0.46], [1.65, 0.72, 0.46], [0.85, 0.72, 0.46], '#1b0e28', '#4f2128', '#3a1b34', '#170c24')
  quad([0.85, 0.104, 0.46], [1.65, 0.104, 0.46], [1.65, 0.104, 1.08], [0.85, 0.104, 1.08], '#20112a', '#5e2724', '#753428', '#1d102a')
  box(1.25, 0.783, 0.748, 0.885, 0.136, 0.632, oak)
  box(1.25, 0.781, 1.077, 0.37, 0.088, 0.04, oak)
  line([[1.194, 0.783, 1.096], [1.194, 0.763, 1.124], [1.306, 0.763, 1.124], [1.306, 0.783, 1.096]], 0.014, gold)
  box(1.25, 0.908, 0.748, 1.104, 0.102, 0.862, oak, 0.036)
  // Warm golden task-lamp pool painted subtly across the right half of the oak worktop
  quad([1.15, 0.962, 0.48], [1.76, 0.962, 0.48], [1.76, 0.962, 1.05], [1.15, 0.962, 1.05], '#b86a34', '#ffbe5c', '#e69244', '#a0552c')
  for (let j = 0; j < 3; j++) box(1.25, 0.963, 0.441 + 0.291 * j, 1.05, 0.005, 0.008, '#77362c')
  label('The Bench', 1.25, 0.629, 1.102, 0.711, 0.179)
  for (const x of [1, 1.5]) box(x, 0.698, 1.075, 0.027, 0.117, 0.024, copper)
  // Chamfered dark malachite presentation trays with golden lip highlights
  const tray = (x, z, h = 0.0) => [x, 1.006 + (0.997 - z) * 0.235 + h, z]
  for (const x of [0.914, 1.245, 1.576]) {
    const edge = bevel(x, 0.774, 0.16, 0.365, 0.021)
    const plane = edge.map(([u, v]) => tray(u, v))
    join(top(edge, 0.962), plane, ink, '#148c94')
    fan(plane, tray(x, 0.774), ['#1c7070', '#1a8696', '#184866', '#218494'], '#163e5a')
    line([plane[1], plane[0]], 0.007, gold)
    line([plane[5], plane[4]], 0.005, copper)
  }
  // Double-ended slate hammer with glowing molten-amber strike faces & red spring collar
  const handle = (t, h = 0.048, dx = 0) => tray(0.863 + 0.147 * t + dx, 0.693 + 0.405 * t - 0.082 * dx, h)
  line([handle(0), handle(0.55), handle(0.78, 0.038), handle(1, 0.04)], 0.026, copper)
  rod(handle(0.93, 0.036), handle(1.016, 0.036), 0.036, gold)
  for (let i = 0; i < 5; i++) rod(handle(0.19 + i * 0.072), handle(0.232 + i * 0.072), 0.037, i === 0 ? gold : red)
  const hammer = t => tray(0.877 + t, 0.69 - 0.62 * t, 0.085)
  rod(hammer(-0.106), hammer(0.106), 0.082, slate)
  for (const s of [-1, 1]) {
    rod(hammer(s * 0.088), hammer(s * 0.118), 0.074, gold)
    rod(hammer(s * 0.118), hammer(s * 0.132), 0.059, fire)
    rod(hammer(s * 0.131), hammer(s * 0.137), 0.036, '#fffcd2') // bright incandescent strike-face core
  }
  face(0.904, 1.167, 0.772, 0.047, 0.043, PI / 4, gold, 0.032, 4)
  // Big gold hollow star-headed key with gleaming specular bevels
  const key = (a, b, h = 0.024) => tray(1.539 + 0.895 * a + 0.447 * b, 0.718 - 0.447 * a + 0.895 * b, h)
  const star = (r, h) => seq(8, (i, a) => key(cos(a) * r * (i % 2 ? 1 : 0.51), sin(a) * r * (i % 2 ? 1 : 0.51), h))
  for (const r of [0.16, 0.088]) join(star(r, 0.006), star(r, 0.048), copper)
  join(star(0.16, 0.049), star(0.131, 0.052), gold)
  join(star(0.131, 0.052), star(0.088, 0.049), '#ffea70', gold)
  join(star(0.16, 0.006), star(0.088, 0.006), '#994122')
  rod(key(0, 0.073), key(0, 0.39), 0.026, gold)
  rod(key(0, 0.123), key(0, 0.165), 0.042, gold)
  for (const b of [0.273, 0.352]) rod(key(0, b), key(0.086, b), 0.022, gold)
  line([key(0, 0.165, 0.052), key(0, 0.382, 0.052)], 0.008, '#fff8be', 4)
  // Claw-set amethyst ring with bright magenta-white faceted crown glint
  box(1.214, 1.013, 1.032, 0.151, 0.031, 0.073, aqua)
  line(
    seq(13, i => [1.214 + 0.062 * cos((i * tau) / 12), 1.079 + 0.061 * sin((i * tau) / 12), 1.034]),
    0.014,
    aqua,
  )
  for (const s of [-1, 1]) {
    line([[1.214 + s * 0.044, 1.115, 1.039], [1.214 + s * 0.076, 1.162, 1.039], [1.214 + s * 0.06, 1.19, 1.039]], 0.012, copper)
    face(1.214 + s * 0.063, 1.15, 1.057, 0.016, 0.015, 0, gold, 0.029, 6)
  }
  fan(rim(1.214, 1.174, 1.049, 0.064, 0.039, 6), [1.214, 1.174, 1.088], amethyst, '#ffd6ff')
  tri([1.198, 1.186, 1.084], [1.224, 1.196, 1.086], [1.214, 1.174, 1.091], '#ffffff', '#ffb8ff', '#ffffff')
  // Compass pedestal, bowed red spring, brass winding loop, crystal clusters & glass-glinted cream dial
  box(1.249, 1.149, 0.542, 0.267, 0.056, 0.122, slate, 0.022)
  for (const s of [-1, 1]) {
    cluster(1.249 + s * 0.113, 1.173, 0.531, 0.138, amethyst, s, mint)
    box(1.249 + s * 0.072, 1.129, 0.612, 0.051, 0.041, 0.083, aqua, 0.01)
  }
  line(
    seq(15, i => [1.249 + 0.127 * cos(PI + (i * PI) / 14), 1.28 + 0.093 * sin(PI + (i * PI) / 14), 0.599 + 0.014 * cos(i * PI)]),
    0.022,
    red,
  )
  line(
    seq(11, i => [1.249 + 0.032 * cos((i * tau) / 10), 1.433 + 0.042 * sin((i * tau) / 10), 0.574]),
    0.012,
    gold,
  )
  face(1.249, 1.323, 0.617, 0.114, 0.114, 0, copper, 0.112, 14)
  face(1.249, 1.323, 0.626, 0.091, 0.091, 0, '#fff0c8', 0.013, 14)
  for (let i = 0; i < 12; i++) {
    const mark = r => [1.249 + cos((i * PI) / 6) * r, 1.323 + sin((i * PI) / 6) * r, 0.632]
    const [x, y, z] = mark(0.083),
      dx = 0.005 * sin((i * PI) / 6),
      dy = 0.005 * cos((i * PI) / 6)
    tri(mark(0.065), [x + dx, y - dy, z], [x - dx, y + dy, z], ink)
  }
  quad([1.198, 1.269, 0.637], [1.23, 1.341, 0.637], [1.3, 1.388, 0.637], [1.264, 1.309, 0.637], '#063e51', '#26ffee', '#06454b', '#0ab5a2')
  // Crisp glass reflection glint across compass crystal face
  quad(
    [1.196, 1.356, 0.639],
    [1.232, 1.386, 0.639],
    [1.244, 1.376, 0.639],
    [1.206, 1.346, 0.639],
    '#ffffff',
    '#fff9d6',
    '#e0ffff',
    '#ffffff',
  )
  face(1.249, 1.323, 0.645, 0.017, 0.017, 0, gold, 0.012)

  // ---- Warm lit timber-backed tool pegboard with hanging brass mineral-working tools (tongs, loupe, hammer, key, scribe) & blueprint cards ----
  box(1.264, 1.283, 0.261, 1.06, 0.77, 0.074, ['#2a1524', '#4a2428', '#7b3d30', '#5c2d2e', '#381d2a'], 0.029)
  // Warm lit timber backing panel with baked amber task-lamp downlight gradient
  quad([0.78, 0.94, 0.301], [1.75, 0.94, 0.301], [1.75, 1.62, 0.301], [0.78, 1.62, 0.301], '#3c1e2a', '#783b28', '#e29648', '#6a342a')
  for (let s = 0; s < 4; s++) box(1.264, 1.04 + s * 0.15, 0.302, 0.96, 0.007, 0.006, '#341824') // horizontal timber plank grooves
  box(1.264, 1.638, 0.308, 1.052, 0.046, 0.034, copper)
  box(1.264, 1.662, 0.314, 1.044, 0.012, 0.016, gold) // gleaming brass top cornice edge
  // Five brass hooks holding distinct miniature brass mineral-working tools
  for (let i = 0; i < 5; i++) {
    const x = 0.83 + 0.134 * i
    face(x, 1.556, 0.333, 0.034, 0.034, 0, gold, 0.043, 6)
    line([[x, 1.556, 0.324], [x, 1.495, 0.332], [x, 1.482, 0.354]], 0.011, gold)
    if (i === 0) {
      // Brass jeweller's tongs hanging from hook 0
      line([[x, 1.485, 0.346], [x - 0.026, 1.38, 0.348], [x - 0.018, 1.28, 0.348]], 0.009, gold, 5, true)
      line([[x, 1.485, 0.346], [x + 0.026, 1.38, 0.348], [x + 0.018, 1.28, 0.348]], 0.009, copper, 5, true)
      face(x, 1.42, 0.354, 0.013, 0.013, 0, gold, 0.012, 6)
    } else if (i === 1) {
      // Brass magnifying loupe with luminous cyan-glass lens hanging from hook 1
      rod([x, 1.485, 0.346], [x, 1.395, 0.348], 0.01, copper)
      face(x, 1.335, 0.352, 0.048, 0.048, 0, gold, 0.022, 12)
      face(x, 1.335, 0.357, 0.035, 0.035, 0, aqua, 0.008, 10)
      quad(
        [x - 0.018, 1.348, 0.362],
        [x + 0.006, 1.362, 0.362],
        [x + 0.014, 1.352, 0.362],
        [x - 0.01, 1.338, 0.362],
        '#ffffff',
        '#d6ffff',
        '#96fff9',
        '#ffffff',
      )
    } else if (i === 2) {
      // Small brass chasing hammer hanging from hook 2
      rod([x, 1.485, 0.346], [x, 1.305, 0.348], 0.01, oak)
      rod([x - 0.044, 1.318, 0.348], [x + 0.044, 1.318, 0.348], 0.02, gold)
      rod([x - 0.046, 1.318, 0.348], [x - 0.053, 1.318, 0.348], 0.016, fire)
    } else if (i === 3) {
      // Hanging brass workshop key on hook 3
      face(x, 1.462, 0.35, 0.028, 0.028, PI / 4, gold, 0.016, 4)
      rod([x, 1.438, 0.348], [x, 1.315, 0.348], 0.009, gold)
      rod([x, 1.342, 0.348], [x + 0.028, 1.342, 0.348], 0.008, gold)
      rod([x, 1.32, 0.348], [x + 0.022, 1.32, 0.348], 0.008, gold)
    } else {
      // Brass crystal-scoring scribe/chisel hanging from hook 4
      rod([x, 1.485, 0.346], [x, 1.365, 0.348], 0.012, copper)
      rod([x, 1.365, 0.348], [x, 1.295, 0.348], 0.008, gold)
      gem(x, 1.295, 0.348, -0.036, 0.009, aqua, 0, '#ffffff')
    }
  }
  // Jeweller's copper C-clamp (upper right of pegboard)
  line(
    [[1.679, 1.58, 0.343], [1.607, 1.588, 0.343], [1.566, 1.556, 0.343], [1.566, 1.49, 0.343], [1.606, 1.47, 0.343], [1.677, 1.47, 0.343]],
    0.018,
    copper,
  )
  rod([1.66, 1.436, 0.341], [1.66, 1.534, 0.341], 0.011, gold)
  // Two pinned cream-paper workshop blueprint cards with brass clips (matching 05.png)
  for (const [idx, x] of [1.541, 1.691].entries()) {
    face(x, 1.39, 0.322, 0.024, 0.024, 0, gold, 0.026, 6)
    box(x, 1.348, 0.336, 0.028, 0.055, 0.024, copper)
    box(x, 1.225, 0.332, 0.106, 0.195, 0.018, ['#d8b482', '#f4ddb2', '#fff3d4', '#e8c996', '#c8a272'])
    // Crisp miniature crystal/key blueprint lines inked on each cream card
    for (let j = 0; j < 3; j++)
      quad(
        [x - 0.036, 1.168 + j * 0.042, 0.343],
        [x + 0.036, 1.168 + j * 0.042, 0.343],
        [x + 0.036, 1.176 + j * 0.042, 0.343],
        [x - 0.036, 1.176 + j * 0.042, 0.343],
        idx ? '#8e482b' : '#5e3474',
      )
  }
  // Articulated copper task lamp with spun copper shade, glowing bulb & amber rim
  const joints = [[1.756, 1.312, 0.396], [1.963, 1.61, 0.461], [1.637, 1.86, 0.581], [1.571, 1.718, 0.628]]
  line(joints, 0.025, copper)
  for (const [x, y, z] of joints.slice(0, 3)) {
    face(x, y, z + 0.042, 0.047, 0.047, 0, gold, 0.077)
    face(x, y, z + 0.055, 0.023, 0.023, 0, copper, 0.019)
  }
  join(base(1.572, 1.749, 0.628, 0.056, 0.058), base(1.554, 1.629, 0.645, 0.146, 0.144), copper, gold)
  join(base(1.554, 1.629, 0.645, 0.148, 0.146), base(1.554, 1.616, 0.645, 0.152, 0.15), gold, '#fff2a6')
  fan(base(1.554, 1.629, 0.645, 0.142, 0.14), [1.554, 1.578, 0.646], fire, '#fffee0')
  face(1.554, 1.608, 0.658, 0.044, 0.044, 0, '#fffce0', 0.024, 8)

  // ---- AMBER FORGE: Squat basalt furnace, molten amber trickle, glowing slab, molten ore nuggets, brass tray/anvil & 3 honey panes ----
  box(2.399, 0.401, 0.642, 0.933, 0.573, 0.706, ['#27152b', ink, '#8b5c6d', '#7c4d6a', '#4a344b'], 0.07)
  box(2.399, 0.641, 0.684, 1.027, 0.123, 0.874, ['#33172c', ink, '#ec9c68', '#a45f5e', '#785a72'], 0.057)
  for (const x of [2.026, 2.785]) box(x, 0.203, 0.688, 0.153, 0.201, 0.742, slate, 0.034)
  // Recessed fiery amber trickle channel with white-hot molten core & orange bounce onto forge base
  quad([2.06, 0.11, 1.005], [2.72, 0.11, 1.005], [2.72, 0.35, 1.005], [2.06, 0.35, 1.005], '#8c240c', '#d84a12', '#5c1816', '#3a101a')
  for (const [d, r, c] of [[1.003, 0.068, '#36162e'], [1.014, 0.048, '#ff4c15'], [1.032, 0.024, '#ffec65'], [1.041, 0.011, '#fffef0']]) {
    line([[2.116, 0.179, d], [2.54, 0.179, d], [2.627, 0.197, d], [2.627, 0.535, d]], r, c, 5)
  }
  label('Amber Forge', 2.385, 0.476, 1.069, 0.876, 0.19)
  // Glowing molten-amber furnace slab with incandescent white-yellow crown
  const slab = (w, l, y) => top(bevel(2.361, 0.798, w, l, 0.029), y)
  join(slab(0.348, 0.238, 0.701), slab(0.334, 0.225, 0.732), '#c6200c', '#ffa41a')
  join(slab(0.334, 0.225, 0.732), slab(0.318, 0.212, 0.756), fire, '#fff88a')
  fan(slab(0.318, 0.212, 0.756), [2.325, 0.824, 0.817], ['#ffffb0', '#ff8810', '#ffe248', '#ffeba8', '#ff9b10'], '#fffef0')
  for (let i = 0; i < 3; i++) tri([2.255 + i * 0.1, 0.78, 0.943], [2.263 + i * 0.1, 0.781, 0.932], [2.31 + i * 0.1, 0.78, 0.936], '#ffffff')
  // Compact brass forge cooling tray / miniature anvil & glowing molten-amber ore nuggets on the benchtop
  box(1.97, 0.718, 0.9, 0.165, 0.034, 0.18, copper, 0.014)
  box(1.97, 0.738, 0.9, 0.145, 0.012, 0.158, gold, 0.01)
  // Three sculpted glowing molten-amber ore nuggets resting in the brass tray & along the hot slab lip
  for (const [nx, ny, nz, nh, nr] of [
    [1.95, 0.742, 0.88, 0.062, 0.034],
    [2.01, 0.742, 0.93, 0.048, 0.028],
    [2.16, 0.756, 0.96, 0.052, 0.03],
    [2.52, 0.756, 0.95, 0.058, 0.032],
  ]) {
    gem(nx, ny, nz, nh, nr, fire, 0.018, '#fffee0')
    gem(nx + 0.018, ny, nz + 0.016, nh * 0.62, nr * 0.7, citrine, -0.014, '#ffffb8')
  }
  // Copper tuning fork resting across the near corner of the hot slab
  rod([1.983, 0.758, 0.681], [2.164, 0.799, 0.865], 0.018, copper)
  for (const s of [-1, 1])
    line([[2.164, 0.799, 0.865], [2.186 + s * 0.041, 0.793, 0.89 - s * 0.038], [2.322 + s * 0.039, 0.782, 1.024 - s * 0.038]], 0.012, gold)
  box(2.38, 0.799, 0.379, 0.963, 0.19, 0.184, slate, 0.026)
  box(2.38, 0.902, 0.372, 0.989, 0.039, 0.217, copper, 0.03)
  // Three glowing honey-glass sample panes (arched, clipped-corner, octagonal) with translucent amber facets & warm flecks
  const samples = [
    [[-0.117, -0.159], [0.117, -0.159], [0.117, 0.044], [0.091, 0.127], [0, 0.202], [-0.091, 0.127], [-0.117, 0.044]],
    bevel(0, 0, 0.119, 0.162, 0.046),
    bevel(0, 0, 0.132, 0.132, 0.079),
  ]
  samples.forEach((outline, i) => {
    const u = 2.055 + 0.318 * i,
      v = [1.085, 1.087, 1.057][i]
    const pane = (k, d) => outline.map(([x, y]) => [u + x * k, v + y * k, d])
    join(pane(1, 0.301), pane(1, 0.402), '#64302f', copper)
    fan(pane(1, 0.301), [u, v, 0.298], copper)
    join(pane(1, 0.402), pane(0.914, 0.422), gold)
    join(pane(0.914, 0.422), pane(0.79, 0.419), '#883a1e')
    join(pane(0.79, 0.419), pane(0.661, 0.441), fire, ['#ffe230', '#ffa010', '#ffd044', '#fffef0'])
    fan(pane(0.661, 0.441), [u + 0.029, v + 0.025, 0.447], ['#ffe42c', '#ff8c24', '#ffaa14', '#ffd458', '#ffe888', '#f07012'], '#ff9604')
    quad(
      [u - 0.065, v + 0.034, 0.449],
      [u + 0.029, v + 0.098, 0.449],
      [u + 0.051, v + 0.09, 0.449],
      [u - 0.069, v - 0.008, 0.449],
      '#fff082',
      '#ffffd0',
      '#ffda50',
      '#ffc21c',
    )
    for (let j = 0; j < 5; j++) {
      const x = u + 0.048 * sin(2.1 * j + i),
        y = v - 0.064 + 0.036 * cos(j * 3.88 + i)
      tri([x - 0.01, y, 0.45], [x + 0.013, y + 0.004, 0.45], [x + 0.001, y + 0.023, 0.45], '#fffca8')
    }
  })
  // Sliding forge vise, two jaws, brass spindle & pivoted handle lever
  box(2.757, 0.743, 0.824, 0.217, 0.081, 0.226, slate, 0.023)
  for (const z of [0.736, 0.897]) {
    box(2.744, 0.836, z, 0.155, 0.117, 0.063, slate, 0.008)
    box(2.742, 0.894, z, 0.181, 0.033, 0.083, copper, 0.012)
  }
  rod([2.665, 0.8, 0.947], [2.885, 0.8, 0.947], 0.022, gold)
  rod([2.828, 0.799, 0.85], [2.893, 1.118, 0.828], 0.019, copper)
  face(2.893, 1.118, 0.87, 0.053, 0.053, 0, gold, 0.08)

  // ---- Broken volcanic basalt wall, deeply backlit teal geode hollow behind Riftwick (far tool-wall sightline stays open!) ----
  box(1.15, 1.2, -0.06, 3.6, 2.2, 0.06, '#241531')
  const stone = ['#2c1b48', '#552861', '#5d3775', '#643766', '#422146', '#402852', '#8d456d', '#392246']
  const random = i => {
    const r = sin(i * 71.729) * 3524.128
    return r - Math.floor(r)
  }
  function crag(x, y, z, w, h, l, p = stone) {
    const row = (d, k) =>
      seq(7, (i, a) => [
        x + w * k * cos(a) * (1 + random(i + x) * 0.14),
        y + h * k * sin(a) * (1 + random(i + y) * 0.14),
        d + 0.06 * l * sin(a * 3),
      ])
    const a = row(z - l, 1),
      b = row(z, 0.8)
    join(a, b, p)
    fan(b, [x + w * 0.16, y + h * 0.16, z + l * 0.17], p, color(p, 0))
    fan(a, [x, y, z - l], p)
  }
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 9; i++) {
      const x = -2.903 + 0.673 * i + (j % 2) * 0.144
      if (j < 3 && Math.abs(x) < 0.615) continue
      const y = 0.494 + j * 0.682
      crag(x, y, x < -0.75 ? 0.053 : 0.12, 0.512, 0.539, 0.145 + (j > 2 ? 0.125 : 0))
    }
  // Deep luminous teal-turquoise geode hollow framing Riftwick with crisp radial backlight
  const hollow = (k, d) =>
    seq(16, (i, a) => [k * (0.812 + 0.044 * sin(i * 5)) * cos(a), 0.999 + k * 0.842 * sin(a), d + 0.018 * sin(i * 7)])
  const tide = [
    '#1d7682',
    '#1c647a',
    '#165070',
    '#102e46',
    '#11283c',
    '#163144',
    '#162d42',
    '#1b5868',
    '#187c8c',
    '#1ca898',
    '#38c6bd',
    '#52ecd0',
    '#7effdc',
    '#34bebd',
    '#22a8a4',
    '#2c9ca8',
  ]
  fan(hollow(0.79, 0.058), [0.03, 0.92, 0.015], tide, '#166c7c')
  // Subtle inner cyan glow halo directly behind Riftwick's torso/head for silhouette separation
  fan(rim(0, 1.02, 0.068, 0.56, 0.58, 12), [0, 1.02, 0.072], '#185a6c', '#3ce4d8')
  join(hollow(0.79, 0.058), hollow(0.87, 0.164), tide, ['#1d687e', '#18586a', '#1f7482', '#184256'])
  join(hollow(0.87, 0.164), hollow(1, 0.212), ['#2a5e7a', '#265474', '#2b3e5a', '#2f5c74', '#289492'], stone)
  join(hollow(1, 0.212), hollow(1.09, 0.098), stone)
  // Tiny faceted teal crystal points recessed deep inside the upper arch rim (behind Riftwick, well below signs)
  for (const [gx, gy, gh, gt] of [
    [-0.52, 1.46, 0.14, 0.05],
    [0.54, 1.42, 0.13, -0.05],
    [-0.62, 1.18, 0.12, 0.06],
    [0.63, 1.15, 0.12, -0.06],
  ]) {
    gem(gx, gy, 0.15, gh, gh * 0.22, aqua, gt, mint)
  }

  // ---- Hero RIFTWICK wooden/faceted sign, scrolling copper spring caps, 5-blade amethyst crown & twin hanging lanterns ----
  label('Riftwick', 0, 2.041, 0.32, 1.523, 0.36, '#371750', '#ffdc63')
  label('Rocks • Crystals • Minerals', 0, 1.753, 0.318, 1.563, 0.166, '#251831', '#ffda86')
  for (const s of [-1, 1]) {
    face(s * 0.767, 2.035, 0.359, 0.094, 0.094, 0, copper, 0.151)
    face(s * 0.767, 2.035, 0.366, 0.042, 0.042, 0, gold, 0.014, 6)
    line(
      seq(21, i => [
        s * (0.787 - (0.117 * i) / 20 + 0.048 * sin(i * 0.94)),
        2.098 - (0.199 * i) / 20 + 0.035 * sin(i * 0.94),
        0.393 + 0.047 * cos(i * 0.94),
      ]),
      0.02,
      copper,
      5,
    )
    face(s * 0.76, 1.753, 0.332, 0.024, 0.024, PI / 4, gold, 0.018, 4) // small gold lozenges flanking sub-rail
  }
  // Five-point jewel-cut amethyst crown ornament perched cleanly atop the RIFTWICK sign frame
  cluster(0.013, 2.2, 0.362, 0.215, amethyst, 1, '#ffffff')
  gem(-0.095, 2.2, 0.356, 0.115, 0.034, rose, -0.042, '#ffe4ff')
  gem(0.118, 2.2, 0.356, 0.105, 0.032, aqua, 0.04, '#e0ffff')
  function lamp(x, y, z) {
    // Warm golden wall-glow aura painted on the rock right behind each forged lantern
    fan(rim(x, y + 0.02, z - 0.1, 0.24, 0.26, 8), [x, y + 0.02, z - 0.095], '#421d38', '#ff9b2e')
    box(x, y + 0.106, z - 0.128, 0.164, 0.258, 0.071, copper, 0.025)
    line([[x, y + 0.18, z - 0.126], [x, y + 0.22, z], [x, y + 0.139, z + 0.061]], 0.022, copper)
    line([[x, y + 0.04, z - 0.122], [x, y + 0.1, z - 0.04], [x, y + 0.16, z - 0.01]], 0.012, gold) // forged scroll brace
    const bell = (h, r) => base(x, y + h, z + 0.061, r, r, 6)
    join(bell(0.155, 0.038), bell(0.092, 0.114), copper, gold)
    join(bell(0.092, 0.092), bell(-0.048, 0.084), fire, '#fffec2')
    join(bell(-0.048, 0.114), bell(-0.094, 0.037), copper)
    for (let i = 0; i < 6; i++) rod(bell(0.092, 0.092)[i], bell(-0.048, 0.084)[i], 0.008, copper)
    gem(x, y - 0.085, z + 0.061, -0.078, 0.033, fire, 0, '#fff39a')
  }
  lamp(-0.987, 1.947, 0.299)
  lamp(0.992, 1.947, 0.321)

  // ---- Upper backlit turquoise cave cleft, overhanging molten-amber/magenta stalactite clusters, copper pipes & sorting trays ----
  // Luminous vertical cyan-teal cave cleft backdrop high above the signs (matching 05.png's bright cyan ceiling fissure)
  quad([-0.72, 2.28, 0.04], [0.88, 2.28, 0.04], [0.98, 3.62, 0.04], [-0.82, 3.62, 0.04], '#0d3b4c', '#0f4a5c', '#2af2e2', '#167a8a')
  quad([-0.24, 2.3, 0.055], [0.38, 2.3, 0.055], [0.44, 3.62, 0.055], [-0.28, 3.62, 0.055], '#1bb8ba', '#2ee8dc', '#b8ffff', '#4cf5e6')
  for (let i = 0; i < 11; i++) {
    const u = -0.548 + 0.14 * i
    gem(u, 2.248, 0.18, 0.44 + random(i) * 0.88, 0.172, aqua, 0.139 * sin(i), mint)
  }
  for (let i = 0; i < 10; i++) {
    const x = -3.19 + 0.604 * i
    crag(x, 3.435, 0.446, 0.555, 0.663 + 0.254 * sin(i), 0.516)
    if (Math.abs(x) > 0.819) crag(x, 2.78, 0.344, 0.524, 0.381, 0.393, plum)
  }
  // Dramatic overhanging amethyst-to-molten-amber glowing stalactite crystal clusters above the signs
  for (const [x, y, z, h] of [
    [-0.942, 3.12, 0.56, 0.68],
    [-0.79, 3.21, 0.46, 0.5],
    [-1.12, 3.16, 0.52, 0.42],
    [1.448, 3.09, 0.65, 0.48],
    [1.721, 3.1, 0.47, 0.76],
    [1.24, 3.18, 0.56, 0.36],
    [-2.681, 2.99, 0.56, 0.44],
  ]) {
    gem(x, y, z, -h, h * 0.22, cherry, 0.035, '#ffeb70')
    gem(x + 0.024, y - h * 0.58, z + 0.032, -h * 0.42, h * 0.145, fire, 0, '#fffce0')
    gem(x - 0.045, y - h * 0.12, z + 0.04, -h * 0.54, h * 0.115, amethyst, -0.04, '#ffd6ff')
  }
  // Upper-left bolted copper conduit & glowing molten-coral ore fissure vein
  const conduit = [
    [-1.685, 3.25, 0.441],
    [-1.617, 2.599, 0.479],
    [-1.41, 2.429, 0.45],
    [-1.144, 2.469, 0.389],
    [-1.036, 2.776, 0.391],
    [-0.676, 2.683, 0.423],
    [-0.415, 2.878, 0.406],
    [-0.31, 3.357, 0.347],
  ]
  line(conduit, 0.045, copper)
  for (const [cx, cy, cz] of [conduit[1], conduit[2], conduit[4], conduit[6]]) face(cx, cy, cz + 0.045, 0.058, 0.058, 0, gold, 0.072, 6)
  line(
    [
      [-3.265, 2.765, 0.459],
      [-2.879, 2.626, 0.481],
      [-2.353, 2.579, 0.443],
      [-2.25, 2.441, 0.466],
      [-1.917, 2.555, 0.47],
      [-1.693, 2.6, 0.459],
    ],
    0.032,
    fire,
    4,
  )
  line(
    [
      [-3.24, 2.768, 0.478],
      [-2.879, 2.629, 0.498],
      [-2.353, 2.582, 0.462],
      [-2.25, 2.444, 0.484],
      [-1.917, 2.558, 0.488],
      [-1.693, 2.603, 0.478],
    ],
    0.013,
    '#fffbc4',
    4,
  )
  // High lapidary sorting shelf with corbel brackets & gleaming amethyst/emerald/citrine crystal trays
  box(0.812, 2.433, 0.349, 1.11, 0.126, 0.384, slate, 0.034)
  for (const bx of [0.42, 1.2]) box(bx, 2.31, 0.28, 0.12, 0.14, 0.22, plum, 0.02)
  for (let j = 0; j < 3; j++) {
    const x = 0.446 + 0.354 * j
    box(x, 2.515, 0.348, 0.346, 0.057, 0.282, copper, 0.014)
    for (let i = 0; i < 5; i++)
      cluster(
        x + 0.101 * cos(i * 2.4),
        2.532,
        0.342 + 0.092 * sin(i * 2.4),
        0.092 + 0.11 * random(i + 3 * j),
        [amethyst, emerald, citrine][j],
        i % 2 ? 1 : -1,
      )
  }

  // ---- DEEP GLOW: Backlit purple crystal display alcoves, glowing geodes, Shardling cartons & cast framing ----
  // Deep backlit violet-magenta crystal alcoves behind both stepped specimen ledges + lower cast framing glow
  quad([-2.94, 1.5, 0.11], [-0.96, 1.5, 0.11], [-0.96, 1.88, 0.11], [-2.94, 1.88, 0.11], '#5d2498', '#8f3ce0', '#321254', '#2a104a')
  quad([-2.94, 1.05, 0.11], [-0.96, 1.05, 0.11], [-0.96, 1.44, 0.11], [-2.94, 1.44, 0.11], '#481a7c', '#7430bd', '#240e42', '#220d3c')
  quad([-2.96, 0.24, 0.13], [-1.02, 0.24, 0.13], [-1.02, 0.98, 0.13], [-2.96, 0.98, 0.13], '#3b1866', '#582494', '#1c0d36', '#1d0d38')
  // Beveled stone alcove pilasters separating the specimen bays
  for (const px of [-2.94, -1.0]) box(px, 1.46, 0.21, 0.1, 0.92, 0.26, plum, 0.024)
  for (const y of [1.016, 1.472]) {
    box(-1.941, y, 0.206, 1.96, 0.082, 0.325, plum, 0.044)
    box(-1.941, y + 0.042, 0.352, 1.92, 0.012, 0.016, '#b975ff') // crisp lavender shelf-lip highlight
    box(-1.941, y - 0.045, 0.29, 1.88, 0.014, 0.022, '#e48eff') // glowing violet under-shelf strip light
  }
  // Three plum Shardling collector cartons with gold filigree & glowing magenta top seals
  for (let i = 0; i < 3; i++) {
    const x = -1.227 - 0.349 * i
    box(x, 1.244, 0.221, 0.306, 0.375, 0.202, plum, 0.016)
    box(x, 1.434, 0.221, 0.22, 0.012, 0.14, '#d648ff') // glossy magenta box top-seal tab
    const window = rim(x, 1.245, 0.326, 0.131, 0.153, 4)
    join(window, rim(x, 1.245, 0.334, 0.11, 0.129, 4), gold)
    fan(rim(x, 1.245, 0.334, 0.11, 0.129, 4), [x, 1.244, 0.339], ink)
    fan(rim(x, 1.232, 0.344, 0.082, 0.056, 8), [x, 1.223, 0.35], plum)
    for (const s of [-1, 1]) {
      face(x + 0.034 * s, 1.232, 0.358, 0.013, 0.021, 0, '#ffe86a', 0.016, 4)
      tri([x + s * 0.066, 1.277, 0.346], [x + s * 0.092, 1.338, 0.346], [x, 1.275, 0.346], '#fb82ff', '#ffffff', '#9a26ed')
      face(x + s * 0.115, 1.392, 0.326, 0.014, 0.014, PI / 4, gold, 0.01, 4) // tiny gold corner diamonds on carton
      face(x + s * 0.115, 1.096, 0.326, 0.014, 0.014, PI / 4, gold, 0.01, 4)
    }
    tri([x - 0.024, 1.28, 0.346], [x + 0.024, 1.28, 0.346], [x, 1.356, 0.346], '#d46cff', '#ffffff', '#a034f0')
  }
  // Upper backlit specimen ledge: brass display pucks + vibrant multi-faceted geodes (rose-quartz, emerald-celadon, citrine, striped agate)
  puck(-1.11, 1.512, 0.235, 0.105, 0.03)
  cluster(-1.11, 1.542, 0.235, 0.22, citrine, 1, '#fffee0') // glowing golden citrine geode cluster
  puck(-1.435, 1.512, 0.235, 0.128, 0.034)
  cluster(-1.435, 1.546, 0.235, 0.315, rose, -1, '#ffe8ff') // radiant rose-quartz / cherry geode cluster
  gem(-1.375, 1.546, 0.265, 0.19, 0.042, cherry, 0.065, '#fff2f8')
  puck(-1.913, 1.512, 0.247, 0.142, 0.036)
  // Seven-blade frosty emerald-celadon crystal fan
  for (let b = -3; b <= 3; b++) {
    const bh = 0.365 - Math.abs(b) * 0.048
    gem(
      -1.913 + b * 0.042,
      1.548,
      0.247 + Math.abs(b) * 0.012,
      bh,
      0.044 - Math.abs(b) * 0.004,
      b % 2 ? emerald : aqua,
      b * 0.055,
      '#e4ffff',
    )
  }
  // Sliced striped agate geode mounted on a stepped circular brass pedestal & forked stand
  puck(-2.447, 1.512, 0.265, 0.162, 0.038)
  for (const s of [-1, 1]) rod([-2.447, 1.544, 0.265], [-2.447 + s * 0.155, 1.682, 0.282], 0.021, gold)
  const agate = (r, d) =>
    seq(15, (i, a) => [-2.447 + 0.294 * r * cos(a) * (1 + 0.093 * sin(i * 4)), 1.716 + 0.172 * r * sin(a) * (1 + 0.118 * sin(i * 3.43)), d])
  join(agate(1, 0.155), agate(1, 0.322), gold)
  const bands = ['#5b2458', '#ff889a', '#ffe09e', '#c83682', '#ff94a8', '#fff0aa']
  bands.forEach((c, i) => join(agate(1 - i * 0.14, 0.323), agate(0.86 - i * 0.14, 0.323), c))
  fan(agate(0.16, 0.323), [-2.447, 1.717, 0.339], rose, '#ffffc8')

  // ---- Deep Glow cradle deck enhancements: Shardling's golden-rippled blue magic pool, dark basalt boulder, Dame Clast glow & amethyst spire forest ----
  // Luminous deep-blue pool & concentric golden ripple rings flush on cradle deck beneath Shardling (u = -1.40, d = 0.64)
  fan(base(-1.4, 0.226, 0.64, 0.49, 0.42, 14), [-1.4, 0.226, 0.64], ['#142454', '#1c3572', '#15285a'], '#2b4c98')
  for (const [rr, th] of [[0.31, 0.014], [0.42, 0.011]]) {
    join(base(-1.4, 0.23, 0.64, rr, rr * 0.84, 16), base(-1.4, 0.23, 0.64, rr + th, (rr + th) * 0.84, 16), gold, '#fff6a4')
  }
  // Sculpted angular dark-basalt boulder perched beside Shardling's front-right foot (matching 05.png)
  crag(-1.03, 0.32, 0.95, 0.18, 0.12, 0.16, ['#261e34', '#3c314e', '#4a3e5e', '#1e172a', '#2d243c'])
  // Luminous rose-pink & violet crystal reflection disc beneath floating Dame Clast (u = -2.40, d = 0.60)
  fan(base(-2.4, 0.227, 0.6, 0.36, 0.32, 12), [-2.4, 0.227, 0.6], ['#4a1d66', '#742c8c', '#3b1654'], '#ff78c4')
  cluster(-2.9, 0.23, 0.52, 0.36, rose, -1, '#ffe8ff')
  // Dramatic glowing purple & cyan-tipped amethyst crystal spires flanking the gap between Shardling and Riftwick's plinth
  for (const [x, z, h] of [[-0.93, 0.504, 0.84], [-0.826, 0.769, 0.58], [-1.021, 0.657, 0.45]]) {
    cluster(x, 0.233, z, h, amethyst, 1, '#b8ffff')
    gem(x + 0.04, 0.233, z + 0.06, h * 0.52, h * 0.11, aqua, 0.04, '#e4ffff')
  }
  box(-2.39, 2.061, 0.091, 2.271, 0.425, 0.072, plum, 0.035)
  label('Deep Glow', -2.404, 2.063, 0.208, 1.891, 0.347, '#381955', '#ffda63')

  // ---- Sculpted craggy purple-basalt foreground pillar with copper-and-gold rune bands, glowing emblem medallion & peeking hatchling ----
  const post = pos.length
  // Broad stepped faceted purple-basalt base plinth & craggy cleaved shaft
  crag(2.22, 0.22, 2.93, 0.44, 0.28, 0.3, ['#231434', '#3d224c', '#4b2a58', '#1d112b', '#301b40'])
  for (let i = 0; i < 5; i++) {
    crag(2.21, 0.42 + 0.62 * i, 2.932, 0.36, 0.39, 0.24, ['#321f44', '#4f2a54', '#5e315c', '#2c183e', '#3a2148', '#241836'])
    crag(2.433, 0.4 + 0.61 * i, 2.91, 0.165, 0.38, 0.23, ['#3c2248', '#2a1638', '#4a2652', '#311f3c'])
  }
  // Wide wraparound plum collar band with inset burnished copper-and-gold zig-zag rune band & oversized hex pins
  box(2.224, 0.939, 2.925, 0.76, 0.33, 0.34, plum, 0.048)
  box(2.269, 0.953, 3.106, 0.54, 0.205, 0.024, copper)
  for (const y of [1.055, 0.852]) box(2.269, y, 3.116, 0.545, 0.022, 0.024, gold) // gleaming gold top & bottom rune-band rails
  // Warm glowing amber-gold rune recessed backing behind the pierced zig-zag cutouts
  quad([2.02, 0.875, 3.114], [2.51, 0.875, 3.114], [2.51, 1.032, 3.114], [2.02, 1.032, 3.114], '#78241c', '#b63c1c', '#d86424', '#6c201a')
  const band = [[2.043, 0.879], [2.149, 1.025], [2.27, 0.879], [2.371, 1.025], [2.489, 0.879]]
  for (let i = 0; i < 3; i++) tri(...band.slice(i, i + 3).map(([x, y]) => [x, y, 3.12]), ink)
  // Glowing golden triangular rune pips nestled inside the pierced recesses
  for (const rx of [2.15, 2.37])
    tri([rx - 0.022, 0.91, 3.122], [rx + 0.022, 0.91, 3.122], [rx, 0.952, 3.122], '#ffd352', '#ffd352', '#fff8a6')
  for (const x of [2.04, 2.475]) {
    face(x, 0.951, 3.158, 0.076, 0.075, 0, copper, 0.058, 6)
    face(x, 0.951, 3.164, 0.052, 0.052, 0, gold, 0.012, 6)
  }
  // Second upper copper-and-gold rune trim band higher on the pillar shaft
  box(2.224, 2.08, 2.925, 0.7, 0.12, 0.3, plum, 0.038)
  box(2.269, 2.08, 3.095, 0.48, 0.065, 0.022, copper)
  for (const y of [2.114, 2.046]) box(2.269, y, 3.104, 0.49, 0.014, 0.018, gold)
  for (const x of [2.08, 2.27, 2.46]) face(x, 2.08, 3.116, 0.024, 0.024, PI / 4, gold, 0.016, 4)
  // Lower beveled octagonal brass emblem medallion / glowing grate hatch with 8 corner rivets
  face(2.081, 0.32, 2.99, 0.152, 0.144, PI / 8, copper, 0.152, 8)
  face(2.081, 0.32, 2.998, 0.134, 0.126, PI / 8, gold, 0.016, 8)
  face(2.081, 0.32, 3.004, 0.098, 0.092, PI / 8, ['#8a2a10', '#ff7a14', '#ffe468', '#d44812'], 0.012, 8) // warm glowing amber-gold backlit emblem interior
  for (const y of [0.282, 0.32, 0.358]) box(2.081, y, 3.012, 0.175, 0.013, 0.014, gold)
  for (let r = 0; r < 8; r++) {
    const a = (r * PI) / 4 + PI / 8
    face(2.081 + 0.124 * cos(a), 0.32 + 0.118 * sin(a), 3.008, 0.012, 0.012, 0, '#fff5a6', 0.009, 6)
  }
  // Jagged fissure crack lined with glowing cherry-crimson crystals & surprised two-eyed pebble hatchling
  const crack = [
    [2.024, 1.251, 2.987],
    [2.11, 1.39, 2.987],
    [2.167, 1.424, 2.987],
    [2.184, 1.532, 2.987],
    [2.32, 1.572, 2.987],
    [2.447, 1.751, 2.987],
  ]
  line(crack, 0.052, ink, 5)
  for (const i of [0, 1, 3, 4, 5]) {
    const [x, y, z] = crack[i]
    gem(x - 0.01, y - 0.029, z + 0.036, 0.118, 0.03, cherry, 0.038, '#ffd0b8')
    if (i === 1 || i === 4) gem(x + 0.028, y + 0.012, z + 0.032, 0.072, 0.02, rose, -0.028, '#ffe8ff')
  }
  face(2.176, 1.491, 3.028, 0.086, 0.07, 0, ink, 0.052)
  for (const s of [-1, 1]) {
    face(2.176 + s * 0.03, 1.493, 3.038, 0.021, 0.026, 0, '#fff070', 0.011)
    face(2.174 + s * 0.03, 1.491, 3.044, 0.01, 0.013, 0, ink, 0.006)
    face(2.178 + s * 0.03 + 0.004, 1.5, 3.046, 0.005, 0.005, 0, '#ffffff', 0.003, 4)
  }
  // Rotate the relief onto the exposed east side of the original pier.
  for (let j = post; j < pos.length; j += 3) {
    const u = pos[j],
      d = pos[j + 2]
    pos[j] = 4.96 - d
    pos[j + 2] = 2.901 + (u - 2.224)
  }

  // ---- Flush, staggered foreground stone walkway with richer baked teal/orange/violet mineral reflections & copper seam highlights ----
  const floorTone = (u, d, k) => {
    const c = new T.Color(['#34263d', '#483656', '#3b314e', '#4c3854'][k % 4])
    for (const [x, z, glow, ax, az, str] of [
      [-0.06, 1.32, '#26a8b8', 2.4, 1.65, 1.0], // vivid teal-cyan bounce pool in front of Riftwick
      [2.18, 1.26, '#f07436', 2.1, 1.55, 1.0], // warm molten forge amber-orange bounce pool
      [1.28, 1.34, '#c96846', 2.6, 1.9, 0.65], // warm bench task-lamp floor spill
      [-1.92, 1.28, '#9e4ec2', 2.2, 1.65, 0.95], // rich violet-magenta Deep Glow bounce pool
      [1.64, 2.68, '#1b1228', 1.9, 1.4, 0.95], // stretched dark contact shadow from foreground pillar
    ]) {
      c.lerp(new T.Color(glow), Math.min(1, str * Math.exp(-((x - u) ** 2 * ax + (z - d) ** 2 * az))))
    }
    return '#' + c.getHexString()
  }
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 4; j++) {
      const u = -3.247 + i * 0.75 + 0.284 * (j % 2),
        d = 1.579 + j * 0.761
      const k = i * 7 + j * 3,
        r = 0.034 + 0.094 * random(k)
      const row = top(bevel(u, d, 0.371, 0.376, r), 0.005)
      row.forEach((a, n) => {
        const b = row[(n + 1) % 8]
        tri(a, b, [u, 0.005, d], floorTone(a[0], a[2], k), floorTone(b[0], b[2], k), floorTone(u, d, k + 1))
      })
      // Restrained copper-gold inlaid tile seam bevel accents catching the warm forge & shop light
      if (k % 3) quad(row[1], row[2], [u + 0.36, 0.005, d - 0.376 + r], [u + 0.366 - r, 0.005, d - 0.367], '#9c5d54', '#7c495e')
      if ((i + j) % 2 === 0 && j < 3)
        quad(row[5], row[6], [u - 0.364, 0.0055, d + 0.374 - r], [u - 0.368 + r, 0.0055, d + 0.365], '#6e4356', '#a86952')
    }
  const mesh = new T.BufferGeometry()
  mesh.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  mesh.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  const display = new T.Mesh(mesh, new T.MeshBasicMaterial({side: T.DoubleSide, vertexColors: true}))
  display.position.copy(V(1.35, L0, 57.6))
  display.rotation.y = PI
  display.name = 'Understone • Riftwick and the Amber Forge'
  thin(display)
  group.add(display)
}
