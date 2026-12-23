// SipZip, the reusable water bottle: the bottle tower, its water-wisp sculpture and the kiosk. Product sheets #60-64.
import {cos, sin} from '../core/scene-context.mjs'
import {bubble, W, ICE, PI, enamelShop, COPPER, BRASS, IVORY} from './pack-printing.mjs'
import {tau} from '../core/math.mjs'

// ---- The bottle tower (product sheets #60-64). SipZip is a reusable water bottle, not a toy and not a drink. ----
// Restyled toward #64: tall capsule bottles with a half-full glowing liquid, a pale gel shell above the waterline and a
// clear tape band wrapped on a slant, in the six colours of the #62 logo (cyan, blue, pink, orange, green, purple). Caps
// follow #60: a bent straw (blue, orange), a pink spout, a carry loop (green, cyan). The #62 logo sits on a dark plate with
// the two round i-dots as lit balls on the pole. Two towers (the blockout's whole SipZip stock): one beside the Canyon
// Daypack on the Adventure Club trail wall (High Orchard), one at the east end of Pantry Row, near the Sky Canteen cafe.
const SZ = [
  ['#18c8e8', '#bff1fa', 'loop'],
  ['#2a5cff', '#b8c9ff', 'straw'],
  ['#ff3fa0', '#ffc0df', 'spout'],
  ['#ff8a1f', '#ffd2a0', 'straw'],
  ['#7fe030', '#d4f6a8', 'loop'],
  ['#8a4cf0', '#d8c4fa', 'spout'],
]

function capsule(F, x, y, z, k, tilt) {
  const {put, beam, col, ball} = F
  const [c, pale, cap] = SZ[k % 6],
    r = 0.08,
    H = 0.34,
    Lq = 0.17
  ball(x, y + r, z, r * 0.99, r * 0.9, r * 0.99, c, true) // glowing liquid, round bottom
  col(x, y + r, z, r * 0.99, Lq, c, true)
  col(x, y + r + Lq - 0.004, z, r * 1.0, 0.012, '#ffffff', true) // waterline
  col(x, y + r + Lq + 0.008, z, r * 0.985, H - 2 * r - Lq - 0.008, pale) // pale gel shell above the water
  ball(x, y + H - r, z, r * 0.985, r * 0.9, r * 0.985, pale) // capsule top
  col(x, y + H - 0.02, z, r * 0.72, 0.05, c) // cap
  col(x, y + H + 0.03, z, r * 0.78, 0.012, '#ffffff')
  // clear tape band wrapped on a slant, as on the #60 pink bottle and the #64 capsules
  put('post', x, y + 0.2, z, r * 1.13, 0.032, r * 1.13, '#f3ecff', 0.42 * tilt, 0, 0.3 * tilt)
  const t = y + H + 0.03
  if (cap === 'straw') {
    beam([x, t, z], [x + 0.015, t + 0.12, z], 0.0075, c)
    beam([x + 0.015, t + 0.12, z], [x + 0.065, t + 0.16, z], 0.0075, c)
  } else if (cap === 'spout') {
    beam([x, t, z], [x, t + 0.04, z], 0.016, c)
    beam([x, t + 0.04, z], [x - 0.04, t + 0.075, z], 0.014, c)
  } else {
    beam([x, t, z - 0.03], [x, t + 0.06, z - 0.03], 0.007, c)
    beam([x, t, z + 0.03], [x, t + 0.06, z + 0.03], 0.007, c)
    beam([x, t + 0.06, z - 0.03], [x, t + 0.06, z + 0.03], 0.007, c)
  }
}

