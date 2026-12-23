// The families, commuters, travellers and luggage in the guest lot.
import {bronze, sides, gold, cream, tau, shift, dark, ink, violet, steel, pewter, gun, rig} from './guest-car-models.mjs'
import {cos, sin} from '../core/scene-context.mjs'

function suitcase(f, x, y, z, s = 1) {
  const {hull, rod, line, jewel} = f,
    P = (u, h, d) => [x + u * s, y + h * s, z + d * s]
  hull([
    [y, x, 0.184 * s, 0.334 * s, '#8d2040', z],
    [y + 0.049 * s, x, 0.222 * s, 0.372 * s, '#d6454d', z],
    [y + 0.394 * s, x, 0.222 * s, 0.372 * s, '#ff7652', z],
    [y + 0.448 * s, x, 0.166 * s, 0.322 * s, '#ffb280', z],
  ])
  line([P(0, 0.435, -0.125), P(0, 0.538, -0.102), P(0, 0.538, 0.102), P(0, 0.435, 0.125)], 0.023 * s, bronze, 5)
  for (const t of sides) {
    // Leather luggage straps + golden buckles + chamfered brass corner bumpers.
    line(
      [P(-0.194, 0.026, t * 0.236), P(-0.182, 0.448, t * 0.236), P(0.182, 0.448, t * 0.236), P(0.218, 0.032, t * 0.236)],
      0.02 * s,
      '#7e2436',
      4,
    )
    jewel(P(0.212, 0.22, t * 0.236), 0.022 * s, 0.034 * s, 0.028 * s, gold, cream, 4)
    jewel(P(0, 0.325, t * 0.374), 0.044 * s, 0.072 * s, 0.024 * s, gold, cream, 5)
    for (const h of [0.06, 0.41]) jewel(P(0.19, h, t * 0.34), 0.034 * s, 0.038 * s, 0.038 * s, bronze, gold, 4)
  }
  // Blue-and-gold wheel-and-star luggage medallion.
  jewel(P(0.224, 0.278, 0), 0.022 * s, 0.116 * s, 0.112 * s, '#195e82', '#3792d6', 8)
  jewel(P(0.236, 0.278, 0), 0.016 * s, 0.084 * s, 0.082 * s, gold, cream, 8)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      len = (i % 2 ? 0.068 : 0.104) * s
    rod(P(0.246, 0.278, 0), P(0.246, 0.278 + len * cos(a), len * sin(a)), 0.024 * s, i % 2 ? gold : cream, 0.002 * s, 4)
  }
}

// Fin tips, cheek spots and the little forehead gem run in the family.
function traveller(f, p, s, a, magenta = false, joy = false) {
  const {turn, jewel, rod, line} = f,
    sea = magenta ? '#dc489c' : '#38dcd0',
    mint = magenta ? '#ff9ce4' : '#a6fff3',
    deep = magenta ? '#8a2368' : '#20788c'
  const P = (u, y, v) => shift(p, (u * cos(a) + v * sin(a)) * s, y * s, (u * sin(a) - v * cos(a)) * s)
  turn(
    p,
    [
      [-0.268, 0, deep],
      [-0.212, 0.192, sea],
      [-0.069, 0.298, sea],
      [0.092, 0.268, mint],
      [0.234, 0.152, mint],
      [0.252, 0, '#e8fffb'],
    ].map(([h, r, c]) => [h * s, r * s, c]),
    10,
  )
  for (const t of sides) {
    const q = P(0.244, -0.028, t * 0.126)
    turn(q, [[-0.098 * s, 0, dark], [0, 0.08 * s, ink], [0.088 * s, 0, '#2b1236']], 8)
    // Bright double specular catchlights for lively GameCube character eyes.
    jewel(P(0.306, 0.008, t * 0.122), 0.021 * s, 0.024 * s, 0.023 * s, '#ffffff', '#ffffff', 5)
    jewel(P(0.296, -0.042, t * 0.148), 0.011 * s, 0.012 * s, 0.012 * s, '#aef8ff', '#ffffff', 4)
    jewel(P(0.211, -0.112, t * 0.174), 0.028 * s, 0.022 * s, 0.026 * s, '#ff8d96', '#ffc4ca', 5)
  }
  jewel(P(0.256, 0.108, 0), 0.032 * s, 0.032 * s, 0.032 * s, deep, '#7efaf0', 5)
  for (const i of [-1, 0, 1]) {
    const b = P(-0.055, 0.136 - 0.048 * Math.abs(i), i * 0.146),
      q = P(-0.242, 0.406 - 0.138 * Math.abs(i), i * 0.314),
      r = P(-0.382, 0.494 - 0.152 * Math.abs(i), i * 0.38)
    rod(b, q, 0.11 * s, sea, 0.076 * s, 7)
    rod(q, r, 0.076 * s, '#ff7f24', 0.008 * s, 7)
    jewel(q, 0.052 * s, 0.052 * s, 0.052 * s, '#ffa93a', '#ffe58f', 5)
  }
  if (joy) {
    jewel(P(0.236, -0.156, 0), 0.032 * s, 0.048 * s, 0.056 * s, '#2b0d24', '#59183e', 6)
    jewel(P(0.246, -0.174, 0), 0.018 * s, 0.022 * s, 0.034 * s, '#ff7688', '#ffb2ba', 5)
  }
  line([P(0.239, -0.134, -0.064), P(0.22, -0.174, 0), P(0.239, -0.134, 0.064)], 0.013 * s, dark, 4)
}

