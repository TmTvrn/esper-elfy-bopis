// Floor pavers and the rear wall of lit cubbies with collectible bots behind the Bolt Crew workshop.
import {fire, gold, C, mint, sun, ink, berry, pear, steel, frame, PI} from './bolt-crew-kit.mjs'
import {cos, sin} from '../../core/scene-context.mjs'

// Helper for collectible low-poly mini-bots displayed inside the rear glowing showcase cubbies.
function showcaseBot(R, x, y, z, style) {
  const pal = [
    [fire, gold, C.ivo, mint],
    [C.cyan, C.bl, C.ivo, sun],
    [C.red, gold, ink, mint],
    [berry, C.pink, C.cyan, sun],
    [C.brz, C.lime, C.ivo, pear],
    [C.teal, C.org, steel, mint],
    [gold, fire, C.navy, sun],
  ][style % 7]
  const [c1, c2, c3, glowCol] = pal
  R.box(x, y + 0.012, z, 0.24, 0.024, 0.18, ink) // dark display plinth
  const k = style % 4
  if (k === 0) {
    // Chunky upright mecha-bot
    R.box(x, y + 0.15, z, 0.13, 0.13, 0.09, c1)
    R.box(x, y + 0.15, z + 0.048, 0.08, 0.07, 0.016, c2)
    R.ball(x, y + 0.255, z, 0.056, 0.052, 0.05, c3)
    R.box(x, y + 0.255, z + 0.046, 0.054, 0.02, 0.014, glowCol, 0, 0, 0, true)
    for (const d of [-1, 1]) {
      R.box(x + d * 0.092, y + 0.15, z, 0.042, 0.12, 0.048, c2, 0, 0, d * 0.18)
      R.box(x + d * 0.046, y + 0.056, z, 0.046, 0.076, 0.062, c1)
    }
  } else if (k === 1) {
    // Compact wheeled rover-bot with turret head
    R.box(x, y + 0.082, z, 0.2, 0.068, 0.11, c1)
    R.box(x - 0.04, y + 0.14, z, 0.09, 0.064, 0.095, c3)
    R.box(x + 0.04, y + 0.145, z, 0.075, 0.075, 0.075, c2)
    R.box(x + 0.04, y + 0.15, z + 0.042, 0.042, 0.024, 0.014, glowCol, 0, 0, 0, true)
    for (const d of [-1, 1]) R.cyl(x + d * 0.068, y + 0.048, z + 0.058, 0.034, 0.024, 'z', ink)
  } else if (k === 2) {
    // Tall articulated strider-walker
    R.box(x, y + 0.215, z, 0.12, 0.075, 0.075, c1)
    R.ball(x, y + 0.285, z, 0.046, 0.042, 0.042, c2)
    R.box(x, y + 0.285, z + 0.038, 0.038, 0.018, 0.012, glowCol, 0, 0, 0, true)
    for (const d of [-1, 1]) {
      R.beam([x + d * 0.042, y + 0.185, z], [x + d * 0.078, y + 0.11, z], 0.018, c2)
      R.beam([x + d * 0.078, y + 0.11, z], [x + d * 0.052, y + 0.028, z], 0.016, c1)
      R.box(x + d * 0.052, y + 0.028, z, 0.048, 0.024, 0.064, c3)
    }
  } else {
    // Twin-claw / stacked tower-bot
    R.box(x, y + 0.075, z, 0.16, 0.075, 0.1, c1)
    R.box(x, y + 0.15, z, 0.12, 0.07, 0.09, c2)
    R.box(x, y + 0.22, z, 0.09, 0.065, 0.08, c3)
    R.ball(x, y + 0.285, z, 0.042, 0.042, 0.042, glowCol, true, 'seed')
    for (const d of [-1, 1]) R.beam([x + d * 0.07, y + 0.14, z], [x + d * 0.105, y + 0.23, z + 0.02], 0.014, c2)
  }
}

