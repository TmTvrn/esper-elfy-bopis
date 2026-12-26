// The three on the right: Thumbsquish who is sorry already, Coralhammer who is not, and Twinhead Keybot who cannot agree on it.
import {Set3, turned, tube, block, hull, ring, slab, T, PI, TAU} from '../../../style/pbr/kit.mjs'
import {orb, limb, bough, brick, fuse, carve, sculpt} from '../../../style/pbr/sculpt.mjs'
import {CAST, STEEL as STEEL_, BRASS as POLISHED, OLD_BRASS as OLD} from './looks.mjs'
import {stand} from './gallery.mjs'
import {STAR, stage, sides, bean, horn, cap, hit, print, stroke, eye, loop, oval, ribbed, pointing} from './cast.mjs'
import {stud, keyhole, almond, spark} from './parts.mjs'
export const ready = true
const BRASS = {smooth: 40, stuck: true, ...POLISHED},
  OLD_BRASS = {smooth: 40, stuck: true, ...OLD},
  STEEL = {smooth: 40, stuck: true, ...STEEL_},
  pair = fn => [-1, 1].forEach(fn),
  above = f => (x, y, z) => Math.max(f(x, y, z), -y + 0.004),
  dome = (r, n, m = 3) => turned(Array.from({length: m + 1}, (_, i) => [r * Math.cos((i / m) * (PI / 2)) + (i === m ? -r * Math.cos(PI / 2) : 0), r * Math.sin((i / m) * (PI / 2))]), n) // half a ball, standing on +y

// ---------------------------------------------------------------- Thumbsquish
const LIME = '#86b414',
  LIME2 = '#a6cc2c',
  GRAPE = '#7430b4',
  MAW = '#4a1030'
const EYES = [[0.0, 1.17, 0.04, 0.17, 0.0], [-0.265, 0.97, 0.03, 0.135, -0.35], [0.275, 0.95, 0.05, 0.145, 0.3]] // x, y, z, r, how far it looks aside
const SULK = [0, 0.6],
  squish = fuse(0.1, orb([0, 0.34, 0], [0.37, 0.3, 0.29]), orb([0, 0.6, 0.02], [0.29, 0.2, 0.24]), orb([-0.2, 0.09, 0.08], [0.14, 0.11, 0.18]), orb([0.2, 0.09, 0.08], [0.14, 0.11, 0.18]), ...EYES.map(([x, y, z]) => bough([[x * 0.62, 0.66, 0, 0.09], [x * 0.95, (0.66 + y) / 2, -0.02, 0.062], [x, y - 0.06, z - 0.03, 0.07]]))),
  lump = above(fuse(0.05, carve(0.03, squish, orb([SULK[0], SULK[1], 0.3], [0.185, 0.082, 0.2])), ...[-1, 1].map(e => bough([[e * 0.3, 0.44, 0.03, 0.085], [e * 0.4, 0.3, 0.14, 0.075], [e * 0.24, 0.29, 0.29, 0.068], [e * 0.09, 0.38, 0.35, 0.066]]))))