export function family(f) {
  const {rod, line, hull, jewel, turn, pool} = f
  const robe = '#75225e',
    silk = '#c94c8a',
    mint = '#42e0d2'
  // Parent leans into the back tray. The outside hand holds the latch and the other takes the handle.
  pool(-2.238, -0.941, 0.44, 0.38, dark, '#50425a')
  for (const t of sides) {
    rod([-2.199, 0.155, -0.94 + t * 0.157], [-2.18, 0.901, -0.94 + t * 0.14], 0.096, violet, 0.125)
    jewel([-2.137, 0.173, -0.94 + t * 0.157], 0.189, 0.108, 0.125, dark, robe)
  }
  // Cropped plum travel mantle with gold hem, flared collar, golden clasp and leather satchel.
  hull([
    [0.618, -2.225, 0.29, 0.308, '#391536', -0.941],
    [0.68, -2.22, 0.298, 0.314, gold, -0.941],
    [1.158, -2.191, 0.208, 0.216, robe, -0.944],
    [1.527, -2.129, 0.226, 0.24, silk, -0.941],
  ])
  hull([
    [1.378, -2.124, 0.272, 0.334, robe, -0.942],
    [1.42, -2.122, 0.278, 0.34, gold, -0.942],
    [1.628, -2.112, 0.178, 0.194, '#c24476', -0.94],
  ])
  jewel([-1.955, 1.53, -0.94], 0.042, 0.058, 0.052, gold, cream, 6)
  line([[-2.299, 0.967, -1.172], [-2.014, 1.193, -1.131], [-1.887, 1.403, -1.099], [-1.916, 1.57, -0.942]], 0.031, gold)
  hull([
    [0.786, -2.297, 0.16, 0.096, '#8d421e', -1.215],
    [1.032, -2.297, 0.165, 0.102, '#de9634', -1.215],
    [1.088, -2.297, 0.152, 0.094, '#ffcf60', -1.215],
  ])
  jewel([-2.297, 0.955, -1.318], 0.032, 0.038, 0.02, gold, cream, 5)
  traveller(f, [-2.043, 1.847, -0.944], 1.06, -0.35)
  suitcase(f, -1.517, 1.205, -0.641)
  for (const t of sides) {
    const elbow = t < 0 ? [-1.959, 1.217, -1.209] : [-1.915, 1.626, -0.568]
    const hand = t < 0 ? [-1.517, 1.542, -1.021] : [-1.517, 1.745, -0.641]
    rod([-2.136, 1.45, -0.942 + t * 0.197], elbow, 0.13, robe, 0.116)
    rod(elbow, hand, 0.116, silk, 0.064)
    // Gold sleeve cuff + sculpted turquoise scout hand.
    rod(
      shift(hand, (elbow[0] - hand[0]) * 0.2, (elbow[1] - hand[1]) * 0.2, (elbow[2] - hand[2]) * 0.2),
      shift(hand, (elbow[0] - hand[0]) * 0.08, (elbow[1] - hand[1]) * 0.08, (elbow[2] - hand[2]) * 0.08),
      0.074,
      gold,
      0.072,
      6,
    )
    jewel(hand, 0.092, 0.076, 0.078, mint, '#b4fff4')
    const a = t < 0 ? -1.033 : 0.696
    line([[-1.626, 1.198, a], [-1.626, 1.394, a], [-1.049, 1.394, a], [-1.049, 1.198, a]], 0.023, '#b6c8e0', 5)
    for (const x of [-1.626, -1.049]) rod([x, 1.198, a], [x, 1.198, 0.53 * t], 0.022, steel)
    rod([-1.346, 1.199, a], [-1.346, 1.394, a], 0.019, steel)
  }
  // Complete rear tailgate chrome gallery rail + slatted deck bars enclosing the cargo tray.
  line([[-1.626, 1.394, -1.033], [-1.626, 1.394, 0.696]], 0.022, '#b6c8e0', 5)
  line([[-1.626, 1.296, -1.033], [-1.626, 1.296, 0.696]], 0.016, steel, 4)
  for (const z of [-0.52, 0, 0.38]) rod([-1.626, 1.198, z], [-1.626, 1.394, z], 0.018, steel, 0.018, 4)
  // Child is buckled in the raised outboard seat, playing joyfully with a palm-sized Scout.
  hull([
    [1.252, -0.45, 0.222, 0.18, violet, -0.364],
    [1.566, -0.47, 0.146, 0.146, silk, -0.364],
    [1.592, -0.47, 0.132, 0.132, gold, -0.364],
  ])
  for (const t of sides) {
    line([[-0.471, 1.558, -0.364 + t * 0.119], [-0.319, 1.418, -0.364 + t * 0.061], [-0.265, 1.341, -0.364 + t * 0.137]], 0.031, robe)
    rod([-0.438, 1.477, -0.364 + t * 0.156], [-0.321, 1.431, -0.537 + t * 0.123], 0.059, silk, 0.056)
    jewel([-0.285, 1.478, -0.555 + t * 0.116], 0.055, 0.058, 0.044, mint, '#b4fff4')
  }
  traveller(f, [-0.438, 1.741, -0.344], 0.734, -1.394, false, true)
  // Miniature matching graphite-and-gold VEYR Scout held in the child's hands.
  hull([[1.424, -0.248, 0.118, 0.122, ink, -0.542], [1.528, -0.241, 0.13, 0.134, pewter, -0.542]])
  for (const t of sides) {
    turn(
      [-0.193 + t * 0.062, 1.491, -0.674],
      [[0, 0.06, gun], [-0.018, 0.048, gold], [-0.025, 0.034, cream], [-0.03, 0.024, ink], [-0.036, 0, dark]],
      8,
      2,
    )
    jewel([-0.219 + t * 0.118, 1.422, -0.609], 0.046, 0.024, 0.038, gold, gun)
  }
  line([[-0.249, 1.534, -0.705], [-0.245, 1.584, -0.556], [-0.117, 1.584, -0.556], [-0.117, 1.522, -0.606]], 0.011, '#b8d0ec', 4)
  line([[-0.246, 1.448, -0.7], [-0.193, 1.422, -0.7], [-0.14, 1.448, -0.7]], 0.011, gold, 4)
}

