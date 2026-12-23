// The table-size Tidekeeper on her island in the Little Lagoon.
import {WLO, IX, IZ, TEAL, GOLD, CORAL, MINT, INDIGO, PLUM, PEARL, PEACH, PINK, AMBER} from './little-lagoon-layout.mjs'
import {sin, cos} from '../../core/scene-context.mjs'

export function buildTidekeeperIsland({put, beam, box, tube}) {
  // =====================================================================================================================
  // Tidekeeper island (layered beach collar, dry-sand headland, stepped moss tiers & faceted quartz/coral shore rocks)
  // =====================================================================================================================
  const top = WLO + 0.14
  put('round', IX, WLO - 0.012, IZ, 0.73, 0.16, 0.6, '#c9b183', 0, 0.4, 0) // wet-sand tidal beach collar
  put('round', IX, WLO + 0.018, IZ, 0.66, 0.22, 0.54, '#f4e5bc', 0, 0.4, 0) // warm dry-sand beach tier
  put('round', IX + 0.01, WLO + 0.072, IZ, 0.52, 0.13, 0.43, '#6cc978', 0, 0.28, 0) // lower emerald headland shelf
  put('round', IX + 0.02, WLO + 0.102, IZ, 0.4, 0.095, 0.33, '#b3ec8d', 0, 0.18, 0) // sunlit upper moss terrace
  put('stone', IX - 0.3, WLO + 0.052, IZ + 0.12, 0.14, 0.1, 0.12, '#eea9a0', 0, 0.5, 0) // NW pink shore rock (hugs N06b collar)
  put('stone', IX - 0.23, WLO + 0.075, IZ + 0.16, 0.075, 0.065, 0.07, '#f7d0c4', 0, 1.1, 0) // secondary rose quartz pebble
  put('stone', IX + 0.29, WLO + 0.042, IZ - 0.14, 0.12, 0.085, 0.1, TEAL, 0, 1.2, 0) // SE teal shore rock (hugs N06b collar)
  put('stone', IX + 0.22, WLO + 0.062, IZ - 0.19, 0.07, 0.055, 0.065, '#64ded0', 0, 0.4, 0) // secondary aqua pebble
  put('stone', IX + 0.12, WLO + 0.045, IZ + 0.25, 0.1, 0.07, 0.08, '#e9b8a8', 0, 2.2, 0)
  put('stone', IX - 0.11, WLO + 0.065, IZ - 0.22, 0.085, 0.055, 0.07, '#d8a4e8', 0, 0.8, 0) // tiny amethyst beach cobble
  // tiny alien reeds (model plant helper is far too big, so these are hand-set)
  for (const [dx, dz, h, c] of [
    [-0.22, -0.16, 0.14, '#3c9e74'],
    [-0.17, -0.2, 0.1, '#aace60'],
    [0.3, 0.1, 0.12, '#3c9e74'],
    [0.25, 0.2, 0.08, '#75d9b4'],
  ]) {
    beam([IX + dx, top - 0.02, IZ + dz], [IX + dx * 1.15, top - 0.02 + h, IZ + dz], 0.008, c)
    put('seed', IX + dx * 1.15, top - 0.02 + h, IZ + dz, 0.044, 0.044, 0.044, GOLD, 0, 0, 0, true)
  }
  // coral shrub beside the figure
  for (const [dx, dy, c] of [[-0.18, 0.16, CORAL], [-0.15, 0.12, CORAL], [-0.22, 0.1, '#ffa6b0']]) {
    beam([IX - 0.14, top - 0.01, IZ + 0.04], [IX + dx - 0.02, top + dy, IZ + 0.04 + dx * 0.3], 0.008, c)
    put('seed', IX + dx - 0.02, top + dy, IZ + 0.04 + dx * 0.3, 0.024, 0.024, 0.024, '#ffd2d9', 0, 0, 0, true)
  }

  // Tidekeeper is drawn at table scale, then enlarged by K about the island centre so he reads from the Sluice exit
  const K = 1.35,
    qx = x => IX + (x - IX) * K,
    qy = y => top + (y - top) * K,
    qz = z => IZ + (z - IZ) * K,
    qp = p => [qx(p[0]), qy(p[1]), qz(p[2])]
  const sput = (k, x, y, z, w, h, d, ...r) => put(k, qx(x), qy(y), qz(z), w * K, h * K, d * K, ...r)
  const sbox = (x, y, z, w, h, d, ...r) => box(qx(x), qy(y), qz(z), w * K, h * K, d * K, ...r)
  const sbeam = (a, b, r, ...q) => beam(qp(a), qp(b), r * K, ...q)
  const stube = (pts, r, ...q) => tube(pts.map(qp), r * K, ...q)
  // --- the Tidekeeper: dome head, two gold eyes, water-twist body, leaf fins, coral crown, pink boat on the palm
  const bodyY = top + 0.02
  for (let i = 0; i < 6; i++) {
    // spiral stack of translucent-teal lobes with crisp shadow collar separation
    const t = i / 5,
      r = 0.095 * (1 - 0.55 * t),
      y = bodyY + 0.03 + i * 0.06,
      ox = sin(i * 1.3) * 0.028,
      oz = cos(i * 1.3) * 0.02
    sput('round', IX + ox, y - 0.018, IZ + oz, r * 1.85, 0.034, r * 1.85, '#167d85')
    sput('round', IX + ox, y, IZ + oz, r * 2.15, 0.074, r * 2.15, i % 2 ? MINT : TEAL)
  }
  const hy = bodyY + 0.43
  sput('round', IX, hy, IZ, 0.27, 0.23, 0.24, INDIGO) // dome head
  sput('round', IX, hy + 0.065, IZ + 0.012, 0.17, 0.1, 0.15, '#4658cf') // lighter crown facet
  for (const s of [-1, 1]) {
    sput('seed', IX + s * 0.062, hy + 0.004, IZ - 0.09, 0.088, 0.098, 0.045, GOLD, 0, 0, 0, true) // gold eyes
    sput('seed', IX + s * 0.058, hy + 0.004, IZ - 0.112, 0.032, 0.072, 0.02, PLUM) // slit pupils
    sput('seed', IX + s * 0.048, hy + 0.032, IZ - 0.119, 0.02, 0.02, 0.012, PEARL, 0, 0, 0, true) // crisp eye glints
    // leaf fins fan out behind each side of the head
    for (let k = 0; k < 3; k++)
      sput(
        'tri',
        IX + s * (0.11 + k * 0.03),
        hy - 0.02 + k * 0.035,
        IZ + 0.05 + k * 0.012,
        0.05 + k * 0.01,
        0.2 - k * 0.03,
        0.012,
        k % 2 ? MINT : TEAL,
        0,
        s * (0.5 + k * 0.2),
        -s * (0.75 + k * 0.28),
      )
  }
  sbox(IX, hy - 0.075, IZ - 0.098, 0.045, 0.011, 0.012, CORAL) // smile
  // coral crown
  for (const [dx, dz, tx, tz] of [[-0.04, 0, -0.09, 0.03], [0.035, 0.01, 0.09, 0.01], [0, 0.03, 0, 0.1]]) {
    sbeam([IX + dx, hy + 0.09, IZ + dz], [IX + tx, hy + 0.2, IZ + tz], 0.011, CORAL)
    sput('seed', IX + tx, hy + 0.205, IZ + tz, 0.044, 0.044, 0.044, PEACH, 0, 0, 0, true)
  }
  // the reaching arm and the pink sixth boat on the palm, held out toward the Sluice exit side
  const hx = IX + 0.3,
    hz = IZ - 0.18,
    hh = bodyY + 0.3
  stube([[IX + 0.05, bodyY + 0.2, IZ - 0.02], [IX + 0.17, bodyY + 0.3, IZ - 0.1], [hx, hh, hz]], 0.016, TEAL, false, true)
  sput('round', hx, hh, hz, 0.05, 0.025, 0.04, MINT) // hand
  sput('round', hx, hh + 0.03, hz, 0.17, 0.04, 0.085, PINK, 0, 0.3, 0) // pink sixth boat (hull)
  sput('round', hx, hh + 0.045, hz, 0.11, 0.03, 0.055, '#ffd9e6', 0, 0.3, 0) // cup
  sput('tri', hx, hh + 0.058, hz, 0.114, 0.125, 0.012, PINK, 0, 0.3)
  sput('seed', hx, hh + 0.18, hz, 0.032, 0.032, 0.032, AMBER, 0, 0, 0, true) // seed lantern
  // the little floating orchard held above the head by three water jets
  const dy = hy + 0.34
  for (const [dx, dz] of [[-0.05, 0.0], [0.05, 0.02], [0.0, -0.05]])
    sbeam([IX + dx * 0.4, hy + 0.1, IZ + dz * 0.4], [IX + dx * 1.6, dy - 0.02, IZ + dz * 1.6], 0.005, '#bff6ff', true)
  sput('flute', IX, dy, IZ, 0.3, 0.045, 0.28, PLUM, 0, 0.3, 0)
  sput('flute', IX, dy + 0.026, IZ, 0.28, 0.014, 0.26, '#6edc8a', 0, 0.3, 0)
  for (const [dx, dz, c] of [[-0.07, 0.02, PEARL], [0.05, -0.03, '#ffe0b3'], [0.08, 0.06, PEARL]]) {
    sbox(IX + dx, dy + 0.058, IZ + dz, 0.045, 0.04, 0.045, c)
    sput('tri', IX + dx, dy + 0.078, IZ + dz, 0.062, 0.035, 0.062, CORAL, 0, 0.3)
    sput('seed', IX + dx, dy + 0.052, IZ + dz - 0.024, 0.02, 0.02, 0.01, GOLD, 0, 0, 0, true)
  }
  sput('seed', IX - 0.06, dy + 0.12, IZ - 0.04, 0.03, 0.045, 0.03, MINT, 0, 0, 0, true) // tiny tree glow
  sbeam([IX - 0.06, dy + 0.04, IZ - 0.04], [IX - 0.06, dy + 0.1, IZ - 0.04], 0.006, '#604457')
  for (const [dx, dy2, dz] of [[-0.14, 0.05, -0.16], [0.19, 0.1, 0.06], [-0.1, 0.2, 0.1], [0.1, 0.26, -0.08]])
    sput('seed', IX + dx, bodyY + dy2 + 0.15, IZ + dz, 0.03, 0.04, 0.03, '#bff6ff', 0, 0, 0, true) // rising droplets
}
