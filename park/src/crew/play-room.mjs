// The crew games room of the campus: table tennis, arcade bay, game table, bean seats and a climbing wall.
// Plum and orange with a mint accent.
import {ctx, cos, sin} from '../core/scene-context.mjs'
import {randomAt} from '../core/random.mjs'
import {Y, CEIL, TAU, WOOD, BARK, AMBER, INK, IVORY} from './campus-kit.mjs'
import {facing, hangPrints} from '../merchandise/studio-prints.mjs'

export function buildPlayRoom(kit) {
  const {put, box, beam, sign, group, rect, slats, planter, tree, lantern, well, fig} = kit
  group('crew1')
  const PLUM = '#5d2a66',
    PLUM2 = '#7c3683',
    MINT = '#a2ffce',
    ORG = '#fab06d',
    TEAL = '#168894',
    PINK = '#ff7aa8'
  // court mat under the tables with mint markings
  rect(-64.7, 39.5, -56.5, 48.2, Y, 0.035, PLUM)
  for (const z of [39.6, 48.1]) box(-60.6, Y + 0.04, z, 8.1, 0.012, 0.07, MINT)
  for (const x of [-64.6, -56.6]) box(x, Y + 0.04, 43.85, 0.07, 0.012, 8.7, MINT)
  // second table, same build as the existing one at z 45
  {
    const x = -62,
      z = 41.2,
      w = 3,
      d = 1.6,
      u = x + w / 2,
      v = z + d / 2
    rect(x, z, x + w, z + d, Y + 0.785, 0.065, TEAL)
    put('post', u, Y + 0.39, v, 0.14, 0.78, 0.14, '#3a2a55')
    box(u, Y + 0.915, v, 0.04, 0.25, d, IVORY)
    box(u, Y + 0.82, v, w, 0.025, 0.04, IVORY)
  }
  // paddles and balls, a ladder board and a score flip on both tables
  for (const [x, z] of [[-62.3, 45.3], [-58.7, 46.3], [-61.8, 41.5], [-59.2, 42.5]]) {
    put('post', x, Y + 0.865, z, 0.1, 0.015, 0.1, PINK, Math.PI / 2, 0, 0)
    put('seed', x + 0.2, Y + 0.86, z + 0.1, 0.02, 0.02, 0.02, IVORY)
  }
  if (!ctx.P?.streets) {
    box(-64.9, Y + 1.3, 43.8, 0.1, 1.4, 3.4, '#3a2a55')
    sign('Rally', -64.83, Y + 1.9, 43.8, 1.9, 0.55, PLUM, -Math.PI / 2, MINT)
    for (let i = 0; i < 5; i++)
      box(-64.8, Y + 0.85 + i * 0.2, 42.7 + i * 0.55, 0.06, 0.14, 0.45, [MINT, ORG, PINK, '#ffd27a', MINT][i], 0, 0, 0, true)
  }
  // hanging lamps and hanging felt baffles over the tables (sound control)
  for (const z of [41.9, 45.8]) {
    for (const x of [-61.6, -59.4]) beam([x, Y + 3.4, z], [x, CEIL, z], 0.012, BARK)
    box(-60.5, Y + 3.38, z, 3.6, 0.1, 0.3, MINT, 0, 0, 0, true)
  }
  for (let i = 0; i < 6; i++) {
    const x = -64.2 + i * 1.5
    box(x, CEIL - 0.62, 43.8, 0.09, 1.1, 7.4, i % 2 ? PLUM2 : MINT)
    box(x, CEIL - 1.2, 43.8, 0.1, 0.06, 7.4, AMBER, 0, 0, 0, true)
  }
  // arcade bay: six cabinets facing west
  for (let i = 0; i < 6; i++) {
    const z = 38.8 + i * 1.0,
      c = [PLUM2, TEAL, '#c8527a', PLUM2, TEAL, '#c8527a'][i],
      s = [MINT, '#ffd27a', PINK, '#7fe6ff', MINT, '#ffb15c'][i]
    box(-55.3, Y + 0.9, z, 0.8, 1.8, 0.85, c)
    // The west face is at x -55.70. Keep the game ahead of the case and behind the stick.
    box(-55.71, Y + 1.4, z, 0.04, 0.64, 0.72, INK)
    box(-55.738, Y + 1.4, z, 0.02, 0.52, 0.6, '#321c52')
    const pixel = (u, h, w, d, col) => box(-55.755, Y + h, z + u, 0.02, d, w, col, 0, 0, 0, true)
    // A paddle returning a ball or a three-pronged ship crossing a gate.
    if (i % 2) {
      pixel(0.06, 1.21, 0.25, 0.045, s)
      pixel(-0.04, 1.35, 0.065, 0.065, IVORY)
      for (const u of [-0.18, 0, 0.18]) pixel(u, 1.56, 0.15, 0.08, u ? s : ORG)
    } else {
      pixel(0, 1.28, 0.2, 0.05, s)
      pixel(0, 1.32, 0.06, 0.13, s)
      for (const u of [-0.19, 0.19]) pixel(u, 1.54, 0.18, 0.065, ORG)
      pixel(0, 1.47, 0.04, 0.055, IVORY)
    }
    box(-55.74, Y + 1.02, z, 0.4, 0.1, 0.7, '#2b2147')
    put('post', -55.86, Y + 1.135, z + 0.18, 0.018, 0.13, 0.018, IVORY)
    put('seed', -55.86, Y + 1.21, z + 0.18, 0.056, 0.056, 0.056, s, 0, 0, 0, true)
    for (const u of [-0.19, -0.065]) put('post', -55.86, Y + 1.084, z + u, 0.047, 0.03, 0.047, u < -0.1 ? PINK : '#ffd27a', 0, 0, 0, true)
    box(-55.4, Y + 1.95, z, 0.8, 0.28, 0.85, s, 0, 0, 0, true)
    box(-55.3, Y + 0.05, z, 0.7, 0.1, 0.7, '#1a1530')
  }
  // a pair of big racing cabs and a prize cabinet along the east wall
  for (const z of [45.4, 47.3]) {
    box(-55.3, Y + 0.55, z, 0.9, 1.1, 1.3, PLUM2)
    put('half', -55.35, Y + 1.1, z, 1.0, 0.7, 1.3, TEAL)
    box(-55.8, Y + 1.2, z, 0.05, 0.4, 1.1, '#7fe6ff', 0, 0, 0, true)
  }
  box(-55.1, Y + 1.1, 49.8, 0.8, 2.2, 1.5, '#c8527a')
  box(-55.5, Y + 1.4, 49.8, 0.05, 1.2, 1.2, INK)
  for (let i = 0; i < 6; i++)
    put('round', -55.56, Y + 1.12 + 0.52 * (i > 2), 49.46 + 0.34 * (i % 3), 0.13, 0.15, 0.13, [MINT, PINK, ORG][i % 3])
  // neon ceiling ribbon over the arcade
  for (let i = 0; i < 5; i++)
    box(-56 + 0.1 * i, CEIL - 0.08 - 0.1 * i, 41.5 + i * 0.01, 0.1, 0.08, 7.5, [MINT, PINK, ORG, '#7fe6ff', MINT][i], 0, 0, 0, true)
  // game table: round, hex inlay, four stools, game boxes on a shelf
  {
    const x = -58.4,
      z = 50.1
    put('post', x, Y + 0.75, z, 1.0, 0.08, 1.0, WOOD[1])
    put('post', x, Y + 0.36, z, 0.18, 0.72, 0.18, PLUM)
    put('post', x, Y + 0.795, z, 0.8, 0.01, 0.8, TEAL)
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6
      put('seed', x + cos(a) * 0.45, Y + 0.84, z + sin(a) * 0.45, 0.07, 0.06, 0.07, [MINT, PINK, ORG][i % 3])
    }
    put('box', x, Y + 0.82, z, 0.2, 0.04, 0.2, IVORY, 0, 0.4, 0)
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4 + 0.4
      put('post', x + cos(a) * 1.0, Y + 0.28, z + sin(a) * 1.0, 0.24, 0.56, 0.24, [PLUM2, ORG, TEAL, '#c8527a'][i])
      put('post', x + cos(a) * 1.0, Y + 0.57, z + sin(a) * 1.0, 0.26, 0.05, 0.26, WOOD[1])
    }
    beam([x, Y + 3.1, z], [x, CEIL, z], 0.012, BARK)
    put('dome', x, Y + 2.85, z, 0.6, 0.35, 0.6, ORG, 0, 0, 0, true)
    fig(x + 0.2, z - 1.15, 1.2, AMBER, 1)
    fig(x - 1.1, z + 0.3, 0, '#c8527a', 1)
  }
  const GAMES = ['queue', 'smug-moon', 'tentacles', 'little-taxes', 'orbit-club'],
    games = []
  for (let j = 0; j < 3; j++) {
    rect(-54.85, 48.1 + j * 0.01, -54.6, 51.3, Y + 1.0 + j * 0.55, 0.05, WOOD[1])
    for (let k = 0; k < 5; k++)
      games.push({key: 'game-' + GAMES[(j * 2 + k) % 5], w: 0.4, h: 0.4, deep: 0.13, on: facing([-54.79, Y + 1.23 + j * 0.55, 48.5 + k * 0.55], [-1, 0])})
  }
  hangPrints('crew1', 'Long Break games', games)
  // bean seats around a round rug, plus a standing lantern cloud
  if (!ctx.P?.streets) {
    // the new plan has a stage here (park/loop-crew.mjs)
    put('post', -63.1, Y + 0.02, 50.2, 1.9, 0.03, 1.9, PLUM2)
    for (let i = 0; i < 7; i++) {
      const a = (i * TAU) / 7 + 0.3,
        x = -63.1 + cos(a) * 1.55,
        z = 50.2 + sin(a) * 1.55
      put('seed', x, Y + 0.32, z, 0.58, 0.36, 0.54, [ORG, MINT, PINK, '#ffd27a', TEAL, '#c8527a', MINT][i], 0, a)
      put('seed', x, Y + 0.64, z, 0.32, 0.2, 0.3, [ORG, MINT, PINK, '#ffd27a', TEAL, '#c8527a', MINT][i], 0, a)
    }
    put('round', -63.1, Y + 0.28, 50.2, 0.3, 0.2, 0.3, IVORY)
    lantern(-63.1, Y + 3.0, 50.2, AMBER, 0.2)
  }
  fig(-64.1, 50.9, 0.5, ORG, 1)
  fig(-62.3, 51.3, 3.6, MINT, 1)
  // bouldering: back wall with route-coloured holds, freestanding crag, crash mats
  rect(-65.4, 55.55, -60.6, 55.95, Y, 4.3, '#3f3552')
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      const k = i * 5 + j,
        w = 0.7 + 0.5 * randomAt(k),
        h = 0.6 + 0.3 * randomAt(k + 9)
      box(
        -65.0 + i * 0.95 + 0.1 * randomAt(k + 3),
        Y + 0.35 + j * 0.78,
        55.5 - 0.05 * randomAt(k),
        w,
        h,
        0.22 + 0.12 * randomAt(k + 5),
        ['#5d4a78', '#75618b', '#8a76a0', '#4b3c66'][(i + j) % 4],
        0.05 * randomAt(k + 2) - 0.025,
        0,
        0.06 * randomAt(k + 8),
      )
    }
  const routes = [
    [PINK, [[0, 0.5], [0.5, 1.2], [0.3, 2], [1, 2.8], [1.5, 3.6]]],
    [MINT, [[1.8, 0.4], [2.2, 1.1], [2.9, 1.9], [3.4, 2.6], [3.2, 3.5]]],
    [ORG, [[4, 0.6], [3.8, 1.4], [4.4, 2.2], [4.1, 3.1], [4.5, 3.9]]],
  ]
  for (const [c, hs] of routes) for (const [dx, dy] of hs) put('stone', -65.1 + dx, Y + 0.4 + dy, 55.33, 0.17, 0.12, 0.1, c, 0, 0, 0, true)
  put('stone', -62.6, Y + 4.45, 55.2, 0.34, 0.12, 0.15, '#ffd27a', 0, 0, 0, true)
  rect(-65.4, 51.4, -60.6, 55.5, Y, 0.28, PLUM)
  box(-63, Y + 0.3, 51.4, 4.8, 0.03, 0.08, MINT, 0, 0, 0, true)
  // crag: stacked strata blocks (guide §3, one shared dip), coloured holds, mat
  for (let j = 0; j < 6; j++) {
    const w = 3.9 - j * 0.32,
      d = 2.0 - j * 0.16
    box(
      -57.3 + j * 0.09,
      Y + 0.35 + j * 0.62,
      54.55 + 0.05 * j,
      w,
      0.66,
      d,
      ['#4b3c66', '#5d4a78', '#75618b', '#614d77', '#8a76a0', '#75618b'][j],
      -0.02,
      j * 0.07,
      0,
    )
  }
  for (const [c, x, y] of [
    [PINK, -58.6, 0.5],
    [PINK, -58.0, 1.3],
    [PINK, -58.4, 2.1],
    [PINK, -57.6, 2.9],
    [MINT, -56.2, 0.6],
    [MINT, -56.0, 1.5],
    [MINT, -56.6, 2.4],
    [ORG, -55.5, 0.5],
    [ORG, -55.4, 1.3],
  ])
    put('stone', x, Y + y + 0.1, 53.5, 0.17, 0.12, 0.1, c, 0, 0, 0, true)
  rect(-59.6, 51.3, -54.8, 53.5, Y, 0.28, PLUM)
  rect(-59.6, 51.3, -54.8, 51.38, Y + 0.28, 0.02, MINT, true)
  fig(-60.9, 52.4, 1.57, '#c8527a')
  put('round', -60.9, Y + 2.3, 55.3, 0.17, 0.17, 0.17, '#55babb')
  // lantern trees and light wells (the thread), a timber slat entry gate
  planter(-65.45, 37.4, -64.5, 39.2, 0.45, WOOD[2])
  tree(-65.0, 38.3, 0.85, 1, 2.5, Y, 2)
  well(-60.5, 43.8, 3.4, 3.0, '#c7a8d8', false)
  well(-58.5, 50.1, 2.2, 2.2, '#c7a8d8', false)
  // noise buffer along the Wardrobe side: slat baffle with planters
  slats(-54.6, 52, -54.6, 55.6, Y, 3.2, 7, [WOOD[0], WOOD[1]], 0.1, 0.28)
  // people
  fig(-63.6, 43.2, 0, ORG)
  fig(-57.9, 43.4, Math.PI, MINT)
  fig(-56.4, 40.9, Math.PI, '#c8527a')
  // night: pinball glow, mat edges, neon
  group('night1')
  for (let i = 0; i < 6; i++)
    box(-56.4, Y + 0.06, 38.8 + i, 0.9, 0.03, 0.9, [MINT, '#ffd27a', PINK, '#7fe6ff', MINT, '#ffb15c'][i], 0, 0, 0, true)
  for (const x of [-64.6, -56.6]) box(x, Y + 0.05, 43.85, 0.07, 0.02, 8.7, MINT, 0, 0, 0, true)
  if (!ctx.P?.streets) put('post', -63.1, Y + 0.05, 50.2, 1.9, 0.02, 1.9, '#8a3a8a', 0, 0, 0, true)
}
