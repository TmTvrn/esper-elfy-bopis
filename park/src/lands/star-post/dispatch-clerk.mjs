// The dispatch clerks of Star Post and the small goods beside them.
import {face, amber, shine, GOLD, compass, PI, bronze, CREAM, teal, INK, turn} from './star-post-shapes.mjs'
import {cos, sin} from '../../core/scene-context.mjs'

// Small postal automata on belt-mounted swivel bases. The north-facing
// side of each mast stays clear of the terminal behind it. At five, the
// receipt points toward the parcel carrier in visitors.mjs (-25, 8).
export function dispatchClerk(b, x, k, {patch, offset, rings, pebble, cord, stitch, expression}) {
  const navy = '#0d2852',
    azure = '#175680',
    ice = '#bafff4',
    rose = '#fb3583'
  const [skin, light, low, fin, edge] = [
    ['#68e3dc', ice, '#219797', rose, '#ff8047'],
    ['#ffda32', '#fff4a1', '#ed8133', '#8b41cb', '#ff74e8'],
    ['#9a97fb', '#dedcff', '#5857ba', '#4b64bf', '#93b7ff'],
    ['#ff644f', '#ffbe7a', '#d33362', '#aa226b', '#ffa473'],
  ][k]
  const r = [0.237, 0.243, 0.277, 0.222][k],
    h = [1.831, 1.88, 1.856, 1.807][k]
  const body = face(x + [0.165, -0.065, 0.023, 0.04][k], 0, 5.753, [-3.28, -2.62, -3.02, -2.37][k])
  const tilt = [-0.155, 0.145, -0.064, 0.202][k],
    dip = [0.23, 0.065, 0.135, 0.21][k]
  const H = (u, v, t = 0) => body(u * cos(tilt) - v * sin(tilt), h + u * sin(tilt) + v * cos(tilt) - dip * t, t + v * dip)
  rings(
    body,
    [
      [1.211, 0.123, 0.131],
      [1.251, 0.144, 0.14, amber],
      [1.276, 0.136, 0.128, shine],
      [1.315, 0.133, 0.12, navy],
      [h - 0.311, r, 0.137, azure],
      [h - 0.275, r * 0.98, 0.139, navy],
      [h - 0.225, 0.122, 0.103, azure],
      [h - 0.197, 0.112, 0.112, GOLD],
    ],
    8,
  )
  rings(
    H,
    [
      [-0.226, 0, 0],
      [-0.175, 0.161, 0.153, low],
      [-0.096, r * 0.944, 0.201, skin],
      [0.042, r, 0.212, skin],
      [0.144, r * 0.8, 0.185, light],
      [0.186, 0, 0, light],
    ],
    12,
  )
  expression(H, r, 0.207, 0.211)
  const hat = (u, v, d = 0) => H(u, v + 0.157 - 0.1 * u, d - 0.022)
  rings(
    hat,
    [
      [-0.031, 0, 0],
      [-0.027, 0.235, 0.208, navy, 0.066],
      [-0.01, 0.235, 0.21, shine, 0.065],
      [0, 0.195, 0.187, navy],
      [0.022, 0.202, 0.183, GOLD],
      [0.113, 0.245, 0.199, azure, -0.036],
      [0.124, 0.236, 0.189, '#72bcd2', -0.035],
      [0.124, 0, 0, navy],
    ],
    10,
  )
  compass(b, offset(hat, 0, 0.071, 0.18), 0.061, 0.064, 0.021)
  for (const s of [-1, 1]) {
    const flap = body(s * 0.135, h - 0.252, 0.111)
    b.tri(flap, body(s * 0.169, h - 0.306, 0.116), body(0, h - 0.453, 0.158), GOLD, 1.41, 0.63, 1.23)
    b.tri(flap, body(s * 0.047, h - 0.285, 0.12), body(0, h - 0.439, 0.161), azure)
    const fan = (i, d = 0) =>
      H(s * (r * 0.8 + 0.163 * sin(0.64 + i * 0.47)), 0.006 + (i - 1.45) * [0.103, 0.083, 0.032, 0.09][k], -0.087 - 0.02 * (i % 2) + d)
    for (let j = 0; j < 4; j++) {
      const root = H(s * 0.16, -0.049, 0.012),
        tip = fan(j + 0.5, 0.054)
      b.tri(root, fan(j), tip, j % 2 ? fin : edge, 0.46, 0.81, 1.36)
      b.tri(root, tip, fan(j + 1), fin, 0.54, 1.51, 1)
      stitch(fan(j), tip, 0.005, shine)
    }
    if (k === 2) {
      const feeler = Array.from({length: 10}, (_, j) => {
        const a = j * 0.59,
          r = 0.12 - 0.007 * j
        return [H(s * (0.22 + r * sin(a)), 0.252 - r * cos(a), -0.037 + j * 0.019), 0.017 - j * 0.0009]
      })
      cord(feeler, '#ff8841', 5)
      pebble(H, s * 0.175, 0.231, 0.132, 0.034, 0.036, 0.032, GOLD, 5)
    }
    if (k === 3) {
      const lens = Array.from({length: 13}, (_, j) => [
        H(0.094 * s + 0.091 * cos((j * PI) / 6), 0.087 * sin((j * PI) / 6), 0.234 - s * 0.026 * cos((j * PI) / 6)),
        0.011,
      ])
      cord(lens, shine, 4)
      stitch(H(s * 0.181, 0, 0.208), H(s * 0.231, 0.006, 0.022), 0.01, GOLD)
    }
    const hand = body(
      ...[
        [[-0.178, 1.39, 0.251], [0.087, 1.568, 0.235]],
        [[-0.25, 1.305, 0.194], [0.243, 1.503, 0.275]],
        [[-0.186, 1.335, 0.141], [0.191, 1.515, 0.352]],
        [[-0.142, 1.439, 0.242], [0.149, 1.452, 0.223]],
      ][k][s > 0 ? 1 : 0],
    )
    const elbow = body(0.246 * s, h - 0.484, 0.058)
    const m = f => elbow.map((v, j) => v + (hand[j] - v) * f)
    cord(
      [
        [body(0.158 * s, h - 0.31, 0.034), 0.083],
        [elbow, 0.076],
        [m(0.52), 0.067, azure],
        [m(0.61), 0.071, shine],
        [m(0.8), 0.067, GOLD],
        [hand, 0.047, skin],
      ],
      navy,
      6,
    )
    const origin = body(0, 0),
      grip = (u, v, d = 0) => body(u, v, d).map((t, j) => t - origin[j] + hand[j])
    pebble(grip, 0, 0, 0, 0.057, 0.05, 0.052, skin, 6, light)
    for (let i = 0; i < 3; i++) pebble(grip, -s * 0.023, 0.032 - i * 0.03, 0.038, 0.047, 0.018, 0.022, skin, 5, light)
  }
  if (!k) {
    // The clerk is stamping the folded top before the bag comes off the belt.
    const bag = offset(body, -0.048, 1.219, 0.227)
    for (const s of [-1, 1]) {
      b.quad(
        bag(-0.139, 0, s * 0.116),
        bag(0.139, 0, s * 0.116),
        bag(0.124, 0.261, s * 0.031),
        bag(-0.124, 0.261, s * 0.031),
        '#ffbd80',
        0.61,
        0.89,
        1.34,
        1.15,
      )
      b.quad(bag(s * 0.139, 0, -0.116), bag(s * 0.139, 0, 0.116), bag(s * 0.124, 0.261, 0.031), bag(s * 0.124, 0.261, -0.031), '#b45f3a')
    }
    compass(b, (u, v, t) => bag(u, 0.121 + v, 0.082 - v * 0.322 + t), 0.09, 0.097, 0.014)
    rings(
      offset(body, 0.044, 1.475, 0.254),
      [
        [0, 0.081],
        [0.021, 0.087, bronze],
        [0.039, 0.08, GOLD],
        [0.054, 0.029, bronze],
        [0.118, 0.023, bronze],
        [0.136, 0.05, amber],
        [0.143, 0, shine],
      ].map(([y, r, c]) => [y, r, r, c]),
      8,
    )
  } else if (k === 1) {
    const reader = (u, v, t = 0) => body(0.233 + u, 1.595 + v - 0.19 * t, 0.303 + t + 0.19 * v)
    rings(
      reader,
      [[-0.118, 0.041, 0.04], [0, 0.044, 0.039, navy], [0.024, 0.092, 0.071, rose], [0.081, 0.091, 0.077, navy], [0.112, 0, 0, azure]],
      6,
    )
    patch(offset(reader, 0, 0.056, 0.078), 0.073, 0.038, bronze)
    patch(offset(reader, 0, 0.056, 0.08), 0.06, 0.024, '#ff255f')
    patch(offset(reader, 0, 0.056, 0.083), 0.056, 0.006, CREAM)
  } else if (k === 2) {
    const path = [[0.327, 1.535], [0.393, 1.598], [0.462, 1.609], [0.518, 1.576], [0.558, 1.469], [0.546, 1.39]]
    const p = (j, s) => body(0.19 + s * 0.073, path[j][1], path[j][0])
    for (let i = 1; i < path.length; i++) b.quad(p(i - 1, -1), p(i - 1, 1), p(i, 1), p(i, -1), CREAM, 0.72, 0.92, 1.18, 1.12)
    for (let i = 0; i < 4; i++) patch(offset(body, 0.19, 1.466 + 0.023 * i, 0.564 - 0.008 * i), i % 2 ? 0.05 : 0.032, 0.005, bronze)
  } else {
    rings(body, [[1.218, 0.104, 0.084, teal, 0.245], [1.374, 0.147, 0.122, '#ed7c49', 0.245], [1.392, 0.15, 0.123, shine, 0.245]], 6)
    pebble(body, 0, 1.451, 0.23, 0.111, 0.125, 0.115, '#1669ce', 8, '#58caff')
    for (const s of [-1, 1]) {
      pebble(body, s * 0.046, 1.477, 0.328, 0.021, 0.026, 0.017, INK)
      pebble(body, s * 0.081, 1.553, 0.241, 0.023, 0.062, 0.034, '#6ab8fd', 5, ice)
    }
  }
  // Shallow dish with two tokens, slatted conveyor and raised ruby scan plate.
  const axis = (t, u, v) => [x - 0.146 + u, t, 4.993 + v]
  turn(b, axis, [[1.216, 0.071], [1.235, 0.092, amber], [1.244, 0.089, shine], [1.223, 0, bronze]], 9)
  for (const s of [-1, 1])
    turn(
      b,
      (t, u, v) => axis(t, u + 0.025 * s, v),
      [[1.235, 0.03], [1.24, 0.031, GOLD], [1.244, 0, s > 0 ? rose : shine]],
      6,
    )
  for (let i = 0; i < 10; i++) {
    const z = 5.19 + i * 0.077
    patch((u, v) => [x + u, 1.215, z + v], 0.267, 0.036, i % 2 ? '#333355' : '#191633')
  }
  for (const [y, w, d, c] of [[1.233, 0.106, 0.176, INK], [1.234, 0.092, 0.157, '#a01243'], [1.236, 0.092, 0.009, '#ff8590']])
    patch((u, v) => [x + 0.067 + u, y, 4.966 + v], w, d, c)
}

