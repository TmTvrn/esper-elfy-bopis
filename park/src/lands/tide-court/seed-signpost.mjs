// The Seed Court signpost and map totem.
import {cos, sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildSeedSignpost({
  face,
  lathe,
  ink,
  deepPlum,
  gold,
  mint,
  aqua,
  jade,
  quad,
  tri,
  bronze,
  sun,
  useLift,
  sides,
  bevelLeaf,
  leaf,
  gem,
  star,
  cream,
  plate,
  line,
  wine,
  rose,
  berry,
  plum,
  disc,
  skiff,
  amber,
  finish,
}) {
  // =========================================================================
  // 1. HERO SEED COURT SIGNPOST & INTERACTIVE MAP TOTEM (signs0)
  // Preserves BOTH faces of signs.mjs: SEED COURT · S0 header, exact order
  // (FOSSIL DIG, TIDEKEEPER, SKIFF WORKS, WC, LIFTS), all 16-way arrows, and
  // the real child-height courtMap canvas at u∈[-.378,.378], y∈[.684,1.566].
  // =========================================================================
  face(4.2, 46.2)
  // Fluted blackcurrant pedestal with glowing mint collar & flared brass cradle
  lathe(
    0,
    0,
    [
      [0.015, 0.57, 0.47, ink],
      [0.07, 0.575, 0.46, deepPlum],
      [0.27, 0.485, 0.4, '#692c5d'],
      [0.305, 0.465, 0.385, gold],
      [0.34, 0.42, 0.355, ink],
      [0.385, 0.435, 0.37, mint],
      [0.43, 0.405, 0.33, aqua],
      [0.475, 0.365, 0.27, jade],
      [0.745, 0.58, 0.13, '#1c4e66'],
    ],
    14,
  )
  // 14 sculptural vertical flutes around the blackcurrant pedestal base
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14,
      rx = cos(a),
      rz = sin(a)
    const b0 = [rx * 0.56, 0.05, rz * 0.455],
      b1 = [rx * 0.475, 0.285, rz * 0.39],
      b2 = [rx * 0.515, 0.265, rz * 0.42]
    const a2 = a + tau / 28,
      r2x = cos(a2),
      r2z = sin(a2)
    const m0 = [r2x * 0.52, 0.05, r2z * 0.425],
      m1 = [r2x * 0.445, 0.28, r2z * 0.365]
    quad(b0, m0, m1, b1, ink, deepPlum, '#7c396f', '#9a4c84')
    tri(b1, m1, b2, gold, bronze, sun)
  }
  const RAISE = () => 0.5,
    BEND = y => 0.5 * Math.min(1, Math.max(0, (y - 1.25) / 0.45))
  useLift(RAISE)
  // Radiant sea-glass mint & emerald botanical leaf crown atop the sign
  for (const s of sides) {
    bevelLeaf([s * 0.06, 3.63, 0], [s * 0.86, 4.34, 0], 0.26, '#095f66', '#1bb599', '#7affdd', gold, -s * 0.08)
    leaf([s * 0.14, 3.62, 0], [s * 0.58, 4.18, 0.04], 0.135, '#0b7e76', mint, s * 0.04)
    leaf([s * 0.36, 3.66, -0.02], [s * 0.78, 3.96, -0.04], 0.115, '#0a6d6e', gold, -s * 0.05)
  }
  // Hovering faceted golden diamond-seed crystal & petal calyx cup
  lathe(0, 0, [[3.69, 0.22, 0.14, bronze], [3.77, 0.28, 0.18, gold], [3.84, 0.18, 0.13, sun]], 8)
  gem(0, 4.23, 0, 0.175, 0.31, 0.175, '#ffbc28', 8)
  gem(0, 4.27, 0, 0.11, 0.22, 0.135, sun, 6)
  for (const side of sides) {
    face(4.2, 46.2, side === 1 ? 0 : Math.PI)
    useLift(RAISE)
    star(0, 4.23, 0.178, 0.135, cream)
    // Crisp brass framing around the header and five direction blades.
    // All original text sits at v=.090 and arrows at v=.093; keep faces clear!
    for (let i = -1; i < 5; i++) {
      const top = i === -1,
        y = top ? 3.42 : 2.97 - i * 0.3,
        w = top ? 2.46 : 2.1,
        h = top ? 0.596 : 0.298
      plate(0, y, 0.083, w, h, 0.083, gold, 0.046, bronze)
      if (top) {
        // Stepped outer corner rails strictly outside the 2.30 x 0.50 header text plate
        for (const s of sides) {
          plate(s * 1.21, y, 0.097, 0.055, 0.52, 0.022, gold, 0.012, sun)
          gem(s * 1.215, y, 0.112, 0.024, 0.065, 0.018, sun, 6)
        }
        plate(0, y + 0.282, 0.094, 2.38, 0.024, 0.018, gold, 0.006, sun)
        plate(0, y - 0.282, 0.094, 2.38, 0.024, 0.018, bronze, 0.006, gold)
      } else {
        // Gold column divider between arrow (u=-.84) and text (u=-.55..+.99)
        plate(-0.583, y, 0.101, 0.02, 0.226, 0.018, gold, 0.004, sun)
        plate(-0.661, y, 0.085, 0.625, 0.273, 0.008, ink, 0.018)
        // Tiny brass end studs outside u=±1.00 and slim divider strip between rows
        for (const s of sides) plate(s * 1.032, y, 0.096, 0.042, 0.24, 0.018, gold, 0.008, sun)
        plate(0, y + 0.146, 0.093, 2.04, 0.014, 0.012, bronze, 0.003, gold)
      }
    }
    // Sweeping pomegranate-red & amber-gold living seed husk wings flanking both sides
    for (const s of sides) {
      useLift(BEND)
      const P = (u, y, v) => [s * u, y, v]
      const rail = [
        P(0.42, 1.21, 0.018),
        P(1.19, 1.62, 0.024),
        P(1.33, 2.16, 0.045),
        P(1.44, 2.71, 0.032),
        P(1.34, 3.15, 0.02),
        P(1.2, 3.62, 0.01),
      ]
      line(rail, 0.142, wine, 0.082)
      line(
        rail.map(([x, y, z]) => [x, y, z + 0.126]),
        0.038,
        gold,
        0.016,
      )
      line(
        rail.map(([x, y, z]) => [x - s * 0.075, y, z + 0.055]),
        0.048,
        ink,
        0.025,
      )
      for (let j = 1; j < 5; j++) {
        const a = rail[j - 1],
          b = rail[j]
        bevelLeaf(
          a,
          [b[0] + s * (j === 4 ? -0.08 : 0.24), b[1] + 0.26, 0.022],
          0.185,
          wine,
          j % 2 ? rose : berry,
          '#ff6e54',
          gold,
          -s * 0.08,
        )
      }
      // Twining emerald botanical vine & luminous faceted amethyst seed kernels
      line(
        [P(0.58, 1.37, 0.109), P(1.15, 1.58, 0.125), P(1.22, 2.05, 0.162), P(1.31, 2.15, 0.168), P(1.4, 2.08, 0.168)],
        0.066,
        jade,
        0.022,
      )
      for (const [x, y, r] of [[1.36, 2.04, 0.112], [1.25, 1.81, 0.098], [1.16, 2.46, 0.082]]) {
        gem(s * x, y, 0.182, r, r * 1.14, r * 0.94, '#c94cf4', 7)
        star(s * x - 0.025 * s, y + 0.02, 0.182 + r * 0.96, 0.042, '#fff4fe')
      }
      useLift(y => 0)
      // Almond-shaped golden map cavity bezel framing the real child-height courtMap
      // (strictly keeping u∈[-.382,.382], y∈[.680,1.570] unobstructed!)
      line(
        [
          P(0.18, 0.505, 0.027),
          P(0.59, 0.655, 0.046),
          P(0.87, 1.03, 0.038),
          P(0.77, 1.41, 0.042),
          P(0.47, 1.605, 0.04),
          P(0, 1.648, 0.038),
        ],
        0.098,
        plum,
        0.054,
      )
      line(
        [
          P(0.18, 0.505, 0.128),
          P(0.59, 0.655, 0.128),
          P(0.87, 1.03, 0.122),
          P(0.77, 1.41, 0.118),
          P(0.47, 1.605, 0.109),
          P(0, 1.615, 0.098),
        ],
        0.032,
        gold,
        0.016,
      )
      plate(s * 0.58, 1.115, 0.077, 0.46, 0.69, 0.075, '#113c60', 0.16, '#1f6c88')
      // Lower corner luminous amethyst map crystals (safely outside |u|=.382)
      for (const [cx, cy, ch] of [[0.49, 0.76, 0.085], [0.61, 0.81, 0.065]]) {
        gem(s * cx, cy, 0.125, 0.042, ch, 0.04, '#c060f5', 6)
      }
      // 3D miniature relief park islands flanking the real map (geographic side*s>0)
      const fossil = side * s > 0 // Plan west is to the right on the north approach.
      const routeCol = fossil ? '#ff9438' : '#ef7bff'
      // Glowing route tube bends at |u|=.42 below y=.684 so it never clips courtMap
      line([P(0.355, 0.575, 0.138), P(0.42, 0.665, 0.144), P(0.61, 0.87, 0.146), P(0.61, 1.01, 0.148)], 0.02, routeCol)
      if (fossil) {
        // Stepped rust-terracotta cliff island + crisp coiled ivory ammonite fossil
        gem(s * 0.605, 1.07, 0.135, 0.195, 0.075, 0.115, '#a83c24', 7)
        gem(s * 0.605, 1.14, 0.152, 0.152, 0.058, 0.095, '#e06e34', 7)
        gem(s * 0.605, 1.19, 0.165, 0.105, 0.04, 0.07, '#f8a852', 6)
        const sp = Array.from({length: 18}, (_, i) => [s * 0.605 + 0.0072 * i * cos(i * 0.64), 1.255 + 0.0072 * i * sin(i * 0.64), 0.192])
        line(sp, 0.016, cream, 0.028)
        gem(s * 0.71, 1.17, 0.165, 0.028, 0.065, 0.028, gold, 5)
      } else {
        // Stepped emerald-jade runway island + coral hover-skiff on glowing mint pad
        gem(s * 0.605, 1.07, 0.135, 0.195, 0.075, 0.115, '#0b6660', 7)
        gem(s * 0.605, 1.14, 0.152, 0.155, 0.056, 0.095, '#1da484', 7)
        disc(s * 0.605, 1.185, 0.17, 0.095, 0.055, mint, 8, true)
        skiff(s * 0.605, 1.225, 0.175, 0.165)
      }
    }
    useLift(y => 0)
    // Lower tactile glowing pushbutton console (strictly below courtMap y=.684)
    plate(0, 0.562, 0.192, 1.18, 0.224, 0.175, plum, 0.088, gold)
    plate(0, 0.452, 0.202, 1.06, 0.024, 0.065, gold, 0.008, sun)
    for (const s of [-1, 0, 1]) {
      const isCenter = !s,
        isFossil = side * s > 0
      const c = isCenter ? aqua : isFossil ? amber : rose
      const hi = isCenter ? '#b6ffff' : isFossil ? sun : '#ffc2da'
      const bx = s * 0.355
      disc(bx, 0.565, 0.206, 0.148, 0.098, gold, 6, true)
      disc(bx, 0.565, 0.213, 0.126, 0.084, c, 6, true)
      disc(bx, 0.565, 0.218, 0.098, 0.066, isCenter ? '#0999c8' : ink, 6, true)
      if (isFossil && !isCenter) {
        // Crisp coiled fossil spiral icon on the orange button
        const bp = Array.from({length: 10}, (_, i) => [bx + 0.0055 * i * cos(i * 0.85), 0.565 + 0.0055 * i * sin(i * 0.85), 0.224])
        line(bp, 0.009, hi, 0.013)
      } else if (!isCenter) {
        // Crisp mini skiff wing icon on the rose-magenta button
        leaf([bx - 0.065, 0.555, 0.224], [bx + 0.068, 0.578, 0.224], 0.028, hi, cream, -0.012)
        line([[bx - 0.042, 0.536, 0.224], [bx + 0.045, 0.542, 0.224]], 0.007, mint)
      }
    }
    // Active center Tidekeeper pushbutton: luminous cyan glow bar + smiling face & crown
    plate(0, 0.666, 0.168, 0.064, 0.032, 0.042, aqua, 0.008, '#c8ffff')
    gem(0, 0.568, 0.226, 0.092, 0.066, 0.042, '#2288f5', 8)
    for (const s of sides) {
      gem(0.046 * s, 0.582, 0.256, 0.02, 0.024, 0.01, sun, 5)
      leaf([s * 0.074, 0.564, 0.236], [s * 0.162, 0.604, 0.218], 0.024, jade, mint)
      gem(0.022 * s, 0.632, 0.222, 0.028, 0.026, 0.02, gold, 5)
    }
    gem(0, 0.639, 0.224, 0.022, 0.028, 0.02, sun, 5)
    line([[-0.022, 0.55, 0.266], [0, 0.536, 0.266], [0.022, 0.55, 0.266]], 0.007, sun)
  }
  useLift(y => 0)
  finish('signs0', 'Seed Court • twin enamel husks and relief map')
}
