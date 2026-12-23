// Front walk: the travellers heading for the doors.
import {cos, sin, ctx} from '../core/scene-context.mjs'
import {addScaled} from '../core/points.mjs'
import {pi, gold, honey, light, bronze, ink, teal, mint, pearl, mid, up, seams} from './front-walk/palette.mjs'

export function buildArrivingTravellers({
  shade,
  pipe,
  oval,
  lathe,
  tone,
  blade,
  jewel,
  cutBox,
  eye,
  engine,
  parcel,
  tri,
  flush,
  softShadows,
}) {
  // Shopbound travellers. A common articulated boot and flared tunic block gets a different cut, face and crest for each guest.
  function coat(x, z, r, c, hem, dir = -1) {
    const p = (a, b, v = 0) => [x + a * r, 0.018 + b * r, z + r * v]
    shade(x, z, 0.51 * r, 0.38 * r, 0.018, 0.65)
    shade(x - 0.41 * r, z - 0.088 * r, 1.03 * r, 0.28 * r, 0.016, 0.53)
    for (const s of seams) {
      const a = s * 0.128,
        v = s * 0.088
      pipe([p(a, 0.32), p(a, 0.16, v), p(a, 0.069, v)], 0.053 * r, ink)
      oval(p(a + dir * 0.037, 0.059, v), 0.124 * r, 0.064 * r, 0.077 * r, '#332136', '#532c45', 7)
      shade(x + a * r, z + v * r, 0.16 * r, 0.113 * r, 0.018, 0.78)
    }
    lathe(
      p(0, 0),
      [
        [0.175 * r, 0, 0, ink],
        [0.195 * r, 0.334 * r, 0.268 * r, hem],
        [0.235 * r, 0.335 * r, 0.27 * r, c],
        [0.59 * r, 0.2 * r, 0.193 * r, c],
        [0.8 * r, 0.234 * r, 0.217 * r, tone(c, 1.3)],
        [0.9 * r, 0, 0, hem],
      ],
      10,
    )
    return p
  }
  function cape(p, r, n, c, l, dir = -1) {
    // Overlapping, individually folded mantle petals curl back behind the shoulders.
    for (let i = 0; i < n; i++) {
      const a = -1.26 + (i * 2.53) / (n - 1),
        u = -dir * cos(a),
        v = sin(a)
      const root = p(0.108 * u, 0.86, 0.114 * v),
        end = p(0.615 * u, 0.29 + 0.15 * cos(a * 2) - 0.075 * (i % 2), 0.46 * v)
      const w = [-0.147 * r * v, 0, 0.15 * r * u],
        bend = [u * 0.079 * r, 0.057 * r, v * 0.093 * r]
      blade(root, end, w, c, l, bend)
      pipe(
        [addScaled(mid(root, end, 0.42), addScaled(bend, w)), end, addScaled(mid(root, end, 0.42), addScaled(bend, w, -1))],
        0.0088 * r,
        l,
        3,
      )
    }
  }
  // Violet companion with a long split crest, gold-dipped saffron capelet, magenta notched cloak and ticket satchel.
  {
    const r = 1.38,
      p = coat(4.91, -31.06, r, '#9c245d', '#ff9a4e')
    cape(p, r, 7, '#a6225c', '#ffbe47')
    // Gold diamond hem embroidery along the trailing magenta cloak panels.
    for (let i = 0; i < 5; i++) {
      const a = -1.1 + i * 0.55,
        u = cos(a),
        v = sin(a)
      jewel(p(0.46 * u, 0.36 + 0.04 * (i % 2), 0.36 * v), 0.032, honey)
    }
    // Layered saffron-orange scalloped shoulder capelet with bright gold edging.
    for (let i = 0; i < 7; i++) {
      const a = -1.61 + i * 0.52,
        u = cos(a),
        v = sin(a)
      blade(
        p(0.047 * u, 0.875, 0.082 * v),
        p(0.49 * u, 0.532 + 0.06 * sin(i * 9), 0.38 * v),
        [-0.15 * r * v, 0, 0.15 * r * u],
        '#f48622',
        '#ffe66a',
        [u * 0.06, 0.138, v * 0.095],
      )
    }
    // Left & right arms, cross-body brass strap and ticket satchel with turquoise clasp & peeking ticket.
    const arms = [p(-0.118, 0.774, -0.124), p(-0.214, 0.53, -0.211), p(-0.255, 0.43, -0.22)]
    pipe(arms, 0.062 * r, '#db485e', 7)
    oval(arms[2], 0.091, 0.132, 0.079, '#9760bb', '#ff9cb1')
    pipe([p(0.11, 0.76, 0.14), p(0.17, 0.54, 0.19), p(0.19, 0.44, 0.18)], 0.054 * r, '#b32f62', 6)
    oval(p(0.19, 0.42, 0.18), 0.08, 0.11, 0.075, '#9760bb', '#e8a3f0')
    pipe([p(-0.116, 0.801, -0.18), p(-0.1, 0.612, -0.213), p(-0.052, 0.493, -0.26)], 0.013 * r, honey)
    cutBox(p(-0.047, 0.41, -0.279), 0.245, 0.265, 0.098, gold)
    cutBox(p(-0.047, 0.446, -0.294), 0.234, 0.092, 0.11, '#7d3752')
    cutBox(p(-0.02, 0.485, -0.26), 0.11, 0.08, 0.025, pearl)
    jewel(p(-0.047, 0.428, -0.35), 0.044, mint)
    oval(p(-0.057, 1, 0), 0.385, 0.355, 0.315, '#ac6ccc', '#ea9ef8', 12)
    // Sculptural 6-blade swept-back lavender leaf crest with orchid highlights.
    for (let j = 0; j < 6; j++) {
      const tip = p(0.54 + 0.09 * sin(j * 1.8), 1.32 - 0.085 * j, 0.12 - 0.045 * j)
      blade(
        p(-0.216, 1.09 - 0.02 * j, -0.032 * j),
        tip,
        [0.012, 0.088, -0.084],
        j % 2 ? '#b45cd9' : '#d47ad8',
        '#ffd0f6',
        [0.042, 0.108, -0.085],
      )
    }
    oval(p(-0.302, 1.031, -0.053), 0.103, 0.143, 0.11, '#ffb552', light)
    eye(p(-0.328, 1.043, -0.086), 0.094)
    pipe([p(-0.32, 0.963, -0.099), p(-0.29, 0.948, -0.137), p(-0.267, 0.966, -0.158)], 0.009, ink)
    for (let j = 0; j < 3; j++) jewel(p(-0.192 + j * 0.031, 0.98, -0.209), 0.017, '#ffdaad')
  }
  // Excited mint-green companion pointing up at the express while holding the matching turquoise finned toy.
  {
    const r = 0.869,
      p = coat(4.014, -30.88, r, '#902657', '#ef4c66')
    // Teal collar scarf & brass tunic buttons.
    lathe(p(0, 0), [[0.76 * r, 0.24 * r, 0.22 * r, teal], [0.85 * r, 0.25 * r, 0.23 * r, mint], [0.9 * r, 0.18 * r, 0.17 * r, teal]], 9)
    for (let k = 0; k < 2; k++) jewel(p(-0.14, 0.62 - 0.12 * k, -0.21), 0.022, honey)
    oval(p(-0.034, 1.013), 0.317, 0.251, 0.243, '#55d4a4', '#c4ff94', 11)
    for (const s of seams) {
      const stalk = [p(0.158 * s, 1.18), p(0.206 * s, 1.31), p(0.222 * s, 1.45), p(0.295 * s, 1.53)]
      pipe(stalk, 0.02, honey)
      jewel(stalk[3], 0.056, '#ffaa3e')
    }
    eye(p(-0.322, 1.105, -0.127), 0.074)
    oval(p(-0.298, 0.963, -0.143), 0.039, 0.031, 0.028, '#ad3543', '#fb6678', 6)
    const arm = [p(-0.14, 0.763, 0.05), p(-0.413, 0.899, 0.052), p(-0.595, 1.095, 0.026)]
    pipe(arm, 0.05, teal, 6)
    oval(arm[2], 0.064, 0.052, 0.056, '#39d198', '#cdff91', 7)
    pipe([arm[2], p(-0.705, 1.22, 0.023)], 0.025, '#91ed8e')
    jewel(p(-0.705, 1.22, 0.023), 0.028, mint)
    pipe([p(0.169, 0.754, -0.035), p(0.31, 0.594, -0.179), p(0.26, 0.528, -0.295)], 0.047, teal)
    engine(...p(-0.086, 0.558, -0.275), 0.54, teal)
    oval(p(0.208, 0.49, -0.351), 0.072, 0.046, 0.058, '#57ceb1', mint)
  }
  // Coral alien courier in an embroidered royal-blue bell coat pushing a glowing brass hover basket of parcels.
  {
    const r = 1.138,
      p = coat(-1.135, -28.89, r, '#3848bc', '#fecc49', 1)
    cape(p, r, 6, '#2d42ad', honey, 1)
    // Bold gold scallop-and-dot hem medallions along the blue bell cloak (signature motif from 01.png).
    for (let i = 0; i < 5; i++) {
      const a = -1.05 + i * 0.52,
        u = -cos(a),
        v = sin(a)
      const hemPt = p(0.52 * u, 0.36, 0.38 * v)
      jewel(hemPt, 0.042, honey)
      pipe([addScaled(hemPt, [-0.06, -0.03, 0]), addScaled(hemPt, [0, 0.05, 0]), addScaled(hemPt, [0.06, -0.03, 0])], 0.012, light, 3)
    }
    oval(p(0.054, 1), 0.297, 0.283, 0.271, '#ff6967', '#ffc085', 10)
    for (let j = 0; j < 3; j++)
      blade(
        p(0.083, 1.08 - 0.047 * j, -0.094),
        p(-0.57 + 0.062 * j, 1.225 - 0.112 * j, -0.036),
        [0, 0.108, 0.012],
        '#ed535c',
        '#ffc48a',
        [0, 0.07, -0.065],
      )
    eye(p(0.27, 1.025, -0.099), 0.086)
    // Both arms gripping the brass hover-basket push bar.
    for (const dz of [-0.103, 0.08]) {
      pipe([p(0.133, 0.747, dz), p(0.28, 0.577, dz * 1.2), p(0.37, 0.664, dz * 0.9)], 0.048, '#89467b')
      oval(p(0.375, 0.66, dz * 0.9), 0.072, 0.062, 0.058, '#e65c6b', '#ffac74')
    }
    pipe([p(0.33, 0.67, -0.113), p(0.469, 0.67, -0.109), p(0.483, 0.257, -0.09)], 0.024, honey)
    pipe([p(0.33, 0.67, 0.075), p(0.469, 0.67, 0.075), p(0.483, 0.257, 0.065)], 0.022, honey)
    const q = p(0.753, 0)
    shade(q[0], q[2], 0.6, 0.31, 0.018, 0.78)
    // Luminous cyan-white hover repulsor glow pool beneath the floating brass basket.
    shade(q[0], q[2], 0.4, 0.22, 0.02, 0.65, mint)
    lathe(
      q,
      [
        [0.05, 0, 0, pearl],
        [0.085, 0.19, 0.14, mint],
        [0.125, 0.24, 0.17, teal],
        [0.172, 0.29, 0.185, bronze],
        [0.307, 0.37, 0.24, gold],
        [0.372, 0.375, 0.238, honey],
        [0.385, 0, 0, ink],
      ],
      11,
    )
    // Lower turquoise chevron-wrapped parcel & upper lavender star-emblem parcel.
    parcel(addScaled(q, up, 0.49), 0.445, teal)
    const topBox = addScaled(q, up, 0.765)
    parcel(topBox, 0.31, '#ab56bf')
    // Crisp 4-point golden star emblem on the upper lavender parcel face.
    for (const [dx, dy] of [[0, 0.09], [0, -0.09], [0.09, 0], [-0.09, 0]])
      tri(
        addScaled(topBox, [0, 0, -0.125]),
        addScaled(topBox, [dx, dy, -0.128]),
        addScaled(topBox, [dy * 0.35, -dx * 0.35, -0.128]),
        light,
        honey,
        pearl,
      )
    for (let i = 0; i < 5; i++) jewel(addScaled(q, [0.352 * cos((pi * i) / 4), 0.302, -0.225 * sin((pi * i) / 4)]), 0.026, honey)
  }
  // Right pickup kiosk shopper (plum cloak + conical saffron hat) & small companion receiving a parcel.
  {
    const r = 1.06,
      p = coat(8.42, -19.15, r, '#96367a', '#f49a4e', 1)
    cape(p, r, 5, '#872e71', honey, 1)
    oval(p(0.02, 0.98), 0.25, 0.23, 0.23, '#efb1d8', '#ffe4f5', 8)
    lathe(p(0.02, 1.12), [[0, 0.44, 0.44, gold], [0.06, 0.38, 0.38, honey], [0.22, 0, 0, light]], 9)
    pipe([p(0.12, 0.72, 0.08), p(0.28, 0.65, 0.22), p(0.36, 0.72, 0.34)], 0.046, '#b3458b')
    // Small straw-hatted traveler pausing right beside the pickup shopper.
    const r2 = 0.76,
      p2 = coat(7.52, -19.45, r2, '#3c609c', '#f8c254', 1)
    oval(p2(0, 0.98), 0.21, 0.19, 0.19, '#7ef2d4', '#d4ffef', 7)
    lathe(p2(0, 1.08), [[0, 0.46, 0.46, honey], [0.05, 0.39, 0.39, light], [0.19, 0, 0, gold]], 9)
  }
  // Plump teal-green dome-shelled alien & varied promenade walkers heading into the glowing arch.
  {
    const r = 1.25,
      p = coat(-4.39, -14, r, '#1e8c7f', '#f6ca4e', -1)
    oval(p(0, 0.54), 0.46 * r, 0.44 * r, 0.38 * r, '#238f82', '#52e3c8', 10)
    for (let k = -1; k <= 1; k++) jewel(p(k * 0.16, 0.54 + 0.08 * (k === 0 ? 1 : 0), -0.34), 0.062, honey)
    oval(p(0, 1.02), 0.24 * r, 0.22 * r, 0.21 * r, '#4cf2c6', '#beffeb', 8)
    for (const s of seams) {
      pipe([p(s * 0.26, 0.62), p(s * 0.36, 0.44, -0.04)], 0.052 * r, '#229182')
      jewel(p(s * 0.36, 0.41, -0.04), 0.065 * r, '#5bf7ce')
    }
  }
  for (const [i, [x, z, r, c, face]] of [
    [3.2, -16.78, 1.07, '#7f3b9c', '#edafeb'],
    [4.26, -16.1, 1.29, '#265486', '#ef805c'],
    [-2, -9.63, 0.92, '#d25363', '#baf560'],
    [1.38, -10.54, 1.21, '#334789', '#f69276'],
    [2.35, -9.82, 0.83, '#3c9b99', '#8ffadb'],
    [6.18, -19.79, 0.86, '#ad4271', '#c4f29e'],
    [-5.42, -19.45, 1.13, '#713888', '#ffcc94'],
    [-1.15, -12.8, 0.95, '#6443a6', '#7ef5dc'],
  ].entries()) {
    const p = coat(x, z, r, c, honey, i % 2 ? 1 : -1)
    const w = (0.207 + 0.049 * cos(i * 7)) * r
    oval(p(0, 0.979), w, 0.223 * r, 0.208 * r, face, tone(face, 1.34), 7)
    for (const s of seams) {
      pipe([p(s * 0.16, 0.716), p(s * 0.26, 0.545), p(s * 0.282, 0.45, 0.034)], 0.044 * r, c)
      jewel(p(s * 0.282, 0.421, 0.034), 0.062 * r, face)
      if (i % 3 === 0) blade(p(0.055 * s, 1.11), p(0.32 * s, 1.42), [0, 0.08, 0], c, honey)
      else if (i % 3 === 1) jewel(p(0.142 * s, 1.161), 0.084 * r, honey)
      else blade(p(0, 1.097), p(0.46 * s, 1.129, -0.041), [0, 0, 0.3 * r], honey, light, [0, 0.104, -0.02])
    }
    if (i % 2 === 0) for (let k = 0; k < 3; k++) jewel(p((k - 1) * 0.113, 0.484 + 0.073 * (k % 2), -0.232), 0.037 * r, honey)
    else cape(p, r, 4, c, honey, i % 2 ? 1 : -1)
    if (i === 1) parcel(p(0.35, 0.48, -0.08), 0.28, '#f2638a')
  }
  const people = ctx.group('peopleSite')
  flush(people, 'Under the express · travellers')
  softShadows(people)
}
