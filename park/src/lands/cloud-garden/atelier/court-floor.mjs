// Painted light shards, contact shadows and the plum-and-gold inlaid rug of the court.
import {cos, sin} from '../../../core/scene-context.mjs'
import {aroundCircle, eachPairAround} from '../../../core/lists.mjs'

export function buildCourtFloor(kit) {
  const {tau, cream, shine, gold, opal, tri, quad, box, fan, strip, circle, star, star8, left, right} = kit
  // Shards of chandelier light in the cut pink tile + painted floor contact shadows
  // + richly patterned inlaid plum-and-gold celestial court rug (all flush, <= 0.029 m).
  const tile = ['#f7a2bb', '#f9b5bc', '#e984a6', '#ffcab2', '#efa0b2', '#e08bb2']
  for (let i = 0; i < 16; i++)
    for (let k = 0; k < 15; k++) {
      const x = 32.5 + 0.45 * i,
        z = 26.5 + 0.5 * k
      if (z >= 30 && z <= 33 && x < 38.7) continue
      const at = (a, b) => [x + a * 0.45, 0.003, z + b * 0.5]
      const corners = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)]
      const n = (k * 13 + i * 5) % 6,
        o = at(0.5 + 0.14 * sin(k + i), 0.5 + 0.13 * cos(i * 3 - k))
      const dark = (z === 28 && x < 37.5) || (x >= 38.8 && z >= 29)
      const glint = (k + i * 7) % 11 === 0
      eachPairAround(corners, (a, b, j) =>
        tri(a, b, o, tile[n], tile[(j + n) % 6], dark ? '#b2557d' : glint ? '#fff0d4' : (k + i * 7 + j) % 9 ? '#f799b0' : '#ffdfac'),
      )
    }
  // Painted contact-shadow aprons under the foreground knit-rail counter, east jewelry counter & Plume Shard pad.
  quad(
    [left, 0.005, 28.556],
    [right, 0.005, 28.556],
    [right, 0.005, 28.34],
    [left, 0.005, 28.34],
    '#68284f',
    '#782a46',
    '#d880a3',
    '#d985a2',
  )
  quad(
    [37.503, 0.005, 28.556],
    [37.72, 0.005, 28.556],
    [37.72, 0.005, 29.45],
    [37.503, 0.005, 29.45],
    '#70284e',
    '#d985a2',
    '#d985a2',
    '#70284e',
  )
  quad([39.11, 0.006, 28.9], [39.11, 0.006, 33.4], [38.9, 0.006, 33.4], [38.9, 0.006, 28.9], '#6e2946', '#923d60', '#d78098', '#e594a3')
  // Subtle flush specular opal diamond glints around the Plume Shard cream pad rim (y = 0.059).
  for (let k = 0; k < 8; k++) {
    const a = (k * tau) / 8 + 0.2,
      px = 39.4 + 0.47 * cos(a),
      pz = 28.3 + 0.47 * sin(a)
    star((u, v) => [px + u, 0.059, pz + v], 0.038, 4, k % 2 ? gold : opal[0])
  }
  // Richly patterned inlaid plum-and-gold court rug (y = 0.025..0.030, sits cleanly above the counter rug at 0.022).
  const rug =
    (x, z, dy = 0) =>
    (a, b, d = 0) => [x + a, 0.028 + dy + d * 0.15, z + b]
  // Royal plum gradient weave + soft warm golden glow pool beneath the Calyx dais
  quad(
    [33.76, 0.025, 30.09],
    [38.89, 0.025, 30.09],
    [38.89, 0.025, 33.41],
    [33.76, 0.025, 33.41],
    '#431c68',
    '#4e2276',
    '#3a175c',
    '#491e6e',
  )
  fan([37, 0.026, 31.7], circle(37, 0.026, 31.7, 1.42, 1.42, 24), '#7a3a9c', '#4c2072')
  // Scalloped golden sunburst ring framing the Calyx dais runway lights (R = 0.96..1.18)
  const daisOuter = aroundCircle(32, (a, k) => {
    const rr = k % 2 ? 1.18 : 1.1
    return [37 + rr * cos(a), 0.027, 31.7 + rr * sin(a)]
  })
  const daisInner = aroundCircle(32, a => [37 + 0.95 * cos(a), 0.027, 31.7 + 0.95 * sin(a)])
  strip(daisInner, daisOuter, '#c8729e', gold)
  // Double ornate gold filigree rug border + 4 corner diamond star medallions
  for (const z of [30.086, 33.414]) {
    box(36.325, 0.026, z, 5.156, 0.002, 0.028, gold)
    box(36.325, 0.0265, z + (z < 31 ? 0.062 : -0.062), 5.02, 0.002, 0.012, cream)
  }
  for (const x of [33.757, 38.893]) {
    box(x, 0.026, 31.75, 0.028, 0.002, 3.327, gold)
    box(x + (x < 35 ? 0.062 : -0.062), 0.0265, 31.75, 0.012, 0.002, 3.19, cream)
  }
  for (const cx of [33.91, 38.74]) for (const cz of [30.24, 33.26]) star(rug(cx, cz), 0.105, 4, gold)
  // Sweeping double-line celestial gold orbit ellipses + grand 8-point compass starbursts
  for (const [x, z, r] of [[38.084, 30.619, 0.66], [35.516, 32.981, 0.68]]) {
    const P = rug(x, z)
    const loop = s => aroundCircle(42, a => P(r * s * cos(a), r * s * (0.489 * sin(a) + 0.22 * cos(a))))
    strip(loop(1), loop(0.974), gold, '#c9839e')
    strip(loop(0.84), loop(0.825), '#e6a66c', '#9b5c98')
    star8(rug(x + 0.29, z + 0.055, 0.0005), 0.22, gold)
    star(rug(x + 0.29, z + 0.055, 0.002), 0.09, 4, shine)
    star(rug(x - 0.185, z - 0.028, 0.0005), 0.092, 4, cream)
  }
  // Scattered celestial gold stars & pinpoint star-dust across the plum carpet weave
  for (let n = 0; n < 15; n++) {
    star(rug(33.98 + n * 0.335, 30.22 + 0.085 * sin(n * 4)), n % 3 ? 0.046 : 0.086, 4, n % 2 ? gold : cream)
    star(rug(38.52 + 0.145 * sin(n * 5), 30.92 + n * 0.165), n % 3 ? 0.042 : 0.084, 4, n % 2 ? cream : gold)
  }
}