export function thumbsquish(put, q = 1) {
  const fine = q < 1.6,
    c = 0.046 * q ** 0.75
  put('gloss', sculpt(lump, {lo: [-0.56, -0.08, -0.38], hi: [0.56, 1.22, 0.5], cell: c}), (x, y, z) => (z > 0.1 && ((x - SULK[0]) / 0.19) ** 2 + ((y - SULK[1]) / 0.088) ** 2 < 1 ? MAW : y < 0.12 ? '#6e9a10' : LIME))
  // a mouth that hopes nobody noticed: a wavy lip, two square teeth, a small tongue
  put('gloss', loop(oval(squish, SULK, [0.192, 0.094], fine ? 24 : 12, {sink: 0.006, shape: a => 1 + 0.1 * Math.cos(3 * a + 0.4)}), 0.026, sides(7, q)), LIME2)
  put('gloss', bean([-0.07, 0.548, 0.17], [0.09, 0.545, 0.17], 0.042, 0.036, sides(9, q), 2), '#d8486a')
  for (const [x, y, t] of [[-0.052, 0.652, 0.08], [0.045, 0.645, -0.1]]) put('gloss', block(0.078, 0.086, 0.042, 0.014), CAST.fang, {at: [x, y, 0.232], turn: [-0.1, 0, t]})
  // three eyes on stalks under violet lids that are drawn into a point
  EYES.forEach(([x, y, z, r, side], i) => {
    const at = [x, y, z],
      tilt = [-0.62 + (i === 1 ? 0.3 : 0), side * 0.5, -side * 0.9]
    eye(put, at, r, {q, iris: '#5a3a6a', white: '#fff2d8', gaze: [side * 0.5 - 0.12, -0.22], wide: 0.58, black: 0.4})
    put('gloss', turned([[r * 1.02, -r * 0.1], [r * 1.13, -r * 0.1], [r * 1.15, 0], [r * 1.1, r * 0.35], [r * 0.85, r * 0.76], [r * 0.45, r * 1.05], [0, r * 1.13]], sides(20, q)), GRAPE, {at, turn: tilt})
    put('gloss', ring(r * 1.09, r * 0.085, {n: sides(22, q), m: sides(6, q)}), '#8c44cc', {at: [x, y, z], turn: [PI / 2 + tilt[0], 0, 0]})
    const out = side ? Math.sign(side) : 0
    if (out) put('gloss', horn([x + out * r * 0.55, y + r * 0.6, z - 0.03], [x + out * r * 1.95, y + r * 1.75, z - 0.1], r * 0.62, {n: sides(10, q), bend: [out * 0.02, -0.02, 0], blunt: 0.12}), GRAPE)
    if (fine) for (const k of [0.3, 0.55]) put('gloss', ring(0.064 + 0.01 * k, 0.012, {n: 14, m: 5}), LIME2, {at: [x * (0.62 + 0.38 * k), 0.68 + (y - r - 0.68) * k, -0.01], turn: [PI / 2, 0, 0]})
  })
  // spots, a paler belly fold
  const spot = (x, y, r, k) => put('gloss', print(lump, Array.from({length: fine ? 11 : 7}, (_, i) => { const a = (i / (fine ? 11 : 7)) * TAU, w = r * (1 + 0.14 * Math.sin(a * 2 + k)); return [x + w * Math.sin(a), y + w * 0.86 * Math.cos(a)] }).reverse(), {up: 0.006, cell: 0.06 * q}), GRAPE)
  spot(-0.17, 0.75, 0.034, 1); spot(0.2, 0.74, 0.04, 2); spot(0.27, 0.56, 0.036, 3); spot(-0.27, 0.6, 0.03, 4); spot(0.02, 0.2, 0.055, 5); spot(-0.17, 0.155, 0.03, 6); spot(0.18, 0.15, 0.027, 2)
  // hands wrung before the chest
  pair(e => {
    for (const i of fine ? [0, 1, 2] : [0, 1]) put('gloss', bean([e * 0.085, 0.435 - i * 0.052, 0.4], [e * -0.03, 0.43 - i * 0.052 + e * 0.012, 0.415 + (e > 0 ? 0.012 : 0)], 0.034, 0.03, sides(8, q), 2), LIME2)
    for (const i of [-1, 0, 1]) put('gloss', bean([e * 0.21 + i * 0.075, 0.05, 0.215 - Math.abs(i) * 0.03], [e * 0.21 + i * 0.085, 0.045, 0.25 - Math.abs(i) * 0.03], 0.047, 0.036, sides(8, q), 2), LIME2)
  })
  // the tail, rolled up out of shame, in bands
  const P = Array.from({length: 23}, (_, i) => { const t = i / 22, a = -1.9 + t * 8.2, r = 0.19 * (1 - t) + 0.035; return [0.49 + r * Math.cos(a) * (t < 0.12 ? 1.3 : 1), 0.4 + r * Math.sin(a), -0.14 + 0.04 * t] })
  P.unshift([0.24, 0.2, -0.14])
  const step = 3
  for (let i = 0; i + 1 < P.length; i += step) {
    const a = P.slice(i, i + step + 1),
      R = k => 0.082 - 0.05 * ((i + k * step) / P.length)
    if (a.length > 1) put('gloss', tube(a, t => R(t) + (i % 2 ? 0.004 : 0), {n: sides(9, q), steps: fine ? 5 : 3}), i % 2 ? GRAPE : LIME)
  }
}

