// Drifting Terrace: the looped plant in its alcove, the little creatures, pots, the trail map and the lanterns under the deck.
import {cos, sin} from '../../../core/scene-context.mjs'
import {randomAt} from '../../../core/random.mjs'
import {PI, FY} from './palette.mjs'
import {tau} from '../../../core/math.mjs'

export function buildTerraceCharacters({
  local,
  block,
  shade,
  loft,
  gold,
  green,
  tri,
  sun,
  gem,
  ink,
  quad,
  chip,
  sand,
  line,
  offset,
  curl,
  rod,
  glow,
  blade,
  facet,
  rose,
  jade,
  sign,
  pendant,
}) {
  // Plant Room #129. A locking foot with brass clasp, painted mountain band on fired clay and glowing amber dew-loops.
  const pot = local([12.35, 0, 47.1], 1.44)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++)
      block(11.5 + i * 0.6, 0.015, 46.45 + j * 0.6, 0.588, 0.03, 0.588, ['#cb704d', '#aa443a', '#df8659'][(i + j) % 3])
  shade(pot(0, 0.032), 0.74, 0.62, '#5e2630')
  loft(
    [
      [0.034, 0.38, '#873733'],
      [0.054, 0.443, '#ca762c'],
      [0.115, 0.443, gold],
      [0.138, 0.416, green],
      [0.28, 0.537, '#136963'],
      [0.29, 0.541, '#af3540'],
      [0.471, 0.517, '#e86240'],
      [0.505, 0.536, '#ff9256'],
      [0.551, 0.522, '#e65835'],
      [0.56, 0.469, '#ff9661'],
      [0.485, 0.452, '#712932'],
      [0.505, 0, '#522939'],
    ].map(([y, r, c]) => [pot(0, y), r, r, c]),
    20,
  )
  // Sculpted triangular brass locking clasp on the camera-facing foot collar.
  {
    const c0 = pot(0, 0.038, 0.455),
      cL = pot(-0.105, 0.128, 0.455),
      cR = pot(0.105, 0.128, 0.455),
      cM = pot(0, 0.095, 0.495)
    tri(c0, cL, cM, '#b56522', gold, sun)
    tri(c0, cM, cR, '#9c501c', sun, gold)
    tri(cL, cR, cM, gold, sun, '#fff6c8')
    gem(pot(0, 0.088, 0.502), 0.024, 0.024, 0.016, ink, 5, gold)
  }
  for (let i = 0; i < 20; i++) {
    const p = (j, e) => pot(0.545 * cos((j * tau) / 20), 0.306 + 0.07 * (j % 2) + e, 0.545 * sin((j * tau) / 20))
    quad(p(i, 0), p(i + 1, 0), p(i + 1, 0.038), p(i, 0.038), '#ffb163', '#fff3cd')
    const a = i * 2.4,
      r = 0.12 + 0.282 * randomAt(i)
    chip(pot(cos(a) * r, 0.512, sin(a) * r), 0.073, 0.045, 0.068, sand[i % 6], a)
  }
  for (const [u, h, d, phi, w, v, b, beads] of [
    [-0.08, 0.974, 0.005, 4.59, 0.5, 0.59, 0.168, true],
    [0.033, 1.41, -0.052, 1.34, 0.54, 0.765, 0.198, true],
    [0.15, 0.89, 0.18, 1.47, 0.492, 0.509, 0.16, true],
  ]) {
    const p = pot(u, h, d)
    line([pot(0, 0.495), pot(0.014, 0.705), p], 0.043, '#c9822f', 7)
    loft(
      [-0.05, 0.025].map(q => [offset(p, 0, q, 0), 0.068, 0.068, q > 0 ? sun : gold]),
      9,
    )
    curl(p, phi, w, v, b, beads)
  }
  const drip = pot(0.486, 0.862, 0.191)
  rod(pot(0.486, 0.963, 0.191), drip, 0.009, gold, 0.004, 3)
  gem(drip, 0.036, 0.064, 0.036, '#ff8511', 7, sun)
  // Hoop follows the existing two anchor points. It stays behind the leaves from the east.
  const hoop = local([11.89, 0, 47.04], 0.885)
  const arc = Array.from({length: 17}, (_, i) => hoop(0.95 * cos((i * PI) / 16), 1.72 + 0.98 * sin((i * PI) / 16)))
  line([hoop(0.95, 0.18), ...arc, hoop(-0.95, 0.18)], 0.032, '#ffbc40', 7)
  const inner = Array.from({length: 17}, (_, i) => hoop(0.895 * cos((i * PI) / 16), 1.72 + 0.913 * sin((i * PI) / 16)))
  line([hoop(0.895, 0.25), ...inner, hoop(-0.895, 0.25)], 0.012, '#d4863b', 5)
  for (const i of [0, 4, 8, 12, 16]) rod(inner[i], arc[i], 0.016, gold, 0.024, 5)
  for (const i of [6, 8, 10]) {
    const a = (i * PI) / 16,
      x = 0.895 * cos(a),
      y = 1.72 + 0.913 * sin(a),
      l = i === 8 ? 0.27 : 0.13
    rod(inner[i], hoop(x, y - l), 0.006, gold, 0.004, 4)
    gem(hoop(x, y - l), 0.035, 0.062, 0.035, '#ff952a', 6, sun)
  }
  for (const i of [2, 5, 8, 11, 14]) gem(arc[i], 0.06, 0.061, 0.056, '#df8233', 6, sun)
  for (const s of [-1, 1]) {
    shade(hoop(0.95 * s, 0.031), 0.2, 0.17, '#552330')
    loft(
      [
        [0.03, 0.132, '#633233'],
        [0.256, 0.086, '#a85328'],
        [0.264, 0.099, gold],
        [0.31, 0.099, sun],
        [0.313, 0, gold],
      ].map(([h, r, c]) => [hoop(0.95 * s, h), r, r, c]),
      8,
    )
  }
  glow(12.35, FY + 0.04, 47.1, 1.1)
  // The first seed. Heads and hands are tilted towards the petal trail.
  function eye(f, u, y, d, r, border = '#fcfbd8', pupil = ink, du = 0) {
    gem(f(u, y, d), r, r * 1.08, r * 0.78, border, 8, '#ffffff')
    gem(f(u + du, y + 0.12 * r, d + 0.54 * r), r * 0.74, r * 0.9, r * 0.57, pupil, 7, '#313568')
    chip(f(u + du - 0.21 * r, y + 0.55 * r, d + 1.05 * r), 0.22 * r, 0.25 * r, 0.21 * r, '#fffbea', 0, 0, true)
  }
  function bean(p, a, r, ears) {
    const f = local(p, a),
      at = (x, y, z = 0) => f(x * r, y * r, z * r)
    shade(at(0, 0.002), r * 1.12, r * 0.77)
    gem(at(0, 1.04), r, r * 1.04, r * 0.91, '#ff9956', 10, '#fff0a1')
    for (const s of [-1, 1]) {
      gem(at(0.4 * s, 0.19, 0.17), 0.213 * r, 0.207 * r, 0.29 * r, '#9d442c', 6, '#ed9443')
      eye(f, 0.375 * s * r, 1.43 * r, 0.754 * r, 0.246 * r)
      line([at(s * 0.7, 0.8), at(s * 1.14, 1.03, 0.071), at(s * 1.19, s > 0 ? 1.77 : 1.18, 0.182)], 0.094 * r, '#ff9c59')
      gem(at(s * 1.19, s > 0 ? 1.77 : 1.18, 0.182), r * 0.156, r * 0.186, r * 0.142, '#ffd482', 5, sun)
      if (ears) blade(at(0.18 * s, 1.87), a + (s === 1 ? 0 : PI), r * 0.76, r * (0.38 + 0.16 * s), r * 0.25, '#7fc82e', '#fcff51', r * 0.27)
    }
    if (!ears) eye(f, 0, 1.5 * r, 0.839 * r, 0.217 * r)
    gem(at(0, 0.941, 0.943), 0.163 * r, 0.226 * r, 0.074 * r, ink, 7, '#3b1122')
  }
  bean(pot(0.363, 0.556, 0.283), 1.25, 0.112, true)
  // Tally Bloom, the petal piper. Bell cape, brass monocles, notched pipe and a bandolier of reeds.
  {
    const f = local([10.45, 1.5, 50.33], 1.72)
    shade(f(0, 0.004), 0.304, 0.156)
    const pear = '#c4d753',
      cape = '#832457'
    for (const [u, d] of [[-0.143, 0.046], [0.118, 0.094], [0.009, -0.12]]) {
      rod(f(u, 0.026, d), f(u, 0.217, d), 0.018, pear, 0.058)
      gem(f(u, 0.031, d), 0.03, 0.034, 0.039, ink, 5)
    }
    loft(
      [
        [0.099, 0.087, '#97752a'],
        [0.177, 0.194, '#e1b649'],
        [0.308, 0.218, pear],
        [0.502, 0.118, pear],
        [0.537, 0.033, sun],
      ].map(([y, r, c]) => [f(0, y), r, r * 0.88, c]),
      10,
    )
    rod(f(0, 0.453), f(-0.043, 0.789), 0.053, pear, 0.034)
    for (let i = 0; i < 12; i++) {
      const b = (j, k) =>
        f(
          cos((j * tau) / 12) * (k ? 0.121 : 0.277),
          k ? 0.556 : 0.347 + sin((j * tau) / 12) * 0.072 + 0.038 * (j % 2),
          k ? 0.124 * sin((j * tau) / 12) : 0.24 * sin((j * tau) / 12) - 0.091,
        )
      quad(b(i, 0), b(i + 1, 0), b(i + 1, 1), b(i, 1), i % 2 ? '#510f43' : cape, '#dc5782')
    }
    loft([[f(0, 0.488), 0.092, 0.092, cape], [f(0, 0.617), 0.125, 0.117, '#da5687'], [f(0, 0.618), 0.061, 0.06, ink]], 9)
    for (let j = 0; j < 12; j++) {
      const p = (i, v) => f(0.226 * cos((i * tau) / 12), 0.284 + 0.099 * cos((i * tau) / 12) + v, 0.201 * sin((i * tau) / 12))
      quad(p(j, 0), p(j + 1, 0), p(j + 1, 0.075), p(j, 0.075), '#ffd7ab', '#fff4de')
      if (j > 0 && j < 6) rod(p(j, -0.018), p(j, 0.065), 0.012, '#ac4a2e', 0.015)
    }
    gem(f(0.014, 0.503, 0.139), 0.042, 0.046, 0.052, gold, 6, sun)
    const head = (u, h, d) => f(u - 0.045, 0.8 + h + 0.26 * u + 0.21 * d, d)
    loft(
      [
        [f(-0.046, 0.733), 0.046, 0.052, pear],
        [f(-0.047, 0.795), 0.217, 0.153, '#d5df63'],
        [f(-0.047, 0.822), 0.193, 0.148, sun],
        [f(-0.047, 0.845), 0, 0, sun],
      ],
      12,
    )
    for (const s of [-1, 1]) {
      const r = s < 0 ? 0.085 : 0.048
      gem(head(0.091 * s, 0.067, 0.043), r * 1.11, r * 1.11, r * 0.98, '#ad5929', 10, '#ffd87e')
      gem(head(0.091 * s, 0.075, 0.064), r, r * 0.97, r * 0.965, '#594674', 9, '#fff1b7')
      gem(head(0.09 * s, 0.075 + r * 0.42, 0.061 + r * 0.84), 0.017, 0.019, 0.016, '#ffffff', 5)
      const hand = s < 0 ? f(0.147, 0.705, 0.248) : f(0.374, 0.63, 0.059)
      line([f(s * 0.102, 0.428, 0.076), f(s * 0.227, 0.485, 0.164), hand], 0.033, pear, 7)
      gem(hand, 0.047, 0.05, 0.043, '#e8e67c', 7, sun)
    }
    gem(head(0.028, -0.031, 0.144), 0.041, 0.017, 0.011, ink)
    const pipe = t => f(0.145 + t * 0.176, 0.7 + 0.373 * t, 0.25)
    rod(pipe(-0.17), pipe(1), 0.013, gold, 0.01)
    for (let i = 1; i < 7; i++) gem(pipe(i / 7), 0.014, 0.009, 0.014, '#71253c', 4)
    for (const [u, h, d] of [
      [0.368, 0.693, 0.07],
      [0.478, 0.779, 0.077],
      [0.504, 0.902, 0.076],
      [0.451, 1.017, 0.124],
      [0.339, 1.151, 0.052],
      [0.128, 1.236, 0.013],
      [-0.036, 1.262, 0.11],
    ]) {
      const p = f(u, h, d)
      facet(
        offset(p, -0.068, -0.036, 0),
        offset(p, 0, 0.024, -0.022),
        offset(p, 0.057, 0.046, 0.018),
        offset(p, -0.012, -0.026, 0.027),
        rose,
        '#ffc7eb',
      )
    }
  }
  // A resting traveller and the three-eyed seedling.
  {
    const f = local([12.34, 1.501, 50.665], 0.7),
      blue = '#5472d8',
      vest = '#ff9b15'
    shade(f(0, 0.006), 0.31, 0.213)
    gem(f(0.156, 0.37, -0.144), 0.213, 0.229, 0.151, '#814034', 7, '#fe944d')
    for (const y of [0.3, 0.487]) rod(f(0.099, y, -0.126), f(0.361, y, -0.126), 0.071, '#dc7840', 0.071, 8)
    gem(f(0, 0.251), 0.22, 0.237, 0.203, blue, 9, '#a3b2fb')
    gem(f(0, 0.353), 0.209, 0.184, 0.198, vest, 9, '#ffdd3f')
    gem(f(-0.053, 0.577, 0.052), 0.198, 0.186, 0.183, blue, 9, '#7bc8fb')
    for (const s of [-1, 1]) {
      eye(f, -0.068 + 0.077 * s, 0.61, 0.202, 0.051, '#e7fcee', ink, -0.011)
      blade(f(-0.057, 0.724, 0.025), s > 0 ? 1.02 : 3.92, 0.124, 0.159, 0.035, '#12c9dc', '#d4ffff', 0.045)
      const hand = f(s < 0 ? -0.356 : 0.078, 0.212, 0.324)
      line([f(0.165 * s, 0.397, 0.071), f(0.199 * s, 0.285, 0.171), hand], 0.056, blue)
      gem(hand, 0.067, 0.05, 0.072, blue, 6, '#8fbcff')
      rod(f(0.091 * s, 0.109), f(0.154 * s, 0.083, 0.262), 0.078, blue, 0.069)
      gem(f(0.153 * s, 0.079, 0.266), 0.074, 0.068, 0.091, '#23214b', 6, '#404780')
    }
    gem(f(-0.073, 0.523, 0.217), 0.047, 0.031, 0.025, ink)
    gem(f(-0.082, 0.507, 0.231), 0.022, 0.012, 0.017, rose)
    bean([11.894, 1.501, 50.372], 0.86, 0.175, false)
  }
  // Folded ear sails and a little green-handled sample of the same hillside.
  {
    const f = local([10.42, 1.003, 49.151], 1.65),
      lilac = '#d98cde'
    shade(f(0, 0.003), 0.264, 0.109)
    gem(f(0, 0.146), 0.125, 0.171, 0.111, '#b15b85', 7, '#ff918e')
    rod(f(0, 0.23), f(-0.04, 0.533), 0.037, lilac, 0.027)
    gem(f(-0.048, 0.588), 0.134, 0.104, 0.117, lilac, 9, '#ffc3e9')
    for (const s of [-1, 1]) {
      eye(f, -0.026 + s * 0.06, 0.617, 0.094, 0.036, '#fff1cf', '#1d2448', 0.007)
      for (let j = 0; j < 3; j++)
        facet(
          f(0.05 * s - 0.031, 0.63),
          f(0.185 * s - 0.05, 0.681 - j * 0.045, 0.052),
          f((0.33 - 0.055 * j) * s - 0.05, 0.63 - j * 0.085, -0.046),
          f(0.133 * s - 0.05, 0.523, 0.042),
          '#81398a',
          j % 2 ? '#ff689f' : '#ffbcdd',
        )
      const foot = f(0.395 + 0.051 * s, -0.36, 0.24 + s * 0.056)
      line([f(0, 0.067, 0.049 * s), f(0.262, 0.166, 0.085 * s + 0.068), foot], 0.045, lilac, 6)
      gem(foot, 0.094, 0.044, 0.054, '#652451', 6, rose)
      line([f(0.084 * s, 0.237), f(0.117 * s, 0.134, 0.119), f(0.283, 0.293, 0.11 * s + 0.095)], 0.027, lilac)
    }
    gem(f(-0.029, 0.552, 0.11), 0.042, 0.012, 0.012, ink)
    gem(f(0.3, 0.324, 0.083), 0.122, 0.053, 0.095, green, 7, gold)
    line([f(0.191, 0.346, 0.084), f(0.235, 0.478, 0.084), f(0.358, 0.471, 0.084), f(0.408, 0.365, 0.084)], 0.015, jade)
    gem(f(0.318, 0.39, 0.129), 0.06, 0.041, 0.05, '#bdee34', 5, sun)
  }
  // #141 remains a single study specimen. The open lip faces the guest at the end of the wall.
  {
    const f = local([13, 1.469, 51.05], 0.86)
    loft(
      [
        [0, 0, 0.138],
        [-0.084, 0.358, 0.099],
        [0.042, 0.873, 0.082],
        [0.124, 1.152, 0.075],
        [0, 1.48, 0.082],
      ].map(([u, y, r]) => [f(u, y), r, r, ink]),
      7,
      0.24,
      ['#64303a', '#d57038', '#ac453c'],
    )
    gem(f(0, 1.77), 0.397, 0.384, 0.397, '#ff6e16', 12, '#ffb133')
    const lip = (a, r, t) => f(r * cos(a), 1.77 + r * sin(a), t)
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6,
        b = a + PI / 6
      tri(lip(a, 0.228, 0.388), lip(b, 0.228, 0.388), lip(a, 0, 0.403), '#742524', ink, '#341020')
      quad(lip(a, 0.222, 0.389), lip(b, 0.222, 0.389), lip(b, 0.197, 0.46), lip(a, 0.197, 0.46), '#80202e', '#d24b16')
      if (j % 2 === 0) {
        const pts = [lip(a - PI / 6, 0.212, 0.445), lip(a, 0.409, 0.393), lip(b, 0.212, 0.445), lip(a, 0.245, 0.249)]
        pts.forEach((p, i) => tri(p, pts[(i + 1) % 4], lip(a, 0.264, 0.528), i % 2 ? '#ef3925' : '#a5222b', '#ff5a33', '#ff9b3a'))
      }
    }
    rod(f(0, 1.986, 0.458), f(0, 1.755, 0.458), 0.009, gold)
    gem(f(0, 1.718, 0.462), 0.065, 0.099, 0.064, '#ff9b11', 8, sun)
    gem(f(0, 1.708, 0.502), 0.037, 0.058, 0.037, sun, 6, '#ffffff')
    blade(f(0, 2.07), 1.12, 0.396, 0.199, 0.118, green, '#aeda3c')
    const post = local([13.466, 2.204, 50.733], 1.06)
    rod([13.466, 1.457, 50.733], post(0, 0), 0.025, '#69343b')
    block(13.466, 2.204, 50.733, 0.961, 0.222, 0.063, gold, 1.06)
    const [x, y, z] = post(0, 0, 0.035)
    sign('ROOT TO CANOPY', x, FY + y, z, 0.917, 0.187, green, 1.06, '#ffe1a2')
  }
  // Alternate pleated violet plants, sulphur cushions, blue moss, coral forks, citron domes, star blossoms and terracotta alcove pots.
  function tuft(x, y, z, r, k) {
    const p = [x, y, z]
    shade(offset(p, 0, 0.004, 0), r * 0.93, r * 0.7, '#48263b')
    if (k === 2) {
      const f = local(p)
      rod(p, f(0, r * 1.67), 0.021, '#ff3858', 0.034)
      for (const s of [-1, 1]) {
        line([f(0, r * 0.69), f(r * s * 0.456, r * 0.86), f(r * s * 0.456, r * 1.44)], 0.028, '#ff4961')
        gem(f(r * s * 0.456, r * 1.445), 0.034, 0.042, 0.034, '#ff8376', 5, sun)
      }
    } else
      for (let i = 0; i < (k === 0 ? 7 : 5); i++) {
        const a = i * 2.4 + k,
          r1 = r * (0.62 + 0.38 * randomAt(i + 37 * x))
        if (k === 0)
          blade(p, a, r1 * 0.8, r1 * (0.68 + 0.131 * i), r * 0.243, i % 2 ? '#85266e' : '#b94398', i % 2 ? '#ff7fca' : '#f88a9b', r * 0.121)
        else
          chip(
            offset(p, r * 0.51 * cos(a), r1 * 0.38, r * 0.42 * sin(a)),
            r1 * 0.548,
            r1 * 0.692,
            r1 * 0.417,
            k === 1 ? ['#d8f136', '#a5d615', '#eeeb47'][i % 3] : ['#279dbc', '#47dacc', '#59c0e6'][i % 3],
            a,
            0.43,
          )
      }
  }
  // Sculptural polygonal citron-lime botanical cushion (echoing the faceted green domes on the sunlit stone ledges).
  function cushion(x, y, z, r) {
    const p = [x, y, z]
    shade([x, y + 0.004, z], r * 1.12, r * 0.92, '#462236')
    loft(
      [
        [0, r * 0.98, '#1c6b5a'],
        [r * 0.24, r * 1.04, '#6eb52c'],
        [r * 0.52, r * 0.76, '#c5e83a'],
        [r * 0.68, r * 0.28, '#eefb68'],
        [r * 0.74, 0, '#fff8a8'],
      ].map(([dy, rad, col]) => [[x, y + dy, z], rad, rad * 0.92, col]),
      8,
      0.22,
      ['#2d8a4e', '#9fd936', '#e2f754', '#68b031'],
    )
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3 + 0.25
      blade([x + cos(a) * r * 0.75, y + 0.02, z + sin(a) * r * 0.75], a, r * 0.55, r * 0.28, r * 0.22, '#1e766b', '#96e86b', r * 0.06)
    }
  }
  // Alien 5-petal ivory-gold star blossoms on slender jade stems.
  function starBloom(x, y, z, r) {
    shade([x, y + 0.004, z], r * 0.85, r * 0.65, '#482337')
    for (let b = 0; b < 3; b++) {
      const ang = b * 2.15 + x * 3,
        dist = r * (0.28 + 0.24 * (b % 2)),
        h = r * (0.75 + 0.38 * (b === 1 ? 1 : 0))
      const bx = x + cos(ang) * dist,
        bz = z + sin(ang) * dist
      rod([x, y, z], [bx, y + h, bz], 0.012, '#349b63', 0.008, 4)
      blade([x, y + 0.02, z], ang + 0.5, r * 0.52, r * 0.35, r * 0.14, green, '#8be25d', r * 0.08)
      const top = [bx, y + h, bz]
      for (let j = 0; j < 5; j++) {
        const a = (j * tau) / 5 + b,
          p1 = offset(top, cos(a) * r * 0.28, r * 0.06, sin(a) * r * 0.28)
        const pL = offset(top, cos(a - 0.45) * r * 0.12, r * 0.02, sin(a - 0.45) * r * 0.12),
          pR = offset(top, cos(a + 0.45) * r * 0.12, r * 0.02, sin(a + 0.45) * r * 0.12)
        tri(top, pL, p1, '#ffe9a8', '#fffdf2', '#ffffff')
        tri(top, p1, pR, '#ffd97d', '#ffffff', '#fff7dc')
      }
      gem(offset(top, 0, r * 0.05, 0), r * 0.08, r * 0.08, r * 0.08, gold, 5, sun)
    }
  }
  // Sculpted miniature terracotta nursery pot with cream slip chevron, painted contact shadow and vibrant alien flora.
  function terraPot(x, y, z, r = 0.1, variant = 0) {
    const p = [x, y, z]
    shade([x, y + 0.004, z], r * 1.28, r * 1.05, '#4c2235')
    loft(
      [
        [0, r * 0.68, '#7a312c'],
        [r * 0.45, r * 0.82, green],
        [r * 0.55, r * 0.86, '#b33c38'],
        [r * 1.18, r * 1.04, '#e26c44'],
        [r * 1.32, r * 1.08, '#ff9a60'],
        [r * 1.36, r * 0.92, '#5d272d'],
        [r * 1.15, 0, '#45212c'],
      ].map(([dy, rad, c]) => [[x, y + dy, z], rad, rad, c]),
      10,
    )
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10,
        b = ((i + 1) * tau) / 10,
        ry = y + r * (0.82 + 0.12 * (i % 2)),
        ry2 = y + r * (0.82 + 0.12 * ((i + 1) % 2))
      quad(
        [x + cos(a) * r * 0.98, ry, z + sin(a) * r * 0.98],
        [x + cos(b) * r * 0.98, ry2, z + sin(b) * r * 0.98],
        [x + cos(b) * r * 0.99, ry2 + r * 0.12, z + sin(b) * r * 0.99],
        [x + cos(a) * r * 0.99, ry + r * 0.12, z + sin(a) * r * 0.99],
        '#ffb66a',
        '#fff3cc',
      )
    }
    const top = [x, y + r * 1.25, z]
    if (variant === 0) {
      rod(top, offset(top, 0, r * 0.9, 0), r * 0.12, jade, r * 0.08, 4)
      blade(offset(top, 0, r * 0.6, 0), x * 2, r * 1.35, r * 0.95, r * 0.45, jade, '#d7fa5a', r * 0.35)
      blade(offset(top, 0, r * 0.4, 0), x * 2 + PI, r * 1.15, r * 0.75, r * 0.38, '#158c7e', '#8bf38d', r * 0.28)
      gem(offset(top, 0, r * 1.05, 0), r * 0.22, r * 0.22, r * 0.22, '#ff9b24', 6, sun)
    } else if (variant === 1) {
      for (let i = 0; i < 6; i++)
        blade(
          top,
          (i * PI) / 3 + z,
          r * 1.25,
          r * (0.95 + 0.25 * (i % 2)),
          r * 0.42,
          i % 2 ? '#892872' : '#c44aa0',
          i % 2 ? '#ff84cf' : '#ffb3d9',
          r * 0.2,
        )
      gem(offset(top, 0, r * 0.3, 0), r * 0.24, r * 0.3, r * 0.24, rose, 6, sun)
    } else if (variant === 2) {
      line([top, offset(top, r * 0.2, r * 0.8, 0), offset(top, -r * 0.1, r * 1.45, 0)], r * 0.09, '#b8682e', 4)
      gem(offset(top, -r * 0.1, r * 1.65, 0), r * 0.34, r * 0.42, r * 0.34, '#ff8c1e', 7, sun)
      chip(offset(top, -r * 0.1, r * 1.72, 0), r * 0.16, r * 0.2, r * 0.16, sun, 0, 0, true)
    } else {
      for (let i = 0; i < 5; i++) {
        const a = (i * tau) / 5
        chip(
          offset(top, cos(a) * r * 0.42, r * 0.35, sin(a) * r * 0.42),
          r * 0.42,
          r * 0.55,
          r * 0.38,
          i % 2 ? '#29a9c4' : '#57e5d2',
          a,
          0.35,
        )
      }
      gem(offset(top, 0, r * 0.85, 0), r * 0.24, r * 0.34, r * 0.24, '#ff5174', 6, '#ffd59b')
    }
  }
  for (const [x, z, y, r, k] of [
    [13.445, 48.632, 0.46, 0.203, 0],
    [13.384, 48.959, 0.46, 0.158, 3],
    [13.214, 49.102, 0.46, 0.167, 2],
    [13.483, 49.768, 0.96, 0.216, 1],
    [13.441, 50.109, 0.96, 0.174, 0],
    [13.226, 49.781, 0.96, 0.27, 2],
    [12.983, 50.598, 1.46, 0.222, 0],
    [13.463, 50.99, 1.46, 0.231, 0],
    [13.325, 51.473, 1.46, 0.217, 3],
    [12.628, 51.417, 1.46, 0.211, 1],
    [11.491, 51.649, 1.46, 0.151, 2],
    [10.16, 50.886, 1.46, 0.187, 0],
    [9.951, 50.416, 1.46, 0.124, 1],
    [8.303, 50.49, 1.46, 0.384, 2],
    [8.14, 50.996, 1.46, 0.261, 1],
    [7.86, 49.963, 0.96, 0.225, 0],
    [8.36, 49.682, 0.96, 0.268, 1],
    [9.766, 49.659, 0.96, 0.133, 3],
    [11.84, 50.16, 0.96, 0.157, 0],
    [10.64, 50.15, 0.96, 0.14, 3],
    [11.74, 48.46, 0.46, 0.169, 0],
    [10.193, 48.513, 0.46, 0.168, 3],
    [9.655, 48.56, 0.46, 0.149, 2],
    [9.944, 49.136, 0.46, 0.136, 1],
    [13.98, 48.16, 0, 0.22, 0],
  ])
    tuft(x, y, z, r, k)
  // Sculptural citron dome cushions & alien white-gold star blossoms across the terraces and foreground plinth.
  for (const [x, y, z, r] of [[13.28, 1.0, 50.08, 0.25], [12.56, 1.0, 49.68, 0.21], [10.88, 1.5, 51.48, 0.22], [10.22, 0.5, 48.72, 0.18]])
    cushion(x, y, z, r)
  for (const [x, y, z, r] of [
    [13.94, 0, 48.42, 0.24],
    [13.96, 0, 48.8, 0.18],
    [13.38, 1.0, 49.42, 0.16],
    [12.78, 1.5, 50.48, 0.16],
    [10.42, 0, 48.02, 0.17],
  ])
    starBloom(x, y, z, r)
  // Terracotta nursery pots tucked into the terrace alcoves + a second curious Pod Guard seed sprite on Tier 0.
  for (const [x, y, z, r, v] of [
    [13.38, 0.5, 48.52, 0.11, 0],
    [13.18, 0.5, 48.36, 0.09, 2],
    [9.54, 0.5, 48.38, 0.1, 1],
    [9.78, 0.5, 48.42, 0.085, 3],
    [13.06, 1.0, 50.14, 0.105, 1],
    [12.82, 1.0, 50.22, 0.09, 0],
    [10.02, 1.0, 49.38, 0.1, 2],
    [12.86, 1.5, 51.42, 0.11, 3],
  ])
    terraPot(x, y, z, r, v)
  bean([13.06, 0.5, 48.56], 1.18, 0.095, true)
  // Trail map and backlit specimen window on the existing north face of the ridge screen.
  for (let i = 0; i < 9; i++) {
    const x = 6.84 + i * 0.66,
      h = 2.46 + 0.56 * sin(i * 2.3)
    const p = (u, y, d = 0) => [x + u, y, 45.56 + d]
    for (const s of [-1, 1]) {
      const b = s < 0 ? 0 : 0.65
      tri(p(0.36, h, 0.15), p(b, 0), p(0.36, 0, 0.077), '#973a60', ink, '#59204c')
      tri(p(0.36, h, 0.15), p(b, 0), p(b, 4.14), '#813057', '#3f1e44', '#451934')
      tri(p(0.36, h, 0.15), p(0.36, 4.14, 0.073), p(b, 4.14), '#843667', '#371b3c', '#572049')
    }
    if (i % 2 === 0) block(x + 0.328, 0.104, 45.694, 0.495, 0.041, 0.058, '#5ffae8', 0, true)
  }
  block(10.98, 1.285, 45.718, 2.21, 0.776, 0.036, ink)
  quad([9.9, 0.92, 45.742], [12.06, 0.92, 45.742], [12.06, 1.66, 45.742], [9.9, 1.66, 45.742], '#6a293c', '#ffba4a', 0.96)
  for (const y of [0.9, 1.68]) block(10.98, y, 45.807, 2.235, 0.043, 0.21, gold)
  for (let i = 0; i < 5; i++) {
    const p = [10.136 + 0.419 * i, 0.948, 45.845]
    gem(p, 0.164, 0.071, 0.124, gold)
    rod(p, offset(p, 0, 0.277, 0), 0.013, jade)
    gem(offset(p, 0, 0.31, 0), 0.073, 0.135, 0.074, [rose, jade, gold, '#ad51da', '#ff7547'][i], 7, sun)
    chip(offset(p, 0, 0.34, 0.06), 0.026, 0.038, 0.024, sun, 0, 0, true)
    for (const s of [-1, 1])
      line(
        [offset(p, s * 0.149, 0, 0), offset(p, s * 0.149, 0.39, 0), offset(p, s * 0.089, 0.487, 0), offset(p, 0, 0.514, 0)],
        0.013,
        gold,
        4,
      )
  }
  line([[11.97, 2.09, 45.75], [11.46, 2.09, 45.75], [10.594, 2.416, 45.75], [11.356, 2.716, 45.75], [10.681, 3.086, 45.75]], 0.018, gold)
  for (let i = 0; i < 6; i++) {
    const x = 10.681 + 0.221 * sin((i * PI) / 3)
    gem([x, 3.195 + 0.164 * cos((i * PI) / 3), 45.751], 0.051, 0.068, 0.041, sun, 5)
  }
  // A receding rhythm of hanging lanterns, copper root ceiling inlay tendrils and hanging floral baskets under the deck.
  for (let i = 0; i < 5; i++) {
    const x = 11.62 - i * 1.41,
      z = 46.818 + i * 0.14
    const p = [x, 4.703, z]
    rod([x, 7.589, z], p, 0.021, '#bc652e')
    const lower = [x, 4.392, z - 0.887]
    rod([x, 7.589, z - 0.887], lower, 0.026, '#8e4e33')
    for (let j = 0; j < 8; j++) {
      const v = q => [x + 0.411 * cos((q * PI) / 4), 4.882, z - 0.887 + 0.447 * sin((q * PI) / 4)]
      tri(lower, v(j), v(j + 1), sun, j % 2 ? '#268979' : '#99d498', jade)
    }
    pendant(p, 0.493 + 0.162 * (i % 2), i % 3 === 1 ? 0 : 1)
    // Sweeping copper root tendrils weaving along the underside between adjacent ceiling brackets.
    if (i < 4) {
      const nx = x - 1.41,
        nz = z + 0.14
      line([[x, 4.89, z - 0.887], [(x + nx) / 2, 4.96, z - 0.42], [nx, 4.89, nz - 0.887]], 0.024, '#c96c3a', 5)
      line([[x, 4.89, z - 0.887], [(x + nx) / 2 + 0.15, 4.93, z + 0.05], [nx, 4.89, nz]], 0.018, '#9d4b34', 4)
    }
    // Hanging terracotta floral baskets alternating along the ceiling walkway rhythm.
    if (i < 3) {
      const bx = x - 0.68,
        bz = z - 0.22,
        by = 4.18 - 0.14 * (i % 2)
      rod([bx, 4.95, bz], [bx, by + 0.22, bz], 0.014, gold, 0.012, 4)
      loft(
        [[0, 0.08, gold], [0.12, 0.18, '#b54537'], [0.18, 0.21, '#e67346'], [0.2, 0.16, '#52222c']].map(([dy, rad, c]) => [[bx, by + dy, bz], rad, rad, c]),
        8,
      )
      for (let k = 0; k < 5; k++) {
        const a = (k * tau) / 5 + i
        blade([bx + cos(a) * 0.14, by + 0.18, bz + sin(a) * 0.14], a, 0.28, -0.22, 0.09, k % 2 ? jade : '#5cb543', '#d4f966', 0.06)
        gem([bx + cos(a) * 0.13, by + 0.24, bz + sin(a) * 0.13], 0.045, 0.055, 0.045, k % 2 ? rose : '#ffad39', 5, sun)
      }
    }
  }
  return {eye, bean, tuft, cushion, starBloom, terraPot}
}
