// The purple and gold wall of Seed Court: planter back, seat alcove and the Seed Guardian statue.
import {cos, sin} from '../../core/scene-context.mjs'

export function buildSeedGuardianWall({
  tri,
  tint,
  face,
  plate,
  plum,
  gold,
  sun,
  bronze,
  sides,
  bevelLeaf,
  quad,
  leaf,
  jade,
  line,
  gem,
  wine,
  star,
  lathe,
  ink,
  fan,
}) {
  // =========================================================================
  // 2. LEFT PURPLE-AND-GOLD FEATURE WALL, SEATING ALCOVE & SEED GUARDIAN
  // =========================================================================
  const surface = (w, y0, y1, v, palette, n = 8, m = 5) => {
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const p = (u, t) => [(u / n - 0.5) * w, y0 + ((y1 - y0) * t) / m, v]
        const a = p(i, j),
          b = p(i + 1, j),
          c = p(i + 1, j + 1),
          d = p(i, j + 1),
          e = p(i + 0.5 + 0.25 * cos(j + i * 9), j + 0.5 + 0.2 * sin(j * 5 + i))
        const k = (i * 7 + j * 11) % palette.length
        const t = palette[k],
          u = palette[(k + 1) % palette.length]
        const shade = 0.78 + 0.32 * (j / m)
        tri(a, b, e, tint(t, shade), tint(t, shade), tint(u, shade))
        tri(b, c, e, tint(u, shade), tint(u, 0.69 * shade), tint(t, shade))
        tri(c, d, e, tint(t, 0.83 * shade), tint(u, shade), tint(u, shade))
        tri(d, a, e, tint(u, 0.62 * shade), tint(t, shade), tint(t, shade))
      }
  }
  face(9, 45.55)
  // In the park the wall is a low planter back, so the court sees the street and the Switchyard behind it.
  surface(5.99, 0.01, 1.36, 0.004, ['#49234e', '#673165', '#85457a', '#6d3b72', '#4b2955'], 12, 2)
  plate(0, 0.68, -0.1, 5.99, 1.36, 0.19, '#4a2856', 0.03, plum)
  plate(0, 1.4, -0.08, 6.1, 0.1, 0.34, gold, 0.03, sun)
  plate(0, 0.18, 0.046, 5.985, 0.158, 0.045, plum, 0.018, sun)
  // Recessed dark-aubergine seating alcove so family silhouettes pop crisply
  face(7.67, 45.55)
  plate(0, 0.91, 0.041, 3.34, 1.18, 0.025, '#35153c', 0.08, plum)
  for (let i = 0; i < 12; i++) {
    const x = -1.37 + i * 0.247,
      d = 0.68 - 0.079 * x * x
    plate(x, 0.236, d - 0.049, 0.253, 0.395, d - 0.053, '#5c204e', 0.021, bronze)
    plate(x, 0.072, d - 0.012, 0.252, 0.068, 0.068, gold, 0.014, sun)
    plate(x, 0.455, d, 0.249, 0.132, d - 0.01, i % 3 === 1 ? '#a54472' : '#8e2f64', 0.038, '#f29a8a')
    plate(x, 0.685, 0.208, 0.249, 0.348, 0.198, i % 3 === 2 ? '#692252' : '#7d2858', 0.036, '#ba5d78')
    plate(x, 0.935, 0.134, 0.249, 0.218, 0.128, '#561f49', 0.025, '#c45d72')
    plate(x, 1.06, 0.145, 0.25, 0.034, 0.06, gold, 0.008, sun)
  }
  for (const s of sides) {
    plate(1.5 * s, 0.38, 0.575, 0.168, 0.74, 0.56, plum, 0.072, gold)
    plate(1.5 * s, 0.765, 0.575, 0.18, 0.045, 0.58, gold, 0.016, sun)
  }
  // Three lush chunky faceted crystal-cushions (pistachio, guava-rose, chartreuse-gold)
  for (const [u, cD, cM, cB, h, ang] of [
    [-1.12, '#5e8a26', '#a2d83c', '#e2ff7c', 0.48, -0.16],
    [-0.84, '#b02854', '#ff4c78', '#ff9cb8', 0.4, -0.1],
    [-0.54, '#9b9e22', '#e6db44', '#fff99e', 0.26, -0.06],
  ]) {
    bevelLeaf([u + 0.08, 0.488, 0.48], [u + ang, 0.56 + h, 0.21], 0.195, cD, cM, cB, '#ffe39e', 0.02)
  }
  // Illustrated folded park brochure helper (used in wall pocket & parent's hand)
  function guide(u, y, z, w) {
    for (const s of sides) {
      const p = [u, y, z + w * 0.16],
        q = [u + s * w * 0.5, y + w * 0.08, z]
      quad(p, q, [q[0], q[1] + 1.12 * w, z], [u, y + w * 1.14, p[2]], '#fed18f', '#fff3c3', '#fffdda', '#ffe19e')
      leaf([u, y + 0.47 * w, z + w * 0.18], [u + s * 0.394 * w, y + w * 0.926, z + 0.022], w * 0.115, jade, '#75ed99')
      line([[u + s * 0.07 * w, y + 0.296 * w, z + w * 0.18], [u + s * 0.34 * w, y + 0.333 * w, z + 0.047]], 0.008, bronze)
    }
  }
  // Brass wall leaflet holder with staggered cream park maps
  plate(1.032, 1.202, 0.132, 0.44, 0.345, 0.124, bronze, 0.054, gold)
  guide(1.01, 1.25, 0.138, 0.36)
  guide(1.065, 1.23, 0.158, 0.375)
  plate(1.032, 1.164, 0.22, 0.452, 0.202, 0.136, gold, 0.062, sun)
  // Brass hook & hanging plum/terracotta satchel bag with gold star clasp
  gem(0.453, 1.34, 0.148, 0.062, 0.078, 0.132, gold, 7)
  line([[0.309, 1.07, 0.2], [0.455, 1.325, 0.208], [0.558, 1.068, 0.2]], 0.018, gold)
  plate(0.421, 1.021, 0.222, 0.315, 0.25, 0.142, wine, 0.054, '#eb895d')
  plate(0.421, 1.09, 0.255, 0.308, 0.095, 0.055, '#b8483c', 0.032, gold)
  star(0.423, 1.02, 0.258, 0.082, sun)
  // Friendly golden seated Seed Guardian statue ("Seed Sage") on the stone plinth
  face(8.478, 45.963, 0.32)
  lathe(
    0,
    0,
    [
      [0.49, 0.35, 0.25, ink],
      [0.555, 0.335, 0.235, gold],
      [0.964, 0.295, 0.215, plum],
      [1.015, 0.365, 0.245, gold],
      [1.045, 0.34, 0.23, sun],
    ],
    10,
  )
  for (const s of sides) {
    // Cross-legged golden husk base & fanned lotus sepal skirt
    line([[0.165 * s, 1.165, -0.014], [s * 0.2, 1.098, 0.08], [-0.11 * s, 1.058, 0.182 + s * 0.032]], 0.074, '#c9893d', 0.048)
    for (let i = 0; i < 4; i++)
      leaf([0, 1.206, 0.011], [s * (0.14 + i * 0.1), 1.135 + 0.042 * i, 0.255 - i * 0.095], 0.096, '#a85228', '#ffd16b')
  }
  gem(0, 1.488, 0, 0.31, 0.365, 0.268, '#42114e', 9)
  // Exposed cluster of glossy faceted purple-grape kernels down the cleft
  for (let i = 0; i < 5; i++)
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.08 + 0.022 * (i % 2)
      gem(x, 1.275 + i * 0.112, 0.252 - 0.026 * (i - 2) ** 2 - 0.016 * j * j, 0.07, 0.08, 0.068, i % 2 ? '#823bb0' : '#68289c', 6)
    }
  // Angular faceted split golden husk shell, crossed arms & contented dark eyes
  for (const s of sides) {
    const shell = [
      [0.135, 1.19, 0.175],
      [0.078, 1.292, 0.2],
      [0.018, 1.57, 0.32],
      [0.092, 1.745, 0.218],
      [0.025, 1.895, 0.055],
      [0.245, 1.72, 0.062],
      [0.33, 1.536, 0.062],
      [0.288, 1.342, 0.108],
    ]
    const p = shell.map(([x, y, z]) => [x * s, y, z])
    const k = [s * 0.21, 1.568, 0.268]
    p.forEach((a, i) =>
      tri(
        a,
        p[(i + 1) % p.length],
        k,
        ['#b56f32', '#cf7c2e', '#ffc642', '#f29b38', '#ffd55a', '#d18330', '#dc8832', '#a6532c'][i],
        gold,
        '#f5ab48',
      ),
    )
    fan(p, [0, 1.495, -0.208], bronze)
    // Contented dark slit eyes angled gently inward
    tri([s * 0.054, 1.64, 0.324], [s * 0.212, 1.678, 0.256], [s * 0.142, 1.604, 0.306], ink)
    // Chunky folded crossed arms across the chest
    line(
      [[s * 0.236, 1.46, 0.13], [s * 0.23, 1.398, 0.302], [s * 0.156, 1.38, 0.34], [-s * 0.128, 1.47, 0.344 + 0.028 * s]],
      0.072,
      '#dc923c',
      0.048,
    )
  }
  tri([-0.072, 1.584, 0.338], [0.074, 1.584, 0.338], [0, 1.56, 0.344], ink)
  return {surface, guide}
}