export function sipzip(F, B) {
  const {put, box, sign, col, ball, plate} = F
  col(0, B, 0, 0.5, 0.08, '#2a0f4a')
  col(0, B + 0.08, 0, 0.52, 0.015, '#18c8e8', true)
  col(0, B, 0, 0.07, 1.9, '#d9e4f2')
  for (let t = 0; t < 3; t++) {
    const y = B + 0.35 + t * 0.52,
      r = 0.36 - t * 0.06
    col(0, y, 0, r * 2 + 0.1, 0.04, '#efe6ff')
    const n = 8 - t * 2
    for (let k = 0; k < n; k++) {
      const a = (k * tau) / n + t * 0.3
      capsule(F, cos(a) * r * 0.78, y + 0.04, sin(a) * r * 0.78, k + t * 2, k % 2 ? 1 : -1)
    }
  }
  ball(0, B + 2.02, -0.13, 0.1, 0.1, 0.1, '#ff8a1f', true) // the two i-dots from the logo
  ball(0, B + 2.02, 0.13, 0.1, 0.1, 0.1, '#7fe030', true)
  box(-0.31, B + 2.42, 0, 0.04, 0.34, 0.9, '#2a0f4a')
  plate(
    'sipzip-logo',
    512,
    128,
    (a, w, h) => {
      a.fillStyle = '#1c0a33'
      a.fillRect(0, 0, w, h)
      bubble(a, 'SipZip', ['#18c8e8', '#2a5cff', '#ff3fa0', '#ff8a1f', '#7fe030', '#8a4cf0'], w, h)
    },
    -0.335,
    B + 2.42,
    0,
    0.86,
    0.3,
  )
  SZ.forEach(([c], i) => {
    box(-0.31, B + 2.2, -0.3 + i * 0.12, 0.03, 0.05, 0.09, c, 0, 0, 0, true)
    ball(-0.31, B + 2.2, -0.3 + i * 0.12, 0.015, 0.05, 0.045, c, true)
  })
  sign('Water bottles', -0.31, B + 2.08, 0, 0.7, 0.12, '#ffffff', W, '#2a0f4a')
}

