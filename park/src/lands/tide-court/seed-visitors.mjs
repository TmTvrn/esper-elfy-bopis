// The visiting family and distant guests of Seed Court (people0, so Hide guests clears them).
import {cos, ctx} from '../../core/scene-context.mjs'

export function buildSeedVisitors({
  sides,
  line,
  gem,
  disc,
  ink,
  gold,
  tri,
  rose,
  face,
  plum,
  lathe,
  leaf,
  sun,
  cream,
  bevelLeaf,
  violet,
  guide,
  bronze,
  aqua,
  star,
  mint,
  jade,
  plate,
  wine,
  skiff,
  tQuad,
  amber,
  finish,
  finishGlass,
}) {
  // =========================================================================
  // 6. CURIOUS ALIEN FAMILY & DISTANT BACKGROUND VISITORS (people0)
  // All portable guest props stay in people0 so Hide guests clears them cleanly.
  // =========================================================================
  function boots(x, y, v, k, c, seat = false) {
    for (const s of sides) {
      const a = x + s * 0.11 * k,
        b = v + s * 0.082 * k
      line(
        [[a, y + 0.091 * k, b], [a, y + 0.329 * k, b], [a - s * 0.045 * k, y + 0.506 * k, b - (seat ? 0.18 : 0)]],
        0.062 * k,
        c,
        0.084 * k,
      )
      gem(a + 0.034 * k, y + 0.081 * k, b + 0.036 * k, 0.125 * k, 0.087 * k, 0.111 * k, c)
      disc(a + 0.036 * k, y + 0.022 * k, b + 0.039 * k, 0.131 * k, 0.105 * k, ink)
      gem(a + 0.106 * k, y + 0.094 * k, b + 0.085 * k, 0.058 * k, 0.034 * k, 0.04 * k, gold)
    }
  }
  function eyes(x, y, z, w, c) {
    for (const s of sides) {
      const u = x + s * 0.416 * w
      gem(u, y, z, 0.232 * w, 0.352 * w, 0.106 * w, ink, 8)
      gem(u + 0.056 * w, y + 0.035 * w, z + 0.09 * w, 0.122 * w, 0.206 * w, 0.05 * w, c)
      gem(u + 0.11 * w, y + 0.15 * w, z + 0.128 * w, 0.06 * w, 0.076 * w, 0.036 * w, '#fffce8', 5)
    }
    tri([x - 0.092 * w, y - 0.28 * w, z], [x + 0.18 * w, y - 0.22 * w, z], [x + 0.082 * w, y - 0.425 * w, z + 0.008], ink, ink, rose)
  }
  function hand(x, y, z, c, k = 1) {
    gem(x, y, z, 0.076 * k, 0.064 * k, 0.072 * k, c)
    gem(x + 0.022 * k, y + 0.044 * k, z + 0.038 * k, 0.034 * k, 0.05 * k, 0.03 * k, c, 5)
  }

  // --- Tall Violet Crested Parent ---
  face(6.311, 46.43, -0.324)
  disc(0, 0.014, 0, 0.365, 0.245, ink, 10, false, 3.13)
  boots(0, 0.006, 0, 1.15, plum)
  lathe(
    0,
    0,
    [
      [0.176, 0.36, 0.285, plum],
      [0.22, 0.372, 0.272, gold],
      [0.285, 0.345, 0.25, '#c674b0'],
      [0.78, 0.202, 0.188, '#563cb0', 0.069],
      [1.14, 0.258, 0.186, '#6440bc', 0.103],
      [1.23, 0.115, 0.105, plum, 0.129],
    ],
    10,
  )
  // Embroidered golden chevron hem trim & pleated tunic panels
  for (let j = 0; j < 5; j++) {
    const x = (j - 2) * 0.131
    leaf([0.046 + x * 0.546, 1.038, 0.138], [x, 0.255 + 0.086 * cos(j * 3), 0.188 + 0.056 * cos(j - 2)], 0.092, '#7c52ac', '#ffb452')
    tri([x - 0.05, 0.24, 0.28], [x + 0.05, 0.24, 0.28], [x, 0.32, 0.275], gold, gold, sun)
  }
  // Draped lemon-gold scarf & shoulder mantle
  leaf([0.165, 1.158, 0], [-0.39, 0.74, -0.035], 0.115, gold, sun)
  leaf([0.15, 1.13, 0.08], [-0.22, 0.82, 0.16], 0.095, '#ffd24c', cream)
  gem(0.188, 1.18, 0.014, 0.288, 0.165, 0.24, '#ffbe2e', 8)
  // Lavender head + 5 swept-back pleated lavender-to-lilac crest fins
  gem(0.24, 1.435, 0.031, 0.306, 0.286, 0.238, '#c896ff', 10)
  for (let j = 0; j < 5; j++) {
    bevelLeaf(
      [0.32, 1.56 + 0.012 * j, 0.098],
      [-0.43 - j * 0.035, 1.21 + j * 0.145, -0.072],
      0.122,
      '#5e3ea3',
      ['#7650bc', '#9668d4', '#b588f2', '#d6a5ff', '#edbfff'][j],
      '#ffe8f4',
      '#fff0fa',
      -0.11,
    )
  }
  eyes(0.32, 1.418, 0.24, 0.238, sun)
  for (const s of sides) {
    line([[0.115 + s * 0.177, 1.062, 0.029], [0.11 + s * 0.255, 0.801, 0.157], [0.326 + s * 0.105, 0.913, 0.273]], 0.105, '#8145ad', 0.074)
    hand(0.33 + s * 0.106, 0.932, 0.28, violet)
  }
  // Illustrated park brochure in hand + star-stamped woven basket of glowing treasures
  guide(0.368, 0.854, 0.318, 0.31)
  lathe(
    -0.173,
    0.284,
    [[0.359, 0.144, 0.095, bronze], [0.58, 0.194, 0.13, '#f47d28'], [0.615, 0.206, 0.136, gold], [0.634, 0.195, 0.128, bronze]],
    8,
  )
  line([[-0.325, 0.602, 0.279], [-0.282, 0.846, 0.262], [-0.156, 0.884, 0.23], [-0.024, 0.778, 0.27], [0.004, 0.593, 0.278]], 0.024, gold)
  for (let j = 0; j < 3; j++) gem(-0.254 + j * 0.076, 0.646, 0.282, 0.062, 0.094, 0.05, [aqua, rose, sun][j], 6)
  star(-0.171, 0.484, 0.422, 0.084, sun)

  // --- Curious Pointing Turquoise-Crowned Kid ---
  face(5.366, 46.64, -0.18)
  disc(0, 0.015, 0, 0.29, 0.195, ink, 9, false, 3.1)
  boots(0, 0.004, 0, 0.79, plum)
  lathe(
    0,
    0,
    [
      [0.182, 0.268, 0.21, bronze, -0.061],
      [0.22, 0.276, 0.214, sun, -0.058],
      [0.574, 0.154, 0.115, '#ff7238', 0.072],
      [0.645, 0.136, 0.12, '#ffc84b', 0.08],
    ],
    9,
  )
  // Cozy flared apricot poncho with cream-gold chevron border trim
  leaf([0.145, 0.642, 0.055], [-0.35, 0.272, 0.118], 0.132, '#ff964f', sun)
  for (let j = -2; j <= 2; j++)
    tri([-0.06 + j * 0.095, 0.23, 0.21], [0.0 + j * 0.095, 0.23, 0.21], [-0.03 + j * 0.095, 0.3, 0.2], sun, sun, cream)
  // Periwinkle head + 2 perky turquoise-mint head fins + cheek tufts
  gem(0.102, 0.795, 0, 0.242, 0.216, 0.196, '#92cefc', 9)
  for (const j of [0, 1]) {
    bevelLeaf(
      [0.126, 0.842, 0.034],
      [-0.36 + j * 0.16, 0.915 + 0.215 * j, -0.04],
      0.105,
      '#146a9c',
      j ? '#18b8a0' : '#3c9be0',
      mint,
      '#c6fff4',
      -0.085,
    )
    leaf([0.058, 0.697, 0.012], [-0.22 + j * 0.048, 0.55 + j * 0.15, 0.022], 0.058, '#388bb2', mint)
  }
  eyes(0.2, 0.818, 0.148, 0.172, sun)
  // Extended pointing sleeve & mitten hand aiming eagerly at the map pushbuttons
  line([[0.018, 0.568, 0.089], [0.216, 0.562, 0.158], [0.402, 0.636, 0.096]], 0.066, '#ffc56e', 0.04)
  hand(0.426, 0.65, 0.092, '#aebeff', 0.86)
  line([[0.432, 0.66, 0.086], [0.566, 0.658, 0.032]], 0.028, '#d4d2ff', 0.018)

  // --- Seated Companion Kid with Persimmon Spindle Hat & Boxed Hover-Skiff ---
  face(7.035, 46.188, -0.25)
  boots(0, 0.207, 0.096, 0.734, '#5a2e63', true)
  lathe(
    0,
    -0.156,
    [[0.518, 0.228, 0.16, gold], [0.567, 0.222, 0.175, '#155e6a'], [0.822, 0.132, 0.112, '#22a298'], [0.852, 0.138, 0.115, gold]],
    8,
  )
  gem(0, 1.018, -0.138, 0.216, 0.226, 0.194, '#452251', 9)
  gem(0.046, 1.012, -0.024, 0.175, 0.166, 0.115, '#120a24', 9)
  for (const s of sides) {
    // Glowing golden coin-eyes inside the dark hood
    gem(0.048 + s * 0.064, 1.036, 0.09, 0.028, 0.052, 0.018, sun, 6)
    line([[s * 0.148, 0.801, -0.112], [s * 0.186, 0.676, 0.018], [s * 0.162, 0.661, 0.121]], 0.06, jade, 0.042)
    hand(s * 0.154, 0.644, 0.125, violet, 0.76)
  }
  // Tall persimmon-coral pointed spindle hat with broad golden brim & finial bead
  lathe(
    0,
    -0.128,
    [
      [1.087, 0.276, 0.212, gold],
      [1.136, 0.264, 0.196, '#ff8636'],
      [1.295, 0.104, 0.116, '#f04848', -0.07],
      [1.385, 0.022, 0.022, gold, -0.122],
    ],
    9,
  )
  gem(-0.124, 1.4, -0.128, 0.044, 0.062, 0.046, gold, 6)
  // Miniature boxed pink hover-skiff on velvet base inside a clear faceted display case
  plate(0, 0.617, 0.188, 0.308, 0.056, 0.172, wine, 0.024, gold)
  line([[-0.148, 0.642, 0.17], [-0.148, 0.816, 0.17], [0.148, 0.816, 0.17], [0.148, 0.642, 0.17]], 0.008, '#b4fff2')
  line([[-0.148, 0.642, 0.085], [-0.148, 0.816, 0.085], [0.148, 0.816, 0.085], [0.148, 0.642, 0.085]], 0.006, mint)
  for (const s of sides)
    line([[s * 0.148, 0.816, 0.085], [s * 0.148, 0.816, 0.17]], 0.007, '#b4fff2')
  skiff(0, 0.714, 0.132, 0.118)
  // Translucent glass display box panes (kept in people0 so Hide guests clears them!)
  tQuad(
    [-0.146, 0.644, 0.17],
    [0.146, 0.644, 0.17],
    [0.146, 0.814, 0.17],
    [-0.146, 0.814, 0.17],
    '#b8fff5',
    '#e8ffff',
    '#ffffff',
    '#a8fff0',
  )
  tQuad(
    [-0.146, 0.814, 0.17],
    [0.146, 0.814, 0.17],
    [0.146, 0.814, 0.085],
    [-0.146, 0.814, 0.085],
    '#e8ffff',
    '#ffffff',
    '#a8fff0',
    '#b8fff5',
  )
  for (const s of sides)
    tQuad(
      [s * 0.146, 0.644, 0.085],
      [s * 0.146, 0.644, 0.17],
      [s * 0.146, 0.814, 0.17],
      [s * 0.146, 0.814, 0.085],
      '#9cf8ee',
      '#d4ffff',
      '#ffffff',
      '#9cf8ee',
    )

  // --- Distant Background Life (visible through the sunny right arch gap) ---
  // 1. Tiny distant visitor pushing a cheerful glowing hover-cart on dry concourse floor
  face(-6.8, 42.2, 0.6)
  disc(0, 0.015, 0, 0.32, 0.26, ink, 8, false, 2.5)
  lathe(0, 0, [[0.08, 0.22, 0.18, plum], [0.75, 0.14, 0.12, '#6b45b8'], [1.06, 0.16, 0.13, gold]], 7)
  gem(0.05, 1.26, 0.02, 0.18, 0.18, 0.16, '#c290ff', 7)
  for (let j = 0; j < 3; j++) leaf([0.1, 1.34, 0.04], [-0.26, 1.16 + j * 0.11, -0.04], 0.075, '#8d5ed1', '#f2c8ff')
  // Little rolling/hovering crate-cart ahead of the distant visitor
  plate(0.42, 0.38, 0.12, 0.48, 0.24, 0.32, '#268e8a', 0.03, gold)
  line([[0.18, 0.68, 0.12], [0.22, 0.48, 0.12]], 0.025, gold)
  for (let j = 0; j < 3; j++) gem(0.32 + j * 0.11, 0.54, 0.12, 0.06, 0.075, 0.06, [amber, mint, rose][j], 5)
  // 2. Pair of tiny distant balcony visitors leaning along the curved helix rail
  const hPt = (ctx.helix || []).find(([, x, y, z]) => x < -3.2 && x > -6.5 && z > 38 && y > 2.3 && y < 4.6)
  if (hPt) {
    const [, hx, hy, hz] = hPt
    for (const [dx, dz, cloak] of [[0, 0, '#6e48b8'], [0.52, 0.22, '#54369a']]) {
      face(hx + dx, hz + dz, 2.5)
      lathe(0, 0, [[hy + 0.04, 0.2, 0.16, plum], [hy + 0.78, 0.13, 0.12, cloak], [hy + 1.04, 0.14, 0.12, gold]], 6)
      gem(0, hy + 1.22, 0.02, 0.16, 0.16, 0.14, '#c596ff', 6)
      leaf([0.05, hy + 1.3, 0.02], [-0.24, hy + 1.22, -0.04], 0.07, '#9568d6', '#f0ccff')
    }
  }
  finish('people0', 'Seed Court • choosing the next stop')
  finishGlass('people0', 'Seed Court • skiff display case glass', 0.26)
}
