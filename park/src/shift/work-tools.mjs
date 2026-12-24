// What a crew member works with: the pick cart, its totes, the scanner, two hands, the parcels and the FLASHFOLD stand.
// Same kit as the park. The side the player sees is south (-z), so the cart's handle is there and hands reach in from there.
import {define, mix, PI} from '../core/prop-kit.mjs'
import {LANDS} from '../core/lands.mjs'
import {buildDigit, buildPalm, buildSleeve} from './hand-mesh.mjs'
const CR = LANDS.crew,
  DARK = '#1c1826',
  SLATE = '#33425e',
  STEEL = '#cfd6dd',
  STEEL2 = '#8a95a3',
  WHITE = '#f7f5ee',
  CREAM = '#fff1cf',
  GOLD = '#f2bb4c'
const ORANGE = CR.seat[0],
  ORANGE2 = CR.seat[1],
  CYAN = '#7ef3ff',
  GO = '#7dff9a',
  WAIT = '#ffd24a',
  CARD = '#cf9f68',
  CARD2 = '#a87c4e',
  TAPE = '#f3dfb0'
export const TOTES = ['#ffd257', '#48cdb8', '#ff8258', '#b194f7']
const SKIN = '#7f9ff0',
  PALM = '#c4d6ff'
const rod = (b, p, r, c, o = {}) => b.bar(p, r, {c, n: 6, smooth: false, ...o})

