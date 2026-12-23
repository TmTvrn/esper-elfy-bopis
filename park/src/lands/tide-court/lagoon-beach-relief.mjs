// The flat beach relief on the west wall of the Agate Lagoon, above Splash Targets.
import {F, MINT, PEARL, PEACH} from './little-lagoon-layout.mjs'
import {sin, cos} from '../../core/scene-context.mjs'

export function buildLagoonBeachRelief({box, face, quad, put, beam, spray}) {
  // West-wall cutaway. A narrow relief above Splash Targets with layered mountain headlands,
  // waterfront boardwalk balustrade, stilt cabanas, sky clouds and closer fruiting palm trees.
  const wall = -35.31
  let last = F
  for (const [h, c] of [[0.84, '#137e9b'], [1.35, '#2cced2'], [1.75, '#7eeedf'], [1.98, '#ccfaff'], [2.58, '#76daff'], [4.25, '#409fef']]) {
    box(wall, (h + last) / 2, 46.56, 0.022, h - last, 8.72, c, 0, 0, 0, true)
    last = h
  }
  // Crisp faceted distant headland mountain ridges (flat flush relief on the west wall)
  const peaks = [
    [42.5, 2.45, 1.15, '#2e83a6'],
    [43.85, 2.68, 1.3, '#3795b5'],
    [45.35, 2.52, 1.2, '#2c7c9e'],
    [46.85, 2.78, 1.35, '#3d9dbd'],
    [48.55, 2.6, 1.25, '#3085a8'],
    [50.1, 2.72, 1.2, '#3c98b8'],
  ]
  for (const [pz, py, w, c] of peaks) {
    const x = wall + 0.017
    face([x, 1.74, pz - w], [x, 1.74, pz], [x, py, pz], c, 1.12)
    face([x, 1.74, pz], [x, 1.74, pz + w], [x, py, pz], c, 0.84)
  }
  // Midground emerald/teal faceted headland slopes
  for (const [pz, py, w, c] of [
    [42.9, 2.18, 0.88, '#3ca895'],
    [44.45, 2.24, 0.95, '#49bc98'],
    [46.05, 2.14, 0.85, '#389f8d'],
    [47.65, 2.28, 0.98, '#50c49b'],
    [49.45, 2.2, 0.92, '#3ca692'],
  ]) {
    const x = wall + 0.025
    face([x, 1.72, pz - w], [x, 1.72, pz], [x, py, pz], c, 1.1)
    face([x, 1.72, pz], [x, 1.72, pz + w], [x, py, pz], c, 0.82)
  }
  // Crisp stylized low-poly white clouds in the upper sky band
  for (const [cz, cy, w, h] of [[44.65, 3.26, 0.55, 0.16], [46.95, 3.48, 0.68, 0.18], [49.15, 3.18, 0.48, 0.14]]) {
    const x = wall + 0.024
    quad([x, cy, cz - w], [x, cy, cz + w], [x, cy + h * 0.55, cz + w * 0.7], [x, cy + h * 0.55, cz - w * 0.7], '#ffffff', 1)
    face([x, cy + h * 0.55, cz - w * 0.55], [x, cy + h * 0.55, cz + w * 0.25], [x, cy + h * 1.15, cz - w * 0.12], '#ffffff', 1)
    face([x, cy + h * 0.55, cz - 0.05], [x, cy + h * 0.55, cz + w * 0.65], [x, cy + h * 0.95, cz + w * 0.32], '#e4f9ff', 1)
    quad([x, cy - 0.04, cz - w * 0.88], [x, cy - 0.04, cz + w * 0.88], [x, cy, cz + w], [x, cy, cz - w], '#b8ecff', 1)
  }
  // Distant faceted headland foliage tufts & sunlit water sparkle ribbons
  for (let i = 0; i < 34; i++) {
    const z = 42.62 + i * 0.246
    put('stone', wall + 0.02, 1.77, z, 0.07, 0.38 + 0.5 * (1 + sin(i * 1.1)) * 0.5, 1.02, i % 2 ? '#3296ad' : '#57b4c1', 0, 0, 0, true)
    put('stone', wall + 0.048, 1.78, z, 0.06, 0.16 + 0.24 * (1 + sin(i * 2)) * 0.5, 0.55, i % 2 ? '#369476' : '#5cc693', 0, 0, 0, true)
    box(
      wall + 0.028,
      1.02 + 0.68 * (0.5 + 0.5 * sin(i * 13)),
      z,
      0.01,
      0.018,
      0.18 + 0.32 * cos(i) ** 2,
      i % 3 ? MINT : PEARL,
      0,
      0,
      0,
      true,
    )
  }
  // Flush seaside waterfront boardwalk railing & coastal coral blossoms (strictly <= wall+.038 below y 1.64, clear of Splash Targets)
  box(wall + 0.022, 1.22, 46.56, 0.016, 0.038, 8.64, '#e8ad76', 0, 0, 0, true)
  box(wall + 0.022, 1.03, 46.56, 0.014, 0.026, 8.64, '#c98756', 0, 0, 0, true)
  for (let i = 0; i < 22; i++) box(wall + 0.02, 1.05, 42.38 + i * 0.4, 0.016, 0.38, 0.032, '#b87349', 0, 0, 0, true)
  for (const [sz, sy, r, c] of [
    [43.05, 1.38, 0.26, '#ff7aa8'],
    [43.65, 1.32, 0.22, '#99e05a'],
    [44.85, 1.34, 0.2, '#ff96bc'],
    [46.85, 1.36, 0.24, '#ff7aa8'],
    [49.35, 1.4, 0.28, '#ff8eb5'],
    [50.15, 1.34, 0.24, '#8ad957'],
  ]) {
    const x = wall + 0.032
    face([x, sy, sz - r], [x, sy, sz + r], [x, sy + r * 1.1, sz], c, 1.08)
    face([x, sy, sz], [x, sy, sz + r * 1.15], [x, sy + r * 0.85, sz + r * 0.45], c, 0.82)
  }
  // Stilt cabanas with connecting timber boardwalk, water reflection strips, scalloped pink dome roofs & cream eaves
  box(wall + 0.08, 1.71, 45.55, 0.09, 0.036, 3.55, '#d49263')
  for (const [z, r] of [[44.1, 0.46], [46.3, 0.32], [47, 0.24], [49.78, 0.6]]) {
    box(wall + 0.022, 1.48, z, 0.012, 0.22, r * 1.85, '#198e9c', 0, 0, 0, true) // dark water reflection under cabana
    box(wall + 0.099, 1.735, z, 0.13, 0.058, r * 2.25, PEACH)
    for (let k = -2; k <= 2; k++)
      beam([wall + 0.14, 1.64, z + k * r * 0.42], [wall + 0.14, 1.75 + r * 0.8, z + k * r * 0.42], 0.013, PEARL, true)
    box(wall + 0.06, 1.75 + r * 0.4, z, 0.04, r * 0.68, r * 1.6, '#8ef0f5', 0, 0, 0, true) // bright sky-glass cabana screen
    put('dome', wall + 0.11, 1.75 + r * 0.8, z, 0.12, r * 0.64, r, '#ff6096', 0, 0, 0, true)
    put('dome', wall + 0.118, 1.75 + r * 0.84, z - 0.03 * r, 0.11, r * 0.56, r * 0.78, '#ff8ab4', 0, 0, 0, true)
    box(wall + 0.11, 1.75 + r * 0.8, z, 0.245, 0.04, r * 2.08, '#ffe2e6', 0, 0, 0, true)
    put('seed', wall + 0.11, 1.75 + r * 1.42, z, 0.05, 0.07, 0.05, PEARL, 0, 0, 0, true) // roof finial
  }
  // Curved fruiting palm trees with segmented tan trunks, coconut clusters and lush faceted fronds
  for (const [z, s, r] of [[43.32, 1, 0.69], [47.24, 1, 0.62], [48.65, -1, 0.49], [45.4, -1, 0.39]]) {
    let p = [wall + 0.11, 1.74, z]
    for (let i = 1; i <= 6; i++) {
      const q = [wall + 0.11, 1.74 + i * r * 0.28, z + s * r * (i / 6) ** 2]
      beam(p, q, r * (0.094 - i * 0.006), i % 2 ? '#995a4c' : '#c27d58')
      p = q
    }
    for (let c = 0; c < 3; c++) {
      const cz = p[2] + (c - 1) * r * 0.14,
        cy = p[1] - r * 0.12 - (c % 2) * r * 0.06
      put('round', p[0] + 0.04, cy, cz, r * 0.18, r * 0.19, r * 0.18, '#ffbfcc')
      put('stone', p[0] + 0.09, cy + r * 0.03, cz - r * 0.03, r * 0.06, r * 0.06, r * 0.06, PEARL, 0, 0, 0, true)
    }
    spray(...p, r)
  }
}
