// Shardlings (crystal crawlers) and the recessed geode pocket they frame, painted with the Understone rock kit.
import {cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'

const PI = Math.PI

export function createShardlings(cave) {
  const {lean, tri, glowDisc, cycle, join, fan, slate, teal, mint, gold, fire, grape, candy, orchid, shard} = cave
  // Expressive slanted diamond eyes with blazing core, faceted amber iris, and
  // overhanging crystalline brow ridges.
  function eyes(p, s = 1, brows = true) {
    for (const side of [-1, 1]) {
      const tilt = -side * 0.34
      const q = (x, y, d) => {
        const rx = x * cos(tilt) - y * sin(tilt),
          ry = x * sin(tilt) + y * cos(tilt)
        return p((rx + side * 0.112) * s, (ry - 0.004) * s, d * s)
      }
      const outer = cycle(6, a => q(0.068 * cos(a), 0.048 * sin(a), 0.016))
      const inner = cycle(6, a => q(0.046 * cos(a), 0.032 * sin(a), 0.032))
      join(outer, inner, ['#b83a00', '#ff6e0c', '#ff9a1a'], fire)
      fan(q(0, 0.002, 0.046), inner, fire, '#ffffd4')
      tri(q(-0.022, 0.008, 0.052), q(0.012, 0.024, 0.052), q(0.008, -0.008, 0.052), '#ffffff', '#fffbe0', '#ffe47a')
      if (brows) {
        const b0 = p(side * 0.022 * s, 0.056 * s, 0.048 * s),
          b1 = p(side * 0.195 * s, 0.112 * s, 0.042 * s),
          b2 = p(side * 0.142 * s, 0.152 * s, 0.012 * s)
        tri(b0, b1, b2, '#260842', '#7816b5', '#e87bff')
      }
    }
  }
  // Shardling hero & hatchlings: sweeping faceted crystal crown, dramatic curved
  // pincer claws, jagged blazing amber-gold tooth maw, and expressive glowing eyes.
  function crawler(p, s = 1, lean = 0) {
    const q = (x, y, h = 0) => p((x + lean * y) * s, (y - 0.07 * x) * s, h * s)
    // Layered crystal crown: tall sweeping back spires + bold mid-crest + spiky brow horns
    const backCrest = [
      [-0.22, 0.08, -0.56, 0.54, 0.145, grape, candy],
      [-0.1, 0.1, -0.26, 0.76, 0.165, grape, orchid],
      [0.02, 0.11, 0.02, 0.88, 0.175, grape, candy],
      [0.12, 0.12, 0.38, 1.08, 0.225, orchid, candy],
      [0.2, 0.1, 0.7, 0.72, 0.162, grape, orchid],
      [0.24, 0.04, 0.74, 0.32, 0.135, grape, candy],
    ]
    for (const [x, y, X, Y, r, pal, tip] of backCrest) shard(q, x, y, X, Y, r, -0.175, pal, tip)
    const frontCrest = [
      [-0.16, 0.14, -0.4, 0.42, 0.118, orchid, candy],
      [-0.02, 0.18, -0.08, 0.56, 0.125, grape, orchid],
      [0.1, 0.16, 0.24, 0.64, 0.138, orchid, candy],
      [0.22, 0.12, 0.48, 0.46, 0.116, grape, candy],
    ]
    for (const [x, y, X, Y, r, pal, tip] of frontCrest) shard(q, x, y, X, Y, r, -0.075, pal, tip)
    // Sweeping two-segment faceted crystalline pincer arms & bracing spurs
    for (const side of [-1, 1]) {
      const isEast = side < 0
      // Upper shoulder crystal & sweeping forearm
      const shY = isEast ? -0.08 : 0.06
      shard(q, 0.16 * side, 0.05, 0.52 * side, shY, 0.158, -0.15, grape, orchid)
      shard(q, 0.46 * side, shY, 0.78 * side, shY - 0.28, 0.125, -0.075, orchid, candy)
      // Dramatic downward-lunging lower pincer claws framing the floating coupler
      const hipY = isEast ? -0.06 : -0.04
      const elbowX = isEast ? -0.42 : 0.44,
        elbowY = isEast ? -0.26 : -0.2
      const clawX = isEast ? -0.7 : 0.28,
        clawY = isEast ? -0.66 : -0.72
      shard(q, 0.14 * side, hipY, elbowX, elbowY, 0.138, -0.065, grape, candy)
      shard(q, elbowX * 0.9, elbowY * 0.92, clawX, clawY, 0.142, 0.015, orchid, candy)
      // Extra flared side cheek spikes
      shard(q, 0.24 * side, -0.16, 0.58 * side, -0.04, 0.095, -0.12, grape, candy)
    }
    // Faceted crystalline cheek collar framing the grinning geode maw
    const outer = cycle(18, (a, i) => q((0.42 + (i % 2) * 0.075) * cos(a), (0.32 + (i % 2) * 0.078) * sin(a), -0.105))
    const rim = cycle(18, (a, i) => q((0.345 + (i % 2) * 0.022) * cos(a), (0.252 + (i % 2) * 0.018) * sin(a), 0.025 + (i % 2) * 0.026))
    const teeth = cycle(18, (a, i) => q((i % 2 ? 0.198 : 0.282) * cos(a), (i % 2 ? 0.126 : 0.206) * sin(a), 0.048 - (i % 2) * 0.01))
    join(outer, rim, grape, orchid)
    join(rim, teeth, gold, fire)
    // Crisp tooth highlight facets catching the inner fire
    for (let i = 1; i < 18; i += 2) {
      const prev = teeth[(i + 17) % 18],
        next = teeth[(i + 1) % 18]
      tri(prev, teeth[i], next, '#ff9b1c', '#fff9b8', '#ff7c10')
    }
    fan(q(0, 0, -0.055), teeth, ['#1e071a', '#0d0415'], '#05020b')
    eyes(q, 1, true)
  }
  // Wall-scale adaptation of art-cast's Shardling #8. Two pairs of folded
  // diamond legs, staggered six-prism crest and a honey quartz face opening.
  function wallShardling(p) {
    const violet = ['#270850', '#6214a2', '#351274', '#9126bb', '#4e0876', '#330753']
    const edges = ['#9221c0', '#eb68fb', '#ab29d5', '#5d1294', '#ce43e5', '#64069c']
    const flash = ['#e668ff', '#fff3ff', '#a51ebd', '#ca48e7', '#8b23c8', '#fa9cfc']
    // Each section runs across a bent limb. Only the ridge facing the fault
    // catches the hot reflection, leaving a long unlit outer silhouette.
    function prism(rows) {
      let last
      for (const [x, y, d, w, h, col] of rows) {
        const row = cycle(6, a => p(x + w * cos(a), y + h * cos(a), d + Math.hypot(w, h) * 0.45 * sin(a)))
        if (last) join(last, row, col, col)
        last = row
      }
    }
    for (const [x, y, w] of [
      [-0.61, 0.59, 0.142],
      [-0.37, 0.86, 0.146],
      [0.04, 0.99, 0.174],
      [0.53, 1.16, 0.185],
      [0.78, 0.77, 0.14],
      [0.81, 0.42, 0.123],
    ]) {
      const dx = w * y,
        dy = -w * x
      prism([
        [x * 0.29, 0.08, -0.16, dx * 0.48, dy * 0.48],
        [x * 0.56, y * 0.52, -0.085, dx, dy, violet],
        [x * 0.79, y * 0.74, -0.034, dx * 0.83, dy * 0.83, edges],
        [x, y, 0, 0, 0, flash],
      ])
    }
    // Rear legs brace against the exposed rock. Forelegs reach past the
    // fracture towards the suspended socket, with a clear gap between tips.
    for (const s of [-1, 1]) {
      prism([
        [s * 0.18, 0.07, -0.11, 0, 0.06],
        [s * 0.56, 0.11, -0.05, 0.034, 0.136, violet],
        [s * 0.71, 0.042, -0.02, 0.092, 0.072, edges],
        [s * 0.82, -0.27, 0.01, 0, 0, edges],
      ])
      const tip = s < 0 ? -0.76 : 0.26
      prism([
        [s * 0.21, -0.04, -0.09, 0.025, 0.055],
        [s * 0.42, -0.13, 0.002, 0.056, 0.11, violet],
        [s * 0.54, -0.233, 0.04, 0.142, 0.046, edges],
        [s * 0.535, -0.384, 0.048, 0.157, -0.032, edges],
        [s * 0.49 + tip * 0.15, -0.5, 0.067, 0.098, -0.018, violet],
        [tip, s < 0 ? -0.665 : -0.8, 0.093, 0, 0, flash],
      ])
      shard(p, s * 0.12, 0.08, s * 0.34, 0.52, 0.105, -0.036, violet, edges)
    }
    const loop = (x, y, d, w) => cycle(22, (a, i) => p(x * cos(a) * (i % 2 ? 1 : w), y * sin(a) * (i % 2 ? 1 : w) - 0.05 * cos(a), d))
    const shell = loop(0.48, 0.392, -0.068, 0.84)
    const bevel = loop(0.386, 0.31, 0.02, 0.93)
    const goldLip = loop(0.348, 0.27, 0.043, 0.96)
    const socket = loop(0.296, 0.214, 0.063, 0.93)
    join(shell, bevel, violet, edges)
    join(bevel, goldLip, ['#46094d', '#7d1594'], ['#9f2b12', '#d45614'])
    join(goldLip, socket, ['#b23d0a', '#e0640d'], ['#ff930a', '#ffda57'])
    fan(p(0, 0, 0.026), socket, ['#320915', '#130412'], '#090211')
    for (let i = 0; i < 22; i += 2) {
      const a = ((i + 1) * PI) / 11
      const tip = p(0.235 * cos(a), 0.165 * sin(a) - 0.05 * cos(a), 0.087)
      tri(socket[i], socket[i + 1], tip, '#f97609', '#ffca23', '#fff59e')
      tri(socket[i + 1], socket[(i + 2) % 22], tip, '#ff9933', '#ad3912', '#ffe950')
    }
    const gaze = (x, y, d) => p(x, y - 0.09 * x, 0.068 + d)
    eyes(gaze, 1.18, false)
    for (const s of [-1, 1]) glowDisc((x, y, d) => gaze(x + 0.13 * s, y, d), 0.107, 0.094, 0.06, '#ffad12', 0.37, '#ff6a17', 0.11)
  }
  // Deep recessed multi-hue geode cavity: fractured basalt lip, molten amber agate
  // band, 3D emerald-teal-mint druzy crystal ring, and recessed amethyst/starburst core.
  function pocket(p, open) {
    let prev
    const bands = [
      [1.08, -0.072],
      [0.97, 0.02, slate, slate],
      [0.935, 0.032, gold, fire],
      [0.84, -0.012, teal, teal],
      [0.77, 0.048, teal, mint],
      [0.66, -0.018, mint, teal],
      [0.55, -0.095, teal, ['#1d0d2e']],
      [0.33, -0.135, ['#120822'], open ? grape : fire],
    ]
    for (const [r, d, edge, inner] of bands) {
      const row = cycle(20, (a, i) => {
        const k = r * (0.928 + 0.102 * randomAt(i + 9)) + (r === 0.77 && i % 2 ? 0.068 : 0)
        return p(k * cos(a), k * sin(a), d + 0.012 * randomAt(i))
      })
      if (prev) join(prev, row, edge, inner)
      prev = row
    }
    fan(p(0, 0, -0.06), prev, open ? grape : fire, open ? '#3c0c64' : '#fff4b8')
    // Ring of 3D inward-pointing faceted emerald/mint druzy crystal teeth
    for (let i = 0; i < 12; i++) {
      const a = (i * 2 * PI) / 12 + 0.14,
        k = 0.76 + 0.06 * randomAt(i + 23)
      const rx = k * cos(a),
        ry = k * sin(a)
      const len = 0.16 + 0.06 * randomAt(i + 41)
      shard(p, rx, ry, rx * (1 - len / k), ry * (1 - len / k), 0.072 + 0.02 * randomAt(i + 5), 0.01, teal, mint, 5)
    }
    if (open) {
      // Deep recessed amethyst crystal needles behind Shardling + teal-violet cavity bloom
      for (let i = 0; i < 8; i++) {
        const a = (i * 2 * PI) / 8 + 0.25,
          r0 = 0.56
        shard(p, r0 * cos(a), r0 * sin(a), (r0 - 0.22) * cos(a), (r0 - 0.22) * sin(a), 0.082, -0.075, grape, orchid, 5)
      }
      glowDisc(p, 0.92, 0.88, 0.025, '#2cf0d4', 0.16, '#8c24e8', 0.06, 16)
    } else {
      // East bend geode: blazing 3D amber-gold & magenta starburst crystal core
      for (let i = 0; i < 10; i++) {
        const a = (i * 2 * PI) / 10 + 0.12,
          L = 0.34 + 0.16 * (i % 2)
        const isMag = i % 3 === 1
        shard(
          p,
          0.05 * cos(a),
          0.05 * sin(a),
          L * cos(a),
          L * sin(a),
          0.085 + (i % 2) * 0.022,
          0.025,
          isMag ? grape : gold,
          isMag ? candy : fire,
          5,
        )
      }
      glowDisc(p, 0.56, 0.62, 0.07, '#ffbe38', 0.28, '#2cecd2', 0.09, 16)
    }
  }
  return {eyes, crawler, wallShardling, pocket}
}
