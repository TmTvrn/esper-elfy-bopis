// Rippled sandy beach, turquoise bay water with shoreline foam & stones, left stream with purple rocks & lavender, weathered right boardwalk, and left red/green trees.
import {Set3, T, V, block, turned, tube, ball, leaf, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sheet} from '../../../style/pbr/parts.mjs'
import {BOARDWALK, BRASS, BRIGHT_GOLD, FOAM_WHITE, LAMP_WARM, LAVENDER, LEAF_GREEN, ROCK_PURPLE, ROPE_TAN, SAND_WARM, SAND_WET, TEAL_WOOD, TREE_RED, WATER_BAY} from './looks.mjs'
import {CAM_YAW, frameAt, spot} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('terrain')
  beachSand(s)
  bayWater(s)
  leftStreamAndRocks(s)
  rightBoardwalk(s)
  leftTrees(s)
  return {group: s.finish()}
}

function beachSand(s) {
  // Sculpted rippled warm beach sand extending from camera foreground (d=1..14, r=-8..+5)
  const g = sheet((u, v) => {
    const d = 1.0 + v * 14.5
    const r = -7.5 + u * 13.5
    // Gentle beach slope: higher in foreground & center, dipping toward left stream & right/back bay water
    const ripple = 0.032 * sin(d * 4.5 + sin(r * 1.4)) * (1 - v * 0.6)
    const dipRight = Math.max(0, r - 2.2) * 0.16 + Math.max(0, d - 11.2) * 0.12
    const dipLeft = Math.max(0, -r - 3.2) * 0.18
    const y = 0.08 + ripple - dipRight - dipLeft
    return spot(d, r, y)
  }, 26, 22)
  s.add('stone', g, {side: 'both', smooth: 55, ...SAND_WARM})

  // Damp darker wet sand collar along the left stream edge
  s.add('stone', sheet((u, v) => {
    const d = 2.2 + v * 9.0
    const r = -4.2 + u * 1.6
    return spot(d, r, -0.05 + u * 0.1)
  }, 8, 12), {side: 'both', smooth: 45, ...SAND_WET})

  // Small tufts of beach grass & alien crystal pebbles (zero Earth shells!)
  for (const [d, r] of [[3.5, -1.2], [4.2, -0.3], [3.2, 0.8], [5.5, -2.6], [4.6, -3.1]]) {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + d
      s.add('leaf', leaf(0.28, 0.06, 0.45, 4).rotateX(0.35).rotateY(a), {at: spot(d, r, 0.04), side: 'both', smooth: 45, ...LEAF_GREEN})
    }
  }
  // Alien faceted crystal pebbles scattered on the sand
  for (const [d, r, col] of [[3.4, -1.6, '#d88ce8'], [3.8, 1.35, '#88e4dc'], [3.1, 1.55, '#c870d4'], [4.8, -1.8, '#e8a8d8']]) {
    s.add('ceramic', ball(0.085, 1).scale(1.3, 0.55, 0.9).rotateY(d * 2), {at: spot(d, r, 0.07), a: col, b: '#482458', c: '#ffffff', rough: 0.25})
  }
}

function bayWater(s) {
  // Expansive clear turquoise bay water on the right & across to the far shore (double-sided!)
  s.add('water', sheet((u, v) => spot(1.5 + v * 48, -14 + u * 56, -0.14), 24, 22), {side: 'both', smooth: 60, ...WATER_BAY})
  // Deep turquoise lakebed beneath
  s.add('resin', sheet((u, v) => spot(1.5 + v * 48, -14 + u * 56, -0.68), 8, 8), {
    side: 'both', a: '#0d5a72', b: '#062c3e', c: '#2aa0b2', k: [0.5, 0, 0, 0], rough: 0.5,
  })
  // Gentle white foam ribbons along the left stream shoreline & right bay edge
  const leftFoam = Array.from({length: 10}, (_, i) => spot(2.4 + i * 0.9, -3.5 - 0.35 * sin(i * 0.7), -0.04))
  s.add('stone', tube(leftFoam, 0.08, {n: 6}), {smooth: 45, ...FOAM_WHITE})
  const rightFoam = Array.from({length: 10}, (_, i) => spot(5.5 + i * 0.9, 2.6 + 0.25 * sin(i * 0.8), -0.08))
  s.add('stone', tube(rightFoam, 0.08, {n: 6}), {smooth: 45, ...FOAM_WHITE})
}