// Water-wisp shop sculpture, perched on the left of the top tier. The crest curls back over
// the visor, with the scarf blowing out beneath the original #62 logo.
function waterWisp(S) {
  const {hose, gem, lathe, star} = S
  const blue = '#167ce8',
    tide = '#00d6ee',
    aqua = '#62f9ff',
    deep = '#114fbb',
    lime = '#d3e722'
  // Grounded contact shadow puddle beneath the wisp on the top carousel tier.
  lathe(0.05, 1.431, 0.04, [[0, 0, '#2b1a46'], [0, 0.22, '#4d3166'], [0, 0.29, '#8e6fa0']], 14, 0.82)
  hose(
    [
      [0.11, 1.43, 0, 0.205, deep],
      [0.06, 1.51, 0.01, 0.166, blue],
      [-0.015, 1.615, 0, 0.13, tide],
      [-0.026, 1.76, 0, 0.084],
      [0, 1.89, 0, 0.074],
      [0.036, 1.965, 0.01, 0.139],
      [0.025, 2.08, 0, 0.186],
      [0.005, 2.18, 0, 0.168],
      [-0.043, 2.275, 0, 0.127, blue],
      [-0.037, 2.363, 0.005, 0.097],
      [0.022, 2.45, 0.005, 0.071],
      [0.113, 2.483, 0.018, 0.05, aqua],
      [0.2, 2.46, 0.02, 0.031],
      [0.258, 2.407, 0.03, 0],
    ],
    tide,
    12,
    0.86,
  )
  // Crisp hanging droplet under the curled wave crest with bright specular tear glint & mist bead.
  hose([[0.252, 2.27, 0.04, 0], [0.252, 2.286, 0.04, 0.028, deep], [0.252, 2.312, 0.04, 0.031], [0.252, 2.38, 0.04, 0, aqua]], tide, 8)
  gem(0.244, 2.316, 0.068, 0.009, 0.014, 0.005, ICE, ICE, 6)
  gem(0.206, 2.392, 0.054, 0.011, 0.011, 0.008, aqua, ICE, 6)
  // Splash curling up from the base, and translucent caustic glints following the crest & tail wave.
  hose(
    [
      [0.24, 1.431, 0.045, 0.015],
      [0.114, 1.494, 0.1, 0.096],
      [-0.076, 1.536, 0.11, 0.093],
      [-0.198, 1.622, 0.064, 0.067],
      [-0.219, 1.717, 0.055, 0.052],
      [-0.17, 1.785, 0.065, 0.041, tide],
      [-0.092, 1.805, 0.074, 0.018, aqua],
      [-0.056, 1.778, 0.08, 0, aqua],
    ],
    blue,
    9,
  )
  hose(
    [
      [-0.135, 2.237, 0.088, 0],
      [-0.116, 2.345, 0.078, 0.009],
      [-0.017, 2.46, 0.055, 0.007],
      [0.066, 2.503, 0.051, 0.004],
      [0.163, 2.503, 0.037, 0],
    ],
    ICE,
    4,
  )
  hose([[-0.185, 1.625, 0.124, 0], [-0.195, 1.71, 0.108, 0.007], [-0.152, 1.78, 0.105, 0.006], [-0.095, 1.798, 0.096, 0]], ICE, 4)
  // Curved coral visor with polished warm-gold rim chamfers and three glowing plum-magenta lenses.
  lathe(
    0.023,
    2.068,
    0.019,
    [
      [-0.091, 0.184, '#ff952d'],
      [-0.08, 0.222, '#ffe078'],
      [-0.066, 0.227, '#ff4625'],
      [0.048, 0.227, '#ff7960'],
      [0.061, 0.223, '#ffd294'],
      [0.073, 0.197, '#ff633a'],
    ],
    16,
    0.9,
    0.07,
  )
  for (const i of [-1, 0, 1]) {
    const u = 0.065 + i * 0.141,
      y = 2.066 - i * 0.008,
      d = [0.211, 0.223, 0.12][i + 1],
      r = i ? 0.047 : 0.094
    gem(u, y, d, r * 1.04, r * 1.04, 0.025, '#ffbf76', '#dc2f48')
    gem(u, y, d + 0.014, r * 0.9, r * 0.9, 0.037, i ? '#ef0076' : '#7f0047', '#490034')
    gem(u - 0.32 * r, y + 0.42 * r, d + 0.048, 0.22 * r, 0.13 * r, 0.005, '#fff2e9', '#ffa2db', 6)
  }
  hose(
    [
      [-0.002, 2.036, 0.279, 0],
      [0.025, 2.064, 0.281, 0.009],
      [0.06, 2.078, 0.282, 0.014],
      [0.095, 2.072, 0.281, 0.01],
      [0.128, 2.044, 0.279, 0],
    ],
    '#fffca8',
    6,
  )
  // Rib-knit lime collar with sculpted vertical knit ridges and striped rippling tail.
  for (let i = 0; i < 5; i++) {
    const y = 1.745 + i * 0.026,
      r = 0.124 - 0.018 * sin((i * PI) / 4)
    lathe(-0.016, y, 0, [[-0.017, r - 0.008, '#77891a'], [-0.003, r + 0.004, lime], [0.014, r, '#fffa48']], 14, 0.93)
    hose(
      [
        [0.04, y, -0.023, 0.018],
        [0.173, y + 0.041, -0.02, 0.019],
        [0.296, y + 0.01, -0.016, 0.018],
        [0.44, y + 0.082, -0.008, 0.019],
        [0.543, y + 0.059, 0, 0.019],
        [0.663, y - 0.015, 0.025, 0.017],
        [0.731, y + 0.037 - 0.012 * i, 0.035, 0],
      ],
      i === 4 ? '#fff843' : i === 2 ? '#9eb818' : lime,
      5,
    )
  }
  for (let j = -3; j <= 3; j++) {
    const a = j * 0.36
    hose(
      [[-0.016 + 0.122 * sin(a), 1.735, 0.115 * cos(a), 0.006], [-0.016 + 0.116 * sin(a), 1.862, 0.108 * cos(a), 0.006]],
      j % 2 ? '#f4f85a' : '#8fa416',
      4,
    )
  }
  // Drinking flask and mouthpiece. The offset of successive rings inclines the flask into the grip.
  lathe(
    0.325,
    1.53,
    0.166,
    [
      [0, 0, '#66002e'],
      [0, 0.073, '#a10042'],
      [0.018, 0.09, '#ff317a'],
      [0.034, 0.089, '#9b0035'],
      [0.182, 0.09, '#ff0072', -0.024],
      [0.185, 0.091, '#ffdfec', -0.024],
      [0.194, 0.091, '#fa409f', -0.025],
      [0.239, 0.085, '#c70058', -0.03],
      [0.261, 0.057, '#ff69b2', -0.032],
      [0.268, 0.065, '#86002d', -0.033],
      [0.306, 0.058, '#ff2686', -0.038],
      [0.318, 0, '#ff95d4', -0.039],
    ],
    12,
    1,
    0.24,
  )
  // Diagonal grip wrap, specular gleam & mini charm on the wisp's pink SipZip flask.
  hose([[0.255, 1.575, 0.236, 0], [0.248, 1.67, 0.242, 0.007], [0.238, 1.765, 0.234, 0.005], [0.232, 1.815, 0.22, 0]], '#ffe4f2', 4)
  for (let j = 0; j < 2; j++)
    hose(
      Array.from({length: 9}, (_, l) => {
        const a = (tau * l) / 8
        return [0.312 + 0.09 * sin(a), 1.665 + 0.038 * sin(a) + 0.012 * j, 0.166 + 0.09 * cos(a), 0.006]
      }),
      j ? '#fff5e9' : '#ffc8e4',
      4,
    )
  gem(0.28, 1.635, 0.252, 0.024, 0.03, 0.008, ICE, '#ff9bd0', 6)
  star(0.28, 1.635, 0.262, 0.016, '#ff1d86', 4, 0.45, 1.2)
  hose(
    [
      [0.286, 1.836, 0.166, 0.019],
      [0.269, 1.893, 0.171, 0.021],
      [0.223, 1.926, 0.18, 0.02],
      [0.137, 1.95, 0.14, 0.02],
      [0.102, 1.953, 0.115, 0.023],
    ],
    '#ff0c7c',
    8,
  )
  gem(0.104, 1.95, 0.122, 0.033, 0.033, 0.019, '#e91273', '#7c004e')
  hose(
    [
      [-0.049, 1.64, 0.042, 0.061],
      [0.025, 1.54, 0.124, 0.063],
      [0.133, 1.542, 0.19, 0.05],
      [0.202, 1.612, 0.218, 0.039],
      [0.226, 1.681, 0.22, 0.045],
    ],
    tide,
    9,
  )
  for (let j = 0; j < 3; j++) {
    const y = 1.58 + 0.064 * j,
      u = 0.245 - j * 0.012
    hose(
      [
        [0.2, y - 0.01, 0.204, 0.029],
        [u, y + 0.018, 0.237, 0.026],
        [u + 0.053, y + 0.042, 0.253, 0.02, aqua],
        [u + 0.078, y + 0.037, 0.259, 0, aqua],
      ],
      tide,
      7,
    )
  }
  // Articulated thumb wrapping near the upper flask rim.
  hose(
    [[0.215, 1.69, 0.218, 0.024], [0.232, 1.74, 0.235, 0.02], [0.26, 1.765, 0.236, 0.014, aqua], [0.278, 1.762, 0.232, 0, aqua]],
    tide,
    6,
  )
}

