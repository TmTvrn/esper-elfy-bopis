// The turnout on the right of the Tide Way gallery: numbered lightboxes, bay lighting and the supply cubbies with their
// domed sail impellers.
import {cos, sin} from '../../../core/scene-context.mjs'
import {addScaled} from '../../../core/points.mjs'
import {tau} from '../../../core/math.mjs'

export function buildTideBays(gallery) {
  const {
    ink,
    navy,
    petrol,
    teal,
    aqua,
    foam,
    sun,
    amber,
    lemon,
    white,
    bronze,
    red,
    silver,
    pink,
    ice,
    sides,
    glassBase,
    tri,
    quad,
    gTri,
    gQuad,
    box,
    rod,
    disk,
    gDisk,
    shade,
    gem,
    cbox,
    port,
  } = gallery
  // ============================================================================
  // 6. RIGHT TURNOUT LIGHTBOXES (01, 02, 03), BAY LIGHTING & SUPPLY CUBBIES
  // ============================================================================
  const digits = ['abcedf', 'bc', 'abged', 'abgcd']
  const edges = {a: [0, 1], b: [0.64, 0.5], c: [0.64, -0.5], d: [0, -1], e: [-0.64, -0.5], f: [-0.64, 0.5], g: [0, 0]}
  for (const [a, b, n] of [[-31, -26, 1], [-21, -14, 2], [-9, -4, 3]]) {
    const x = a + 0.89,
      h = 2.684,
      z = 9.363
    box(x, 2.9, 9.242, 0.13, 0.28, 0.32, navy)
    box(x, 2.98, 9.242, 0.16, 0.05, 0.35, bronze)
    rod([x - 0.072, h, z], [x + 0.072, h, z], 0.294, bronze)
    for (const s of sides) {
      for (const [d, r, A, B] of [[0.073, 0.29, sun, amber], [0.075, 0.242, white, lemon]])
        disk([x + s * d, h, z], [0, r, 0], [0, 0, r], A, B, 16)
      for (let j = 0; j < 2; j++)
        for (const seg of digits[j ? n : 0]) {
          const [u, v] = edges[seg],
            X = x + s * 0.079,
            Y = h + v * 0.092,
            Z = z + s * ((j - 0.5) * 0.158 + u * 0.078)
          const w = u ? 0.015 : 0.061,
            H = u ? 0.051 : 0.014
          quad([X, Y - H, Z - w], [X, Y + H, Z - w], [X, Y + H, Z + w], [X, Y - H, Z + w], ink)
        }
    }
    // Status beacon jewel (bright emerald green for open 01/03, coral pink for busy 02) + glow halo.
    const stCol = n === 2 ? pink : '#24ffaa'
    box(x, 2.669, 9.166, 0.105, 0.142, 0.325, navy)
    gem(x, 2.703, 9.712, 0.064, 0.076, 0.068, petrol, stCol, white, 10)
    box(x, 2.703, 9.627, 0.082, 0.066, 0.16, navy)
    gDisk(glassBase, [x - 0.01, 2.703, 9.715], [0, 0.145, 0], [0, 0, 0.145], white, stCol, 10)
    // Warm amber jamb sconces & recessed yellow pullout guide strips.
    for (const t of [a + 0.23, b - 0.23]) {
      box(t, 2.31, 8.96, 0.098, 0.43, 0.122, bronze)
      box(t, 2.31, 9.025, 0.068, 0.32, 0.024, white, true)
      box(t, 2.52, 9.01, 0.112, 0.038, 0.09, navy)
      box(t, 2.1, 9.01, 0.112, 0.038, 0.09, navy)
      box(t, 0.034, 8.34, 0.065, 0.006, 1.31, sun, true)
    }
    // Warm overhead turnout light troffer & floor light pool.
    box((a + b) / 2, 2.83, 8.476, b - a - 0.2, 0.122, 0.46, navy)
    box((a + b) / 2, 2.76, 8.47, b - a - 0.46, 0.028, 0.25, '#fff4ba', true)
    shade((a + b) / 2, 0.031, 8.12, (b - a) * 0.48, 0.82, '#eeaa6c', '#77607b', 12)
  }

  // Marked left-island tote stacks + upgraded rotary tide-flow meter.
  for (const [x, z, m] of [[-25.2, 13.8, 3], [-23.6, 14.5, 2], [-21.8, 13.9, 3]]) {
    shade(x, 0.246, z, 0.61, 0.4)
    for (let i = 0; i < m; i++) {
      for (const s of sides) {
        box(x + s * 0.426, 0.45 + i * 0.3, z, 0.05, 0.145, 0.125, navy)
        box(x + s * 0.45, 0.47 + i * 0.3, z, 0.036, 0.11, 0.064, sun, true)
        box(x + s * 0.235, 0.445 + i * 0.3, z - 0.32, 0.048, 0.13, 0.038, sun, true)
        box(x + s * 0.23, 0.48 + i * 0.3, z - 0.32, 0.122, 0.045, 0.038, lemon)
      }
      // Crisp miniature pink/gold sail emblem tag on the camera-facing west face of each chest.
      tri(
        [x - 0.412, 0.34 + i * 0.3, z - 0.08],
        [x - 0.412, 0.49 + i * 0.3, z],
        [x - 0.412, 0.34 + i * 0.3, z + 0.08],
        i % 2 ? pink : sun,
        white,
        i % 2 ? red : amber,
      )
    }
  }
  // Bolted brass-and-navy pedestal carrying the rotary Tide-flow dial (normal to the lane).
  box(-25.62, 0.31, 15.04, 0.44, 0.14, 0.38, navy)
  box(-25.62, 1.166, 15.04, 0.31, 1.85, 0.265, navy)
  box(-25.59, 1.87, 15.05, 0.42, 0.27, 0.345, sun)
  for (const sz of sides) rod([-25.62, 0.42, 15.04 + sz * 0.18], [-25.62, 1.82, 15.04 + sz * 0.18], 0.032, bronze)
  const dial = [-25.8, 2.13, 15.05]
  rod(dial, [-25.55, 2.13, 15.05], 0.438, navy)
  for (const [d, r, C, D] of [
    [0.01, 0.425, bronze, sun],
    [0.018, 0.375, sun, lemon],
    [0.024, 0.338, teal, navy],
    [0.032, 0.292, ice, petrol],
  ]) {
    disk(addScaled(dial, [-d, 0, 0]), [0, r, 0], [0, 0, r], C, D, 20)
  }
  for (let i = 0; i < 15; i++) {
    const p = (f, r) => addScaled(dial, [-0.038, r * sin((f * tau) / 15), r * cos((f * tau) / 15)])
    tri(p(i, 0.27), p(i, 0.33), p(i + 0.24, 0.315), ice, white, lemon)
    if (i % 3 === 0)
      disk(
        addScaled(dial, [-0.02, 0.398 * sin((i * tau) / 15), 0.398 * cos((i * tau) / 15)]),
        [0, 0.022, 0],
        [0, 0, 0.022],
        white,
        silver,
        6,
      )
  }
  tri([-25.86, 2.04, 15.2], [-25.86, 2.37, 15.03], [-25.89, 2.04, 15.03], red, white, pink)
  tri([-25.86, 2.04, 14.88], [-25.86, 2.37, 15.02], [-25.89, 2.04, 15.02], pink, lemon, '#e31d72')

  // ============================================================================
  // 7. RIGHT BAY 01 COLOR-CODED SUPPLY CUBBIES & CLEAR-DOMED SAIL IMPELLERS
  // ============================================================================
  // Latched onto the T-1 cargo niche (z=7.99, cleanly recessed behind z=9.0!).
  const cx = -28.5
  shade(cx, 0.04, 7.633, 1.48, 0.62, '#11162d', navy)
  // Heavy navy/orange service plinth with glowing amber work-strips and corner lift pads.
  box(cx, 0.218, 7.99, 2.48, 0.148, 0.21, ink)
  box(cx, 0.387, 7.99, 2.38, 0.245, 0.19, '#f88924')
  box(cx, 0.517, 7.994, 2.46, 0.042, 0.19, lemon, true)
  for (const s of sides) {
    const x = cx + s * 0.973
    box(x, 0.37, 8.096, 0.235, 0.165, 0.055, bronze)
    box(x, 0.38, 8.132, 0.176, 0.106, 0.032, white, true)
    box(x, 0.175, 8.034, 0.288, 0.038, 0.078, ice, true)
    shade(x, 0.043, 8.047, 0.3, 0.24, ice, petrol)
    gDisk(glassBase, [x, 0.052, 8.047], [0.36, 0, 0], [0, 0, 0.28], aqua, teal, 10)
    for (const t of sides) {
      const X = cx + s * (0.52 + 0.28 * t)
      box(X, 0.281, 8.11, 0.086, 0.202, 0.068, navy)
      box(X, 0.345, 8.138, 0.104, 0.07, 0.042, sun, true)
    }
  }
  port(cx, 8.098, 0.375, 0.176, 1, true)
  // Three brightly lit color-coded vertical supply cubbies (coral-pink, sea-teal, royal-lavender)
  // topped by a padded display shelf holding 3 luminous triangular sail impellers in clear dome covers!
  const cubbyCols = [['#f04c7e', '#ff8ab0', '#a0204d'], ['#0db5b8', '#64f2ec', '#096472'], ['#9460e2', '#cfa8ff', '#4f2d8c']]
  const sailCols = [pink, amber, lemon]
  for (let i = -1; i <= 1; i++) {
    const x = cx + i * 0.59,
      y = 1.01,
      z = 8.045
    const [cMid, cHi, cLo] = cubbyCols[i + 1],
      sCol = sailCols[i + 1]
    // Crisp color-coded vertical storage locker with top rim, recessed front trim & yellow handle bar.
    cbox(x, y - 0.03, z + 0.02, 0.52, 0.78, 0.2, 0.025, cHi, cMid, cLo, cMid)
    box(x, y + 0.35, z + 0.05, 0.545, 0.065, 0.22, cHi)
    box(x, y - 0.39, z + 0.06, 0.54, 0.082, 0.18, navy)
    box(x, y - 0.355, z + 0.155, 0.15, 0.102, 0.048, sun, true)
    box(x, y + 0.02, z + 0.145, 0.26, 0.042, 0.042, lemon, true)
    // Upper padded display shelf & luminous faceted triangular sail-impeller under a clear dome guard!
    box(x, y + 0.45, z + 0.04, 0.55, 0.046, 0.24, navy)
    box(x, y + 0.48, z + 0.06, 0.48, 0.025, 0.19, silver)
    const sy = y + 0.5,
      sz = z + 0.07
    for (const s of sides) {
      tri([x + s * 0.195, sy + 0.02, sz], [x + 0.012, sy + 0.42, sz + 0.01], [x, sy + 0.01, sz + 0.095], sCol, white, s < 0 ? sCol : amber)
      tri([x + s * 0.18, sy + 0.01, sz], [x, sy + 0.01, sz - 0.075], [x + 0.012, sy + 0.42, sz + 0.01], cLo, sCol, white)
    }
    // Faceted clear translucent dome cover framing each sail impeller (glassBase).
    const dPts = (h, r) => Array.from({length: 6}, (_, k) => [x + r * cos((k * tau) / 6), sy + h, sz + r * 0.62 * sin((k * tau) / 6)])
    const d0 = dPts(0.01, 0.235),
      d1 = dPts(0.35, 0.225),
      d2 = dPts(0.48, 0.125)
    for (let k = 0; k < 6; k++) {
      const n = (k + 1) % 6
      gQuad(glassBase, d0[k], d0[n], d1[n], d1[k], foam, ice, white, foam)
      gQuad(glassBase, d1[k], d1[n], d2[n], d2[k], white, foam, foam, ice)
      gTri(glassBase, d2[k], d2[n], [x, sy + 0.51, sz], white, foam, foam)
    }
    // Slim chrome dome-frame ribs catching the bay light.
    for (const s of sides) rod([x + s * 0.23, sy + 0.01, sz + 0.06], [x + s * 0.18, sy + 0.44, sz + 0.06], 0.01, foam, true)
  }
  // Yellow cargo latch lever (where the lavender crew member's hand rests) + curved magnetic charging cord.
  box(-27.82, 0.388, 8.166, 0.21, 0.31, 0.122, navy)
  rod([-27.83, 0.379, 8.25], [-27.83, 0.755, 8.25], 0.034, sun, true)
  rod([-27.95, 0.75, 8.25], [-27.58, 0.75, 8.25], 0.038, sun, true)
  box(-29.49, 0.33, 8.17, 0.24, 0.2, 0.14, navy)
  const cord = [
    [-29.485, 0.329, 8.228],
    [-29.565, 0.25, 8.292],
    [-29.776, 0.083, 8.288],
    [-30.17, 0.091, 8.08],
    [-30.57, 0.32, 7.66],
    [-30.807, 0.694, 7.62],
  ]
  for (let i = 1; i < cord.length; i++) rod(cord[i - 1], cord[i], 0.038, i === 1 ? ice : sun)
  box(-30.813, 0.695, 7.62, 0.15, 0.4, 0.36, petrol)
  box(-30.724, 0.695, 7.62, 0.045, 0.22, 0.225, ice, true)
}