// Small useful things on a till front, one kind to a bay: batteries, cards, stamps, wrap, pins. No food at the tills.
export function sundry(b, F, kind, seed) {
  const brick = (u, v, w, h, d, c, z = 0) => {
    const p = (s, t, e) => F(u + (s * w) / 2, v + (t * h) / 2, z + e * d)
    b.quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), c, 0.8, 0.95, 1.2, 1.1)
    b.quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, 0), p(-1, 1, 0), c, 1.3)
    for (const s of [-1, 1]) b.quad(p(s, -1, 1), p(s, -1, 0), p(s, 1, 0), p(s, 1, 1), c, 0.6)
  }
  const gem = (u, v, z, r, c) => {
    const p = k => F(u + r * sin((k * PI) / 2), v + r * cos((k * PI) / 2), z)
    for (let k = 0; k < 4; k++) b.tri(p(k), p(k + 1), F(u, v, z + r * 0.45), c, 0.7 + 0.2 * k)
  }
  const hue = j => ['#ff5c8a', '#2fd6c4', '#ffcf3a', '#7a5cff', '#ff8a3a', '#4aa8ff'][(j + seed) % 6]
  if (kind === 0)
    for (let j = 0; j < 6; j++) {
      const u = ((j % 3) - 1) * 0.145,
        v = j < 3 ? 0.12 : 0.35
      brick(u, v, 0.122, 0.19, 0.008, '#1a2140')
      brick(u, v + 0.065, 0.122, 0.05, 0.012, hue(j))
      for (const s of [-1, 1]) {
        brick(u + s * 0.026, v - 0.028, 0.034, 0.11, 0.03, s < 0 ? '#ffb53a' : '#2fd6c4')
        brick(u + s * 0.026, v + 0.032, 0.018, 0.012, 0.024, '#ffe9b0')
      }
    }
  if (kind === 1)
    for (let j = 0; j < 6; j++) {
      const u = ((j % 3) - 1) * 0.145,
        v = j < 3 ? 0.115 : 0.35
      brick(u, v, 0.125, 0.18, 0.018, j % 2 ? '#fff2d8' : hue(j))
      gem(u, v + 0.02, 0.019, 0.042, j % 2 ? hue(j) : '#fff2d8')
      brick(u, v - 0.055, 0.07, 0.012, 0.021, '#c78a35')
    }
  if (kind === 2)
    for (let j = 0; j < 12; j++) {
      const u = ((j % 4) - 1.5) * 0.11,
        v = 0.09 + Math.floor(j / 4) * 0.15
      brick(u, v, 0.09, 0.115, 0.012, '#fff4dc')
      brick(u, v, 0.066, 0.09, 0.016, hue(j))
      gem(u, v, 0.017, 0.026, '#fff4dc')
    }
  if (kind === 3)
    for (let j = 0; j < 7; j++) {
      const u = (j - 3) * 0.062
      brick(u, 0.235, 0.05, 0.43, 0.05, hue(j))
      for (let k = 0; k < 4; k++) brick(u, 0.08 + k * 0.105, 0.051, 0.022, 0.052, k % 2 ? '#fff2d8' : '#ffcf6b')
    }
  if (kind === 4)
    for (let j = 0; j < 6; j++) {
      const u = ((j % 3) - 1) * 0.145,
        v = j < 3 ? 0.12 : 0.35
      brick(u, v, 0.122, 0.17, 0.008, '#f6ecff')
      gem(u, v - 0.012, 0.01, 0.044, hue(j))
      gem(u, v + 0.058, 0.01, 0.012, '#ffcf6b')
    }
}
