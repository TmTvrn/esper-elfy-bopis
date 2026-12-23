// Pantry Row's Chromabyte platform display (product sheet #7) and the snack and jam gondola.
import {sin, cos} from '../../core/scene-context.mjs'
import {packPrint, canvasMat, enamelShop, PI, ICE, BRASS, COPPER, INK, TEAL, frame, W, IVORY} from '../../merchandise/pack-printing.mjs'
import chromaPrint from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/retail__chromabyte-kiosk/face-512.webp?inline'
import * as T from 'three'
import {pastry, gondolaCarton} from './pantry-sweets.mjs'
import {coldCase, BC, blueberry} from './pantry-coolers.mjs'
import quantumCarton from '../../../assets/logos/quantum-carton.png?inline'
import {tau} from '../../core/math.mjs'
import {colorTexture} from '../../core/textures.mjs'

// ---- Chromabyte platform display (Products #7) --------------------------------------------------------------------
// One small print sheet for the gussets, the fascia and both jam bands. The chips
// on the foil follow the same three cut surfaces as the counter samples.
function preserveInk(a, w, h, map) {
  const gold = '#ffca18',
    milk = '#fff5c6'
  function poly(c, ...pts) {
    a.fillStyle = c
    a.beginPath()
    for (const [x, y] of pts) a.lineTo(x, y)
    a.closePath()
    a.fill()
  }
  function oval(x, y, w, h, c, t = 0) {
    a.fillStyle = c
    a.beginPath()
    a.ellipse(x, y, w, h, t, 0, tau)
    a.fill()
  }
  function word(s, x, y, w, h, c, face = 'sans-serif') {
    a.font = '900 ' + h + 'px ' + face
    a.fillStyle = c
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    a.fillText(s, x, y, w)
  }
  const foil = a.createLinearGradient(0, 0, 384, 0)
  for (const [p, c] of [[0, '#f556b9'], [0.06, '#60134f'], [0.18, '#481346'], [0.58, '#260b30'], [0.92, '#5c155e'], [1, '#bc6ece']])
    foil.addColorStop(p, c)
  a.fillStyle = foil
  a.fillRect(0, 0, 384, 512)
  for (let i = 0; i < 9; i++) {
    a.fillStyle = i % 2 ? '#771773' : '#340d39'
    a.fillRect(0, i * 3, 384, 3)
  }
  for (let i = 1; i < 384; i += 4) {
    a.fillStyle = '#f8a4ef44'
    a.fillRect(i, 0, 1, 25)
  }
  for (const x of [0, 384]) {
    const k = x ? -1 : 1
    for (const [y, d] of [[31, 23], [182, -36], [270, 45], [489, -52]]) {
      poly('#ad367966', [x, y - 18], [x + 17 * k, y], [x + 70 * k, y + d])
      poly('#220627', [x, y + 14], [x + 17 * k, y], [x + 70 * k, y + d])
    }
  }
  // The pouch has a longer vertical UV span than the print. Leave the crimp and foot exposed.
  packPrint(a, map, chromaPrint, 2, 56, 380, 345)
  a.fillStyle = '#f3efff'
  a.fillRect(384, 0, 128, 98)
  for (let i = 0; i < 6; i++) {
    const t = (i * tau) / 6
    oval(448 + 11 * sin(t), 25 + 11 * cos(t), 7, 11, i % 2 ? '#2740c4' : '#091875', -t)
    oval(448 + 17 * sin(t + 0.34), 25 + 17 * cos(t + 0.34), 2, 2, gold)
  }
  oval(448, 25, 4, 4, gold)
  word('BLUEBELLION', 448, 63, 119, 31, '#101258')
  a.fillStyle = '#203682'
  a.fillRect(412, 82, 72, 2)
  a.fillStyle = milk
  a.fillRect(384, 99, 128, 98)
  a.fillStyle = '#ff8865'
  a.fillRect(384, 148, 128, 49)
  oval(448, 136, 30, 30, '#008f91')
  oval(448, 136, 22, 22, '#ec6905')
  a.strokeStyle = gold
  a.lineWidth = 6
  a.beginPath()
  a.moveTo(442, 116)
  a.bezierCurveTo(485, 132, 411, 132, 443, 155)
  a.stroke()
  word('Citralore', 448, 181, 113, 27, '#4d142c', 'serif')
  a.fillStyle = milk
  a.fillRect(384, 200, 128, 209)
  poly('#ffbb00', [439, 214], [484, 214], [449, 288], [479, 288], [415, 394], [437, 311], [412, 311])
  a.fillStyle = '#241127'
  a.fillRect(384, 414, 128, 98)
  word('Embercup', 448, 465, 119, 39, gold, 'serif')
}

// Print bending at the foil creases and around jar shoulders.
function preservePrint(F, B) {
  const pos = [],
    uv = [],
    idx = []
  function face(p, q, r, s, x, y, w, h) {
    const n = pos.length / 3
    for (const [u, v, d] of [p, q, r, s]) pos.push(-d, v, u)
    for (const [a, b] of [[x, y + h], [x + w, y + h], [x + w, y], [x, y]])
      uv.push(a / 512, 1 - b / 512)
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  function finish(name) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(idx)
    const m = canvasMat('preserve-print', 512, 512, preserveInk)
    m.side = T.DoubleSide
    const o = new T.Mesh(geo, m)
    o.name = name
    F.mesh(o, 0, B, 0)
  }
  return {face, finish}
}

