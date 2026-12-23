// The postmaster figure of Star Post and the flat packs around it.
import {ctx, sin, cos} from '../../core/scene-context.mjs'
import {TAU, batch, CREAM, INK, face, W, deep, GOLD, teal, PI, shine, amber, compass, PLUM, bronze} from './star-post-shapes.mjs'
import * as T from 'three'
import {requestRedraw} from '../../core/redraw.mjs'
import cookieArt from '../../../assets/logos/quantum-carton.png?inline'
import {dispatchClerk} from './dispatch-clerk.mjs'

// Midnight Mail samples, one 288px WebP from study/post/new-makers.png.
// Six 96 x 144 cells in the source's original order. Leave 2px inside each
// print to keep adjacent inks out of the lower mip levels at grazing angles.
export function pack(b, prints, F, id, w, h, depth) {
  const color = ['#ffaf24', '#8322c4', '#215fc6', '#f63126', '#7ae1e9', '#cf179d'][id]
  const lid = ['#ffe590', '#d08aff', '#96e7ff', '#ff9548', '#eaffff', '#ff78de'][id]
  const at = (u, v, d = 0) => F(u * w, v * h, d * depth)
  const fold = id === 5 || id === 3,
    top = fold ? 0.91 : 0.97
  b.quad(at(-0.5, 0, -1), at(0.5, 0, -1), at(0.5, top, -1), at(-0.5, top, -1), color, 0.31, 0.33, 0.72, 0.7)
  for (const s of [-0.5, 0.5]) {
    b.quad(at(s, 0, -1), at(s, 0), at(s, top), at(s, top, -1), color, 0.45, 0.7, 1, 0.58)
    if (fold) b.tri(at(s, top, -1), at(s, top), at(s, 0.99, -0.48), lid, 0.5, 1, 0.7)
  }
  if (fold) {
    for (const d of [-1, 0]) b.quad(at(-0.5, top, d), at(0.5, top, d), at(0.5, 0.99, -0.48), at(-0.5, 0.99, -0.48), color, 1, 0.7, 1.2, 1.5)
    b.quad(at(-0.51, 0.975, -0.47), at(0.51, 0.975, -0.47), at(0.51, 1, -0.47), at(-0.51, 1, -0.47), lid)
  } else {
    b.quad(at(-0.5, top), at(0.5, top), at(0.5, 1), at(-0.5, 1), lid)
    b.quad(at(-0.5, 1), at(0.5, 1), at(0.5, 1, -1), at(-0.5, 1, -1), lid, 1, 1, 0.61, 0.72)
  }
  prints.quad(at(-0.5, 0), at(0.5, 0), at(0.5, top), at(-0.5, top), '#ffffff', 0.75, 0.85, 1.1, 1)
  const u = (id % 3) / 3,
    v = id < 3 ? 0.5 : 0,
    a = u + 2 / 288,
    c = u + 94 / 288,
    d = v + 2 / 288,
    e = v + 142 / 288
  prints.uv.push(a, d, c, d, c, e, a, d, c, e, a, e)
}