define('cart_pick', b => {
  // Four soft wheels on forks, a chassis tray, and two bent hoops that carry the upper basket and the handle.
  for (const x of [-0.25, 0.25])
    for (const z of [-0.31, 0.31]) {
      b.cyl(0.078, 0.05, x, 0.078, z, {c: DARK, rz: PI / 2, n: 14})
      b.cyl(0.04, 0.056, x, 0.078, z, {c: GOLD, rz: PI / 2, n: 8})
      b.box(0.075, 0.05, 0.09, x, 0.172, z, {c: STEEL2, bevel: 0.008})
      for (const s of [-1, 1]) b.box(0.008, 0.12, 0.03, x + s * 0.034, 0.12, z, {c: STEEL2})
    }
  b.chamfer(0.6, 0.05, 0.84, 0, 0.215, 0, {c: ORANGE, r: 0.02})
  b.chamfer(0.54, 0.02, 0.78, 0, 0.246, 0, {c: SLATE, r: 0.006})
  for (const x of [-0.285, 0.285]) {
    rod(b, [[x, 0.21, 0.38], [x, 0.6, 0.4], [x, 0.86, 0.4]], 0.017, STEEL)
    rod(b, [[x, 0.21, -0.38], [x, 0.62, -0.4], [x, 0.88, -0.42], [x * 0.98, 1.0, -0.47]], 0.019, STEEL)
    for (const y of [0.34, 0.43])
      rod(b, [[x, y, -0.385], [x, y, 0.385]], 0.009, STEEL2, {n: 4})
    rod(b, [[x, 0.8, -0.41], [x, 0.8, 0.4]], 0.011, STEEL, {n: 4})
  }
  for (const y of [0.34, 0.43])
    rod(b, [[-0.285, y, 0.39], [0.285, y, 0.39]], 0.009, STEEL2, {n: 4})
  rod(b, [[-0.285, 0.86, 0.4], [0.285, 0.86, 0.4]], 0.017, STEEL)
  b.chamfer(0.6, 0.035, 0.84, 0, 0.62, 0, {c: ORANGE, r: 0.014})
  b.chamfer(0.55, 0.012, 0.79, 0, 0.642, 0, {c: SLATE, r: 0.004})
  b.chamfer(0.03, 0.1, 0.5, -0.302, 0.68, 0, {c: ORANGE2, r: 0.01})
  b.chamfer(0.03, 0.1, 0.5, 0.302, 0.68, 0, {c: ORANGE2, r: 0.01})
  // Handle with two warm grips
  rod(b, [[-0.29, 1.0, -0.47], [0.29, 1.0, -0.47]], 0.018, STEEL)
  for (const x of [-0.18, 0.18]) {
    b.cyl(0.026, 0.17, x, 1.0, -0.47, {c: ORANGE, rz: PI / 2, n: 10})
    for (const s of [-1, 1]) b.cyl(0.03, 0.014, x + s * 0.088, 1.0, -0.47, {c: DARK, rz: PI / 2, n: 10})
  }
  // Bell on the right, scanner cradle on the left
  b.lathe([[0.034, 0], [0.036, 0.012], [0.028, 0.03], [0.012, 0.04], [0.001, 0.042]], 0.045, 1.018, -0.47, {c: GOLD, n: 14})
  b.ball(0.007, 0.045, 1.064, -0.47, {c: DARK, n: 6})
  b.chamfer(0.012, 0.012, 0.05, 0.084, 1.026, -0.488, {c: DARK})
  b.chamfer(0.075, 0.05, 0.06, -0.045, 1.035, -0.455, {c: SLATE, r: 0.012})
  // Lamp on a mast at the front, for a dark land
  rod(b, [[0.285, 0.86, 0.4], [0.285, 1.12, 0.41], [0.25, 1.17, 0.44]], 0.012, STEEL)
  b.lathe([[0.052, 0], [0.056, 0.012], [0.036, 0.06], [0.016, 0.075], [0.001, 0.077]], 0.24, 1.135, 0.45, {c: ORANGE, n: 12})
  b.cyl(0.044, 0.008, 0.24, 1.133, 0.45, {c: '#fff3c8', n: 12, glow: true})
  // The lower deck: folded bags, a roll of tape and a cold pack
  for (let i = 0; i < 5; i++) b.box(0.25, 0.012, 0.32, -0.12, 0.262 + i * 0.013, 0.12, {c: i % 2 ? CARD2 : CARD})
  b.cyl(0.06, 0.05, 0.14, 0.285, 0.2, {c: TAPE, n: 14})
  b.cyl(0.036, 0.053, 0.14, 0.285, 0.2, {c: ORANGE, n: 10})
  b.chamfer(0.2, 0.09, 0.26, 0.13, 0.302, -0.16, {c: '#8fd4ec', r: 0.02})
  b.box(0.1, 0.004, 0.05, 0.13, 0.35, -0.16, {c: WHITE})
  b.chamfer(0.2, 0.07, 0.2, -0.13, 0.29, -0.22, {c: mix(ORANGE, DARK, 0.35), r: 0.02})
})
TOTES.forEach((c, i) =>
  define('tote_pick_' + i, b => {
    // An open box that tapers, with a rolled rim, two hand holes and a label plate towards the pusher.
    const w0 = 0.215,
      d0 = 0.31,
      w1 = 0.258,
      d1 = 0.352,
      h = 0.262,
      t = 0.011,
      R = (w, d, y) => [[-w / 2, y, -d / 2], [w / 2, y, -d / 2], [w / 2, y, d / 2], [-w / 2, y, d / 2]],
      Q = (p, q, r, s, c) => {
        b.tri(p, q, r, {c})
        b.tri(p, r, s, {c})
      }
    const a = R(w0, d0, 0),
      e = R(w1, d1, h),
      f = R(w0 - 2 * t, d0 - 2 * t, t),
      g = R(w1 - 2 * t, d1 - 2 * t, h),
      dk = mix(c, DARK, 0.28)
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4
      Q(a[k], a[j], e[j], e[k], c)
      Q(f[j], f[k], g[k], g[j], dk)
    }
    Q(f[0], f[1], f[2], f[3], mix(c, DARK, 0.42))
    Q(a[3], a[2], a[1], a[0], dk)
    b.bar(
      [[-w1 / 2, h, -d1 / 2], [w1 / 2, h, -d1 / 2], [w1 / 2, h, d1 / 2], [-w1 / 2, h, d1 / 2]],
      0.011,
      {c: mix(c, WHITE, 0.35), n: 6, smooth: false, closed: true},
    )
    for (const s of [-1, 1]) b.chamfer(0.1, 0.028, 0.01, 0, 0.2, s * (d1 / 2 - 0.012), {c: DARK, r: 0.004})
    b.chamfer(0.17, 0.13, 0.014, 0, 0.335, -0.168, {c: CREAM, r: 0.005})
    for (const x of [-0.06, 0.06]) b.box(0.012, 0.07, 0.01, x, 0.265, -0.166, {c: DARK})
  }),
)
// ---- hands. Continuous gloved Finback crew hands: sculpted palm, thumb base, knuckles,
// three thick two-bend fingers and thumb with soft pale tips, thick seamed cuff, wrist folds and closed sleeve end.
// Origin is the middle of the grip / top of the palm.
define(
  'hand_scan',
  b => {
    // The scanner: a rounded pistol with a lit window, a trigger, sculpted pommel and a status light the holder can see.
    b.chamfer(0.074, 0.058, 0.17, 0, 0.045, 0.045, {c: SLATE, r: 0.018, rx: 0.0})
    b.chamfer(0.078, 0.022, 0.145, 0, 0.022, 0.042, {c: DARK, r: 0.008})
    b.chamfer(0.082, 0.066, 0.03, 0, 0.045, 0.132, {c: ORANGE, r: 0.014})
    b.box(0.056, 0.03, 0.004, 0, 0.046, 0.149, {c: '#ff6b55', glow: true})
    b.chamfer(0.058, 0.006, 0.075, 0, 0.077, -0.005, {c: DARK})
    b.box(0.046, 0.003, 0.058, 0, 0.081, -0.005, {c: CYAN, glow: true})
    b.ball(0.008, 0, 0.078, 0.075, {c: GO, n: 6, glow: true})
    b.chamfer(0.044, 0.15, 0.052, 0, -0.045, -0.01, {c: DARK, r: 0.014, rx: -0.2})
    b.chamfer(0.05, 0.024, 0.058, 0, -0.118, -0.025, {c: SLATE, r: 0.009, rx: -0.2})
    b.chamfer(0.016, 0.032, 0.022, 0, 0.0, 0.03, {c: ORANGE, r: 0.005})
    buildPalm(b, {
      wrist: [0.032, -0.078, -0.076],
      knuckle: [0.024, -0.048, -0.018],
      right: [0, 1, 0],
      dorsal: [0.74, -0.08, -0.66],
      width: 0.102,
      thick: 0.044,
      thumbSign: 1,
      curl: 0.006,
    })
    // Index finger hooked directly on the orange trigger
    buildDigit(
      b,
      [[0.024, -0.018, -0.022], [0.035, -0.007, 0.02], [0.008, -0.001, 0.04], [-0.012, -0.002, 0.036]],
      0.0165,
      [0.65, 0.25, 0.7],
      {sides: 7},
    )
    // Middle and ring fingers wrapped snugly round the grip
    buildDigit(
      b,
      [[0.024, -0.052, -0.026], [0.036, -0.048, 0.016], [0.004, -0.046, 0.035], [-0.022, -0.048, 0.016]],
      0.0168,
      [0.65, 0, 0.76],
      {sides: 7},
    )
    buildDigit(
      b,
      [[0.022, -0.084, -0.032], [0.034, -0.082, 0.008], [0.004, -0.08, 0.024], [-0.02, -0.082, 0.008]],
      0.0155,
      [0.65, -0.1, 0.75],
      {sides: 7},
    )
    // Thumb braced opposite on the upper left side of the grip
    buildDigit(
      b,
      [[0.018, -0.014, -0.048], [-0.018, 0.006, -0.048], [-0.036, 0.014, -0.016], [-0.03, 0.017, 0.012]],
      0.0165,
      [-0.2, 0.85, -0.45],
      {sides: 7, thumb: true},
    )
    buildSleeve(b, [0.03, -0.08, -0.075], [0.075, -0.17, -0.24], [0.6, 0.48, -0.62], ORANGE, ORANGE2)
  },
  {ground: false},
)
define(
  'hand_hold',
  b => {
    // palm up, under whatever it carries; the top of the palm is y 0
    buildPalm(b, {
      wrist: [0.01, -0.034, -0.052],
      knuckle: [0, -0.022, 0.034],
      right: [1, 0, 0],
      dorsal: [0, -1, 0],
      width: 0.11,
      thick: 0.046,
      thumbSign: -1,
      curl: -0.004,
    })
    for (const [x0, x1, l, r] of [[-0.033, -0.044, 0.064, 0.017], [0, 0, 0.076, 0.018], [0.033, 0.043, 0.066, 0.0165]])
      buildDigit(
        b,
        [
          [x0, -0.023, 0.022],
          [x0 + (x1 - x0) * 0.65, -0.019, 0.026 + l * 0.48],
          [x1, -0.006, 0.026 + l * 0.8],
          [x1 * 1.03, 0.011, 0.026 + l],
        ],
        r,
        [0, -1, 0],
        {sides: 8},
      )
    buildDigit(
      b,
      [[-0.034, -0.022, -0.024], [-0.068, -0.012, -0.008], [-0.086, 0.006, 0.01], [-0.09, 0.023, 0.025]],
      0.0172,
      [-0.45, -0.85, -0.2],
      {sides: 8, thumb: true},
    )
    buildSleeve(b, [0.012, -0.038, -0.048], [0.04, -0.12, -0.22], [0, -1, 0], ORANGE, ORANGE2)
  },
  {ground: false},
)
define(
  'hand_side',
  b => {
    // flat against the left side of a box; the palm faces +x
    buildPalm(b, {
      wrist: [-0.026, -0.01, -0.05],
      knuckle: [-0.022, 0.004, 0.034],
      right: [0, 1, 0],
      dorsal: [-1, 0, 0],
      width: 0.106,
      thick: 0.044,
      thumbSign: 1,
      curl: -0.004,
    })
    for (const [y0, y1, l, r] of [[0.034, 0.038, 0.064, 0.0165], [0.002, 0.006, 0.076, 0.0175], [-0.03, -0.026, 0.066, 0.016]])
      buildDigit(
        b,
        [
          [-0.02, y0, 0.022],
          [-0.018, y0 + (y1 - y0) * 0.5, 0.026 + l * 0.48],
          [-0.014, y1, 0.026 + l * 0.8],
          [-0.008, y1, 0.026 + l],
        ],
        r,
        [-1, 0, 0],
        {sides: 8},
      )
    buildDigit(
      b,
      [[-0.022, 0.028, -0.024], [-0.018, 0.06, -0.008], [-0.012, 0.082, 0.004], [-0.007, 0.097, 0.014]],
      0.0168,
      [-0.85, 0.2, -0.45],
      {sides: 8, thumb: true},
    )
    buildSleeve(b, [-0.026, -0.012, -0.048], [-0.09, -0.1, -0.22], [-0.85, 0.45, -0.2], ORANGE, ORANGE2)
  },
  {ground: false},
)
define(
  'hand_bar',
  b => {
    // round a cart handle that runs along x; origin on the bar
    buildPalm(b, {
      wrist: [0, -0.004, -0.076],
      knuckle: [0, 0.022, -0.024],
      right: [1, 0, 0],
      dorsal: [0, 0.9, -0.42],
      width: 0.108,
      thick: 0.044,
      thumbSign: -1,
      curl: 0.008,
    })
    for (const [x, l, r] of [[-0.036, 1.0, 0.0168], [0, 1.05, 0.0175], [0.036, 1.0, 0.0162]])
      buildDigit(
        b,
        [[x, 0.023, -0.03], [x, 0.039 * l, 0.008], [x, 0.012, 0.04], [x, -0.022, 0.025]],
        r,
        [0, 0.85, 0.5],
        {sides: 8},
      )
    buildDigit(
      b,
      [[-0.04, -0.006, -0.042], [-0.038, -0.03, -0.022], [-0.02, -0.037, -0.002], [0.002, -0.035, 0.014]],
      0.0165,
      [-0.5, -0.8, -0.3],
      {sides: 8, thumb: true},
    )
    buildSleeve(b, [0, -0.004, -0.072], [0, -0.07, -0.26], [0, 0.95, -0.3], ORANGE, ORANGE2)
  },
  {ground: false},
)
// A land's light switch: a wall post with a big lever and its own small lamp, so it can be found in the dark.
define('land_switch', b => {
  b.chamfer(0.34, 0.5, 0.09, 0, 1.34, 0.02, {c: SLATE, r: 0.03})
  b.chamfer(0.26, 0.36, 0.03, 0, 1.34, -0.035, {c: CREAM, r: 0.012})
  b.box(0.05, 0.2, 0.02, 0, 1.34, -0.056, {c: DARK})
  b.bar([[0, 1.33, -0.05], [0, 1.42, -0.13]], 0.016, {c: STEEL, n: 7, smooth: false})
  b.ball(0.036, 0, 1.43, -0.145, {c: ORANGE, n: 10})
  b.ball(0.022, 0.085, 1.47, -0.06, {c: GO, n: 8, glow: true})
  b.ball(0.022, -0.085, 1.47, -0.06, {c: WAIT, n: 8, glow: true})
  b.lathe([[0.05, 0], [0.11, 0.05], [0.115, 0.07], [0.001, 0.075]], 0, 1.66, -0.06, {c: ORANGE, n: 12})
  b.cyl(0.075, 0.012, 0, 1.655, -0.06, {c: '#fff3c8', glow: true, n: 12})
  b.chamfer(0.05, 1.12, 0.05, 0, 0.56, 0.03, {c: STEEL2, r: 0.01})
  b.chamfer(0.16, 0.05, 0.12, 0, 0.025, 0.02, {c: DARK, r: 0.015})
})
// The two boards that ready orders stand on, on the front of a staging bay. Top of the lower one is 0.
define('stage_shelf', b => {
  for (const y of [0, 0.245]) {
    b.chamfer(1.46, 0.022, 0.3, 0, y - 0.011, 0, {c: STEEL, r: 0.006})
    b.chamfer(1.46, 0.05, 0.014, 0, y - 0.02, -0.156, {c: ORANGE, r: 0.005})
    for (const x of [-0.44, 0, 0.44]) b.box(0.2, 0.03, 0.004, x, y - 0.02, -0.165, {c: CREAM})
  }
  for (const x of [-0.7, 0, 0.7]) {
    b.chamfer(0.03, 0.62, 0.03, x, 0.1, 0.14, {c: SLATE, r: 0.006})
    b.bar([[x, -0.17, 0.13], [x, -0.03, -0.09]], 0.011, {c: STEEL2, n: 6, smooth: false})
  }
})
// ---- parcels. Unit size .34 x .24 x .26, front south, stands on y 0.
const parcel = (name, c, c2, cold) =>
  define(
    name,
    b => {
      b.chamfer(0.34, 0.24, 0.26, 0, 0.12, 0, {c: [mix(c, DARK, 0.12), c], r: 0.008})
      b.box(0.055, 0.004, 0.264, 0, 0.2405, 0, {c: TAPE})
      b.box(0.055, 0.07, 0.004, 0, 0.206, -0.1315, {c: TAPE})
      b.box(0.055, 0.07, 0.004, 0, 0.206, 0.1315, {c: TAPE})
      b.box(0.13, 0.088, 0.003, -0.085, 0.115, -0.1312, {c: WHITE})
      if (cold) {
        for (const y of [0.03, 0.055]) b.box(0.342, 0.01, 0.262, 0, y, 0, {c: c2})
        b.ball(0.022, 0.1, 0.12, -0.13, {c: c2, gem: true, s: [1, 1, 0.3]})
      } else b.box(0.05, 0.03, 0.003, 0.1, 0.1, -0.1312, {c: c2})
    },
    {ground: false},
  )
