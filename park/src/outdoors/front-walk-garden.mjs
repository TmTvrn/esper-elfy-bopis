// Front walk: the stepped spring, falls and planters on the lawn.
import {cos, sin} from '../core/scene-context.mjs'
import {addScaled} from '../core/points.mjs'
import {pi, gold, honey, light, deep, teal, mint, unit, diff, mid, seams} from './front-walk-palette.mjs'
import {tau} from '../core/math.mjs'

export function buildFrontWalkGarden({tuft, blade, pipe, lathe, jewel, oval, crystal, shade, eye}) {
  // A scalloped spring stepped through rock terraces on the lawn. Gold-tipped folded leaves, fern volutes and nectar cups.
  // Sculptural multi-petaled open coral teacup lotus flower with golden stamens.
  function cup(x, y, z, r) {
    const p = [x + r * 0.32, y + r * 1.04, z]
    pipe([[x, y, z], [x + 0.12 * r, y + 0.74 * r, z], p], 0.05 * r, '#78b822', 4)
    lathe(
      p,
      [
        [-0.15 * r, 0, 0, '#9c1e48'],
        [0.19 * r, 0.35 * r, 0.35 * r, '#fa406c'],
        [0.37 * r, 0.48 * r, 0.48 * r, '#ff9b5c'],
        [0.22 * r, 0, 0, '#8d1f52'],
      ],
      7,
    )
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6 + 0.3,
        rimPt = addScaled(p, [cos(a) * 0.52, 0.36, sin(a) * 0.52], r)
      blade(
        addScaled(p, [cos(a) * 0.14, 0.14, sin(a) * 0.14], r),
        rimPt,
        [-sin(a) * 0.16 * r, 0.06 * r, cos(a) * 0.16 * r],
        '#f94572',
        '#ffbe7d',
        [0, 0.12 * r, 0],
      )
    }
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5,
        top = addScaled(p, [cos(a) * 0.24, 0.49 + 0.11 * sin(i), sin(a) * 0.24], r)
      pipe([p, top], 0.022 * r, honey, 3)
      jewel(top, 0.065 * r, light)
    }
  }
  function fern(x, y, z, r) {
    const curl = Array.from({length: 21}, (_, i) => {
      const a = -pi + i * 0.47,
        b = r * (0.61 - i * 0.026)
      return [x + b * cos(a), y + 1.02 * r + b * sin(a), z - 0.09 * r * sin(i * 0.42)]
    })
    curl.unshift([x - 0.7 * r, y, z])
    pipe(curl, 0.076 * r, '#c5e82a')
    for (let i = 1; i < curl.length - 1; i++) {
      const m = mid(curl[i - 1], curl[i]),
        v = unit(diff(curl[i], curl[i - 1]))
      blade(m, addScaled(curl[i], [-v[1], v[0], 0], r * (0.29 - 0.011 * i)), [0, 0, r * 0.23], '#5d9c1b', '#f8ff52', [0.03, 0.05, -0.04])
    }
  }
  // Layered dark-jade folded trees with candle-yellow bud crowns stepping up the right mountain cove.
  for (const [x, z, k, baseY = 0] of [
    [15.4, -15, 3.25],
    [20.3, -14.8, 4.52],
    [25.6, -13, 6.2],
    [29.7, -15.3, 4.97],
    [14.2, -11.9, 4.17],
    [10.72, -25.98, 1.3],
    [24.2, -12.2, 4.4, 2.8],
    [18.6, -13.1, 3.6, 2.6],
    [28.2, -13.4, 5.4, 1.2],
  ]) {
    for (let i = 0; i < 4; i++) {
      const r = k * (0.37 - 0.056 * i)
      lathe(
        [x, baseY + k * i * 0.183, z],
        [[0, r, r * 0.84, deep], [r * 0.27, r * 0.96, r * 0.9, '#118072'], [k * 0.42, 0, 0, i === 3 ? light : '#9cd93a']],
        7,
      )
    }
    jewel([x, baseY + k * 0.98, z], 0.088 * k, light)
  }
  // Tall 4-tier cascading turquoise cliff waterfall with rocky basalt ledges & scalloped foam fans.
  const falls = [[22.9, -13.7, 6.25, 2.75], [20.67, -15.48, 4.53, 2.35], [17.99, -16.75, 3.07, 2.3], [15.31, -18.02, 1.61, 2.25]]
  for (let i = 0; i < falls.length; i++) {
    const [x, z, y, w] = falls[i]
    oval([x + 0.65, y / 2 - 0.32, z + 0.52], 3.9, y * 0.74, 2.45, '#533e76', '#9a88c4', 9)
    oval([x, y - 0.03, z], w, 0.21, 1.52, '#3b2a5e', '#9a88c4', 10)
    if (i % 2 === 0) crystal([x + 2.1, y * 0.78, z - 0.45], [-0.35, 0.75, -0.55], 0.24, 0.95, '#5d1f8a', '#d76fff', '#fff2ff')
  }
  // The falls and the fern pool below them are moving water, drawn in park/shore.mjs.
  // Stepping stones & glowing shore crystal buds beside the turquoise pool.
  for (const [x, z, rx, rz] of [
    [10.6, -24.6, 0.75, 0.55],
    [12.8, -25.4, 0.92, 0.64],
    [14.8, -23.2, 0.85, 0.62],
    [11.5, -21.8, 0.78, 0.58],
  ]) {
    oval([x, 0.12, z], rx, 0.34, rz, '#584172', '#a58ec4', 7)
  }
  // Lush right-side curb planters, heroic spiral ferns & large coral teacup blossoms leaning over the curb.
  for (let [x, z, w, h] of [
    [9.1, -25.74, 1.05, 1.2],
    [11.45, -26.35, 1.25, 1.75],
    [14.1, -26.56, 1.02, 1.5],
    [15.85, -24.7, 1.34, 2.55],
    [8.85, -28.55, 0.88, 1.05],
    [10.4, -27.4, 0.95, 1.15],
    [12.2, -23.5, 1.18, 2.15],
  ]) {
    shade(x, z, w * 1.8, w * 1.34)
    oval([x, 0.14, z], w, 0.52 * w, 0.87 * w, '#594370', '#a889a5', 7)
    tuft(x, 0.37 * w, z, w * 0.88)
    tuft(x - 0.41 * w, 0.24, z - 0.37, w * 0.62, 1)
    for (let j = 0; j < 3; j++) cup(x + 0.46 * w * (j - 1), 0.27, z - 0.36 * w, w * (0.66 + 0.3 * sin(j * 2)))
    if (h > 1.15) fern(x + 0.29, 0.36, z, h * 0.78)
  }
  for (const s of seams) {
    for (let j = 0; j < 4; j++) {
      const x = s * (9.45 + 0.41 * j),
        z = -14.4 + 1.58 * j
      tuft(x, 3.6, z, 0.95, 1)
      tuft(x - 0.2, 3.81, z - 0.25, 0.68)
      cup(x, 4, z, 0.66)
    }
    tuft(s * 7.54, 0.42, -17.11, 0.88)
    fern(s * 7.26, 0.31, -17.23, 0.96)
  }
  // Small arcs of water leap over the planter lips and break into droplets.
  for (let j = 0; j < 7; j++) {
    let a = (j * pi) / 6,
      x = 12.44 + 2.17 * cos(a),
      z = -24.42 + 1.47 * sin(a)
    const jet = Array.from({length: 11}, (_, k) => [
      x - (1.39 * cos(a) * k) / 10,
      0.1 + sin((pi * k) / 10) * (0.8 + 0.55 * sin(a)),
      z - (1.55 * k) / 10,
    ])
    pipe(jet, 0.04, mint, 4)
    jewel(jet[9], 0.068)
    jewel(jet[10], 0.135, mint)
  }
  // Sculpted octagonal plum-and-gold left foreground planter with lush leaves, pink blooms and TWO shy sprout critters!
  {
    const px = -4.92,
      pz = -25.7
    shade(px, pz, 1.85, 1.42)
    lathe(
      [px, 0, pz],
      [
        [0, 1.22, 1.02, gold],
        [0.12, 1.24, 1.04, honey],
        [0.18, 1.16, 0.96, '#523764'],
        [0.56, 1.06, 0.88, '#7b588f'],
        [0.66, 1.14, 0.95, '#a683b8'],
        [0.72, 0, 0, '#3b2449'],
      ],
      8,
    )
    tuft(px, 0.58, pz, 1.15)
    tuft(px - 0.42, 0.48, pz - 0.25, 0.82, 1)
    for (const [dx, dz, s] of [[-0.55, -0.38, 0.65], [0.58, -0.24, 0.72], [0.08, 0.48, 0.68]])
      cup(px + dx, 0.54, pz + dz, s)
    // Hero shy sprout + tiny peeking buddy tucked snugly beneath the glossy leaves.
    for (const [ox, oy, oz, sr] of [[0.27, 0.98, -0.42, 1], [0.02, 0.76, -0.62, 0.78]]) {
      const sp = [px + ox, oy, pz + oz]
      oval(sp, 0.27 * sr, 0.24 * sr, 0.23 * sr, '#6db322', '#d0ff58')
      for (let s of seams) {
        eye(addScaled(sp, [(0.095 * s + 0.065) * sr, 0.038 * sr, -0.193 * sr]), 0.054 * sr)
        blade(addScaled(sp, [0, 0.12 * sr, 0]), addScaled(sp, [0.38 * s * sr, 0.47 * sr, 0]), [0, 0.098 * sr, 0.04 * sr], teal, mint)
      }
    }
  }
}