export function postmaster(b, glass, prints) {
  const {box, put} = ctx
  const petrol = '#103356',
    lapis = '#273c93',
    rose = '#ff5283',
    peach = '#ff9346',
    mint = '#77ffdc'
  const offset =
    (F, x, y, d) =>
    (u, v, t = 0) =>
      F(x + u, y + v, d + t)
  const patch = (F, w, h, c, k = 0.7) => b.quad(F(-w, -h), F(w, -h), F(w, h), F(-w, h), c, k, k, 1.14, 1)
  // Tapered cross sections. A single triangle at each pole avoids folded quads.
  function rings(F, rows, n = 10) {
    const p = ([y, r, d, , z = 0], i) => F(r * sin((i * TAU) / n), y, z + d * cos((i * TAU) / n))
    for (let j = 1; j < rows.length; j++)
      for (let i = 0; i < n; i++) {
        const a = rows[j - 1],
          c = rows[j],
          k = 0.82 + 0.16 * cos((i * TAU) / n) + 0.13 * sin(i * 1.85)
        if (a[1]) b.tri(p(a, i), p(a, i + 1), p(c, i), c[3], k * 0.81, k * 0.73, k * 1.2)
        if (c[1]) b.tri(p(c, i), p(a, i + 1), p(c, i + 1), c[3], k * 1.2, k * 0.73, k)
      }
  }
  const cap = (F, profile, n) =>
    rings(
      (x, y, z) => F(y, x, z),
      profile.map(([y, r, c]) => [y, r, r, c]),
      n,
    )
  function pebble(F, x, y, d, w, h, t, c, n = 7, hi = c) {
    rings(offset(F, x, y, d), [[-h, 0, 0], [-h * 0.36, w * 0.88, t * 0.88, c], [h * 0.28, w, t, c], [h, 0, 0, hi]], n)
  }
  // A swept strip of facets. Use the same angular seam all along a curved limb.
  function cord(path, c, n = 6) {
    const v = path.map(([p]) => new T.Vector3(...p))
    let last,
      up = new T.Vector3(0, 0, 1)
    for (let i = 0; i < path.length; i++) {
      const dir = v[Math.min(v.length - 1, i + 1)].clone().sub(v[Math.max(0, i - 1)]).normalize()
      if (Math.abs(dir.dot(up)) > 0.975) up = new T.Vector3(1, 0, 0)
      const side = dir.clone().cross(up).normalize()
      up = side.clone().cross(dir)
      const r = path[i][1],
        row = Array.from({length: n}, (_, j) =>
          v[i].clone().addScaledVector(up, cos((TAU * j) / n) * r).addScaledVector(side, sin((TAU * j) / n) * r).toArray(),
        )
      if (last)
        for (let j = 0; j < n; j++) {
          const k = (j + 1) % n,
            f = 0.83 + 0.37 * sin((TAU * j) / n)
          b.quad(last[j], last[k], row[k], row[j], path[i][2] || c, f * 0.84, f, f * 1.19, f)
        }
      last = row
    }
  }
  const stitch = (p, q, r, c) =>
    cord([[p, r], [q, r]], c, 4)
  // One 256-square sheet for the small pieces of type, including the existing
  // Quantum Cookies art. The midnight packs still sample the original atlas.
  const cv = document.createElement('canvas')
  cv.width = cv.height = 256
  const a = cv.getContext('2d'),
    labels = batch('Register 8 | prices and woven labels')
  const texture = new T.CanvasTexture(cv)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  function print(F, w, h, x, y, s, t) {
    labels.quad(F(-w, -h), F(w, -h), F(w, h), F(-w, h), '#fff', 0.92, 0.97, 1.12, 1)
    const u = (x + 1) / 256,
      v = (x + s - 1) / 256,
      l = 1 - (y + t - 1) / 256,
      m = 1 - (y + 1) / 256
    labels.uv.push(u, l, v, l, v, m, u, l, v, m, u, m)
  }
  function type(str, x, y, w, h, font, fg, bg) {
    a.fillStyle = bg
    a.fillRect(x, y, w, h)
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    a.font = font
    a.fillStyle = fg
    a.fillText(str, x + w / 2, y + h * 0.54, w * 0.89)
  }
  type('$28', 0, 0, 144, 82, 'italic bold 65px serif', CREAM, '#006477')
  for (let i = 0; i < 2; i++) type('$' + (i + 2), 144, 47 * i, 112, 47, '900 42px sans-serif', INK, '#ffe9bb')
  type('Mintkind', 0, 82, 144, 59, 'italic bold 38px serif', CREAM, '#08716e')
  a.fillStyle = '#16132b'
  a.fillRect(0, 141, 132, 78)
  for (const [j, line] of ['FUZZY', 'THEORY'].entries())
    for (const [i, ch] of [...line].entries()) {
      a.font = '900 36px sans-serif'
      a.fillStyle = ['#419df7', peach, CREAM, rose, '#51f0df', '#fd85ae'][j ? [3, 4, 2, 3, 1, 4][i] : i]
      a.fillText(ch, 66 + (i - (line.length - 1) * 0.5) * 21, 162 + j * 36, 19)
    }
  a.fillStyle = '#49127e'
  a.fillRect(132, 141, 124, 115)
  const art = new Image()
  art.onload = () => {
    a.drawImage(art, 135, 143, 118, 109)
    texture.needsUpdate = true
    requestRedraw()
  }
  art.src = cookieArt

  // Postal automaton on its original swivel. The cheek planes and the visor
  // dip together so the eye line meets the hood just below the chin.
  const R = face(-18.074, 1.235, 5.003, W - 0.24)
  const H = (x, y, d = 0) => R(x, 0.654 + y * 0.984 - d * 0.178, y * 0.178 + d * 0.984)
  rings(
    R,
    [
      [0, 0.19, 0.19],
      [0.079, 0.19, 0.19, deep],
      [0.091, 0.177, 0.17, GOLD],
      [0.141, 0.15, 0.15, petrol],
      [0.327, 0.214, 0.181, '#132952'],
      [0.39, 0.226, 0.17, petrol],
      [0.45, 0.114, 0.112, teal],
    ],
    12,
  )
  rings(
    H,
    [
      [-0.247, 0, 0],
      [-0.212, 0.136, 0.117, '#ffc584'],
      [-0.141, 0.226, 0.191, '#66cfbb'],
      [-0.055, 0.269, 0.227, '#31bcb9'],
      [0.04, 0.278, 0.239, '#43dccc'],
      [0.124, 0.249, 0.22, mint],
      [0.19, 0.199, 0.17, '#229aab'],
      [0.229, 0, 0, teal],
    ],
    14,
  )
  function expression(F, w, h, d, kid = false) {
    for (const s of [-1, 1]) {
      // Raised almond lenses on tangent planes with cream and blue catchlights.
      const lens = (u, v, t = 0) => F(s * w * 0.41 + u, v - 0.001, d * 0.914 + t - u * s * 0.39)
      const p = (i, r, t) => lens(w * r * 0.217 * sin((i * PI) / 6), h * r * 0.321 * cos((i * PI) / 6), t)
      for (let i = 0; i < 12; i++) {
        b.quad(p(i, 1, -0.008), p(i + 1, 1, -0.008), p(i + 1, 0.87, 0.014), p(i, 0.87, 0.014), '#190e37')
        b.tri(p(i, 0.87, 0.014), p(i + 1, 0.87, 0.014), lens(0, 0, 0.027), kid ? '#571567' : '#251944', 0.56, 0.94, 1.35)
      }
      pebble(lens, (kid ? 0.05 : -0.052) * w, 0.124 * h, 0.026, w * 0.057, h * 0.084, 0.006, CREAM, 6)
      pebble(lens, -0.051 * w, -h * 0.167, 0.022, w * 0.034, h * 0.025, 0.005, '#bbafff', 5)
      const cheek = (u, v) => F(s * w * 0.619 + u, -h * 0.355 + v, d * 0.718 - s * u * 0.73 + v * 0.41)
      b.quad(cheek(-0.029, 0), cheek(-0.01, 0.022), cheek(0.033, 0.008), cheek(0.01, -0.024), kid ? '#fc644d' : rose)
    }
    const lip = (x, y, t = 0) => F(x * w, y * h, d * (1.115 + y * 0.38) + t)
    b.tri(lip(-0.247, -0.275), lip(0.221, -0.275), lip(0.096, -0.622), '#521029')
    b.tri(lip(-0.247, -0.275), lip(0.151, -0.275), lip(-0.106, -0.339, 0.001), CREAM)
    b.tri(lip(0.096, -0.622), lip(-0.021, -0.509, 0.002), lip(0.144, -0.475, 0.002), '#ff535d')
  }
  expression(H, 0.268, 0.24, 0.234)
  for (const s of [-1, 1]) {
    const web = [
      [0.238, -0.02, 0.052],
      [0.44, -0.082, -0.076],
      [0.469, 0.023, -0.037],
      [0.512, 0.12, -0.087],
      [0.485, 0.191, -0.048],
      [0.514, 0.353, -0.096],
    ]
    const tip = (i, t = 0) => H(s * web[i][0], web[i][1], web[i][2] + t)
    for (let i = 1; i < 5; i++) {
      b.tri(tip(0), tip(i), tip(i + 1), ['', '#be165c', '#ff3097', '#b21679', '#ff65ad'][i], 0.44, 1, 1.32)
      stitch(tip(i), tip(i + 1), 0.008, peach)
    }
    for (const i of [1, 3, 5]) stitch(tip(0, 0.006), tip(i, 0.004), 0.009, shine)
    pebble(H, s * 0.514, 0.353, -0.096, 0.016, 0.032, 0.016, '#fff17c', 5)
    b.tri(R(s * 0.115, 0.444, 0.122), R(s * 0.176, 0.376, 0.137), R(s * 0.037, 0.284, 0.192), GOLD, 0.77, 1, 1.42)
    pebble(R, s * 0.189, 0.367, 0.03, 0.102, 0.054, 0.115, amber, 8, shine)
  }
  for (const y of [0.181, 0.246, 0.306]) pebble(R, 0, y, 0.18, 0.015, 0.016, 0.012, GOLD, 5)
  rings(
    H,
    [
      [0.145, 0, 0],
      [0.155, 0.269, 0.264, petrol, 0.076],
      [0.168, 0.272, 0.267, shine, 0.076],
      [0.18, 0.215, 0.207, deep],
      [0.201, 0.217, 0.207, GOLD],
      [0.235, 0.225, 0.215, petrol],
      [0.311, 0.282, 0.25, '#0b4363', -0.021],
      [0.322, 0.275, 0.25, '#62b0ba', -0.025],
      [0.323, 0, 0, deep],
    ],
    14,
  )
  compass(b, offset(H, 0, 0.25, 0.224), 0.064, 0.069, 0.027)
  const G = face(-18.245, 1.285, 5.31, W + 0.345)
  // Arm endpoints are measured on the carton so the hands stay under its rim.
  for (const s of [-1, 1]) {
    const elbow = s > 0 ? [-18.315, 1.458, 4.785] : R(-0.263, 0.23, 0.078)
    const grip = s > 0 ? 0.088 : -0.028,
      hand = G(s * 0.266, 0.071, grip)
    const mix = k => elbow.map((v, i) => v * (1 - k) + hand[i] * k)
    cord(
      [
        [R(s * 0.184, 0.36, 0.036), 0.081],
        [elbow, 0.078],
        [mix(0.62), 0.069],
        [mix(0.67), 0.077, shine],
        [mix(0.87), 0.077, GOLD],
        [mix(0.91), 0.064, amber],
        [hand, 0.052, '#38bebc'],
      ],
      petrol,
      8,
    )
    pebble(G, s * 0.259, 0.066, grip, 0.052, 0.062, 0.07, '#26b9b2', 7, mint)
    pebble(G, s * 0.237, 0.099, grip + 0.047, 0.046, 0.022, 0.031, mint)
    for (let j = 0; j < 2; j++) pebble(G, s * (0.228 + 0.009 * j), 0.019 + 0.033 * j, grip + 0.052, 0.054, 0.021, 0.023, '#4bc8c5', 6, mint)
  }

  // Shallow, ribboned presentation carton with a folded violet liner.
  const orchid = '#b21883'
  box(...G(0, 0.013), 0.46, 0.026, 0.224, orchid, 0, W + 0.345, 0, true)
  patch(offset(G, 0, 0.158, -0.11), 0.228, 0.158, orchid)
  patch(offset(G, 0, 0.162, -0.106), 0.216, 0.144, '#411234')
  patch(offset(G, 0, 0.053, 0.112), 0.23, 0.053, orchid)
  patch(offset(G, 0, 0.103, 0.113), 0.23, 0.005, rose)
  patch(offset(G, 0, 0.026, 0.114), 0.23, 0.009, amber)
  for (const s of [-1, 1]) {
    const e = (y, z) => G(s * 0.23, y, z)
    b.quad(e(0, -0.112), e(0, 0.112), e(0.106, 0.112), e(0.315, -0.112), orchid, 0.56, 0.74, 1.22, 1)
    stitch(e(0.106, 0.112), e(0.315, -0.112), 0.005, '#ff88b0')
    patch(offset(G, s * 0.149, 0.054, 0.116), 0.018, 0.054, GOLD)
    compass(b, offset(G, s * 0.149, 0.061, 0.12), 0.029, 0.035, 0.01)
  }
  // Two crossed scarf coils, a ribbed cobalt hood and the matching little clip.
  function plush(F, scale, clip) {
    const P = (u, y, t = 0) => F(u * scale, y * scale, t * scale)
    const hood = clip ? '#dfed26' : '#24408d',
      scarf = clip ? '#bbce13' : '#7f2857'
    pebble(P, 0, 0.084, 0, 0.155, 0.076, 0.089, hood, 9)
    pebble(P, 0, 0.197, -0.018, 0.145, 0.124, 0.093, hood, 12, clip ? '#fffb73' : '#527cf6')
    pebble(P, 0, 0.199, 0.04, 0.098, 0.084, 0.046, '#ffe3b2', 10, '#fff6db')
    for (const s of [-1, 1]) {
      pebble(P, s * 0.047, 0.205, 0.081, 0.017, 0.02, 0.011, '#201022', 7)
      pebble(P, s * 0.047 - 0.004, 0.212, 0.093, 0.004, 0.005, 0.002, CREAM, 5)
    }
    if (!clip)
      for (let j = 0; j < 2; j++) {
        const r = 0.113 + 0.017 * j
        cord(
          Array.from({length: 9}, (_, i) => [P(r * cos((i * PI) / 8), 0.187 + r * 0.933 * sin((i * PI) / 8), 0.039 - j * 0.016), 0.009]),
          j ? '#3764c6' : '#142e73',
          4,
        )
      }
    for (const s of [-1, 1]) {
      const at = (x, y, d) => P(s * x, y, d + (s === 1 ? 0.033 : 0))
      cord(
        [
          [at(0.132, 0.184, -0.017), 0.034 * scale],
          [at(0.138, 0.157, 0.045), 0.039 * scale],
          [at(0.085, 0.135, 0.082), 0.037 * scale],
          [at(-0.074, 0.074, 0.087), 0.037 * scale],
          [at(-0.142, 0.084, 0.025), 0.032 * scale],
        ],
        s === 1 ? scarf : clip ? hood : '#ff6d20',
        7,
      )
    }
    b.quad(P(0.003, 0.085, 0.126), P(0.099, 0.025, 0.127), P(0.129, 0.065, 0.124), P(0.034, 0.119, 0.126), clip ? lapis : '#ffb0c7')
  }
  plush(offset(G, 0.012, 0.018, -0.025), 1, false)
  const clip = offset(G, 0.196, -0.055, 0.154)
  plush(clip, 0.334, true)
  cord([[G(0.195, 0.099, 0.101), 0.006], [G(0.195, 0.116, 0.133), 0.006], [G(0.196, 0.091, 0.153), 0.006], [clip(0, 0.103), 0.005]], GOLD)
  patch(offset(G, -0.044, 0.075, 0.142), 0.105, 0.062, GOLD)
  print(offset(G, -0.044, 0.075, 0.145), 0.101, 0.058, 0, 141, 132, 78)
  // Gold folded bow set to the left of the face.
  const knot = offset(G, -0.168, 0.297, 0.065)
  for (const s of [-1, 1]) {
    const P = (x, y, t) => knot(x * s, y + x * s * 0.39, t)
    const loop = [[0, 0], [0.062, 0.042], [0.096, 0.023], [0.102, -0.024], [0.061, -0.034], [0, 0]]
    for (let i = 1; i < loop.length; i++) {
      const edge = (j, d) => P(...loop[j], d)
      b.quad(edge(i - 1, 0.026), edge(i, 0.026), edge(i, -0.029), edge(i - 1, -0.029), i < 3 ? GOLD : amber, 1.4, 1, 0.52, 0.62)
      stitch(edge(i - 1, 0.026), edge(i, 0.026), 0.004, shine)
    }
    b.quad(knot(0, 0, 0), knot(s * 0.026, 0, 0), knot(s * 0.078, -0.148, 0.026), knot(s * 0.035, -0.121, 0.03), GOLD)
  }
  pebble(knot, 0, 0, 0.008, 0.026, 0.029, 0.03, amber, 7, shine)

  // A small floating customer leans over the clipped nose. The tapered cape
  // and stamp satchel clear the floor and leave the marked cart path open.
  const K = face(-18.496, 1.413, 5.862, 0.282)
  const look = face(-18.496, 1.413, 5.862, -0.047)
  const Q = (u, y, t = 0) => look(u, y + t * 0.076, t - y * 0.076)
  rings(
    Q,
    [
      [-0.195, 0, 0],
      [-0.16, 0.122, 0.115, '#b03946'],
      [-0.081, 0.179, 0.171, '#ee562a'],
      [0.026, 0.201, 0.194, '#ff8a28'],
      [0.112, 0.16, 0.148, '#ffad38'],
      [0.176, 0.085, 0.071, '#ffe47e'],
      [0.194, 0, 0, '#fff3ad'],
    ],
    12,
  )
  expression(Q, 0.193, 0.184, 0.19, true)
  rings(K, [
    [-0.735, 0, 0],
    [-0.68, 0.175, 0.143, '#583682', -0.049],
    [-0.668, 0.178, 0.144, '#f7954f', -0.048],
    [-0.62, 0.163, 0.133, '#31266a', -0.043],
    [-0.337, 0.103, 0.096, '#32388c'],
    [-0.24, 0.124, 0.109, lapis],
    [-0.197, 0.098, 0.1, '#526ce7'],
    [-0.155, 0.055, 0.056, deep],
  ])
  rings(K, [[-0.302, 0.128, 0.113], [-0.274, 0.133, 0.12, '#1a2258'], [-0.206, 0.127, 0.11, '#5157df'], [-0.177, 0.067, 0.076, '#869eff']])
  pebble(K, 0, -0.241, 0.115, 0.044, 0.041, 0.018, '#ef2552')
  compass(b, offset(K, 0, -0.24, 0.135), 0.034, 0.04, 0.013)
  for (const s of [-1, 1]) {
    const petal = [
      [0.023, 0.166, -0.025, 0],
      [0.103, 0.196, -0.099, 0.039],
      [0.16, 0.149, -0.168, 0.054],
      [0.195, 0.044, -0.208, 0.057],
      [0.209, -0.075, -0.249, 0.035],
      [0.203, -0.102, -0.279, 0.017],
      [0.19, -0.077, -0.299, 0],
    ]
    const P = (i, e) => {
      const [x, y, d, r] = petal[i],
        long = s < 0 ? i * 0.014 : 0
      return K(s * (x + r * e), y + r * e * 0.61 - long, d + long + (e === 0 ? 0.022 : 0))
    }
    for (let j = 1; j < petal.length; j++)
      for (const e of [-1, 1]) {
        b.quad(P(j - 1, e), P(j, e), P(j, 0), P(j - 1, 0), j > 4 ? '#ffeb61' : e > 0 ? '#a869fc' : '#fa9cff', 0.58, 0.89, 1.45, 1.08)
        if (e === 1) stitch(P(j - 1, e), P(j, e), 0.003, CREAM)
      }
    const d = s > 0 ? -0.062 : 0.119,
      wrist = G(-0.287, -0.024, d)
    const elbow = s < 0 ? [-18.586, 1.068, 5.724] : K(0.105, -0.264, 0.111)
    const join = k => elbow.map((v, j) => v * (1 - k) + wrist[j] * k)
    cord(
      [
        [K(s * 0.088, -0.284, 0), 0.059],
        [elbow, 0.066],
        [join(0.64), 0.059],
        [join(0.69), 0.064, '#ffd4cb'],
        [join(0.85), 0.058, '#ffaaca'],
        [wrist, 0.042, peach],
      ],
      '#9372d7',
      7,
    )
    pebble(G, -0.263, -0.009, d, 0.058, 0.042, 0.04, peach, 7, '#ffce58')
    for (let j = -1; j <= 1; j++)
      pebble(G, -0.236 + j * 0.022, 0.018 - j * 0.015, d + j * 0.024, 0.038, 0.02, 0.021, '#ffad35', 6, '#ffd16b')
    // Two bright, tapered flight fins curl up behind the hem.
    cord(
      [
        [K(s * 0.068, -0.663, 0), 0.064],
        [K(s * 0.072, -0.798, -0.026), 0.058],
        [K(s * 0.07, -0.872, -0.103), 0.041, '#724bac'],
        [K(s * 0.083, -0.883, -0.175), 0.023, '#c581ff'],
        [K(s * 0.087, -0.831, -0.212), 0.006, shine],
      ],
      '#372855',
      7,
    )
    stitch(K(s * 0.082, -0.238, 0.065), K(s * 0.097, -0.325, -0.126), 0.012, amber)
  }
  const bag = face(-18.586, 1.022, 5.979, W - 0.136)
  box(...bag(0, 0), 0.212, 0.192, 0.085, '#672051', 0, W - 0.51, 0, true)
  patch(offset(bag, 0, 0, 0.044), 0.107, 0.094, amber)
  patch(offset(bag, 0, 0, 0.046), 0.099, 0.085, PLUM)
  patch(offset(bag, 0, 0, 0.049), 0.068, 0.06, CREAM)
  patch(offset(bag, 0, 0, 0.051), 0.052, 0.046, '#eb3556')
  compass(b, offset(bag, 0, 0, 0.053), 0.052, 0.052, 0.016)
  for (const s of [-1, 1]) for (let j = -3; j <= 3; j++) patch(offset(bag, j * 0.019, s * 0.061, 0.05), 0.006, 0.004, CREAM)

  // Belt ribs stop at the scanner plate. Raised slats give way to glossy
  // rubber at the swivel's foot, and the two original guide rails stay clear.
  for (let j = 0; j < 24; j++) {
    const z = 4.359 + j * 0.066
    if (z > 4.74 && z < 5.16) continue
    const F = (x, t) => [-18.05 + x, 1.214, z + t]
    patch(F, 0.263, 0.03, j % 2 ? '#28243f' : '#242039', 0.63)
    patch((x, t) => F(x, 0.03 + t), 0.265, 0.0015, '#494364')
  }
  // Keep both original cyan displays. The customer has an extra, tipped price
  // reader in a narrow hood wrapped round the west edge of the terminal.
  const S = (u, v, t = 0) => [-18.349 + 0.24 * v - t, 1.485 + v + 0.24 * t, 4.309 - u]
  for (const [w, h, t, c] of [
    [0.179, 0.132, 0, INK],
    [0.165, 0.117, 0.007, '#7c648b'],
    [0.153, 0.107, 0.01, deep],
    [0.14, 0.092, 0.012, GOLD],
  ]) {
    patch(offset(S, 0, 0, t), w, h, c)
  }
  for (const e of [-1, 1]) {
    b.quad(S(-0.179, e * 0.132), S(0.179, e * 0.132), S(0.164, e * 0.12, -0.108), S(-0.164, e * 0.12, -0.108), INK, 0.87, 1.25, 0.62, 0.54)
    b.quad(S(e * 0.179, -0.132), S(e * 0.179, 0.132), S(e * 0.164, 0.12, -0.108), S(e * 0.164, -0.12, -0.108), PLUM, 0.51, 1.07, 0.88, 0.42)
    compass(b, offset(S, e * 0.135, 0.079, 0.017), 0.016, 0.019, 0.007)
  }
  print(offset(S, 0, 0, 0.014), 0.135, 0.088, 0, 0, 144, 82)
  pebble(S, 0, 0.115, 0.019, 0.029, 0.009, 0.009, '#54ff86', 6)
  // Curled paper receipt and a brass bezel over the west-facing secondary slot.
  box(-18.304, 1.285, 4.311, 0.139, 0.144, 0.195, deep)
  box(-18.36, 1.302, 4.311, 0.036, 0.089, 0.169, amber, 0, 0, 0, true)
  box(-18.378, 1.326, 4.311, 0.008, 0.021, 0.137, INK)
  const paper = [[0.379, 1.33], [0.392, 1.339], [0.406, 1.324], [0.412, 1.286], [0.413, 1.24]]
  for (let i = 1; i < paper.length; i++) {
    const p = (j, s) => [-18 - paper[j][0], paper[j][1], 4.311 + s * 0.059]
    b.quad(p(i - 1, -1), p(i - 1, 1), p(i, 1), p(i, -1), CREAM, 0.92, 1, 1.13, 1.08)
  }
  for (let i = 0; i < 3; i++) patch(face(-18.415, 1.25 + i * 0.011, 4.311, W), i === 1 ? 0.029 : 0.046, 0.0025, bronze)
  compass(b, face(-18.414, 1.299, 4.311, W), 0.024, 0.018, 0.004)
  // Ruby scan window and two struck tokens in a shallow copper dish.
  const scan = face(-18.164, 1.335, 4.732, W + 0.185)
  box(...scan(0, 0, -0.042), 0.136, 0.221, 0.108, '#9a1544', 0, W + 0.185, 0, true)
  for (const [w, h, d, c] of [[0.067, 0.075, 0.015, '#ff624e'], [0.061, 0.069, 0.017, '#380f2e'], [0.052, 0.059, 0.02, '#d71939']])
    patch(offset(scan, 0, 0.025, d), w, h, c)
  b.tri(scan(-0.051, -0.033, 0.022), scan(0.051, -0.033, 0.022), scan(0.011, 0.07, 0.022), '#ff91a2', 1.31, 0.98, 0.03)
  patch(offset(scan, 0, -0.009, 0.025), 0.051, 0.004, '#fff7ed')
  patch(offset(scan, 0, -0.07, 0.02), 0.019, 0.012, GOLD)
  const dish = (h, x, z) => [-18.289 + x, 1.218 + h, 4.555 + z]
  cap(dish, [[0, 0.075], [0.018, 0.09, amber], [0.027, 0.087, shine], [0.026, 0.079, CREAM], [0.008, 0.065, bronze], [0.008, 0, PLUM]], 10)
  for (const e of [-1, 1]) {
    const coin = (h, x, z) => dish(0.011 + e * 0.005 + h + x * 0.113, x + e * 0.027, z + e * 0.014)
    cap(coin, [[0, 0.034], [0.011, 0.034, GOLD], [0.011, 0, e === 1 ? '#e44082' : '#9050e1']], 8)
    compass(b, (x, z, t) => coin(0.012 + t, x, z), 0.027, 0.027, 0.005)
  }

  // Share the swivel joints, miniatures, facial details and the existing
  // label sheet with the clerks at the west end of this bank.
  const kit = {patch, offset, rings, pebble, cord, stitch, expression, print}
  for (let k = 0; k < 4; k++) {
    const x = -32.45 + k * 2.4
    dispatchClerk(b, x, k, kit)
  }
  labels.finish({map: texture})
}