export function sipzipKiosk(F, B) {
  const {box, sign, beam, put} = F,
    S = enamelShop(-16.55, B, 15.4)
  const {lathe, hose, gem, star} = S
  // Painted floor contact shadow under the SipZip pedestal.
  lathe(0.4, 0.003, 0.15, [[0, 0, '#201232'], [0, 0.54, '#2d1946'], [0, 0.64, '#47355c']], 18)
  lathe(0.4, 0, 0.15, [[0, 0.49, '#220e39'], [0.071, 0.5, '#503377'], [0.08, 0.52, '#2ed1ff'], [0.094, 0.52, ICE], [0.1, 0, '#372052']], 16)
  for (const u of [0.16, 0.64]) {
    lathe(u, 0.1, -0.075, [[0, 0.046, COPPER], [0.08, 0.036, BRASS], [0.09, 0.028, '#24415e'], [1.31, 0.028, '#73b1c2']], 8)
    for (const y of [0.35, 0.87, 1.39]) {
      hose([[u - 0.02, y - 0.164, -0.073, 0.024], [u + 0.066, y - 0.028, 0.061, 0.038]], BRASS, 6)
      gem(u + 0.062, y - 0.032, 0.072, 0.024, 0.024, 0.014, '#ffef9a', COPPER, 6)
    }
  }
  for (let t = 0; t < 3; t++) {
    const y = 0.35 + t * 0.52,
      r = 0.82 - 0.12 * t
    lathe(
      0.4,
      y,
      0.15,
      [
        [-0.026, 0, '#463057'],
        [-0.026, r - 0.054, '#905477'],
        [-0.018, r - 0.012, '#ffc280'],
        [-0.011, r, '#e3c9eb'],
        [0.014, r, ICE],
        [0.019, r, '#adfaff'],
        [0.034, r, '#e6bde2'],
        [0.04, r - 0.017, '#ffeedf'],
        [0.04, 0, '#ae8ab7'],
      ],
      20,
    )
    const set = [[1, 2, 3, 4, 0, 4, 5, 2], [3, 4, 5, 2, 0, 1], [4, 5, 0, 2]][t]
    for (const [i, k] of set.entries()) {
      const front = i < (t ? 3 : 4)
      const u = front ? [0.087, 0.184, 0.407][t] + i * [0.211, 0.221, 0.181][t] : [0.117, 0.195, 0.698][t] + (i - (t ? 3 : 4)) * 0.217
      const d = front ? [0.543, 0.45, 0.346][t] - 0.031 * (i - 1) ** 2 : [0.084, 0.108, 0.064][t]
      const h = y + 0.04,
        [c, pale, cap] = SZ[k]
      // Per-colourway silhouettes (tall slim, squat wide, standard) so the tower reads as individually designed bottles.
      const hs = [1.06, 1, 0.9, 1.05, 0.94, 1.03][k],
        rs = [0.92, 1, 1.12, 0.94, 1.08, 1.02][k]
      lathe(u, h + 0.001, d, [[0, 0, '#4e225b'], [0, 0.084, '#945582'], [0, 0.118, '#e4bad5']], 10, 0.88)
      lathe(
        u,
        h + 0.002,
        d,
        [
          [0, 0.062, c],
          [0.017, 0.087, pale],
          [0.035, 0.088, c],
          [0.207, 0.088, c],
          [0.212, 0.088, ICE],
          [0.217, 0.088, c],
          [0.257, 0.087, pale],
          [0.284, 0.055, pale],
          [0.296, 0.055, c],
          [0.298, 0.065, '#4d2349'],
          [0.303, 0.069, pale],
          [0.337, 0.068, c],
          [0.347, 0.06, pale],
          [0.347, 0, c],
        ].map(([y_, r_, c_]) => [y_ * hs, r_ * rs, c_]),
        10,
        1,
        0.18,
      )
      if (front)
        hose(
          [
            [u - 0.05, h + 0.05, d + 0.074, 0],
            [u - 0.052, h + 0.145, d + 0.078, 0.007],
            [u - 0.05, h + 0.24, d + 0.074, 0.005],
            [u - 0.042, h + 0.272, d + 0.06, 0],
          ],
          ICE,
          4,
        )
      if (cap === 'loop')
        hose(
          [
            [u - 0.029, h + 0.342 * hs, d, 0.009],
            [u - 0.029, h + 0.389 * hs, d, 0.01],
            [u - 0.014, h + 0.412 * hs, d, 0.01],
            [u + 0.023, h + 0.421 * hs, d, 0.01],
            [u + 0.046, h + 0.409 * hs, d, 0.009],
            [u + 0.047, h + 0.381 * hs, d, 0.009],
            [u + 0.021, h + 0.349 * hs, d, 0.009],
          ],
          c,
          6,
        )
      else
        hose(
          [
            [u, h + 0.342 * hs, d, 0.017],
            [u, h + 0.388 * hs, d, 0.014],
            [u + 0.018, h + 0.407 * hs, d, 0.014],
            [u + (cap === 'spout' ? 0.045 : 0.08), h + 0.43 * hs, d, 0.014],
            [u + (cap === 'spout' ? 0.045 : 0.08), h + 0.432 * hs, d, 0.009, '#3f1e54'],
          ],
          c,
          7,
        )
      // Slightly slanted silk grip around each flask, with a molded charm & distinct colorway icon hanging off the near end.
      for (let j = 0; j < 3; j++)
        hose(
          Array.from({length: 11}, (_, l) => {
            const a = (tau * l) / 10
            return [u + 0.09 * sin(a), h + 0.16 + 0.049 * sin(a) + 0.011 * j, d + 0.09 * cos(a), 0.007]
          }),
          ['#dfafd8', '#fff5e9', '#ffdee5'][j],
          4,
        )
      const cu = u - 0.038,
        cy = h + 0.12,
        cd = d + 0.087 * Math.max(1, rs) + 0.004
      gem(cu, cy, cd, 0.033, 0.042, 0.01, ICE, '#f9be90', 8)
      if (k === 0)
        hose(
          [
            [cu, cy - 0.022, cd + 0.012, 0],
            [cu, cy - 0.01, cd + 0.012, 0.015],
            [cu, cy + 0.005, cd + 0.012, 0.012],
            [cu, cy + 0.024, cd + 0.012, 0],
          ],
          c,
          5,
        ) // cyan water drop
      else if (k === 3)
        hose(
          [
            [cu + 0.008, cy + 0.024, cd + 0.012, 0.005],
            [cu - 0.011, cy + 0.003, cd + 0.012, 0.007],
            [cu + 0.011, cy - 0.003, cd + 0.012, 0.007],
            [cu - 0.008, cy - 0.024, cd + 0.012, 0.005],
          ],
          c,
          4,
        ) // orange bolt
      else if (k === 4)
        star(cu, cy, cd + 0.012, 0.024, c, 3, 0.52, 1.25) // green leaf
      else if (k === 1)
        star(cu, cy, cd + 0.012, 0.022, c, 5, 0.65, 1.05) // blue berry cluster
      else star(cu, cy, cd + 0.012, 0.025, c, 4, 0.38, 1.25) // pink & purple sparkle star
    }
  }
  waterWisp(S)
  S.finish('SipZip • water wisp and flask carousel')
  // Sculpted beveled hexagonal plum-and-brass canopy header framing the approved logo overlay (logo sits at x -.347, z +/-.43).
  box(-0.302, B + 2.42, 0, 0.063, 0.374, 0.93, '#5a103e')
  box(-0.323, B + 2.42, 0, 0.023, 0.343, 0.891, '#1c0a33')
  box(-0.305, B + 2.618, 0, 0.072, 0.034, 0.78, BRASS)
  box(-0.305, B + 2.222, 0, 0.068, 0.026, 0.78, COPPER)
  for (const s of [-1, 1]) {
    beam([-0.27, B + 2.29, 0.394 * s], [-0.27, B + 2.95, 0.394 * s], 0.01, BRASS)
    put('post', -0.27, B + 2.64, 0.394 * s, 0.022, 0.035, 0.022, COPPER)
    // Chamfered wing shields & brass ear tabs giving the arcade hexagon silhouette
    box(-0.308, B + 2.42, s * 0.485, 0.058, 0.24, 0.065, '#5a103e')
    box(-0.322, B + 2.42, s * 0.515, 0.042, 0.15, 0.045, BRASS)
    put('stone', -0.344, B + 2.42, s * 0.518, 0.014, 0.018, 0.018, IVORY, 0, 0, 0, true)
    box(-0.338, B + 2.4, s * 0.457, 0.033, 0.049, 0.037, BRASS)
    box(-0.316, B + 2.154, s * 0.346, 0.047, 0.157, 0.022, BRASS)
    put('stone', -0.348, B + 2.157, s * 0.345, 0.009, 0.014, 0.014, IVORY)
  }
  box(-0.305, B + 2.156, 0, 0.04, 0.154, 0.699, COPPER)
  box(-0.314, B + 2.075, 0, 0.046, 0.016, 0.71, BRASS)
  sign('Water bottles', -0.328, B + 2.156, 0, 0.68, 0.129, '#fff1d9', W, '#281034')
}
