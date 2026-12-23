// Off-duty visitors in the sleep garden. They go into people1, so Hide guests removes them.
import {TAU, Y} from '../campus-kit.mjs'
import {sin, cos} from '../../core/scene-context.mjs'

export function buildLoungers({paintInto, group, couch, o, quad, tri, stem, disc, put}) {
  // Off-duty visitors remain switchable with the other crew. The usher's trailing ruff
  // follows the curve of the bed, with four closed drowsy eyelids over an open moon storybook.
  paintInto('people1')
  group('people1')
  {
    const at = (d, y, r = 0) => couch(1.897 + d / 3.4, y, 3.323 + r)
    o(...at(0.48, 0.548), 0.85, 0.074, 0.29, '#2c2142', 0, 3.62)
    const body = [
      [0.08, 0.944, 0.133],
      [0.18, 0.856, 0.205],
      [0.45, 0.799, 0.232],
      [0.76, 0.728, 0.188],
      [0.9, 0.752, 0.222],
      [1.12, 0.702, 0.302],
      [1.35, 0.628, 0.322],
    ]
    const skin = (i, k) => {
      const [x, y, r] = body[i],
        a = (k * TAU) / 20,
        t = r * (i >= 4 && k % 2 ? 0.72 : 1)
      return at(x + (i === 6 && k % 2 ? 0.065 : 0), Math.max(0.515, y + t * sin(a)), t * cos(a))
    }
    for (let i = 1; i < body.length; i++)
      for (let k = 0; k < 20; k++) {
        const A = i < 4 ? '#b3365a' : k % 2 ? '#29a6b5' : '#84e7d6',
          B = i < 4 ? '#ff7864' : k % 2 ? '#7c8fd1' : '#45c4b8'
        quad(skin(i - 1, k), skin(i - 1, k + 1), skin(i, k + 1), skin(i, k), A, B, i === 6 ? '#f6c9bc' : B, i === 6 ? '#ffe8b8' : A)
        if (i === 6) tri(skin(i, k), skin(i, k + 1), at(1.345, 0.635), '#b3f0d4', '#54b5b6', '#1a4966')
      }
    // Smooth turquoise head + rounded crown tuft
    o(...at(-0.078, 1.104), 0.33, 0.292, 0.286, '#44ddc4')
    o(...at(-0.14, 1.355), 0.105, 0.12, 0.105, '#57d1c3')
    // Four arched drowsy plum-magenta eyelids with curved sleeping lashes
    for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * 0.142,
        dy = 1.206 - u * u * 1.34
      const eye = at(-0.024 + u, dy, 0.186 - u * u * 1.43)
      o(...eye, 0.092, 0.108, 0.078, '#f66b98')
      o(...at(-0.024 + u, dy + 0.034, 0.206 - u * u * 1.43), 0.062, 0.042, 0.045, '#ffa0be')
      stem(
        [-1, 0, 1].map(k => [...at(-0.008 + u + k * 0.078, dy - 0.018 + 0.024 * k * k, 0.258 - u * u * 1.43), 0.014]),
        ['#321d46'],
        4,
      )
    }
    // Ruffled cream-and-coral scalloped collar
    for (let k = 0; k < 16; k++) {
      const collar = t => at(0.12 + (t % 2 ? 0.082 : 0), 0.967 + 0.198 * sin((t * TAU) / 16), 0.276 * cos((t * TAU) / 16))
      tri(at(0.115, 0.957), collar(k), collar(k + 1), '#fdd0a0', k % 2 ? '#fff4c4' : '#d48a70', '#fff6d6')
    }
    // Slender turquoise arms cradling an open indigo-and-gold moon storybook
    for (const s of [-1, 1]) {
      stem(
        [[...at(0.21, 0.839, s * 0.162), 0.044], [...at(0.37, 0.645, s * 0.231), 0.055], [...at(0.69, 0.88, s * 0.216), 0.052]],
        ['#136d83', '#2594a4', '#74e0cd'],
      )
      o(...at(0.67, 0.891, s * 0.201), 0.088, 0.066, 0.074, '#60e6d2')
      for (const [lift, c] of [[0, '#ffae5c'], [0.02, '#fff3c2'], [0.034, '#533e8c']]) {
        const page = (t, u) => at(0.702 + s * 0.21 * t, 0.968 + lift + 0.082 * t, u * 0.195)
        quad(page(0, -1), page(1, -1), page(1, 1), page(0, 1), c, c, c, c)
      }
      // Glowing golden crescent & star illustrations on open pages
      o(...at(0.702 + s * 0.105, 1.045, 0.02), 0.044, 0.044, 0.012, '#ffe378', 0, 0, 0, true)
      for (let k = 0; k < 3; k++) {
        const mark = t => at(0.702 + s * 0.21 * t, 1.008 + 0.082 * t, -0.09 + k * 0.042)
        stem([[...mark(0.2), 0.006], [...mark(0.82), 0.006]], ['#ffe38a'], 3)
      }
    }
    // Iconic 8-spoke gold wheel-and-star uniform chest badge
    const [bx, by, bz] = at(0.326, 0.975, 0.158)
    o(bx, by, bz, 0.086, 0.082, 0.054, '#ffe46b', 0, -0.62, 0, true)
    o(bx - 0.018, by + 0.018, bz + 0.033, 0.056, 0.054, 0.04, '#4d3668')
    for (let i = 0; i < 8; i++)
      o(
        bx - 0.034 + 0.045 * cos((i * TAU) / 8),
        by + 0.021 + 0.042 * sin((i * TAU) / 8),
        bz + 0.068,
        0.012,
        0.012,
        0.012,
        '#ffd562',
        0,
        0,
        0,
        true,
      )
  }
  // Saffron pear-shaped crewmate on the central planter bench winding magenta yarn from a woven basket.
  {
    const p = (u, h, v = 0) => [-61.035 - u * 0.52 - v * 0.85, h, 12.805 - u * 0.85 + v * 0.52]
    disc(-61.035, 0.542, 12.805, 0.25, 0.31, '#5c2c3a', '#9b5139')
    // Sculpted faceted pear body + pointy crown finial + cozy cream shoulder shawl
    const pear = [[0, 0.56, 0.24], [0, 0.74, 0.27], [0.015, 0.94, 0.23], [0.03, 1.12, 0.22], [0.038, 1.28, 0.15], [0.042, 1.43, 0.045]]
    stem(
      pear.map(([u, h, r]) => [...p(u, h, 0.01), r]),
      ['#e59236', '#ffbd42', '#ffd86b', '#f2a33a', '#c97334'],
      10,
      0,
    )
    // Cozy cream wrap collar
    for (let k = 0; k < 10; k++) {
      const a0 = (TAU * k) / 10,
        a1 = a0 + TAU / 10
      const c0 = p(0.02 + 0.23 * cos(a0), 0.96, 0.01 + 0.23 * sin(a0)),
        c1 = p(0.02 + 0.23 * cos(a1), 0.96, 0.01 + 0.23 * sin(a1))
      const d0 = p(0.01 + 0.27 * cos(a0), 0.82, 0.01 + 0.27 * sin(a0)),
        d1 = p(0.01 + 0.27 * cos(a1), 0.82, 0.01 + 0.27 * sin(a1))
      quad(c0, c1, d1, d0, '#f7e6bf', '#fff4d4', '#e8c796', '#d8b282')
    }
    for (const s of [-1, 1]) {
      // Folded lavender translucent ear-fins
      o(...p(0.02 + s * 0.2, 1.26), 0.095, 0.21, 0.095, '#b389d9', s * 0.72, 0, 0.3)
      o(...p(0.02 + s * 0.19, 1.24, 0.03), 0.06, 0.14, 0.05, '#dfc0f7', s * 0.72, 0, 0.3)
      // Happy closed crescent sleeping eyes + rosy cheeks
      stem(
        [-1, 0, 1].map(k => [...p(0.03 + s * 0.085 + k * 0.032, 1.145 - 0.012 * k * k, 0.218), 0.011]),
        ['#48213a'],
        4,
      )
      o(...p(0.03 + s * 0.12, 1.105, 0.205), 0.032, 0.022, 0.02, '#f78874')
      // Soft pleated lavender lounge pants + striped coral/gold slippers
      stem(
        [[...p(s * 0.096, 0.582, 0.016), 0.092], [...p(s * 0.099, 0.533, 0.298), 0.088], [...p(s * 0.095, 0.19, 0.349), 0.072]],
        ['#8f74b5', '#d0b8e6', '#f3e4f9'],
      )
      o(...p(s * 0.098, 0.133, 0.405), 0.134, 0.075, 0.09, '#f2635c', 0, -0.5)
      o(...p(s * 0.098, 0.178, 0.418), 0.094, 0.034, 0.044, '#ffc052')
    }
    // Three mitten hands winding the vivid berry-magenta yarn skein
    for (const s of [-1, 0, 1]) {
      stem(
        [[...p(0.19 * s, 0.88, 0.032), 0.044], [...p(0.29 * s, 0.749, 0.174), 0.043], [...p(0.124 * s, 0.836 + 0.072 * s, 0.31), 0.038]],
        ['#c26624', '#ffbe38', '#ffe07c'],
      )
      o(...p(0.124 * s, 0.836 + 0.072 * s, 0.31), 0.058, 0.066, 0.046, '#ffc43c')
    }
    o(...p(0.04, 0.837, 0.324), 0.122, 0.125, 0.122, '#d13a75')
    for (let i = 0; i < 5; i++) o(...p(0.04, 0.78 + 0.028 * i, 0.324), 0.12, 0.013, 0.118, '#ff8fa0', 0.28, 0.4, 0.48)
    // Woven yarn basket with braided rim & colorful wool skeins
    put('flute', -60.75, Y + 0.653, 13.29, 0.218, 0.235, 0.218, '#a85a42', Math.PI)
    put('post', -60.75, Y + 0.76, 13.29, 0.225, 0.04, 0.225, '#e39d5c')
    for (let k = 0; k < 3; k++)
      o(-60.75 + 0.09 * cos(k * 2.1), 0.785, 13.29 + 0.09 * sin(k * 2.1), 0.098, 0.094, 0.092, ['#ff8d68', '#b08ede', '#e63b78'][k])
    stem([[-60.8, 0.835, 13.34, 0.009], [-61.18, 0.599, 13.29, 0.009], [...p(0.04, 0.85, 0.32), 0.009]], ['#fa588c'], 3)
  }
}