// ---------------------------------------------------------------- Coralhammer
const CORAL = '#bc1c1c',
  CORAL2 = '#da4038',
  JOINT = '#4a4656',
  PIT = '#1a141e',
  TOOTH = CAST.ivory
const brow = fuse(0.07, brick([0, 1.165, 0.03], [0.4, 0.075, 0.2], 0.07), orb([0, 1.24, 0.0], [0.24, 0.12, 0.2]), orb([-0.36, 1.13, 0.03], [0.1, 0.1, 0.19]), orb([0.36, 1.13, 0.03], [0.1, 0.1, 0.19])),
  chest = fuse(0.05, brick([0, 0.6, 0], [0.24, 0.15, 0.16], 0.08), brick([0, 0.42, 0], [0.17, 0.12, 0.13], 0.06))
export function coralhammer(put, q = 1) {
  const fine = q < 1.6,
    c = 0.046 * q ** 0.75
  // a trunk of gray rubber under split armor
  put('matte', sculpt(chest, {lo: [-0.32, 0.24, -0.24], hi: [0.32, 0.82, 0.24], cell: c}), PIT)
  pair(e => {
    put('gloss', print(chest, [[0.09, 0.73], [0.235, 0.7], [0.25, 0.58], [0.19, 0.47], [0.175, 0.36], [0.1, 0.4], [0.125, 0.56]].map(([x, y]) => [e * x, y])[e > 0 ? 'reverse' : 'slice'](), {up: 0.034, cell: 0.07 * q}), CORAL)
    if (fine) for (const [x, y, r] of [[0.19, 0.66, 0.026], [0.2, 0.585, 0.022], [0.165, 0.52, 0.02], [0.15, 0.45, 0.016]]) { const h = hit(chest, [e * x, y, 1], [0, 0, -1]); put('gloss', dome(r, 8, 2), CORAL2, {at: [h.at[0], h.at[1], h.at[2] + 0.03], turn: [PI / 2, 0, 0]}) }
  })
  // three brass clasps hold him shut
  for (const [y, w] of [[0.665, 0.075], [0.6, 0.07], [0.535, 0.062]]) put('brass', block(w * 2, 0.024, 0.026, 0.008), BRASS, {at: [0.0, y, hit(chest, [0, y, 1], [0, 0, -1]).at[2] + 0.006], turn: [0, 0, -0.08]})
  put('brass', turned([[0.18, -0.03], [0.198, -0.02], [0.198, 0.02], [0.18, 0.03]], sides(18, q)), OLD_BRASS, {at: [0, 0.345, 0], size: [1, 1, 0.8]})
  put('matte', turned([[0.11, 0.72], [0.13, 0.735], [0.11, 0.75], [0.13, 0.765], [0.11, 0.78]], sides(14, q)), JOINT)
  // head: a dark slit under a brow as broad as a hammer, and a jaw full of bone
  const up = put.turned([0, 0.78, 0], [0.06, 0.1, 0.03])
  up('matte', block(0.44, 0.34, 0.32, 0.07), PIT, {at: [0, 0.98, 0.0], smooth: 50})
  up('gloss', sculpt(fuse(0.05, brick([0, 0.84, 0.05], [0.225, 0.06, 0.18], 0.055), brick([-0.215, 0.92, 0], [0.045, 0.1, 0.13], 0.04), brick([0.215, 0.92, 0], [0.045, 0.1, 0.13], 0.04)), {lo: [-0.32, 0.72, -0.2], hi: [0.32, 1.08, 0.3], cell: c}), CORAL)
  up('gloss', sculpt(brow, {lo: [-0.56, 0.93, -0.28], hi: [0.54, 1.42, 0.3], cell: c}), CORAL)
  for (let i = 0; i < 6; i++) up('gloss', block(0.056, 0.06, 0.036, 0.012), TOOTH, {at: [(i - 2.5) * 0.064, 0.972 - 0.005 * (i % 2), 0.186 - Math.abs(i - 2.5) * 0.008], turn: [0.08, (i - 2.5) * 0.07, 0]})
  for (let i = 0; i < 5; i++) up('gloss', block(0.058, 0.05, 0.036, 0.012), TOOTH, {at: [(i - 2) * 0.068, 0.908 + 0.004 * (i % 2), 0.2 - Math.abs(i - 2) * 0.01], turn: [-0.08, (i - 2) * 0.07, 0]})
  // the light in the slit
  up('eye', block(0.36, 0.062, 0.03, 0.012), '#0c1c26', {at: [0, 1.05, 0.172], smooth: 30})
  pair(e => {
    up('lamp', hull([[-0.05, 0.016, 0], [0.05, 0.024, 0], [0.058, -0.004, 0], [-0.03, -0.02, 0], [0, 0.004, 0.02], [0, 0, -0.01]].map(([x, y, z]) => [x * e, y, z])), {a: '#0a9c94', c: '#7ef0e4', k: [1.2, 0, 0, 1], smooth: 30, stuck: true}, {at: [e * 0.095, 1.05, 0.188], turn: [0, e * 0.1, 0]})
  })
  // knobs of armor grow in rows over the brow, the largest at its ends
  const knob = (x, z, r) => { const h = hit(brow, [x, 1.7, z], [0, -1, 0]); up('gloss', dome(r, sides(9, q), 2), CORAL2, {at: h.at.map((v, j) => v - h.n[j] * 0.006), turn: [Math.atan2(h.n[2], Math.hypot(h.n[0], h.n[1])) , 0, -Math.asin(h.n[0])]}) }
  for (const [x, z, r] of [[0, 0.15, 0.036], [0, 0.06, 0.042], [-0.09, 0.13, 0.03], [0.09, 0.13, 0.03], [-0.17, 0.15, 0.034], [0.17, 0.15, 0.034], [-0.26, 0.13, 0.03], [0.26, 0.13, 0.03], [-0.35, 0.1, 0.04], [0.35, 0.1, 0.04], [-0.4, 0.0, 0.035], [0.4, 0.0, 0.035], [-0.3, 0.02, 0.032], [0.3, 0.02, 0.032]].filter((_, i) => fine || i % 2 === 0)) knob(x, z, r)
  const front = (x, r) => { const h = hit(brow, [x, 1.15, 1], [0, 0, -1]); up('gloss', dome(r, sides(9, q), 2), CORAL2, {at: [h.at[0], h.at[1], h.at[2] - 0.006], turn: [PI / 2, 0, 0]}) }
  for (const x of fine ? [-0.36, -0.27, -0.18, -0.09, 0, 0.09, 0.18, 0.27, 0.36] : [-0.3, -0.1, 0.1, 0.3]) front(x, 0.03 + 0.012 * Math.abs(Math.sin(x * 20)))
  if (fine) up('gloss', horn([0, 1.3, -0.02], [0, 1.36, -0.24], 0.07, {n: 8, blunt: 0.2}), CORAL)
  pair(e => {
    // legs: gray joint, plate, brass knee, big boot with claws
    put('matte', tube([[e * 0.12, 0.38, 0], [e * 0.17, 0.12, 0.01]], fine ? ribbed(0.088, 0.085, 5, 0.014) : 0.09, {n: sides(12, q), steps: fine ? 16 : 1}), JOINT)
    put('gloss', turned([[0.1, 0.24], [0.125, 0.25], [0.135, 0.31], [0.11, 0.39], [0.08, 0.4]], sides(12, q)), CORAL, {at: [e * 0.145, 0, 0.005], smooth: 24})
    put('brass', turned([[0.074, 0], [0.078, 0.014], [0.07, 0.026], [0.05, 0.028], [0.046, 0.022]], sides(18, q)).rotateX(PI / 2), BRASS, {at: [e * 0.175, 0.31, 0.12], turn: [0, e * 0.28, 0]})
    put('gloss', dome(0.046, sides(12, q), 2).rotateX(PI / 2), '#ff9a1c', {at: [e * 0.182, 0.31, 0.138], turn: [0, e * 0.28, 0], size: [1, 1, 0.6]})
    put('gloss', turned([[0.13, 0], [0.155, 0.03], [0.15, 0.09], [0.12, 0.14], [0.1, 0.16], [0.1, 0.19], [0.07, 0.19]], sides(16, q)), CORAL2, {at: [e * 0.19, 0, 0.05], size: [1, 1, 1.22]})
    for (const i of [-1, 0, 1]) put('gloss', horn([e * 0.19 + i * 0.075, 0.055, 0.19 - Math.abs(i) * 0.025], [e * 0.195 + i * 0.09, 0.016, 0.3 - Math.abs(i) * 0.035], 0.036, {n: sides(8, q), steps: 3, blunt: 0.2}), TOOTH)
    // shoulders: a cluster of knobs
    const S = [e * 0.31, 0.7, 0]
    put('gloss', dome(0.125, sides(14, q), 4), CORAL, {at: [S[0], S[1] - 0.045, 0], turn: [0, 0, -e * 0.5]})
    for (const [x, y, z, r] of fine ? [[0.05, 0.05, 0.07, 0.04], [0.09, 0.0, 0.03, 0.034], [0.0, 0.07, 0.03, 0.036], [0.04, -0.01, 0.105, 0.03]] : [[0.05, 0.05, 0.07, 0.045]]) put('gloss', new T.IcosahedronGeometry(r, 1), CORAL2, {at: [S[0] + e * x, S[1] + y, z]})
  })
  // one fist on the hip, the other arm is the hammer
  put('matte', tube([[-0.31, 0.66, 0], [-0.47, 0.52, 0.02], [-0.33, 0.4, 0.1]], fine ? ribbed(0.062, 0.058, 8, 0.012) : 0.06, {n: sides(10, q), steps: fine ? 22 : 4}), JOINT)
  put('gloss', new T.IcosahedronGeometry(0.085, q < 1.6 ? 2 : 1), CORAL, {at: [-0.315, 0.39, 0.13]})
  for (const i of [-1, 0, 1]) put('gloss', horn([-0.3 + 0.02 * i, 0.375 - i * 0.045, 0.19], [-0.235, 0.35 - i * 0.05, 0.215], 0.03, {n: sides(7, q), steps: 2, blunt: 0.25}), TOOTH)
  put('matte', tube([[0.31, 0.66, 0], [0.44, 0.52, 0.04], [0.37, 0.58, 0.17]], fine ? ribbed(0.066, 0.07, 8, 0.012) : 0.066, {n: sides(10, q), steps: fine ? 22 : 4}), JOINT)
  const H = put.turned([0.35, 0.68, 0.21], [0.2, -0.35, -0.16]),
    h = [0.35, 0.7, 0.21]
  H('gloss', turned([[0.075, -0.13], [0.095, -0.11], [0.09, -0.05]], sides(12, q)), CORAL, {at: h})
  H('gloss', block(0.22, 0.17, 0.2, 0.034), CORAL, {at: h, smooth: 24})
  pair(e => {
    H('brass', turned([[0.09, 0], [0.108, 0.006], [0.108, 0.03], [0.09, 0.036]], sides(8, 1), {start: PI / 8}), BRASS, {at: [h[0] + e * 0.105, h[1], h[2]], turn: [0, 0, -e * PI / 2], smooth: 24})
    H('gloss', turned([[0.085, 0], [0.1, 0.02], [0.1, 0.05], [0.08, 0.072], [0, 0.076]], sides(8, 1), {start: PI / 8}), TOOTH, {at: [h[0] + e * 0.13, h[1], h[2]], turn: [0, 0, -e * PI / 2], smooth: 24})
  })
  if (fine) for (const [x, y] of [[-0.045, 0.04], [0.045, 0.04], [0, -0.03]]) H('gloss', dome(0.026, 8, 2), CORAL2, {at: [h[0] + x, h[1] + y, h[2] + 0.097], turn: [PI / 2, 0, 0]})
}