function leftStreamAndRocks(s) {
  // Chunky faceted purple rocks with gold mineral veins framing the bubbling left stream!
  const rocks = [
    [4.8, -4.1, 0.12, 1.1, 0.55, 0.85],
    [6.4, -4.8, 0.35, 1.35, 0.78, 1.0],
    [8.2, -5.2, 0.45, 1.25, 0.82, 0.95],
    [3.8, -4.5, 0.05, 0.75, 0.38, 0.65],
  ]
  for (const [d, r, y, sx, sy, sz] of rocks) {
    s.add('stone', ball(1, 1).scale(sx, sy, sz).rotateY(d), {at: spot(d, r, y), smooth: 20, ...ROCK_PURPLE})
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + d
      s.add('cloth', turned([[0.04, 0], [0.06, 0.24], [0.03, 0.48], [0, 0.54]], 6), {
        at: spot(d + 0.5 * cos(a), r + 0.65 + 0.45 * sin(a), y + 0.2), smooth: 45, ...LAVENDER,
      })
    }
  }
  const lp = spot(9.4, -4.4, 0.1)
  s.add('paintedWood', turned([[0.12, 0], [0.08, 2.2], [0.1, 2.55]], 10), {at: lp, smooth: 40, ...TEAL_WOOD})
  for (const side of [-1, 1]) {
    const lx = lp[0] + side * 0.42, lz = lp[2] + side * 0.18
    s.add('brass', tube([[lp[0], 2.4, lp[2]], [lx, 2.58, lz], [lx, 2.38, lz]], 0.024, {n: 6}), {...BRASS})
    s.add('lamp', turned([[0.09, -0.14], [0.15, 0], [0.1, 0.14], [0, 0.18]], 8), {at: [lx, 2.24, lz], a: '#ff7898', b: '#a82248', c: '#ffe0ea', k: [1.5, 0, 0, 0]})
  }
}

function rightBoardwalk(s) {
  // Weathered timber boardwalk deck on the foreground right (d=4.4..8.8, r=2.6..4.8) with plank grooves, rope rail & warm bollard lamp!
  const m = frameAt(6.0, 3.55, 0.06, 0.12, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  for (let i = -7; i <= 7; i++) {
    put('wood', block(2.2, 0.09, 0.28, 0.015).translate(0, 0, i * 0.31), {smooth: 25, ...BOARDWALK, along: 'x'})
  }
  const bm = frameAt(5.05, 2.32, 0.05, 0, 1)
  s.add('paintedWood', turned([[0.14, 0], [0.12, 0.65], [0.15, 0.72]], 10).applyMatrix4(bm), {smooth: 40, ...TEAL_WOOD})
  s.add('lamp', turned([[0.11, 0.72], [0.12, 0.96], [0.06, 1.02]], 8).applyMatrix4(bm), {...LAMP_WARM})
  s.add('brass', turned([[0.16, 0.98], [0.08, 1.08], [0, 1.12]], 8).applyMatrix4(bm), {smooth: 40, ...BRASS})
  s.add('rope', tube([spot(5.05, 2.32, 0.72), spot(5.65, 2.85, 0.56), spot(6.2, 3.35, 0.78)], 0.042, {n: 8}), {smooth: 45, ...ROPE_TAN, along: 'uv'})
}

function leftTrees(s) {
  // Red-leafed alien tree tucked neatly at the far-left edge (A1-B2) so the Wonder Wheel shines unobstructed!
  const rt = spot(7.8, -6.6, 0.2)
  s.add('wood', tube([[rt[0], 0, rt[2]], [rt[0] + 0.2, 1.8, rt[2] - 0.15], [rt[0] + 0.45, 3.6, rt[2] - 0.3]], t => 0.24 * (1 - 0.45 * t), {n: 8}), {smooth: 45, ...BOARDWALK})
  for (const [d, r, y, rad] of [[5.6, -5.0, 4.15, 0.85], [6.8, -5.8, 3.85, 0.95], [7.8, -6.2, 3.15, 0.85], [5.2, -4.4, 4.45, 0.72]]) {
    s.add('leaf', ball(rad, 1).scale(1.35, 0.45, 1.15), {at: spot(d, r, y), smooth: 30, ...TREE_RED})
  }
  for (const [d, r, h] of [[10.8, -6.8, 3.1], [12.0, -6.1, 2.5]]) {
    const tp = spot(d, r, 0.2)
    s.add('wood', turned([[0.18, 0], [0.12, h * 0.5]], 7), {at: tp, ...BOARDWALK})
    for (let t = 0; t < 3; t++) {
      s.add('leaf', turned([[1.05 - t * 0.24, 0], [0.52 - t * 0.12, 0.72], [0, 1.1]], 7), {
        at: [tp[0], h * 0.35 + t * 0.62, tp[2]], smooth: 20, ...LEAF_GREEN,
      })
    }
  }
}