// Far-row storytelling vignette: a magenta alien traveler lifts a star-marked saffron bag into a hovering brass basket behind G09.
export function farTraveler(art) {
  const f = rig(art, -40.25, -34.35, Math.PI * 0.22, 1)
  const {rod, line, hull, jewel, turn, pool} = f
  pool(0, 0, 0.38, 0.34, dark, '#50425a')
  for (const t of sides) rod([0, 0.14, t * 0.11], [0, 0.78, t * 0.1], 0.075, '#4a1f58', 0.095, 5)
  hull([[0.58, 0, 0.22, 0.24, '#5c2068'], [1.06, 0, 0.18, 0.19, '#a83b84'], [1.36, 0, 0.19, 0.2, '#df6cb2']])
  traveller(f, [0.04, 1.62, 0], 0.86, 0.26, true, true)
  // Raised arms holding a bright saffron souvenir bag with a golden star over a brass hover basket.
  for (const t of sides) {
    const hand = [0.34, 1.38, t * 0.18]
    rod([0, 1.28, t * 0.18], [0.18, 1.22, t * 0.24], 0.082, '#a83b84', 0.068, 5)
    rod([0.18, 1.22, t * 0.24], hand, 0.068, '#df6cb2', 0.048, 5)
    jewel(hand, 0.062, 0.054, 0.054, '#f074bc', '#ffb8e8', 5)
  }
  hull([[1.12, 0.38, 0.12, 0.19, '#c86d1c'], [1.46, 0.38, 0.13, 0.21, '#ffbe3b'], [1.5, 0.38, 0.11, 0.19, '#ffe68a']])
  line([[0.38, 1.48, -0.09], [0.38, 1.58, -0.07], [0.38, 1.58, 0.07], [0.38, 1.48, 0.09]], 0.014, bronze, 4)
  jewel([0.51, 1.31, 0], 0.014, 0.065, 0.065, cream, '#ffffff', 4)
  // Hovering brass parcel basket beside the traveler, clear of G09 and G10.
  const bp = [0.56, 0.78, -0.32]
  pool(bp[0], bp[2], 0.32, 0.32, '#4cf2df', '#4b3a5c', 0.072)
  turn(
    bp,
    [
      [-0.18, 0, '#4cf2df'],
      [-0.14, 0.18, bronze],
      [0.18, 0.27, '#b0692c'],
      [0.24, 0.3, gold],
      [0.24, 0.23, '#5c2d1e'],
      [0.04, 0, '#2b161c'],
    ],
    8,
  )
}