export function chromabyte(F, B) {
  const [x, z] = F.P(0, 0),
    S = enamelShop(x, B, z, PI),
    P = pastry(F, B),
    print = preservePrint(F, B)
  const {tri, bar, plate, quad, relief} = P,
    {gem, hose, lathe, star} = S
  const juice = ['#fc1357', '#b5f21b', '#ff9e03'],
    shade = ['#820029', '#3d6807', '#ce2d04'],
    flesh = ['#ff8484', '#eaff5b', '#ffe247']
  const pearl = '#fff6cb',
    gold = '#ffcd28',
    indigo = '#240e43',
    foil = '#521249',
    violet = '#8644dc'
  bar(0, 0.003, 0, 1.5, 0.006, 1.06, '#241638')
  bar(0, 0.04, 0, 1.34, 0.08, 0.9, indigo)
  for (const s of [-1, 1]) {
    bar(s * 0.65, 0.39, 0, 0.05, 0.74, 0.9, '#f1e6cf')
    plate(s * 0.65, 0.393, 0.451, 0.05, 0.73, '#845888', '#fff2d3')
  }
  bar(0, 0.39, -0.42, 1.3, 0.74, 0.05, indigo)
  for (const y of [0.08, 0.4, 0.79]) {
    bar(0, y - 0.015, 0, 1.28, 0.03, 0.91, '#f7d9ce')
    plate(0, y - 0.018, 0.457, 1.28, 0.035, '#bd7af7', pearl)
    bar(0, y - 0.036, 0.388, 1.24, 0.011, 0.085, '#edb9ff', true)
  }
  // Cut-corner cast slab and a strip of trapped light below its top surface.
  const rim = [[-0.7, -0.44], [-0.64, -0.5], [0.64, -0.5], [0.7, -0.44], [0.7, 0.432], [0.626, 0.5], [-0.626, 0.5], [-0.7, 0.432]]
  for (let i = 0; i < 8; i++) {
    const p = (n, y, k = 1) => [rim[n % 8][0] * k, y, rim[n % 8][1] * k]
    for (const [a, b, c, h, k, l] of [
      [0.74, 0.752, indigo, '#ffd1ff', 0.98, 1],
      [0.752, 0.799, violet, '#c48fff', 1, 1],
      [0.799, 0.817, '#7135ba', '#ffefff', 1, 1],
      [0.817, 0.83, '#ffdcff', '#ad89ff', 1, 0.984],
    ])
      quad(p(i, a, k), p(i + 1, a, k), p(i + 1, b, l), p(i, b, l), c, h)
    tri(p(i, 0.83, 0.984), p(i + 1, 0.83, 0.984), [0, 0.83, 0], '#bf9aff', '#6436b4')
  }
  for (let i = 0; i < 13; i++) star(0.105 * i - 0.6, 0.776, 0.502, 0.006 + 0.006 * (i % 3), '#ffdfff', 4)
  function pouch(u, y, d, w, h, t, hero = false) {
    const pt = (a, b, c) => [u + w * (a * cos(t) - c * sin(t)), y + h * b, d + w * (a * sin(t) + c * cos(t))]
    const rows = hero
      ? [
          [0, 0.414, 0.133],
          [0.055, 0.462, 0.161],
          [0.32, 0.457, 0.179],
          [0.77, 0.488, 0.151],
          [0.901, 0.5, 0.062],
          [0.937, 0.487, 0.038],
          [0.946, 0.5, 0.029],
          [1, 0.5, 0.025],
        ]
      : [[0, 0.44, 0.13], [0.75, 0.48, 0.145], [1, 0.5, 0.02]]
    for (let i = 1; i < rows.length; i++) {
      const [v, r, a] = rows[i - 1],
        [b, l, c] = rows[i]
      print.face(pt(-r, v, a), pt(r, v, a), pt(l, b, c), pt(-l, b, c), 1, 1 + 510 * (1 - b), 382, 510 * (b - v))
      quad(pt(-r, v, -a), pt(r, v, -a), pt(l, b, -c), pt(-l, b, -c), indigo, foil)
      for (const s of [-1, 1]) {
        const p = pt(s * r, v, a),
          q = pt(s * l, b, c),
          m = pt(s * (l - 0.038), b, 0)
        quad(p, q, m, pt(s * (r - 0.038), v, 0), i % 2 ? '#bc3f93' : foil, i % 2 ? foil : '#fd58ac')
        quad(pt(s * r, v, -a), pt(s * l, b, -c), m, pt(s * (r - 0.038), v, 0), indigo, '#6a1d6a')
      }
    }
    quad(pt(-0.5, 1, -0.025), pt(0.5, 1, -0.025), pt(0.5, 1, 0.025), pt(-0.5, 1, 0.025), '#ff97e1', foil)
    if (hero) {
      lathe(u, y + 0.001, d, [[0, 0.316, '#7752b2'], [0.002, 0.188, '#321455'], [0.003, 0, indigo]], 10, 0.55)
      for (let i = -8; i <= 8; i++) {
        const j = i * 0.056
        quad(pt(j, 0.947, 0.03), pt(j + 0.014, 0.947, 0.03), pt(j + 0.014, 0.995, 0.026), pt(j, 0.995, 0.026), foil, '#de7abf')
      }
    }
  }
  for (const y of [0.081, 0.402]) for (let i = 0; i < 6; i++) pouch(-0.5 + i * 0.2, y, 0.322 - 0.033 * (i % 2), 0.181, 0.272, 0.28)
  pouch(0.347, 0.831, -0.118, 0.575, 0.845, 0.55, true)
  // The cut is one continuous trefoil. Alternating points inset the next ring
  // of rind to leave a field of triangular, magenta-edged scales on the reverse.
  const u = -0.288,
    y = 1.412,
    d = 0.075,
    n = 42
  lathe(
    u,
    0.831,
    -0.016,
    [[0, 0.326, indigo], [0.019, 0.333, violet], [0.024, 0.333, ICE], [0.038, 0.316, '#8874cf'], [0.041, 0, indigo]],
    16,
    0.56,
  )
  // Hover projector with concentric light wells and a soft oval directly beneath the root.
  lathe(
    u,
    0.873,
    -0.016,
    [
      [0, 0.308, '#8143c6'],
      [0.009, 0.306, '#77ffff'],
      [0.016, 0.267, '#463282'],
      [0.017, 0.212, '#261649'],
      [0.018, 0.135, '#180f36'],
      [0.019, 0, '#130929'],
    ],
    24,
    0.56,
  )
  for (const [height, radius, c] of [[0.922, 0.205, '#a681ff'], [0.973, 0.153, '#91fff4']]) {
    lathe(
      u,
      height,
      -0.016,
      [[0, radius - 0.009, indigo], [0.003, radius, c], [0.011, radius, ICE], [0.01, radius - 0.009, c], [0, radius - 0.009, indigo]],
      20,
      0.62,
    )
  }
  const at = (x, v, h = 0) => [u + x * 0.976 - h * 0.218, y + v, d + x * 0.218 + h * 0.976]
  const cut = (i, k = 1, h = 0) => {
    const a = (i * tau) / n,
      r = k * (0.312 + 0.067 * cos(3 * a) + 0.01 * cos(6 * a))
    return at(r * sin(a), r * cos(a), h)
  }
  for (let i = 0; i < n; i++) {
    const k = Math.floor((i + 7) / 14) % 3
    tri(cut(i, 0.52), cut(i + 1, 0.52), at(0, 0), juice[k], flesh[k])
    quad(cut(i, 0.52), cut(i + 1, 0.52), cut(i + 1), cut(i), juice[k], shade[k])
    quad(cut(i), cut(i + 1), cut(i + 1, 1.023, -0.006), cut(i, 1.023, -0.006), flesh[k], '#a7124d')
    for (let j = 0; j < 5; j++) {
      const ring = (a, b) => cut(a + b * 0.5, [1.023, 1.108, 1.066, 0.92, 0.59, 0][b], [0.006, 0.071, 0.17, 0.255, 0.325, 0.365][b] * -1)
      const a = ring(i, j),
        b = ring(i + 1, j),
        c = ring(i, j + 1),
        e = ring(i + 1, j + 1)
      tri(a, b, c, ['#e04d85', '#fb93be', '#a52377'][(i + j) % 3], indigo)
      if (j < 4) tri(b, c, e, '#591256', i % 3 ? '#881352' : '#d85482')
    }
    if (i % 2 === 0) {
      const a = cut(i + 0.8, 0.28, 0.004),
        b = cut(i - 0.5, 0.62, 0.004)
      tri(at(0, 0, 0.005), cut(i + 0.45, 0.28, 0.004), cut(i + 1.25, 0.28, 0.004), pearl, gold)
      tri(a, cut(i - 0.88, 0.62, 0.004), b, gold, flesh[k])
      for (const s of [-1, 1]) tri(b, cut(i - 0.2, 0.62, 0.004), cut(i + s, 1, 0.003), pearl, flesh[k])
    }
  }
  for (let j = 0; j < 3; j++) {
    const a = (j * tau) / 3
    for (let i = 0; i < 3; i++) {
      const t = (i * tau) / 3 + a,
        [x, v, h] = at(0.21 * sin(a) + 0.052 * sin(t), 0.21 * cos(a) + 0.052 * cos(t), 0.006)
      relief(x, v, h, 0.036, 0.04, 0.006, shade[j], flesh[j], 8)
      relief(x - 0.001, v, h + 0.007, 0.028, 0.032, 0.004, '#5d0919', shade[j], 7)
      star(x, v - 0.006, h + 0.014, 0.023, gold, 8, 0.2)
      star(x, v - 0.006, h + 0.016, 0.013, pearl, 4)
    }
    for (let i = 0; i < 35; i++) {
      const t = i * 2.4 + a,
        r = 0.013 + (0.257 * ((i * 17) % 37)) / 37
      if (r < 0.302 + 0.059 * cos(t * 3)) star(...at(r * sin(t), r * cos(t), 0.005), 0.002 + (i % 3) * 0.001, flesh[j], 4)
    }
  }
  star(u, y, d + 0.01, 0.064, pearl, 6, 0.17)
  for (const [x, v, h, s] of [[-0.42, 1.39, -0.07, -1], [-0.329, 1.45, -0.1, 1], [-0.139, 1.296, -0.023, 1], [-0.5, 1.24, -0.056, -1]]) {
    const stem = Array.from({length: 15}, (_, i) => {
      const a = i * 0.412,
        b = 0.094 - 0.0041 * i
      return [
        x + s * (0.07 - b * cos(a)),
        v + (y - 1.147) + 0.088 + b * sin(a) - 0.088 * cos(a * 0.47),
        h + 0.017 * sin(a),
        0.012 - i * 0.0005,
        i % 2 ? '#ffbf22' : '#e42882',
      ]
    })
    hose(stem, foil, 5)
    const [a, b, c] = stem[14]
    gem(a, b, c, 0.029, 0.037, 0.023, '#faff5d', '#ff9319', 5)
    star(a - 0.009, b + 0.011, c + 0.022, 0.013, pearl, 4)
  }
  // Plate of saddle-shaped curls. Their underside runs back into shadow.
  lathe(
    -0.289,
    0.831,
    0.335,
    [
      [0, 0.165, indigo],
      [0.014, 0.197, '#7664d3'],
      [0.053, 0.226, '#e2caff'],
      [0.06, 0.221, ICE],
      [0.035, 0.166, '#a5cfff'],
      [0.034, 0, '#7465c7'],
    ],
    16,
    0.684,
  )
  for (let i = 0; i < 3; i++) {
    const pt = (j, s) => [
      -0.295 + (i - 1) * 0.092 + j * 0.016 + s * 0.029,
      0.868 + 0.003 * j * j + 0.008 * sin(j + i) + 0.007 * s,
      0.345 + s * 0.033 - j * 0.011 + (i === 1 ? -0.054 : 0),
    ]
    for (let j = -3; j < 3; j++) {
      quad(pt(j, -1), pt(j + 1, -1), pt(j + 1, 1), pt(j, 1), shade[i], flesh[i])
      tri(pt(j, 0), pt(j, 0.13), pt(j + 1, 1), gold, pearl)
      star(...pt(j, 0.95), 0.005, flesh[i], 4)
    }
  }
  // Icefruit and three picks, one held in the attendant's copper tongs.
  const mint = '#9fffea',
    sea = '#2f8991'
  lathe(0.074, 0.831, 0.356, [[0, 0.097, '#301981'], [0.05, 0.129, '#306ecc'], [0.085, 0.11, ICE], [0.09, 0, '#ffdaff']], 12, 0.85)
  for (let i = 0; i < 12; i++) {
    const tip = j => [0.074 + sin((j * PI) / 6) * (j % 2 ? 0.043 : 0.108), 0.926, 0.356 + cos((j * PI) / 6) * (j % 2 ? 0.04 : 0.09)]
    tri(tip(i), tip(i + 1), [0.074, 0.935, 0.356], i % 2 ? '#fe2296' : '#b01279', '#ffe4fe')
  }
  for (const s of [-1, 1]) {
    tri([0.075, 0.865, 0.457], [0.075 + s * 0.112, 0.865, 0.415], [0.075 + s * 0.099, 0.993, 0.383], indigo, violet)
    const x = 0.074 + s * 0.045
    gem(x, 0.956, 0.371, 0.032, 0.036, 0.024, '#ff77be', '#ee007d', 4)
    hose([[x, 0.935, 0.371, 0.004], [x + s * 0.024, 1.042, 0.37, 0.003]], gold, 5)
    gem(x + s * 0.024, 1.042, 0.37, 0.01, 0.011, 0.008, pearl, gold, 5)
  }
  for (const s of [-1, 1]) {
    const x = 0.382 + s * 0.047
    lathe(x, 0.83, 0.342, [[0, 0.038, indigo], [0.013, 0.034, mint], [0.057, 0.016, sea, -s * 0.012]], 5)
  }
  for (let i = 0; i < 10; i++) {
    const p = j => [0.381 + sin((j * tau) / 10) * 0.107, 0.874 + (j % 2) * 0.021, 0.333 + cos((j * tau) / 10) * 0.071]
    tri(p(i), p(i + 1), [0.382, 1.03, 0.334], i % 2 ? sea : mint, ICE)
  }
  const crown = [
    [0.218, 1.053],
    [0.27, 1.112],
    [0.325, 1.14],
    [0.384, 1.165],
    [0.464, 1.123],
    [0.535, 1.047],
    [0.415, 1.013],
    [0.34, 1.009],
  ]
  for (let i = 0; i < crown.length; i++) {
    const p = j => [...crown[j % 8], 0.344]
    tri(p(i), p(i + 1), [0.374, 1.073, 0.418], i % 2 ? mint : sea, ICE)
    tri(p(i), p(i + 1), [0.37, 1.075, 0.271], mint, sea)
  }
  for (const x of [0.289, 0.445]) {
    gem(x, 1.079, 0.389, 0.014, 0.023, 0.009, '#130e29', indigo, 7)
    star(x - 0.004, 1.086, 0.399, 0.006, ICE, 4)
  }
  tri([0.375, 1.134, 0.42], [0.32, 1.044, 0.42], [0.421, 1.045, 0.42], pearl, gold)
  hose([[0.333, 0.96, 0.36, 0.024], [0.29, 0.933, 0.402, 0.014], [0.264, 0.974, 0.411, 0.017]], mint, 6)
  for (const s of [-1, 1])
    hose([[0.266, 0.966, 0.408, 0.007], [0.227, 0.998 + s * 0.011, 0.419, 0.006], [0.202, 1.017, 0.42, 0.004]], BRASS, 4)
  hose([[0.227, 0.993, 0.42, 0.003], [0.158, 1.096, 0.416, 0.004]], gold, 4)
  gem(0.156, 1.09, 0.416, 0.047, 0.039, 0.028, '#ff91cb', '#f50e83', 4)
  gem(0.265, 0.976, 0.424, 0.016, 0.016, 0.009, pearl, COPPER, 6)
  gem(0.258, 0.846, 0.45, 0.013, 0.009, 0.017, '#e9256d', indigo, 5)
  // Single fascia, original height and three lamp chambers.
  for (const s of [-1, 1]) bar(0.75 * s, 1.31, -0.46, 0.055, 2.62, 0.065, INK)
  bar(0, 2.4, -0.46, 1.5, 0.44, 0.072, indigo)
  // Crop the approved pack masthead including the flavor line, keeping the artwork at native aspect.
  print.face([-0.743, 2.237, -0.418], [0.743, 2.237, -0.418], [0.743, 2.563, -0.418], [-0.743, 2.563, -0.418], 3, 56, 378, 75)
  for (const h of [2.2, 2.602, 2.66]) plate(0, h, -0.411, 1.56, 0.036, COPPER, gold)
  bar(0, 2.765, -0.46, 0.064, 0.225, 0.063, COPPER)
  for (const [x, v, k] of [[-0.14, 2.93, 1], [0.14, 2.93, 2], [0, 3.17, 0]]) {
    gem(x, v, -0.44, 0.154, 0.151, 0.129, juice[k], shade[k], 9)
    star(x, v, -0.306, 0.11, flesh[k], 6, 0.2)
  }
  S.finish('Chromabyte · cut root and sampler')
  P.finish('Chromabyte · scaled rind, glass and plum foil')
  print.finish('Chromabyte · tricolor chips')
}

