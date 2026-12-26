import {limb} from 'parts'
import {PI, sin, cos} from 'kit'

const STONE = '#7c7a76'
const STONE_HI = '#9a9892'
const STONE_SH = '#575552'
const STONE_DK = '#3c3a38'
const VIOLET = '#a82ef0'
const VIOLET_HI = '#e082ff'
const VIOLET_DK = '#5e1194'
const IRON = '#543c32'
const IRON_DK = '#33221c'
const CLOAK = '#3d415e'
const CLOAK_HI = '#555b80'
const CLOAK_DK = '#26293d'
const LEATHER = '#7a5d42'
const LEATHER_DK = '#4d3724'
const LICHEN = '#e66816'
const LICHEN_HI = '#ff942e'

export default b => {
  // Two sturdy stone legs with strapped leather sandals standing firmly on y = 0
  for (const s of [-1, 1]) {
    limb(b, [[s * 0.16, 0.42, 0.0], [s * 0.17, 0.10, -0.02]], [0.115, 0.095], {n: 6, c: [STONE_SH, STONE]})
    b.chamfer(0.18, 0.075, 0.24, s * 0.17, 0.038, -0.05, {r: 0.016, c: [LEATHER_DK, LEATHER]})
    b.box(0.17, 0.025, 0.04, s * 0.17, 0.09, -0.10, {c: LEATHER_DK})
    b.ring(0.098, 0.016, s * 0.17, 0.14, -0.02, {n: 8, m: 4, rx: PI / 2, c: LEATHER_DK})
  }

  // Tattered leather kilt flaps & rope belt around waist (y: 0.34..0.52)
  b.ring(0.27, 0.024, 0, 0.48, 0.0, {n: 12, m: 4, rx: PI / 2, c: LEATHER_DK})
  for (let i = 0; i < 8; i++) {
    const a = (i * PI * 2) / 8 + 0.2
    const kx = sin(a) * 0.26, kz = -cos(a) * 0.24
    b.at(kx, 0.41, kz, -a, () => {
      b.chamfer(0.12, 0.17, 0.032, 0, 0, 0, {r: 0.008, top: [0.95, 1], c: i % 2 === 0 ? LEATHER : LEATHER_DK})
    })
  }

  // Split stone boulder hulk torso/head (y: 0.46..1.14): TWO rounded stone halves parted by a deep violet crystal crack!
  // Left stone half (-x, larger, holds sad face & orange lichen)
  b.ball(0.28, -0.14, 0.80, 0.0, {c: [STONE_SH, STONE_HI], detail: 1, s: [0.85, 1.18, 0.90]})
  b.ball(0.20, -0.13, 0.58, 0.0, {c: [STONE_DK, STONE], detail: 0, s: [0.92, 0.85, 0.88]})
  // Right stone half (+x, slightly smaller, split across crack at x ~ +0.06)
  b.ball(0.23, 0.21, 0.78, 0.01, {c: [STONE_SH, STONE], detail: 1, s: [0.76, 1.14, 0.88]})
  b.ball(0.18, 0.18, 0.58, 0.01, {c: [STONE_DK, STONE_SH], detail: 0, s: [0.85, 0.85, 0.86]})

  // Bright glowing violet amethyst geode cavity tucked naturally INSIDE the rounded stone split!
  b.ball(0.16, 0.05, 0.80, 0.0, {c: [VIOLET_DK, VIOLET], detail: 0, s: [0.65, 1.85, 1.35]})
  const crystals = [
    [0.05, 0.58, -0.19, 0.052], [0.06, 0.71, -0.22, 0.064],
    [0.06, 0.84, -0.22, 0.068], [0.05, 0.96, -0.18, 0.065],
    [0.05, 1.06, -0.05, 0.072], [0.06, 1.07, 0.06, 0.068],
    [0.06, 0.94, 0.18, 0.062], [0.06, 0.80, 0.20, 0.058],
  ]
  for (let i = 0; i < crystals.length; i++) {
    const [cx, cy, cz, cr] = crystals[i]
    b.ball(cr, cx, cy, cz, {c: i % 2 === 0 ? VIOLET_HI : VIOLET, glow: true, gem: true, s: [0.78, 1.25, 0.78], ry: i * 0.7})
  }

  // Rising amethyst crystal shards emerging from the top of the crack (anchored via thin crystal stems!)
  const shards = [
    [[0.04, 1.07, -0.02], [0.07, 1.21, -0.02], 0.042],
    [[0.08, 1.06, 0.01], [0.16, 1.25, 0.01], 0.048],
    [[0.12, 1.04, 0.0], [0.24, 1.19, -0.01], 0.036],
  ]
  for (const [root, tip, sr] of shards) {
    limb(b, [root, tip], [0.010, 0.008], {n: 4, c: VIOLET, glow: true})
    b.ball(sr, tip[0], tip[1], tip[2], {c: [VIOLET, VIOLET_HI], glow: true, gem: true, s: [0.65, 1.45, 0.65], rz: -0.45})
  }

  // Four heavy rusty iron staples clamping across the violet crystal crack!
  for (const sy of [0.58, 0.72, 0.86, 0.99]) {
    const sz = sy > 0.95 ? -0.18 : -0.235
    limb(b, [
      [-0.04, sy, sz + 0.04],
      [-0.04, sy, sz],
      [0.15, sy, sz],
      [0.15, sy, sz + 0.04],
    ], [0.017, 0.017, 0.017, 0.017], {n: 4, c: [IRON_DK, IRON]})
  }

  // Orange lichen moss patches on the upper-left (-x) shoulder/head dome!
  const lichens = [
    [-0.22, 1.07, -0.05, 0.055], [-0.14, 1.12, -0.07, 0.060],
    [-0.28, 1.01, -0.02, 0.048], [-0.18, 1.09, 0.05, 0.050],
    [-0.08, 1.12, -0.03, 0.044],
  ]
  for (let i = 0; i < lichens.length; i++) {
    const [lx, ly, lz, lr] = lichens[i]
    b.ball(lr, lx, ly, lz, {c: i % 2 === 0 ? LICHEN : LICHEN_HI, detail: 0, s: [1.1, 0.6, 1.0]})
  }

  // Sad small face on the -x stone half beside the crack!
  for (const ex of [-0.21, -0.11]) {
    b.ball(0.024, ex, 0.91, -0.228, {c: STONE_DK, detail: 0})
    b.ball(0.014, ex, 0.91, -0.242, {c: VIOLET_HI, glow: true, gem: true})
  }
  limb(b, [
    [-0.21, 0.83, -0.232],
    [-0.16, 0.855, -0.246],
    [-0.11, 0.83, -0.232],
  ], [0.011, 0.012, 0.011], {n: 4, c: STONE_DK})

  // Torn dark slate-blue cloak hugging back & +x side tightly (depth well within 0.65m, zero detached pieces!)
  b.lathe([
    [0.32, 0.34],
    [0.31, 0.60],
    [0.29, 0.82],
    [0.24, 0.92],
  ], 0.02, 0, 0.02, {n: 10, arc: PI * 1.25, ry: PI * 0.78, c: [CLOAK_DK, CLOAK_HI]})
  // Tattered cloak hem tails attached directly to the cloak bottom rim
  for (let i = 0; i < 5; i++) {
    const a = PI * 0.62 + (i * PI * 0.86) / 4
    const tx = 0.02 + sin(a) * 0.31, tz = 0.02 - cos(a) * 0.31
    limb(b, [[tx, 0.40, tz], [tx * 1.03, 0.25 + (i % 2) * 0.05, tz * 1.03]], [0.055, 0.010], {n: 4, c: i % 2 === 0 ? CLOAK : CLOAK_DK, flat: 0.45})
  }
  // Front cloak shoulder shawl & iron clasp across chest
  limb(b, [[-0.34, 0.76, -0.04], [-0.18, 0.75, -0.22], [0.0, 0.74, -0.25]], [0.044, 0.040, 0.032], {n: 5, c: [CLOAK_DK, CLOAK], flat: 0.5})
  b.ring(0.032, 0.010, -0.02, 0.74, -0.258, {n: 8, m: 4, c: IRON})

  // Left arm (+x): curled across chest holding the torn cloak edge
  limb(b, [[0.29, 0.78, 0.0], [0.35, 0.66, -0.13], [0.16, 0.72, -0.23]], [0.092, 0.085, 0.074], {n: 6, c: [STONE_SH, STONE_HI]})
  b.chamfer(0.11, 0.11, 0.10, 0.13, 0.73, -0.25, {r: 0.025, c: STONE_HI})

  // Right arm (-x): hanging stoutly down beside the body
  limb(b, [[-0.31, 0.74, -0.02], [-0.37, 0.58, -0.05], [-0.35, 0.46, -0.09]], [0.095, 0.084, 0.074], {n: 6, c: [STONE_SH, STONE_HI]})
  b.chamfer(0.11, 0.12, 0.10, -0.35, 0.42, -0.10, {r: 0.025, c: STONE_HI})
}
