// Orchard station: the leaf canopy on fluted columns, with lantern fruits.
import {cos, sin} from '../../../core/scene-context.mjs'
import {addScaled} from '../../../core/points.mjs'
import {aroundCircle} from '../../../core/lists.mjs'
import {tau} from '../../../core/math.mjs'

export function buildStationCanopy({line, loft, tri, quad, brass, gem, tdisc, leaf, shade, mul, gold, fhoop, band, tquad}) {
  // ---- HANGING ORCHARD CANOPY: FLUTED COLUMNS, BOTANICAL CAPITALS, LEAF ARCHES & LANTERN FRUITS ----
  // A single split fruit above the first car reveals the packed golden signal seeds.
  function fruit(x, y, z, r, split = false, deep = false) {
    const stem = [x, y, z]
    line([[x - 0.34 * r, 17.645, z + 0.16], [x - 0.14 * r, y + 0.27 * r, z], [x, y, z]], 0.036 * r)
    // Brass calyx suspension collar clasping the fruit shoulder.
    loft(
      x,
      z,
      [
        [y + 0.04 * r, 0.065 * r, 0.065 * r, '#9a4326'],
        [y - 0.02 * r, 0.115 * r, 0.115 * r, '#ffbf3c'],
        [y - 0.07 * r, 0.095 * r, 0.095 * r, '#d46924'],
      ],
      8,
    )
    const f = (t, d, h) => [x + d * r * cos(t), y - h * r, z + d * r * sin(t)]
    const rows = deep
      ? [[0, 0.044, '#4c1040'], [0.17, 0.236, '#8e1060'], [0.42, 0.312, '#d0146e'], [0.68, 0.216, '#f0306f'], [0.94, 0.019, '#ffd07a']]
      : [[0, 0.044, '#802258'], [0.17, 0.236, '#e12574'], [0.42, 0.312, '#ff4a82'], [0.68, 0.216, '#ff667e'], [0.94, 0.019, '#ffef89']]
    const count = split ? 16 : 10
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count,
        b = a + tau / count
      if (split && i >= 8 && i < 12) continue
      for (let j = 0; j < 4; j++) {
        const [h, w, c] = rows[j],
          [H, W, C] = rows[j + 1]
        const p = f(a, w, h),
          q = f(b, w, h),
          u = f(b, W, H),
          v = f(a, W, H)
        tri(p, q, u, c, i % 2 ? c : deep ? '#ff5a9e' : '#ff9fb3', C)
        tri(p, u, v, c, C, i % 2 ? C : '#bd1c64')
        if (split && (i === 7 || i === 12)) {
          const t = i === 7 ? b : a
          quad(f(t, w, h), f(t, W, H), f(t, W * 0.68, H), f(t, w * 0.68, h), '#ffba40', '#ffe86e', '#fff7b2', '#ff6f1f')
        }
      }
    }
    // Delicate brass harness ribs hugging the upper lantern petals.
    for (let i = 0; i < 4; i++) {
      const a = (i * tau) / 4 + 0.35
      if (split && a > 3.0 && a < 4.8) continue
      line([f(a, 0.06, 0.02), f(a, 0.245, 0.18), f(a, 0.318, 0.42)], 0.013 * r, brass, 4)
    }
    if (split) {
      // Glowing warm peach-gold interior cavity backing the double-stacked signal seeds.
      for (let j = 0; j < 4; j++) {
        const [h, w] = rows[j],
          [H, W] = rows[j + 1]
        for (let i = 8; i < 12; i++) {
          const a = (i * tau) / count,
            b = a + tau / count
          quad(f(a, w * 0.62, h), f(b, w * 0.62, h), f(b, W * 0.62, H), f(a, W * 0.62, H), '#ff8c2a', '#ffbe42', '#fff296', '#ff9c34')
        }
      }
      for (let j = 0; j < 5; j++)
        for (let i = -1; i <= 1; i++) {
          const p = f(3.93 + i * 0.46, 0.178 - 0.022 * Math.abs(j - 2), 0.23 + j * 0.13)
          gem(...p, 0.082 * r, 0.09 * r, 0.082 * r, '#ffb018')
          gem(...addScaled(p, [-0.04 * r, 0.018 * r, -0.036 * r]), 0.05 * r, 0.054 * r, 0.044 * r, '#fffdc2')
        }
      // Soft translucent peach-gold aura radiating from the split seed core.
      if (!deep)
        tdisc(
          f(3.93, 0.22, 0.48),
          aroundCircle(10, a => addScaled(f(3.93, 0.22, 0.48), [0.34 * r * cos(a), 0.42 * r * sin(a), -0.14 * r * cos(a)])),
          '#fff6a6',
          '#ff7a8a',
        )
    }
    for (let i = 0; i < 3; i++) leaf(stem, f(i * 2.1 + 0.42, 0.365, 0.24), 0.152 * r, 1, 0.064 * r, split)
    // Tiny brass tip cup and glowing lime-mint status drop light.
    gem(x, y - 0.925 * r, z, 0.058 * r, 0.036 * r, 0.058 * r, '#d47a24')
    gem(x, y - 0.964 * r, z, 0.086 * r, 0.084 * r, 0.086 * r, '#aae933')
    gem(x, y - 1.0 * r, z, 0.052 * r, 0.064 * r, 0.052 * r, '#f4ffc4')
  }

  const postX = [-16, -10.5, -3.5, 3.5, 10.5, 16]
  for (const x of postX) {
    const Z = y => 55.6 + ((y - 12) * 0.4) / 4.6
    // Contact shadow grounding each column plinth onto the platform.
    shade(x, 12.038, 55.6, 0.46, 0.42, '#5d2743')
    // Stepped bronze & gold base plinth + collared neck & golden botanical capital.
    loft(
      x,
      55.6,
      [
        [12.035, 0.355, 0.355, '#6b2e22'],
        [12.09, 0.362, 0.362, '#ffaa2c'],
        [12.133, 0.332, 0.332, '#ffe16c'],
        [12.185, 0.308, 0.308, mul],
        [12.312, 0.274, 0.274, '#803652'],
        [12.345, 0.276, 0.276, '#ffbe35'],
        [12.375, 0.236, 0.236, gold],
      ],
      12,
    )
    // True sculpted 24-vertex fluted plum shaft with alternating deep aubergine valleys and ruby-plum ridges.
    const flutePaint = aroundCircle(24, (_, i) =>
      i % 2 ? ['#321233', '#3d153a', '#2b102d', '#461842'][(i >> 1) % 4] : ['#8f3252', '#b34462', '#792648', '#9e3a58'][(i >> 1) % 4],
    )
    const flBot = fhoop(x, 12.375, 55.63, 0.234, 0.234, 24, 0.068),
      flMid = fhoop(x, 14.2, 55.79, 0.23, 0.23, 24, 0.068),
      flTop = fhoop(x, 16.07, 55.954, 0.234, 0.234, 24, 0.068)
    band(flBot, flMid, flutePaint, flutePaint)
    band(flMid, flTop, flutePaint, flutePaint)
    // Golden botanical capital collar & flared brass rings.
    loft(
      x,
      55.6,
      [
        [16.05, 0.258, 0.258, '#b55422', 0, 0.352],
        [16.12, 0.315, 0.315, gold, 0, 0.358],
        [16.22, 0.332, 0.332, '#ffdc5c', 0, 0.368],
        [16.3, 0.305, 0.305, '#e38225', 0, 0.374],
        [16.64, 0.238, 0.238, '#7c294a', 0, 0.4],
      ],
      12,
    )
    // Six sculpted curling golden botanical calyx petals blooming out of each column capital.
    for (let i = 0; i < 6; i++) {
      const t = (i * tau) / 6 + 0.3,
        ca = cos(t),
        sa = sin(t)
      const b0 = [x + 0.24 * ca, 16.16, 55.96 + 0.24 * sa],
        m0 = [x + 0.42 * ca, 16.32, 55.96 + 0.42 * sa],
        tip = [x + 0.49 * ca, 16.46, 55.96 + 0.49 * sa]
      const side = [-sa * 0.095, 0, ca * 0.095]
      tri(b0, addScaled(m0, side), tip, '#c25d22', '#ffd24c', '#fff296')
      tri(b0, tip, addScaled(m0, side, -1), '#994124', '#fff296', '#ffaa2b')
    }
    for (let i = 0; i < 10; i++) {
      const t = (i * tau) / 10
      gem(x + 0.305 * cos(t), 12.228, 55.6 + 0.305 * sin(t), 0.035, 0.039, 0.035, '#ffc54c')
    }
    for (let j = 0; j < 3; j++) {
      const u = cos(2.1 * j + 3.44),
        v = sin(2.1 * j + 3.44)
      const p = (y, a = 0.242) => [x + u * a, y, Z(y) + v * a]
      line([p(12.27, 0.292), p(12.54), p(13.42), p(13.65, 0.272), p(16.16, 0.272)], 0.023)
      // Brass pipe-clamp collars securing the sap pipes along the fluted shaft.
      for (const cy of [13.05, 14.55, 15.72]) gem(...p(cy, 0.264), 0.034, 0.034, 0.034, '#ffbd3a')
      if (j > 0 && x !== -10.5) continue
      const q = y => addScaled(p(y, 0.236), [-0.107 * v, 0, 0.107 * u])
      for (let k = 0; k < 3; k++) {
        const y = 13.52 + k * 0.526
        line([q(y), q(y + 0.053), q(y + 0.398), q(y + 0.454)], [0.018, 0.066, 0.066, 0.014], gold)
        line([q(y + 0.02), q(y + 0.06), q(y + 0.381), q(y + 0.436)], [0.01, 0.05, 0.05, 0.01], '#fffca8')
      }
    }
    // Branches fork before the main truss. The track side stays above the rail envelope.
    for (const s of [-1, 1]) {
      const arm = [
        [x, 16.05, 55.94],
        [x + 0.35 * s, 16.65, 56.13],
        [x + 0.94 * s, 17.07, 56.22],
        [x + 1.92 * s, 17.33, 56.39],
        [x + 3.49 * s, 17.41, 56.43],
      ]
      line(arm, [0.212, 0.18, 0.154, 0.13, 0.098], brass, 7)
      line(
        arm.map(p => addScaled(p, [0, -0.108, -0.07])),
        0.028,
        '#ffe28f',
        4,
      )
      for (let k = 0; k < 4; k++) {
        const a = arm[k + 1]
        leaf(
          a,
          addScaled(a, [s * (1.08 + 0.15 * cos(k)), k === 0 ? -0.58 : -0.72 - 0.16 * sin(x + k), k % 2 ? -0.86 : 1.45]),
          0.65,
          k === 0 ? 2 : (k + Number(s > 0)) % 2,
          0.17,
          true,
        )
        leaf(a, addScaled(a, [s * 0.9, -0.4, 1.95]), 0.74, k % 2 ? 0 : 3, 0.22, k < 2)
      }
      // Lush upper canopy frond arches fanning cleanly overhead above head clearance.
      leaf(arm[2], addScaled(arm[2], [s * 2.22, -0.64, -0.36]), 0.75, 3, 0.36, true)
      leaf(arm[1], addScaled(arm[1], [s * 0.96, -0.76, -0.82]), 0.58, 1, 0.26, true)
      leaf(arm[3], addScaled(arm[3], [s * 1.35, -0.52, -1.05]), 0.62, 0, 0.22, true)
    }
    for (const s of [-1, 1]) {
      const a = [x, 16.5, 59.5 + s * 3.5]
      line([a, [x, 16.92, 59.5 + s * 2.59], [x, 17.34, 59.5 + s * 1.29], [x, 17.55, 59.5]], [0.216, 0.223, 0.215, 0.25], brass, 8)
    }
  }
  // Arched bay trusses, deep burgundy vaulted soffit panels, hanging fruit clusters & translucent sun shafts.
  for (const x of [-7, 0, 7]) {
    const arch = [
      [x - 3.4, 16.08, 55.99],
      [x - 2.24, 16.95, 56.04],
      [x - 0.8, 17.29, 56.23],
      [x + 0.81, 17.3, 56.32],
      [x + 2, 16.98, 56.2],
      [x + 3.38, 16.17, 55.97],
    ]
    line(arch, [0.148, 0.134, 0.098, 0.102, 0.116, 0.168], brass, 7)
    gem(x, 17.31, 56.28, 0.14, 0.14, 0.14, '#ffd85a')
    // Deep burgundy vaulted soffit panels framing the lush foliage silhouettes from above.
    quad(
      [x - 3.48, 17.56, 55.7],
      [x + 3.48, 17.56, 55.7],
      [x + 3.48, 17.64, 59.4],
      [x - 3.48, 17.64, 59.4],
      '#4a1732',
      '#581b3b',
      '#391229',
      '#321024',
    )
    quad(
      [x - 3.48, 17.56, 55.7],
      [x + 3.48, 17.56, 55.7],
      [x + 3.48, 17.44, 55.55],
      [x - 3.48, 17.44, 55.55],
      '#d9802b',
      '#ffb63c',
      '#9a3d28',
      '#b55526',
    )
    // Hanging orchard lantern-drop fruits cleanly above head clearance (y >= 15.35).
    fruit(x - 1.87, 16.58, 56.62, 0.74)
    fruit(x - 0.99, 16.64, 56.14, 1.2, x === -7)
    fruit(x + 0.06, 16.82, 56.03, 0.9)
    fruit(x + 1.03, 16.65, 56.15, 0.68)
    fruit(x + 1.68, 16.48, 56.47, 0.8)
    if (x >= 0) fruit(x - 0.48, 16.72, 56.42, 0.56)
  }
  // Oversize seed lanterns under the platform edge of the canopy, the foreground crop of the 04/04 sheet.
  fruit(-9.45, 16.25, 55.82, 1.05, false, true)
  fruit(-8.45, 15.85, 55.76, 1.5, true, true)
  fruit(-7.35, 16.2, 55.84, 1.05, false, true)
  fruit(-5.9, 15.95, 55.8, 1.2, false, true)
  fruit(1.75, 16.0, 55.8, 1.25, false, true)
  // Broad paddle leaves crown the columns. Dark teal backs them off from the small lime fronds; tips stay 3 m over the deck.
  for (const x of [-10.5, -3.5, 3.5, 10.5]) {
    const a = [x, 16.55, 55.9]
    for (const [dx, y, z, w, k] of [
      [-2.7, 15.75, 54.75, 0.8, 0],
      [2.75, 15.6, 54.85, 0.82, 0],
      [-1.45, 16.05, 54.2, 0.64, 3],
      [1.5, 16.2, 54.15, 0.66, 3],
    ]) {
      leaf(a, [x + dx, y, z], w, k, 0.48, true)
    }
  }
  // Two more broad blades hang between the bays so the leaf roof reads at eye line, not only overhead.
  leaf([-7, 17.3, 56.1], [-10.1, 15.95, 54.9], 0.86, 0, 0.34, true)
  leaf([-7, 17.3, 56.1], [-4.3, 15.7, 54.9], 0.8, 3, 0.34, true)
  // Gossamer translucent sunlit shafts slanting from upper-left canopy gaps (matching 04.png upper-left light rays).
  for (const [x0, z0, w] of [[-12.2, 57.4, 0.95], [-11.0, 56.8, 1.15], [-9.6, 56.2, 0.85]]) {
    tquad(
      [x0, 17.9, z0],
      [x0 + w, 17.9, z0 - 0.3],
      [x0 + w + 2.8, 14.6, z0 - 2.6],
      [x0 + 2.8, 14.6, z0 - 2.3],
      '#fff7b8',
      '#ffe794',
      '#ffd878',
      '#ffe998',
    )
  }

  // The underside of the Attic eave opposite the train. Keep the skylight between the two roofs open.
  quad([-14.5, 19.45, 54.96], [14.5, 19.45, 54.96], [14.5, 19.8, 51.2], [-14.5, 19.8, 51.2], '#4f1a36', '#5a1e3e', '#38132a', '#341126')
  quad([-14.5, 19.44, 54.98], [14.5, 19.44, 54.98], [14.5, 19.24, 54.98], [-14.5, 19.24, 54.98], '#ffbc3e', '#d47724', '#9a4024', '#ffcf58')
  for (let i = 0; i < 9; i++) {
    const x = -13 + i * 3.3
    const a = [x, 19.585, 54.91]
    line([[x - 1.7, 19.54, 54.93], [x, 19.22, 55], [x + 1.7, 19.54, 54.93]], 0.08)
    for (let j = 0; j < 5; j++)
      leaf(a, [x + 0.87 * (j - 2), 18.31 + 0.29 * cos(i + j), 54.36 + 0.66 * sin(j)], 0.69, [1, 0, 3, 2, 1][j], 0.22, true)
  }
  return {postX}
}