// ---------------------------------------------------------------- Twinhead Keybot
const LAV = '#8648c8',
  LAV2 = '#a86ae0'
const TWINS = [[-0.215, 0.76, 0.04, 0.3, 0.1], [0.21, 0.9, 0.0, -0.3, -0.12]] // x, y, z, turned to the other, leaning
export function keybot(put, q = 1, {ring: turning} = {}) {
  const fine = q < 1.6,
    c = 0.044 * q ** 0.75
  // the kettle: spun brass, a rolled rim, a band with rivets, a drain
  put('brass', turned([[0, 0.2], [0.1, 0.205], [0.26, 0.26], [0.37, 0.36], [0.405, 0.44]], sides(28, q)), OLD_BRASS, {size: [1, 1, 0.86]})
  put('brass', turned([[0.405, 0.43], [0.418, 0.44], [0.418, 0.5], [0.4, 0.51], [0.395, 0.55], [0.415, 0.56], [0.432, 0.575], [0.432, 0.595], [0.415, 0.61], [0.385, 0.605], [0.37, 0.57], [0.3, 0.55]], sides(28, q)), BRASS, {size: [1, 1, 0.86]})
  if (fine) for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + 0.22; put('brass', stud(0.014, 0.012), OLD_BRASS, {at: [0.418 * Math.sin(a), 0.47, 0.418 * 0.86 * Math.cos(a)], turn: [PI / 2, a, 0]}) }
  put('gloss', turned([[0.375, 0.565], [0.2, 0.585], [0, 0.6]], sides(20, q)), '#4a2070', {size: [1, 1, 0.86]})
  // four bowed legs on pads
  for (const [x, z] of [[-0.23, 0.17], [0.23, 0.17], [-0.21, -0.18], [0.21, -0.18]]) {
    put('brass', tube([[x * 0.75, 0.3, z * 0.75], [x * 1.12, 0.18, z * 1.15], [x * 1.18, 0.04, z * 1.2]], t => 0.05 - 0.016 * t, {n: sides(9, q), steps: fine ? 6 : 2}), OLD_BRASS)
    put('brass', turned([[0.05, 0], [0.062, 0.006], [0.062, 0.022], [0.035, 0.045], [0, 0.05]], sides(12, q)), BRASS, {at: [x * 1.18, 0, z * 1.2]})
  }
  // the hatch: an eye over a keyhole, the sign of the house, a little open
  const f = [0, 0.4, 0.33],
    h = put.turned(f, [0.42, 0, 0])
  h('brass', slab(almond(0.25, 0.135), 0.03, 0.009), BRASS, {at: [0, 0.415, 0.315]})
  h('matte', slab(almond(0.2, 0.09), 0.006, 0.002), '#150c14', {at: [0, 0.415, 0.342], smooth: 24})
  h('brass', slab([[-0.03, 0.03], [0.03, 0.03], [0.045, -0.06], [0, -0.095], [-0.045, -0.06]], 0.014, 0.005), BRASS, {at: [0, 0.415, 0.343]})
  h('matte', slab(keyhole(0.055, 8), 0.004, 0.001), '#150c14', {at: [0, 0.412, 0.356], smooth: 24})
  if (fine) pair(e => h('brass', stud(0.012, 0.01), OLD_BRASS, {at: [e * 0.098, 0.415, 0.343], turn: [PI / 2, 0, 0]}))
  // a tap on the left, the large ring to wind him up on the right
  put('steel', pointing([[0.03, 0], [0.034, 0.05], [0.022, 0.06], [0.022, 0.09], [0.034, 0.1], [0.03, 0.13], [0, 0.135]], [-0.4, 0.44, 0.05], [-0.6, 0.47, 0.08], sides(10, q)), STEEL)
  put('steel', pointing([[0.05, 0], [0.05, 0.03], [0.03, 0.035], [0.028, 0.1]], [0.4, 0.45, 0.04], [0.6, 0.45, 0.04], sides(10, q)), STEEL)
  const R = turning ?? put
  R('brass', ring(0.13, 0.026, {n: sides(24, q), m: sides(8, q)}), BRASS, {at: [0.64, 0.45, 0.04]})
  for (const a of [0, PI / 2, PI, -PI / 2]) R('brass', turned([[0.032, -0.022], [0.036, -0.014], [0.036, 0.014], [0.032, 0.022]], sides(10, q)), OLD_BRASS, {at: [0.64 + 0.13 * Math.cos(a), 0.45 + 0.13 * Math.sin(a), 0.04], turn: [0, 0, a]})
  // two heads out of one dough, both sure that the other one started it
  TWINS.forEach(([x, y, z, yaw, roll], i) => {
    const e = i ? 1 : -1,
      face = orb([x, y, z], [0.245, 0.18, 0.21]),
      up = put.turned([x, y, z], [0.02, yaw, roll]),
      m = [x, y - 0.055]
    const all = carve(0.025, fuse(0.09, face, orb([x, y - 0.13, z - 0.01], [0.17, 0.15, 0.17])), orb([m[0], m[1], z + 0.24], [0.135, 0.058, 0.16]))
    up('gloss', sculpt(all, {lo: [x - 0.32, y - 0.34, z - 0.28], hi: [x + 0.32, y + 0.24, z + 0.28], cell: c}), (a, b, d) => (d > z + 0.06 && ((a - m[0]) / 0.142) ** 2 + ((b - m[1]) / 0.064) ** 2 < 1 ? '#33082c' : b > y + 0.05 ? LAV2 : LAV))
    up('gloss', loop(oval(face, m, [0.142, 0.066], fine ? 20 : 10, {sink: 0.004, shape: a => 1 + (i ? 0.1 : -0.1) * Math.sin(a)}), 0.019, sides(6, q)), LAV2)
    for (const [k, w, t] of i ? [[-0.055, 0.044, 0.1], [0.0, 0.05, -0.05], [0.06, 0.04, 0.12]] : [[-0.06, 0.04, -0.1], [-0.008, 0.046, 0.08], [0.052, 0.05, 0.0]]) {
      const p = hit(face, [m[0] + k, m[1] + 0.05, 1.5], [0, 0, -1]).at
      up('gloss', block(w, 0.05, 0.03, 0.01), CAST.fang, {at: [p[0], m[1] + 0.036, p[2] - 0.012], turn: [-0.1, k * 2, t]})
    }
    up('gloss', bean([m[0] - 0.05, m[1] - 0.052, z + 0.13], [m[0] + 0.05, m[1] - 0.05, z + 0.13], 0.024, 0.022, sides(8, q), 2), '#d8487a')
    for (const [u, r] of [[-0.085, 0.058 + 0.008 * i], [0.08, 0.064 - 0.008 * i]]) {
      const p = hit(face, [x + u, y + 0.072, 1.5], [0, 0, -1]).at
      p[2] -= r * 0.45
      eye(up, p, r, {q: q * 1.5, white: '#fbf2e4', wide: 0, black: 0.66, gaze: [-e * 0.28, i ? -0.25 : 0.2]})
      up('gloss', turned([[r * 1.04, 0], [r * 1.12, 0.004], [r * 1.08, r * 0.42], [r * 0.7, r * 0.9], [0, r * 1.12]], sides(14, q)), LAV, {at: p, turn: [-0.72, 0, u > 0 ? 0.25 * -e : 0.3 * -e]})
    }
    up('gloss', horn([x, y + 0.14, z], [x + e * 0.02, y + 0.31, z - 0.03], 0.062, {n: sides(9, q), steps: 3, blunt: 0.08}), LAV2)
    if (fine) for (const [u, v, r] of [[0.17, 0.09, 0.018], [-0.18, 0.06, 0.014], [0.2, -0.02, 0.013]]) { const g = hit(face, [x + u * e, y + v, 1.5], [0, 0, -1]).at; up('gloss', new T.IcosahedronGeometry(r, 1), LAV2, {at: g}) }
  })
  // a small fin of dough, waving
  put('gloss', horn([0.33, 0.68, 0.02], [0.52, 0.78, 0.06], 0.075, {n: sides(9, q), blunt: 0.25, bend: [0, -0.02, 0]}), LAV)
}
export function build() {
  const s = new Set3('troupe'),
    spot = i => ({at: [stand(i).at[0], stand(i).at[1], stand(i).at[2] + 0.02], turn: [0, [-0.1, -0.16, -0.2][i - 4], 0]})
  thumbsquish(stage(s, spot(4)), STAR)
  coralhammer(stage(s, spot(5)), STAR)
  // the ring turns: a part of its own around its bolt
  const p = spot(6),
    c = new T.Vector3(0.64, 0.45, 0.04).applyEuler(new T.Euler(0, p.turn[1], 0)),
    key = s.part('winder', [p.at[0] + c.x, p.at[1] + c.y, p.at[2] + c.z])
  key.rotation.order = 'YXZ'
  key.rotation.y = p.turn[1]
  keybot(stage(s, p), STAR, {ring: stage(s, {at: [-0.64, -0.45, -0.04], into: 'winder'})})
  return {group: s.finish(), tick: t => (key.rotation.x = 0.35 * t)}
}