// ---- Snack and jam gondola ---------------------------------------------------------------------------------------
export function gondola(F, B) {
  const [x, z] = F.P(0, 0),
    S = enamelShop(x, B, z, PI),
    P = pastry(F, B),
    G = pastry(F, B),
    print = preservePrint(F, B),
    clips = coldCase(F, B)
  const {gem, lathe, hose, star} = S,
    {quad, tri, bar, plate, relief} = P
  const dark = '#201329',
    wine = '#611833',
    ivory = '#fff2b9',
    aqua = '#44fce2',
    copper = '#c65428',
    gold = '#ffbf27'
  const base = 0.465,
    mid = 0.865,
    high = 1.215,
    top = 1.445
  bar(0, 0.003, 0, 2.16, 0.006, 0.76, '#241638')
  bar(0, 0.226, 0, 2, 0.45, 0.6, '#461932')
  bar(0, 0.7, -0.27, 2, 1.4, 0.06, dark)
  for (let i = -1; i <= 1; i++) {
    plate(i * 0.633, 0.218, 0.302, 0.613, 0.32, '#381537', '#9e3753')
    bar(i * 0.633, 0.26, 0.312, 0.164, 0.031, 0.025, COPPER)
    plate(i * 0.633, 0.26, 0.326, 0.154, 0.024, copper, ivory)
  }
  for (const s of [-1, 1]) {
    bar(0.975 * s, 0.704, -0.219, 0.05, 1.4, 0.161, '#682442')
    bar(0.975 * s, 0.71, 0.285, 0.039, 1.42, 0.033, wine)
    G.quad([0.975 * s, 0.45, 0.29], [0.975 * s, 0.45, -0.165], [0.975 * s, 1.416, -0.165], [0.975 * s, 1.416, 0.29], wine, '#b77989')
    plate(0.975 * s, 0.72, 0.304, 0.044, 1.38, '#471738', '#cb6355')
    for (const y of [0.045, 0.85, 1.416]) bar(0.975 * s, y, 0.282, 0.064, 0.06, 0.075, BRASS)
  }
  for (const y of [base, mid, high, top]) {
    const r = y === top ? 1.03 : 0.952,
      f = y === top ? 0.33 : 0.296
    bar(0, y - 0.016, 0, r * 2, 0.032, 2 * f, y === top ? TEAL : '#ffdd99')
    quad(
      [-r, y + 0.001, f],
      [r, y + 0.001, f],
      [r, y + 0.001, -f],
      [-r, y + 0.001, -f],
      y === top ? aqua : ivory,
      y === top ? '#16666e' : '#844053',
    )
    plate(0, y - 0.025, f + 0.001, r * 2, 0.053, y === top ? '#0b576d' : copper, y === top ? aqua : '#ffc755')
    plate(0, y - 0.006, f + 0.002, r * 2, 0.011, y === top ? ICE : '#fffcd9')
    plate(0, y - 0.046, f + 0.002, r * 2, 0.006, y === top ? gold : '#68f5df')
    if (y !== top) plate(0, y + 0.102, -0.238, 1.9, 0.204, '#bf4832', dark)
  }
  // Small contact pools, plated ticket holders, and clear fences between vendors.
  function shade(u, y, d, r) {
    quad([u - r, y + 0.002, d + r], [u + r, y + 0.002, d + r], [u + r, y + 0.002, d - r], [u - r, y + 0.002, d - r], '#c37751', '#51213c')
  }
  function divider(u, y) {
    G.quad([u, y, 0.27], [u, y, -0.146], [u, y + 0.131, -0.146], [u, y + 0.087, 0.27], aqua, ICE)
    plate(u, y + 0.044, 0.271, 0.006, 0.09, aqua, ICE)
  }
  function ticket(u, y, id) {
    plate(u, y - 0.023, 0.313, 0.142, 0.071, copper, gold)
    plate(u, y - 0.022, 0.315, 0.132, 0.061, ICE, ICE, id)
  }
  for (const [u, id] of [[-0.42, 24], [0.49, 28]]) {
    clips.decal(id, u, high - 0.014, 0.318, 0.446, 0.09)
    for (const s of [-1, 1]) bar(u + s * 0.21, high - 0.02, 0.305, 0.021, 0.048, 0.019, BRASS)
  }
  // Repeated front pairs and small gifts. The turned labels are bent around
  // the glass and the white lightning seals reach over the black screw tops.
  function jar(u, d, r, blue, t, back = false) {
    const h = r * (blue ? 1.75 : 1.64),
      y = high + 0.002
    const c = blue ? '#261069' : '#fb660b',
      a = blue ? '#4832bf' : '#ffbe1f',
      b = blue ? '#130d33' : '#b3430a'
    if (back) {
      lathe(u, y, d, [[0, r, b], [h * 0.71, r, a], [h * 0.81, 0.76 * r, b], [h, 0.78 * r, blue ? INK : ivory], [h, 0, b]], 6)
      return
    }
    shade(u, high, d, r * 0.88)
    const rings = [
      [0, 0.8, b],
      [0.06, 0.95, blue ? '#9973fc' : '#ffe588'],
      [0.13, 1, c],
      [0.69, 1, a],
      [0.76, 0.96, c],
      [0.815, 0.77, b],
      [0.831, 0.81, ICE],
      [0.85, 0.81, blue ? dark : '#ff6e44'],
      [0.882, 0.84, blue ? dark : '#fa6647'],
      [0.9, 0.894, blue ? '#040418' : ICE],
      [0.974, 0.894, blue ? '#1d1733' : '#db81a9'],
      [1, 0.788, blue ? '#45415d' : ICE],
      [1, 0, blue ? INK : '#ffcf80'],
    ]
    lathe(
      u,
      y,
      d,
      rings.map(([v, w, c]) => [h * v, r * w, c]),
      10,
      1,
      0.095,
    )
    const p = (j, v, k = 1.033) => [u + r * k * sin(j - t), y + h * v, d + r * k * cos(j - t)]
    for (let j = -6; j < 6; j++) {
      const m = (j * PI) / 6,
        n = m + PI / 6
      quad(p(m, 0.22, 1.012), p(n, 0.22, 1.012), p(n, 0.645, 1.012), p(m, 0.645, 1.012), blue ? '#e5dafa' : '#ff8465', ivory)
    }
    for (let i = -2; i < 2; i++) {
      const m = i * 0.5236,
        n = m + 0.5236
      print.face(p(m, 0.22), p(n, 0.22), p(n, 0.645), p(m, 0.645), 385 + (i + 2) * 31.5, blue ? 1 : 100, 31.5, 96)
      if (!blue) {
        const v = 0.123 + (i + 2) * 0.017
        quad(p(m, v), p(n, v + 0.017), p(n, v + 0.056), p(m, v + 0.039), '#ff8e00', '#fff148')
      } else star(...p(m, 0.105 + (i % 2) * 0.019), 0.008, ivory, 4)
    }
    if (blue) print.face(p(-0.193, 0.68), p(0.193, 0.68), p(0.193, 1.008, 0.916), p(-0.193, 1.008, 0.916), 385, 201, 126, 207)
    else {
      hose(
        [p(-0.47, 0.908, 0.91), p(-0.48, 0.799, 1.08), p(0.063, 0.799, 1.08), p(0.062, 0.897, 0.93)].map(q => [...q, 0.005]),
        ICE,
        4,
      )
      hose(
        [p(-0.19, 0.806, 1.06), p(-0.15, 0.691, 1.077), p(0.1, 0.662, 1.07)].map(q => [...q, 0.005]),
        '#c9ebfc',
        4,
      )
    }
    tri(p(-1.33, 0.25, 1.052), p(-1.26, 0.25, 1.052), p(-1.19, 0.704, 1.052), ICE, '#e0d5ff')
  }
  for (const [u, r] of [
    [-0.83, 0.098],
    [-0.609, 0.102],
    [-0.382, 0.102],
    [-0.189, 0.072],
    [-0.037, 0.068],
    [0.17, 0.108],
    [0.409, 0.108],
    [0.631, 0.087],
    [0.837, 0.085],
  ]) {
    jar(u, -0.112, r, u < 0, 0, true)
    jar(u, 0.156, r, u < 0, u === -0.382 ? 0.12 : 0.81)
  }
  divider(0.042, high)
  // Cartons carry the original C2 foil print and real coils in each window.
  const cartonInk = new T.MeshBasicMaterial({map: colorTexture(quantumCarton), side: T.DoubleSide, alphaTest: 0.38})
  for (const u of [-0.788, -0.485]) {
    shade(u, mid, 0.154, 0.122)
    gondolaCarton(F, P, cartonInk, u, mid, 0.198, 0.285, 0.419)
  }
  ticket(-0.562, mid, 0)
  divider(-0.347, mid)
  function glass(u, y, d, r, h) {
    const point = (i, v, k = 1) => [u + r * k * sin((i * PI) / 5), y + v, d + r * k * cos((i * PI) / 5)]
    for (let i = 0; i < 10; i++) {
      G.quad(point(i, 0), point(i + 1, 0), point(i + 1, h), point(i, h), i % 2 ? '#bc78e6' : '#99c4fc', ICE)
      if (i === 9 || i === 2 || i === 7) tri(point(i, 0.015), point(i + 0.12, 0.021), point(i, h - 0.008), ICE, '#9e67f8')
    }
  }
  // Licoria coils inside clear, rolled silver tubes.
  for (let i = 0; i < 3; i++) {
    const u = -0.259 + 0.136 * i,
      d = 0.18
    for (const y of [mid, mid + 0.247])
      lathe(u, y, d, [[0, 0.062, '#4a364a'], [0.009, 0.064, ICE], [0.024, 0.064, '#9991a7'], [0.03, 0, ICE]], 7)
    glass(u, mid + 0.02, d, 0.062, 0.24)
    hose(
      Array.from({length: 28}, (_, j) => [
        u + 0.036 * cos(j * 0.98),
        mid + 0.036 + j * 0.00746,
        d + 0.036 * sin(j * 0.98),
        0.016,
        j % 3 ? '#fa173a' : '#a30935',
      ]),
      '#f00931',
      4,
    )
    plate(u, mid + 0.1, 0.244, 0.123, 0.058, ICE, ICE, 10, 0.24)
    lathe(u, mid, -0.047, [[0, 0.062, wine], [0.24, 0.062, '#ca0942'], [0.275, 0.062, ICE], [0.275, 0, '#9b8992']], 6)
  }
  ticket(-0.14, mid, 1)
  divider(0.088, mid)
  // Current's four pouches sit on their own riser, with Tangy and the
  // original easel on the deck above, behind the little twist-wrap tray.
  bar(0.535, 0.49, 0.071, 0.816, 0.05, 0.367, BC.deep)
  plate(0.535, 0.498, 0.258, 0.81, 0.022, BC.teal, aqua)
  const current = frame(x + 0.91, z - 0.066, PI / 2)
  // Keep the original mascot and pouch layout. A six-sided relief suffices
  // for the gel dots and eye highlights at this scale.
  blueberry(
    {
      ...current,
      put(kind, x, y, z, w, h, l, c, ...rest) {
        if (kind === 'seed') gem(0.91 - z, y - B, 0.066 - x, l, h, w, c, c, 6)
        else current.put(kind, x, y, z, w, h, l, c, ...rest)
      },
    },
    B - 0.35,
  )
  for (let i = 0; i < 3; i++) {
    const u = 0.188 + i * 0.179,
      c = ['#f6542f', '#db3bae', '#6eaf0b'][i]
    bar(u, mid + 0.051, 0.216, 0.103, 0.096, 0.066, c)
    plate(u, mid + 0.051, 0.25, 0.092, 0.092, c, ['#ff9613', '#ff7ec9', '#b8fc36'][i])
    hose(
      [[4, 4], [-4, 4], [-4, -4], [4, -4], [4, 2], [-2, 2], [-2, -2], [2, -2], [2, 0], [0, 0]].map(([x, y]) => [u + x * 0.009, mid + 0.051 + y * 0.009, 0.253, 0.004]),
      ivory,
      4,
    )
    for (const s of [-1, 1])
      tri([u + s * 0.05, mid + 0.051, 0.221], [u + s * 0.08, mid + 0.087, 0.246], [u + s * 0.08, mid + 0.024, 0.248], '#d8a5ed', ICE)
  }
  G.plate(0.37, mid + 0.043, 0.269, 0.558, 0.083, aqua, ICE)
  // Black cocoa tins, ribbon seals, two botanical sachets and fluted gift packs.
  for (const u of [-0.82, -0.606, -0.392]) {
    shade(u, base, 0.129, 0.101)
    for (const d of [-0.099, 0.138]) {
      lathe(
        u,
        base,
        d,
        [
          [0, 0.081, dark],
          [0.019, 0.102, '#68213c'],
          [0.065, 0.102, dark],
          [0.068, 0.106, '#c41233'],
          [0.103, 0.106, '#ff4924'],
          [0.106, 0.103, dark],
          [0.187, 0.103, '#472545'],
          [0.194, 0.102, gold],
          [0.219, 0.096, INK],
          [0.22, 0, dark],
        ],
        8,
        1,
        0.035,
      )
    }
    plate(u, base + 0.112, 0.243, 0.041, 0.206, '#ad0936', '#ff4d19')
    print.face(
      [u - 0.081, base + 0.013, 0.246],
      [u + 0.081, base + 0.013, 0.246],
      [u + 0.081, base + 0.058, 0.246],
      [u - 0.081, base + 0.058, 0.246],
      385,
      415,
      126,
      96,
    )
    relief(u - 0.033, base + 0.121, 0.246, 0.054, 0.054, 0.01, '#b60a24', gold, 9)
    tri([u - 0.05, base + 0.092, 0.258], [u - 0.015, base + 0.092, 0.258], [u - 0.037, base + 0.151, 0.258], gold, ivory)
    relief(u - 0.036, base + 0.138, 0.26, 0.029, 0.016, 0.006, gold, ivory, 6)
    for (const x of [-0.013, 0, 0.013]) star(u - 0.036 + x, base + 0.141, 0.268, 0.004, wine, 4)
  }
  for (const [u, c] of [[-0.167, '#0ccabc'], [0.007, '#445be9']]) {
    for (const d of [0.147, -0.02]) {
      lathe(
        u,
        base,
        d,
        [
          [0, 0.067, INK],
          [0.118, 0.083, c],
          [0.125, 0.084, gold],
          [0.14, 0.082, c],
          [0.194, 0.031, '#62f9ee'],
          [0.201, 0.026, '#6738bb'],
          [0.211, 0, gold],
        ],
        8,
        1,
        0.17,
      )
      for (let j = 0; j < 8; j++) {
        const p = (k, v, r) => [u + r * sin((k * PI) / 4), base + v, d + r * cos((k * PI) / 4)]
        tri(p(j, 0.12, 0.084), p(j + 1, 0.12, 0.084), p(j, 0.015, 0.078), j % 2 ? c : '#097694', dark)
      }
      hose(
        [
          [u, base + 0.204, d, 0.006],
          [u - 0.027, base + 0.249, d, 0.006],
          [u + 0.027, base + 0.249, d, 0.006],
          [u, base + 0.204, d, 0.006],
        ],
        gold,
        4,
      )
    }
    plate(u, base + 0.118, 0.236, 0.148, 0.061, ICE, ICE, 7, 0.4)
  }
  ticket(-0.071, base, 1)
  divider(0.103, base)
  for (const [u, c] of [[-0.762, '#ee1d64'], [-0.445, '#349fac']]) {
    bar(u, base + 0.157, -0.213, 0.155, 0.305, 0.048, c)
    plate(u, base + 0.307, -0.185, 0.156, 0.025, gold, ivory)
    clips.decal(55, u, 0.692, -0.181, 0.123, 0.125)
  }
  // PRESERVE LINE. Pivoted kettles lean out over a common slatted drain.
  bar(0, 1.69, -0.245, 1.94, 0.483, 0.031, dark)
  plate(0, 1.694, -0.228, 1.927, 0.459, '#59243b', '#1c1129')
  for (let i = -5; i <= 5; i++) plate(i * 0.17, 1.696, -0.222, 0.018, 0.459, wine, dark)
  bar(-0.121, top + 0.014, 0.113, 1.09, 0.024, 0.353, '#402239')
  for (let j = 0; j < 24; j++) bar(-0.634 + j * 0.044, top + 0.031, 0.113, 0.014, 0.012, 0.344, '#b68b88')
  const low = top + 0.038
  function eye(u, y, d, r, dir) {
    gem(u, y, d, r, r * 1.087, r * 0.66, ivory, '#56223d', 9)
    gem(u + dir * r * 0.19, y - r * 0.18, d + r * 0.573, r * 0.475, r * 0.615, r * 0.26, '#1b1025', dark, 8)
    star(u + (dir * 0.19 - 0.12) * r, y + r * 0.059, d + r * 0.85, r * 0.18, ICE, 4)
  }
  function kettle(cool) {
    const u = cool ? 0.136 : -0.581,
      d = cool ? 0.097 : 0.047,
      j = u + 0.196,
      jd = d + 0.087
    lathe(j, top + 0.036, jd, [[0, 0.125, cool ? aqua : '#ff882f'], [0.002, 0, dark]], 10, 0.92)
    const body = cool ? '#433bb4' : '#ff8712',
      edge = cool ? '#a785ff' : '#ffe764',
      shadow = cool ? '#20124f' : '#9c2631'
    const liquid = cool ? ['#ff53ea', '#8f19ff', '#37f8ff', '#007dbc', '#a384ff'] : ['#ff1852', '#ec060c', '#ffce13', '#ae082c', '#ff8121']
    // Bent piston legs, pivots and the brass carrying handle.
    for (const s of [-1, 1]) {
      const leg = u + s * 0.079 - 0.033
      if (leg < -0.66)
        lathe(leg, top, d, [[0, 0.051, dark], [0.028, 0.048, copper], [0.033, 0, gold]], 6)
      const points = [
        [leg, top + 0.041, d, 0.016],
        [leg + s * 0.018, top + 0.133, d, 0.012],
        [u + s * 0.069 - 0.027, top + 0.197, d, 0.015],
        [u, top + 0.236, d, 0.024],
      ]
      hose(points, cool ? '#b895cc' : gold, 5)
      for (const [x, y] of points.slice(1, 3)) gem(x, y, d + 0.008, 0.023, 0.023, 0.017, gold, copper, 6)
      gem(leg, top + 0.044, d, 0.04, 0.016, 0.042, gold, copper, 6)
      if (cool)
        for (let i = 0; i < 4; i++)
          lathe(leg + s * i * 0.004, top + 0.064 + i * 0.015, d, [[0, 0.022, INK], [0.006, 0.022, edge]], 6)
    }
    hose(
      [
        [u - 0.103, top + 0.24, d, 0.013],
        [u - 0.202, top + 0.253, d, 0.013],
        [u - 0.224, top + 0.354, d, 0.012],
        [u - 0.179, top + 0.392, d, 0.012],
        [u - 0.091, top + 0.364, d, 0.014],
      ],
      gold,
      5,
    )
    lathe(
      u,
      top,
      d,
      cool
        ? [
            [0.174, 0.042, edge, -0.027],
            [0.21, 0.063, shadow, -0.021],
            [0.27, 0.153, body],
            [0.327, 0.126, edge, 0.003],
            [0.372, 0.078, body, -0.015],
            [0.383, 0, edge],
          ]
        : [
            [0.169, 0.043, copper, -0.021],
            [0.203, 0.074, shadow, -0.04],
            [0.239, 0.164, body, -0.017],
            [0.32, 0.122, body],
            [0.374, 0.077, edge, -0.034],
            [0.383, 0, gold],
          ],
      8,
      0.81,
      0.046,
    )
    hose(
      [
        [u + 0.05, top + 0.277, d + 0.013, 0.057, body],
        [u + 0.137, top + 0.329, d + 0.058, 0.032, body],
        [j - 0.048, top + 0.305, jd, 0.047, edge],
      ],
      body,
      8,
    )
    if (cool) {
      for (let i = -2; i <= 2; i++) {
        const x = u + i * 0.058,
          y = top + 0.457 - Math.abs(i) * 0.014
        hose([[u + i * 0.029, top + 0.343, d, 0.007], [x, y, d, 0.005]], gold, 4)
        gem(x, y, d, 0.019, 0.026, 0.009, '#efbb83', copper, 7)
      }
      for (let i = -1; i <= 1; i++) eye(u + 0.053 * i - 0.031, top + 0.305 - 0.012 * i, d + 0.104, 0.034, 1)
    } else {
      lathe(
        u - 0.05,
        top,
        d,
        [[0.346, 0.126, copper], [0.359, 0.127, '#f24228'], [0.412, 0.061, '#ffb753'], [0.429, 0.014, gold], [0.456, 0, ivory]],
        9,
        0.8,
      )
      for (let i = 0; i < 9; i++) {
        const a = (i * tau) / 9,
          b = ((i + 1) * tau) / 9
        tri(
          [u - 0.05 + 0.133 * cos(a), top + 0.342, d + 0.109 * sin(a)],
          [u - 0.05 + 0.134 * cos(b), top + 0.349, d + 0.109 * sin(b)],
          [u - 0.046, top + 0.423, d],
          '#da2136',
          '#ffba49',
        )
      }
      gem(u - 0.046, top + 0.303, d + 0.084, 0.076, 0.078, 0.039, ivory, copper, 11)
      eye(u - 0.046, top + 0.303, d + 0.12, 0.058, 1)
    }
    // Open glass with a separate mouth, thick foot and a visible level inside.
    glass(j, low, jd, 0.107, 0.139)
    lathe(
      j,
      low,
      jd,
      [
        [0, 0.088, shadow],
        [0.006, 0.107, edge],
        [0.016, 0.106, ICE],
        [0.019, 0.097, liquid[3]],
        [0.041, 0.098, liquid[1]],
        [0.057, 0.099, liquid[2]],
        [0.064, 0.098, liquid[3]],
        [cool ? 0.079 : 0.1, 0.099, liquid[0]],
        [cool ? 0.081 : 0.102, 0, liquid[2]],
      ],
      10,
    )
    lathe(
      j,
      low,
      jd,
      [[0.132, 0.109, edge], [0.138, 0.109, ICE], [0.152, 0.088, edge], [0.166, 0.089, ICE], [0.169, 0.079, ivory], [0.151, 0.078, edge]],
      10,
    )
    // Twist the bands through the spout and fold the last turn onto the pool.
    const row = (i, k) => {
      const t = i / 13,
        a = (k * PI) / 4 + t * 6.1,
        r = 0.031 + 0.01 * cos(t * 7)
      return [j - 0.048 * (1 - t) + 0.036 * sin(t * 6.1) + r * sin(a), top + 0.307 - 0.198 * t + 0.023 * sin(t * 6), jd + r * cos(a)]
    }
    for (let i = 0; i < 13; i++)
      for (let k = 0; k < 8; k++)
        quad(row(i, k), row(i, k + 1), row(i + 1, k + 1), row(i + 1, k), liquid[k % 4], k % 4 === 1 ? ivory : liquid[(k + 1) % 4])
    for (let i = 0; i < 8; i++) star(j + 0.077 * sin(i * 7), low + 0.031 + i * 0.007, jd + 0.105, 0.005 + (i % 3) * 0.003, ivory, 4)
    gem(j + 0.065, low + 0.199, jd, 0.012, 0.02, 0.012, liquid[2], liquid[1], 6)
    star(j - 0.066, low + 0.189, jd + 0.025, 0.018, ivory, 4)
  }
  kettle(false)
  kettle(true)
  // Stack of copper seals, fill/stop lamps and the sprout holding a raised lid.
  for (let i = 0; i < 4; i++)
    lathe(-0.87, top + 0.002 + i * 0.029, 0.138, [[0, 0.092, copper], [0.019, 0.099, gold], [0.025, 0.099, ivory], [0.029, 0, copper]], 9)
  for (const u of [-0.865, 0.867]) {
    bar(u, top + 0.175, -0.045, 0.025, 0.35, 0.025, gold)
    bar(u, top + 0.277, -0.047, 0.105, 0.233, 0.086, INK)
    for (let i = 0; i < 3; i++)
      gem(
        u,
        top + 0.35 - i * 0.073,
        0.003,
        0.032,
        0.033,
        0.017,
        [u < 0 ? '#70143c' : '#ff3434', '#ffc31c', u < 0 ? aqua : '#005656'][i],
        copper,
        7,
      )
  }
  const v = 0.635
  for (const s of [-1, 1]) {
    gem(v + s * 0.038, top + 0.024, 0.148, 0.036, 0.024, 0.037, '#ba8dff', '#65248d', 6)
    hose(
      [[v, top + 0.138, 0.142, 0.017], [v + s * 0.082, top + 0.105, 0.18, 0.016], [v + s * 0.112, top + 0.196, 0.15, 0.013]],
      '#bc68ff',
      5,
    )
    hose(
      [[v, top + 0.218, 0.112, 0.008], [v + s * 0.05, top + 0.288, 0.118, 0.028], [v + s * 0.119, top + 0.326, 0.122, 0]],
      s < 0 ? aqua : '#a4e529',
      5,
    )
  }
  lathe(v, top + 0.015, 0.138, [[0, 0.046, INK], [0.1, 0.066, '#a45cee'], [0.126, 0.039, '#ffc0ff']], 6)
  gem(v, top + 0.177, 0.14, 0.087, 0.088, 0.079, '#db86ff', '#6b27b8', 7)
  for (const s of [-1, 1]) eye(v - 0.017 + s * 0.024, top + 0.182, 0.209, 0.022, -1)
  gem(v - 0.007, top + 0.141, 0.215, 0.014, 0.017, 0.005, INK, INK, 6)
  hose([[0.42, low + 0.119, 0.19, 0.009], [0.455, low + 0.149, 0.185, 0.008], [0.514, low + 0.178, 0.169, 0.009]], gold, 4)
  gem(0.479, low + 0.224, 0.162, 0.078, 0.098, 0.016, ivory, copper, 11)
  gem(0.479, low + 0.224, 0.179, 0.066, 0.086, 0.009, '#e0c4f9', gold, 11)
  // Framed header and brass pivots retained at their original heights.
  bar(0, 2.12, -0.1, 2, 0.36, 0.05, '#3a1934')
  for (const y of [2.31, 1.93]) bar(0, y, -0.084, 2.06, 0.029, 0.067, BRASS)
  F.sign('Snacks and jams', 0, B + 2.12, -0.08, 1.66, 0.28, '#3a1934', W, IVORY)
  clips.decal(62, -0.9, 2.14, 0.055, 0.22, 0.26)
  for (const s of [-1, 1]) {
    bar(s * 0.97, 1.78, -0.1, 0.055, 0.711, 0.055, dark)
    gem(s * 0.981, 2.12, -0.046, 0.029, 0.031, 0.018, ivory, copper, 6)
  }
  clips.finish('Preserves · tickets and seals')
  S.finish('Preserves · dual fill and clamp')
  P.finish('Preserves · kettles and stock')
  G.finish('Preserves · hand blown glass', true)
  print.finish('Preserves · paper bands')
}