// Three distinct commuters between the Scouts. A cut-glass blister, a divided coupe and an open goods hauler.
export function commuter(f, id) {
  const {hull, turn, pool, rod, jewel, line, face, tri} = f
  const pod = id === 6,
    truck = id === 9
  const base = pod ? '#963c12' : truck ? '#541d55' : '#2e1336'
  const paint = pod ? '#f69312' : truck ? '#a84a84' : '#682f56',
    lip = pod ? '#ffe24c' : truck ? '#f088ac' : '#ffd2c2'
  pool(0, 0, 2.16, 1.2, dark, '#4b456b')
  hull(
    [
      [0.181, -0.072, 1.453, 0.765, base],
      [0.8, -0.04, 2.148, 1.236, paint],
      [1.047, -0.154, 1.78, 1.148, lip],
      [1.14, -0.209, 1.428, 0.89, paint],
    ],
    0.45,
  )
  for (const t of sides) {
    for (const x of [-1, 1])
      turn([x, 0.282, t * 0.67], [[-0.1, 0, cream], [-0.042, 0.362, pod ? '#6bfce8' : '#ff9869'], [0.081, 0.392, dark]], 8)
    const p = (x, y, z) => [x, y, z * t]
    // Chamfered dark vent housing + glowing segmented intake cells (turquoise on pod, fiery amber on coupe/truck).
    face(p(2.126, 0.794, 0.038), p(2.128, 0.794, 0.6), p(1.936, 0.984, 0.548), p(1.936, 0.984, 0.19), dark, base)
    if (pod) {
      for (let k = 0; k < 3; k++) {
        const z0 = 0.155 + k * 0.125,
          z1 = z0 + 0.102
        face(p(2.114, 0.834, z0), p(2.114, 0.834, z1), p(2.02, 0.922, z1 - 0.015), p(2.02, 0.922, z0 + 0.01), '#0cd8cc', '#c4fff8')
      }
      // Crisp golden-amber faceted hull ribs dividing the folded prow.
      line([p(2.14, 0.808, 0), p(1.77, 1.052, 0.56), p(1.24, 1.14, 0.74)], 0.016, '#fff196', 4)
      line([p(2.14, 0.804, 0), p(1.44, 0.18, 0.48)], 0.016, '#7a2c0c', 4)
      line([p(1.13, 0.808, 1.236), p(0.96, 1.05, 1.15), p(0.84, 1.14, 0.89)], 0.015, '#ffda42', 4)
    } else {
      face(p(2.112, 0.834, 0.14), p(2.112, 0.834, 0.54), p(2.018, 0.92, 0.48), p(2.018, 0.92, 0.2), '#ff5838', '#ffe89a')
    }
    line([p(2.11, 0.809, 0.094), p(2.11, 0.809, 0.664), p(1.134, 0.809, 1.236), p(-1.214, 0.809, 1.236)], 0.017, lip, 4)
    line([p(-2.196, 0.767, 0.146), p(-2.196, 0.767, 0.61)], 0.04, '#ff7673')
  }
  if (truck) {
    line(
      [
        [-0.502, 1.134, -0.821],
        [-0.767, 2.04, -0.551],
        [-0.767, 2.126, -0.408],
        [-0.767, 2.126, 0.408],
        [-0.767, 2.04, 0.551],
        [-0.502, 1.134, 0.821],
      ],
      0.074,
      '#7cfcd0',
      6,
    )
    suitcase(f, 0.057, 1.135, 0, 1.051)
    suitcase(f, 0.083, 1.603, -0.035, 0.819)
    hull([[1.06, 0.965, 0.324, 0.841, gun], [1.355, 0.817, 0.324, 0.712, '#5e8cd4']])
    return
  }
  // Geodesic faceted cut-glass canopy blister with alternating sapphire, indigo and sunlit cloud reflections.
  const N = 14,
    dc = [-0.159, 1.217, 0]
  const tiers = [[-0.11, 1.394, 0.914], [0.136, 1.216, 0.846], [0.354, 0.874, 0.696], [0.484, 0.484, 0.338], [0.532, 0, 0]]
  const ringPts = tiers.map(([h, rx, rz]) =>
    Array.from({length: rx ? N : 1}, (_, i) => {
      const a = (i * tau) / N
      return shift(dc, cos(a) * rx, h, sin(a) * rz)
    }),
  )
  const glassPal = pod
    ? [
        ['#10193a', '#1a2c62', '#284488'],
        ['#182a5c', '#2d5096', '#4c78bf'],
        ['#2b4a8c', '#5a88cf', '#9dcbf5'],
        ['#70a2e0', '#f2c29c', '#fff0d6'],
      ]
    : [
        ['#18122b', '#2a1e48', '#3c2e66'],
        ['#241c42', '#3b356b', '#585694'],
        ['#3e3c72', '#6f74ad', '#a6b4db'],
        ['#7d89bf', '#e3b8bc', '#fae6dd'],
      ]
  for (let j = 1; j < ringPts.length; j++) {
    const P = ringPts[j - 1],
      Q = ringPts[j],
      pal = glassPal[j - 1]
    for (let i = 0; i < N; i++) {
      const h = (i + 1) % N,
        hi = (i + j) % 3,
        glint = j >= 2 && (i === 1 || i === 2 || i === 12 || i === 13)
      const cA = glint ? '#9cd0fa' : pal[hi],
        cB = glint ? (i % 2 ? '#ffdfba' : '#c8e8ff') : pal[(hi + 1) % 3],
        cC = pal[(hi + 2) % 3]
      if (Q.length > 1) {
        tri(P[i], P[h], Q[h], cA, cB, cC)
        tri(P[i], Q[h], Q[i], cC, cB, cA)
      } else {
        tri(P[i], P[h], Q[0], cA, cB, '#fff1dc')
      }
    }
  }
  // Golden base collar trim and dorsal split ridge (crisp ivory spine on G08 coupe, slim gold seam on G06 pod).
  line(ringPts[0].concat([ringPts[0][0]]), pod ? 0.015 : 0.012, pod ? gold : '#8a5078', 4)
  for (const t of sides) {
    const q = (x, y, z) => [x, y, t * z]
    if (t < 0)
      line(
        [
          q(1.24, 1.11, 0),
          q(1.055, 1.356, 0),
          q(0.715, 1.576, 0),
          q(0.325, 1.708, 0),
          q(-0.16, 1.752, 0),
          q(-0.644, 1.708, 0),
          q(-1.035, 1.576, 0),
          q(-1.375, 1.356, 0),
          q(-1.555, 1.11, 0),
        ],
        pod ? 0.012 : 0.034,
        pod ? lip : '#fff0dc',
        4,
      )
    tri(q(1.01, 1.388, 0.171), q(0.855, 1.45, 0.314), q(0.708, 1.59, 0.128), '#ffc184', '#a8d6ff', '#ffffff')
    tri(q(0.289, 1.508, 0.66), q(0.59, 1.574, 0.352), q(0.111, 1.676, 0.393), '#8aa4dc', '#e6f2ff', '#6690de')
  }
  if (pod) {
    // Suspended radiant 4-point golden star souvenir with chain and crystal bead on the near pane.
    rod([1.075, 1.365, -0.192], [0.705, 1.575, -0.12], 0.007, gold, 0.007, 4)
    jewel([0.96, 1.43, -0.168], 0.018, 0.018, 0.018, gold, cream, 5)
    const p = [1.094, 1.308, -0.194]
    jewel(p, 0.032, 0.032, 0.032, '#fff8c8', '#ffffff', 6)
    for (let i = 0; i < 4; i++) {
      const a = (i * tau) / 4
      rod(p, shift(p, 0.036 * cos(a), 0.116 * cos(a), 0.094 * sin(a)), 0.042, '#ffcf48', 0.002, 5)
      rod(p, shift(p, 0.028 * cos(a), 0.096 * cos(a), 0.078 * sin(a)), 0.024, '#fffbe0', 0.002, 4)
    }
  }
}
