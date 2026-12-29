// Set 14 · Leaf-crested hiker (station_hiker) — leafy walker with bark trunk legs, 3-leaf overlapping coat, face with chunky bark brows, twig walking stick, and rolled map + seed pod on back.
import {limb, eye, hand, leaf} from 'parts'
import {sunlit, shaded} from 'kit'

const {PI} = Math

const BARK = '#4e3528'
const BARK_LIGHT = '#6d4b38'
const LEAF_DARK = '#4e8a38'
const LEAF_MID = '#76b848'
const LEAF_LIGHT = '#9ed65c'
const LEAF_GOLD = '#d89a3c'
const FACE_GREEN = '#a8dc68'
const MAP_CREAM = '#f0e4c6'
const POD_GOLD = '#c4863c'
const TWINE = '#6a4628'

export default b => {
  // 1. Sturdy bark trunk-like legs with flared root-boots resting cleanly on y = 0..0.62
  for (const s of [-1, 1]) {
    const lx = s * 0.115
    b.lathe([
      [0.105, 0.0],
      [0.085, 0.08],
      [0.062, 0.24],
      [0.068, 0.56],
      [0.08, 0.64],
    ], lx, 0, s * 0.02, {n: 7, c: [BARK, BARK_LIGHT]})
  }

  // 2. Coat of THREE overlapping sculpted leaves (tiered leafy cloak, y = 0.52..1.22m!)
  // Bottom wide leaf tier
  b.lathe([
    [0.24, 0.54],
    [0.25, 0.68],
    [0.21, 0.84],
    [0.16, 0.92],
  ], 0, 0, 0, {n: 10, s: [1.02, 1.0, 0.95], c: [LEAF_DARK, LEAF_MID]})
  // Middle overlapping leaf tier
  b.lathe([
    [0.23, 0.78],
    [0.22, 0.94],
    [0.18, 1.08],
    [0.13, 1.14],
  ], 0, 0, -0.01, {n: 10, s: [1.05, 1.0, 0.96], c: [LEAF_MID, LEAF_LIGHT]})
  // Upper warm autumn-gold leaf capelet tier
  b.lathe([
    [0.21, 1.02],
    [0.19, 1.14],
    [0.14, 1.24],
    [0, 1.27],
  ], 0, 0, 0, {n: 10, c: [LEAF_LIGHT, LEAF_GOLD]})
  // Distinct overlapping leaf tips draping around the coat hem
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2 + 0.3
    const x = Math.sin(a) * 0.2, z = Math.cos(a) * 0.19
    leaf(b, [x, 0.86, z], [x * 1.08, 0.56, z * 1.08], 0.11, {c: i % 2 === 0 ? LEAF_MID : LEAF_DARK, sag: -0.015})
  }

  // 3. Leafy head with chunky sculpted BARK BROWS & 3 sprouting crown leaves (y = 1.24..1.69m)!
  b.lathe([
    [0.0, 1.24],
    [0.12, 1.29],
    [0.16, 1.41],
    [0.14, 1.53],
    [0.08, 1.59],
    [0, 1.61],
  ], 0, 0, -0.01, {n: 10, c: [LEAF_MID, FACE_GREEN]})
  for (const s of [-1, 1]) {
    eye(b, s * 0.068, 1.42, -0.145, 0.036, {iris: '#34281c', turn: s * 0.18})
    // Chunky sculpted bark eyebrows!
    b.box(0.082, 0.028, 0.036, s * 0.068, 1.47, -0.15, {rz: -s * 0.18, c: BARK_LIGHT})
  }
  b.box(0.05, 0.016, 0.016, 0, 1.34, -0.15, {c: BARK})
  // Three sprouting crown leaves at the top (reaching y = 1.69m!)
  leaf(b, [0, 1.59, 0], [-0.08, 1.69, -0.04], 0.075, {c: LEAF_LIGHT, sag: -0.02})
  leaf(b, [0, 1.59, 0], [0.09, 1.68, -0.02], 0.075, {c: LEAF_MID, sag: -0.02})
  leaf(b, [0, 1.59, 0], [0.0, 1.67, 0.08], 0.07, {c: LEAF_GOLD, sag: -0.02})

  // 4. Arms: left arm relaxed, right arm (+x) holding a knotted TWIG WALKING STICK!
  limb(b, [
    [-0.19, 1.14, 0],
    [-0.25, 0.94, -0.02],
    [-0.22, 0.78, -0.06],
  ], [0.046, 0.038, 0.032], {n: 6, c: [LEAF_DARK, LEAF_MID]})
  hand(b, -0.22, 0.78, -0.06, -1, {s: 0.75, c: FACE_GREEN, curl: 0.4})

  limb(b, [
    [0.18, 1.14, 0],
    [0.23, 0.98, -0.08],
    [0.22, 0.92, -0.18],
  ], [0.046, 0.038, 0.032], {n: 6, c: [LEAF_DARK, LEAF_MID]})
  hand(b, 0.22, 0.92, -0.18, 1, {s: 0.72, c: FACE_GREEN, curl: 0.65})
  // Walking stick made from its own knotted twig (y = 0..1.42m) with sprouting twig & leaf!
  limb(b, [
    [0.22, 0.0, -0.19],
    [0.21, 0.48, -0.18],
    [0.23, 0.94, -0.19],
    [0.21, 1.38, -0.18],
  ], [0.022, 0.02, 0.022, 0.016], {n: 5, c: [BARK, BARK_LIGHT]})
  limb(b, [[0.21, 1.24, -0.18], [0.26, 1.35, -0.22]], [0.012, 0.008], {n: 4, c: BARK_LIGHT})
  leaf(b, [0.26, 1.35, -0.22], [0.29, 1.4, -0.25], 0.055, {c: LEAF_LIGHT, sag: -0.01})

  // 5. Rolled cream trail map & sculpted seed pod slung on the back (+z)!
  b.cyl(0.045, 0.36, -0.02, 1.06, 0.22, {n: 8, rz: 1.15, c: MAP_CREAM})
  b.ring(0.048, 0.01, -0.02, 1.06, 0.22, {n: 8, m: 3, rz: 1.15, c: TWINE})
  // Sculpted golden-brown seed pod tucked below the map
  b.lathe([
    [0.0, 0.68],
    [0.085, 0.76],
    [0.1, 0.88],
    [0.065, 0.98],
    [0, 1.02],
  ], 0.06, 0, 0.22, {n: 8, s: [1.0, 1.0, 0.8], c: [BARK_LIGHT, POD_GOLD]})
}
