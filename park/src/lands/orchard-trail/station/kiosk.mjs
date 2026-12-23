// Orchard station: the 03 Tree kiosk, its lit display alcove and the lift-core planter.
import {aroundCircle} from '../../../core/lists.mjs'
import {sin, cos} from '../../../core/scene-context.mjs'

export function buildStationKiosk({
  box,
  teal,
  quad,
  lamp,
  gold,
  disc,
  sign,
  rod,
  gem,
  aqua,
  line,
  cream,
  loft,
  ink,
  leaf,
  tloft,
  tquad,
  orb,
}) {
  // ---- RIGHT-HAND 03 TREE STATION KIOSK, BACKLIT DISPLAY ALCOVE & LIFT-CORE PLANTER ----
  // Clear of the holding area, which begins at z=52.1, and both south-facing lifts.
  const K = -5.65,
    Z = 51.567
  box(K + 0.44, 13.74, Z, 0.65, 3.48, 1.055, teal)
  // Beveled octagonal teal corner pilasters with recessed brass channels.
  for (const s of [-1, 1]) {
    const cz = Z + s * 0.525
    quad(
      [K + 0.12, 12.06, cz],
      [K - 0.06, 12.06, cz - s * 0.14],
      [K - 0.06, 15.38, cz - s * 0.14],
      [K + 0.12, 15.38, cz],
      '#09454c',
      '#0d646b',
      '#0b585f',
      '#073c44',
    )
    lamp(K - 0.065, 13.72, cz - s * 0.135, 0.026, 3.26, 0.026, '#ffbe3e')
  }
  // Horizontal brass & illuminated gold architectural reveals around the kiosk.
  for (const y of [12.148, 12.915, 13.598, 14.347, 15.38]) {
    box(K + 0.21, y, Z, 0.54, 0.091, 1.123, '#bf5521')
    lamp(K - 0.076, y + 0.024, Z, 0.054, 0.048, 1.12, '#ffd14d')
  }
  // Warm honey-amber backlit display alcove interior + glowing under-shelf cove strips.
  box(K + 0.076, 13.98, Z, 0.075, 1.42, 1.036, '#331d36')
  quad(
    [K + 0.034, 13.62, Z - 0.48],
    [K + 0.034, 13.62, Z + 0.48],
    [K + 0.034, 14.31, Z + 0.48],
    [K + 0.034, 14.31, Z - 0.48],
    '#7d3929',
    '#a84e2b',
    '#ffbe52',
    '#e08a38',
  )
  quad(
    [K + 0.034, 14.37, Z - 0.48],
    [K + 0.034, 14.37, Z + 0.48],
    [K + 0.034, 14.95, Z + 0.48],
    [K + 0.034, 14.95, Z - 0.48],
    '#6c3029',
    '#914229',
    '#f5ad46',
    '#cf7a32',
  )
  lamp(K - 0.02, 14.305, Z, 0.12, 0.024, 0.94, '#ffe68a')
  lamp(K - 0.02, 14.92, Z, 0.12, 0.024, 0.94, '#ffe68a')
  for (const s of [-1, 1]) {
    box(K + 0.054, 14.0, Z + s * 0.508, 0.26, 1.52, 0.069, '#13585b')
    lamp(K - 0.085, 14.0, Z + s * 0.508, 0.026, 1.52, 0.024, gold)
  }
  // Enamel blade sign "03 TREE" with beveled brass border, 3-fruit pictogram & colored route dots.
  function plate(x, y, z, w, h, c) {
    const a = (u, v) => [x, y + v, z + u],
      u = w / 2,
      v = h / 2,
      d = 0.137
    disc(a(0, 0), [a(-u + d, -v), a(-u, -v + d), a(-u, v - d), a(-u + d, v), a(u - d, v), a(u, v - d), a(u, -v + d), a(u - d, -v)], c)
  }
  box(K - 0.024, 15.394, 52.015, 0.133, 0.913, 2.136, '#542439')
  plate(K - 0.093, 15.393, 52.015, 2.21, 1.136, '#76301e')
  plate(K - 0.108, 15.415, 52.015, 2.184, 1.09, '#ffae2c')
  plate(K - 0.127, 15.415, 52.015, 2.106, 1.004, '#0d293f')
  sign('03 TREE', K - 0.149, 15.557, 51.786, 1.504, 0.525, '#0d293f', -Math.PI / 2, '#fff2c8')
  for (const j of [-1, 0, 1]) {
    const z = 52.77 + j * 0.119
    rod([K - 0.15, 15.655, 52.77], [K - 0.15, 15.548 + j * j * 0.051, z], 0.012, '#ffe966')
    gem(K - 0.15, 15.489 + j * j * 0.056, z, 0.029, 0.085, 0.061, '#ffcb26')
    gem(K - 0.156, 15.117, 52 + j * 0.354, 0.044, 0.072, 0.072, ['#ffcc28', '#ff478c', aqua][j + 1])
  }
  for (const s of [-1, 1]) {
    gem(K - 0.14, 15.718, 52.77 + s * 0.094, 0.032, 0.062, 0.106, '#b3e842')
    line([[K - 0.159, 15.037, 52 + s * 0.746], [K - 0.159, 15.12, 52 + s * 0.883], [K - 0.159, 15.199, 52 + s * 0.746]], 0.019, cream, 5)
  }
  lamp(K - 0.139, 15.119, 52, 0.014, 0.02, 1.688, '#ffd058')
  lamp(K - 0.141, 15.305, 52, 0.02, 0.024, 2.046, '#e38236')

  // Lower alcove shelf: 3 glowing botanical sprout jars under translucent faceted glass cloches.
  for (let j = -1; j <= 1; j++) {
    const z = Z + j * 0.295,
      x = K - 0.056
    loft(x, z, [[13.641, 0.132, 0.132, '#6e2837'], [13.711, 0.122, 0.122, gold], [13.736, 0.106, 0.106, ink]], 8)
    rod([x, 13.724, z], [x, 13.97, z], 0.013, '#cbe863')
    for (const s of [-1, 1]) {
      leaf([x, 13.805, z], [x - 0.014, 13.895, z + s * 0.086], 0.046, j + 1, 0.036)
      leaf([x, 13.865, z], [x - 0.055, 13.94, z + s * 0.048], 0.034, (j + 2) % 3, 0.028)
    }
    gem(x, 13.972, z, 0.042, 0.068, 0.042, ['#ff8347', '#fa5486', '#aff758'][j + 1])
    // Translucent glass bell-jar cloche dome + crisp glass rim wire + golden finial knob + paper specimen tag.
    tloft(
      x,
      z,
      [
        [13.72, 0.112, 0.112, '#82f2dc'],
        [13.96, 0.108, 0.108, '#c4fff6'],
        [14.05, 0.068, 0.068, '#ffffff'],
        [14.082, 0.018, 0.018, '#ffffff'],
      ],
      8,
    )
    line(
      [
        [x, 13.71, z - 0.114],
        [x, 13.964, z - 0.11],
        [x, 14.052, z - 0.065],
        [x, 14.074, z],
        [x, 14.052, z + 0.065],
        [x, 13.964, z + 0.11],
        [x, 13.71, z + 0.114],
      ],
      0.008,
      '#9bf7e4',
      4,
    )
    gem(x, 14.104, z, 0.044, 0.029, 0.044, gold)
    box(x - 0.112, 13.702, z + 0.04, 0.02, 0.088, 0.062, cream)
    gem(x - 0.124, 13.704, z + 0.04, 0.008, 0.024, 0.024, '#48b865')
  }
  // Two tiny luminous botanical specimen vials tucked at the far edge of the lower shelf.
  for (let v = 0; v < 2; v++) {
    const vz = Z + 0.455 - v * 0.072,
      vx = K - 0.02 - v * 0.03
    loft(vx, vz, [[13.64, 0.028, 0.028, '#7c3926'], [13.75, 0.026, 0.026, v ? aqua : '#ffbb42'], [13.78, 0.016, 0.016, '#d87c2b']], 6)
  }
  // Top alcove shelf: miniature 3-car Orchard Express under a translucent glass showcase dome + hanging Yolk charm.
  box(K - 0.036, 14.405, Z + 0.07, 0.18, 0.032, 0.78, '#6c2d3c')
  lamp(K - 0.12, 14.408, Z + 0.07, 0.018, 0.024, 0.78, '#ffcb4b')
  for (let j = -1; j <= 1; j++) {
    const z = Z + 0.067 + j * 0.244
    box(K - 0.032, 14.5, z, 0.134, 0.136, 0.232, cream)
    lamp(K - 0.032, 14.57, z, 0.14, 0.035, 0.23, '#f55137')
    lamp(K - 0.104, 14.522, z, 0.013, 0.053, 0.226, '#252344')
    for (const s of [-1, 1]) {
      lamp(K - 0.115, 14.521, z + s * 0.05, 0.013, 0.035, 0.076, aqua)
      gem(K - 0.077, 14.423, z + s * 0.072, 0.042, 0.039, 0.041, ink)
    }
    if (j === 1) {
      // Mini sculpted golden nose cone & tiny headlamp on the showcase train.
      gem(K - 0.035, 14.505, z + 0.13, 0.07, 0.068, 0.06, '#ffb52e')
      gem(K - 0.095, 14.49, z + 0.14, 0.024, 0.024, 0.024, '#fff896')
    }
  }
  // Translucent glass case arching over the miniature train model.
  tquad(
    [K - 0.125, 14.42, Z - 0.31],
    [K - 0.125, 14.42, Z + 0.45],
    [K - 0.125, 14.69, Z + 0.45],
    [K - 0.125, 14.69, Z - 0.31],
    '#8bf5e2',
    '#c6fff5',
    '#ffffff',
    '#a2f7e8',
  )
  tquad(
    [K - 0.125, 14.69, Z - 0.31],
    [K - 0.125, 14.69, Z + 0.45],
    [K + 0.04, 14.69, Z + 0.45],
    [K + 0.04, 14.69, Z - 0.31],
    '#ffffff',
    '#e4fffb',
    '#99f2e0',
    '#a8f7e6',
  )
  // Hanging Yolk egg-shell souvenir charm on a golden ring hook.
  line(
    aroundCircle(8, t => [K - 0.087, 14.81 + 0.042 * sin(t), Z - 0.403 + 0.042 * cos(t)]).concat([[K - 0.087, 14.81, Z - 0.361]]),
    0.009,
    gold,
    4,
  )
  rod([K - 0.087, 14.77, Z - 0.403], [K - 0.087, 14.603, Z - 0.403], 0.011, gold)
  gem(K - 0.087, 14.567, Z - 0.403, 0.076, 0.094, 0.078, '#ff9519')
  gem(K - 0.087, 14.512, Z - 0.403, 0.086, 0.068, 0.082, cream)
  for (const s of [-1, 1]) gem(K - 0.152, 14.589, Z - 0.403 + s * 0.028, 0.016, 0.017, 0.017, ink)
  gem(K - 0.158, 14.558, Z - 0.403, 0.014, 0.016, 0.024, '#872132')
  // Countertop plum ledge & multi-petal folded-bud ticket punch issuing a stamped ticket stub.
  const bud = K - 0.104
  box(K - 0.08, 12.96, Z, 0.46, 0.08, 1.08, '#4f344d')
  lamp(K - 0.315, 12.97, Z, 0.024, 0.045, 1.09, '#ffc947')
  orb(bud, 13.155, Z, 0.185, 0.182, 0.245, '#ef3d67', '#9d274f', '#ffcc61')
  for (const s of [-1, 1]) {
    leaf([bud - 0.14, 13.065, Z], [bud - 0.04, 13.45, Z + s * 0.152], 0.115, 2, 0.042, true)
    leaf([bud - 0.06, 13.11, Z + s * 0.05], [bud + 0.02, 13.46, Z + s * 0.18], 0.095, 2, 0.038)
  }
  gem(bud - 0.04, 13.34, Z, 0.08, 0.11, 0.09, '#ffda66')
  lamp(bud - 0.155, 13.17, Z, 0.087, 0.096, 0.248, ink)
  lamp(bud - 0.2, 13.17, Z, 0.012, 0.036, 0.202, aqua)
  quad(
    [bud - 0.2, 13.17, Z - 0.064],
    [bud - 0.2, 13.17, Z + 0.064],
    [bud - 0.38, 13.085, Z + 0.064],
    [bud - 0.38, 13.085, Z - 0.064],
    cream,
    cream,
    '#ffe8ad',
    '#ffe8ad',
  )
  gem(bud - 0.345, 13.112, Z, 0.019, 0.013, 0.034, '#ce5d24')

  // Low teal-and-gold botanical planter wall hugging the solid north back of the guest lift core (z <= 52.08, 100% clear of golden path).
  box(0, 12.48, 51.99, 6.5, 0.92, 0.14, teal)
  box(0, 12.96, 51.99, 6.56, 0.09, 0.18, '#c75e24')
  lamp(0, 12.98, 52.075, 6.54, 0.04, 0.026, '#ffd050')
  for (let i = 0; i < 7; i++) {
    const px = -2.7 + i * 0.9
    box(px, 12.48, 52.055, 0.06, 0.78, 0.04, '#ffbe3e')
    for (let j = 0; j < 3; j++) {
      const ang = -0.9 + j * 0.9 + (i % 2) * 0.2
      leaf([px, 13.01, 51.98], [px + 0.42 * sin(ang), 13.34 + 0.08 * cos(i + j), 51.84 - 0.18 * cos(ang)], 0.17, (i + j) % 2, 0.09)
    }
    if (i % 2 === 0) gem(px, 13.28, 51.93, 0.055, 0.085, 0.055, '#ff668c')
  }
}