export function shopFinish() {
  const F = frame(0, 0, 69, -PI / 2),
    {box, face} = F
  // Split hex pavers with a broken line of reflected honey, cyan and violet highlights (wide yellow-dashed aisle stays 100% open).
  const plum = ['#392642', '#422c4c', '#34253f', '#452b49', '#32233f', '#3c2743']
  box(-1.656, 0.0805, 4.348, 4.236, 0.001, 8.744, '#251d33')
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 26; j++) {
      const x = -3.61 + i * 0.293,
        z = 0.239 + 0.338 * j + (i % 2) * 0.169
      if (z > 8.555) continue
      const k = (17 * i + 11 * j) % 6,
        p = plum[k]
      const q =
        i === 4 && j % 4 === 1 ? '#a45f5e' : i === 7 && j % 3 === 0 ? '#65588c' : i === 2 && j % 3 === 1 ? '#345668' : plum[(k + 1) % 6]
      face(
        Array.from({length: 6}, (_, n) => [x + 0.191 * cos((n * PI) / 3), 0.082, z + 0.191 * sin((n * PI) / 3)]),
        [p, p, q, q, p, p],
      )
    }
  for (let i = 0; i < 7; i++) {
    F.shadow(-3.306, 0.083, 8.05 - i * 1.15, 0.648, 0.533, '#261831')
    for (let k = 0; k < 3; k++)
      box(-2.767 + k * 0.124, 0.0832, 8.15 - i * 1.15 - 0.077 * k, 0.126, 0.001, 0.054, ['#2c7e86', '#3f5470', '#403456'][k], 0, -0.28)
  }
  // ---- REAR GLOWING SHOWCASE CUBBIES (2 rows x 7 illuminated cubbies packed with collectible bots) ----
  const R = frame(-2, 0.08, 69.08, -PI / 2)
  // Dark plum lower storage cabinetry with recessed drawers & brass handles
  R.box(1.78, 0.42, -0.12, 3.62, 0.84, 0.36, '#2f213b')
  R.box(1.78, 0.855, -0.06, 3.64, 0.045, 0.42, '#462d54')
  R.box(1.78, 0.862, 0.152, 3.62, 0.024, 0.02, gold)
  for (let i = 0; i < 7; i++) {
    const cx = 0.28 + i * 0.5
    for (let r = 0; r < 2; r++) {
      const dy = 0.22 + r * 0.36
      R.box(cx, dy, 0.068, 0.43, 0.29, 0.02, '#3c2b4a')
      R.box(cx, dy + 0.04, 0.082, 0.14, 0.024, 0.014, gold)
    }
  }
  // Two glowing golden-amber showcase cubby rows (y=0.88..1.42 and y=1.44..1.98)
  R.box(1.78, 1.45, -0.18, 3.62, 1.18, 0.06, '#251633')
  for (const sy of [0.88, 1.43, 2.0]) {
    R.box(1.78, sy, -0.04, 3.64, 0.048, 0.42, '#6e3040')
    R.box(1.78, sy - 0.006, 0.172, 3.62, 0.026, 0.022, gold)
  }
  for (let i = 0; i <= 7; i++) {
    // the first two places below are one wide shelf, so a divider does not cut through the packs
    const h = i === 1 ? 0.57 : 1.14,
      y = i === 1 ? 1.725 : 1.44
    R.box(0.03 + i * 0.5, y, -0.04, 0.042, h, 0.38, '#42244c')
    R.box(0.03 + i * 0.5, y, 0.154, 0.018, h - 0.02, 0.016, gold)
  }
  for (let row = 0; row < 2; row++) {
    const y0 = row ? 1.455 : 0.905
    for (let i = 0; i < 7; i++) {
      const cx = 0.28 + i * 0.5
      // Vibrant cubby back card + warm amber overhead LED bar + soft additive golden showcase wash
      const cardCol = ['#1f4b9c', '#246e8c', '#72264e', '#2c4c96', '#522878', '#1f6b6e', '#7a3822'][(i + row * 3) % 7]
      R.box(cx, y0 + 0.24, -0.12, 0.45, 0.48, 0.02, cardCol)
      R.box(cx, y0 + 0.465, 0.02, 0.41, 0.022, 0.05, sun, 0, 0, 0, true)
      R.face(
        [[cx - 0.21, y0 + 0.45, 0.04], [cx + 0.21, y0 + 0.45, 0.04], [cx + 0.21, y0 + 0.04, -0.08], [cx - 0.21, y0 + 0.04, -0.08]],
        ['#ffd868', '#ffd868', '#301606', '#301606'],
        'glow',
      )
      // Individually sculpted colorful collectible mini-bot inside every cubby!
      // The first two places of the lower row are for the Clickle packs alone, so their names can be read.
      if (row || i > 1) showcaseBot(R, cx, y0, 0.01, i + row * 3)
    }
  }
}