parcel('parcel_ambient', CARD, CARD2)
parcel('parcel_chilled', '#a9dcec', '#3a8fc0', true)
parcel('parcel_frozen', '#cfd4fb', '#6a62c8', true)
define(
  'carton_open',
  b => {
    // the same box before it is closed
    const w = 0.34,
      h = 0.24,
      d = 0.26,
      t = 0.008,
      I = mix(CARD, DARK, 0.25)
    b.box(w, t, d, 0, t / 2, 0, {c: I})
    for (const s of [-1, 1]) {
      b.box(w, h, t, 0, h / 2, s * (d / 2 - t / 2), {c: CARD})
      b.box(t, h, d, s * (w / 2 - t / 2), h / 2, 0, {c: CARD})
      b.box(w - 0.01, t * 0.7, 0.12, 0, h + 0.03, s * (d / 2 + 0.048), {c: CARD2, rx: s * 0.6})
      b.box(0.13, t * 0.7, d - 0.02, s * (w / 2 + 0.052), h + 0.03, 0, {c: CARD2, rz: s * 0.6})
    }
  },
  {ground: false},
)
define(
  'bag_litter',
  b => {
    b.lathe(
      [[0.001, 0], [0.1, 0.004], [0.15, 0.05], [0.165, 0.14], [0.14, 0.24], [0.07, 0.32], [0.035, 0.345], [0.05, 0.37], [0.075, 0.41]],
      0,
      0,
      0,
      {c: ['#2a3850', '#475a7c'], n: 11},
    )
    b.ring(0.04, 0.009, 0, 0.345, 0, {c: ORANGE, rx: PI / 2, n: 10, m: 5})
  },
  {ground: false},
)
// The FLASHFOLD stand of order 4471: two bays, ◆ on the right as you face it, ● on the left.
define('flash_stand', b => {
  b.chamfer(2.3, 0.14, 0.74, 0, 0.07, 0, {c: SLATE, r: 0.03})
  b.box(2.24, 0.03, 0.02, 0, 0.12, -0.372, {c: CYAN, glow: true})
  for (const x of [-1.1, 0, 1.1]) b.chamfer(0.09, 1.75, 0.66, x, 1.0, 0, {c: x ? ORANGE : GOLD, r: 0.02})
  for (const y of [0.62, 1.0]) b.chamfer(2.16, 0.05, 0.6, 0, y, 0, {c: CREAM, r: 0.012})
  b.box(2.12, 1.5, 0.04, 0, 1.05, 0.29, {c: SLATE})
  b.chamfer(2.4, 0.46, 0.3, 0, 2.06, 0.04, {c: ORANGE, r: 0.06})
  b.box(2.1, 0.025, 0.02, 0, 1.82, -0.12, {c: '#fff3c8', glow: true})
  for (const [x, c, n] of [[-0.54, '#48cdb8', 14], [0.54, '#ff6f9d', 4]]) {
    b.cyl(0.27, 0.03, x, 1.34, 0.255, {c, rx: PI / 2, n})
    for (const y of [0.18, 0.645])
      for (const k of [-0.3, 0, 0.3]) b.chamfer(0.24, 0.32, 0.12, x + k, y + 0.17, 0.05, {c: mix(c, k ? DARK : WHITE, 0.18), r: 0.01})
  }
  for (const s of [-1, 1]) b.ball(0.09, s * 1.2, 2.1, 0.04, {c: CYAN, gem: true, glow: true})
})
// The creature behind the veil: two eyes and the tips of its fingers.
define(
  'peeper',
  b => {
    for (const s of [-1, 1]) {
      b.ball(0.075, s * 0.12, 0, 0, {c: '#ffe9a0', n: 14, glow: true, s: [1, 0.86, 0.6]})
      b.ball(0.036, s * 0.112, 0.004, -0.036, {c: '#24102e', n: 10, s: [0.62, 1.3, 0.6]})
      for (let i = 0; i < 3; i++)
        b.bar(
          [[s * (0.3 + i * 0.05), -0.34, 0.03], [s * (0.3 + i * 0.05), -0.24 + i * 0.012, -0.02], [s * (0.3 + i * 0.05), -0.27, -0.06]],
          0.017,
          {c: '#6d3f9e', n: 6},
        )
    }
  },
  {ground: false},
)
