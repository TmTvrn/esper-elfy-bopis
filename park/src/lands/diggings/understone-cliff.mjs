// The leaning rock cliff on the screen face with its specimen ledges, paving and lanterns, and the stepped arch at the east
// exit with two Shardling hatchlings.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import {slateWall} from '../../building/dig-paintings.mjs'
import {randomAt} from '../../core/random.mjs'
import {Y0, ROCK, ROCK2, pool, disc} from './understone-kit.mjs'
import {createShardlings} from './understone-shardlings.mjs'

const PI = Math.PI

export function buildNorthCliff(cave) {
  const {put, pad, groups} = ctx
  const {
    B,
    slab,
    seam,
    rock,
    lean,
    quad,
    shTri,
    shadowDisc,
    shadowStrip,
    glowDisc,
    glowCone,
    join,
    basaltJoin,
    fan,
    slate,
    teal,
    mint,
    gold,
    fire,
    grape,
    candy,
    orchid,
    iron,
    plane,
    west,
    ring,
    shard,
    crag,
  } = cave
  // ===== North mass: rock cladding on the west face of the screen (x -4.1), beyond the SD/E run (z 59.25..61.25). It leans out
  // at the top so the cliff reads as one overhanging face with the mouth cut into its south end.
  const NR = [[0.55, 0], [0.45, 0.04], [0.5, 0.1], [0.4, 0.16], [0.5, 0.22], [0.45, 0.3], [0.4, 0.38], [0.45, 0.44]]
  let yn = Y0
  NR.forEach(([t, out], i) => {
    const x0 = Math.max(i >= 4 ? -4.9 : -5.3, -4.72 - out * 0.5 - randomAt(i + 50) * 0.18) // above y 3 stay east of -4.9: the Fossil Dig head hangs just west
    const z1 = 65.6 - i * 0.35 - randomAt(i + 60) * 0.4
    slab(x0, -4.1, 61.35, z1, yn, t, rock(i + 40), 0.05)
    seam(x0, -4.1, 61.35, z1, yn + t)
    yn += t
  })
  // upper strata (4.0 to 4.7) tie it to the roof crest, which keeps clear of the S5 ceiling
  slab(-4.9, -4.1, 61.35, 63.9, yn, 0.28, rock(70))
  for (const [x, z, h, r] of [[-4.95, 62.3, 0.55, 0.7], [-4.9, 64.3, 0.45, 0.55], [-5.15, 61.9, 0.4, 0.45], [-4.9, 65.7, 0.3, 0.4]])
    put('stone', x, Y0 + h * 0.5, z, r, h, r, rock(Math.floor(z * 3)), 0.2, randomAt(z) * 3, 0.1)
  // three leaning slabs, the reference's wide irregular arch: they lean against the cliff beside the run
  lean(-5.05, 1.05, 63.0, 0.18, 2.0, 1.1, ROCK[2], 0, 0, 0.22)
  lean(-5.0, 0.85, 64.5, 0.18, 1.6, 0.95, ROCK[1], 0, 0.2, -0.18)
  lean(-4.95, 0.7, 65.6, 0.16, 1.3, 0.8, ROCK[3], 0, -0.1, 0.28)

  crag(plane(-5.903, 0.081, 56.914), 1.12, 2.705, 4, 6, 5, basaltJoin)
  crag(plane(-3.87, 0.081, 56.911), 0.276, 2.62, 2, 7, 16, basaltJoin)
  crag(plane(-4.129, 2.314, 56.926), 1.78, 0.398, 6, 2, 69, basaltJoin)
  crag(plane(-4.93, 0.084, 56.913), 0.983, 0.355, 4, 2, 55, basaltJoin)
  crag(west(-4.538, 0.082, 61.32), 1.28, 2.66, 3, 6, 82)
  crag(west(-4.561, 1.64, 60.074), 0.794, 1.056, 3, 4, 43)
  crag((u, v, d) => [-4.7 - u, 0.086 + v, 61.337 - d], 2.305, 2.615, 5, 5, 5)
  slateWall(-7.2, -5.36, 0.1, 2.5, 61.28) // painted slate in the plain recess behind the counter
  // Bespoke cantilevered mineral specimen ledges & 5-spike multi-hue crystal clusters
  // Strictly outside z in [57.0, 60.0] and well clear of the Fossil Dig skull.
  const specimenLedges = [
    [-5.974, 1.845, 56.89, 0.28, false, '#3cf0df', teal, mint, grape, candy], // south upper teal/amethyst
    [-6.22, 0.44, 56.85, 0.34, false, '#ee4cff', grape, orchid, orchid, candy], // south lower magenta outcrop
    [-5.1, 1.34, 61.18, 0.31, true, '#3cf0df', teal, mint, grape, candy], // north lower cyan/violet shelf
    [-5.16, 2.2, 61.18, 0.29, true, '#ff4ce6', grape, orchid, orchid, candy], // north upper magenta shelf
  ]
  for (const [x, y, z, size, isNorth, gCol, p0, t0, p1, t1] of specimenLedges) {
    const q = isNorth ? west(x, y, z) : plane(x, y, z)
    // Sculpted 2-tier cantilevered angular basalt-violet specimen bracket
    const topL = ring((u, v, d) => q(u, v - 0.035, d), 0.24, 0.055, 0.065, 6)
    const botL = ring((u, v, d) => q(u, v - 0.17, d), 0.14, 0.04, -0.045, 6)
    join(botL, topL, slate, slate)
    fan(q(0, -0.02, 0.04), topL, slate, '#6b3469')
    // Five fanned faceted crystal spikes (tall center + asymmetric flankers + front chips)
    const spikes = [
      [-0.68, 0.78, 0.2, p1, t1, -0.02],
      [-0.34, 1.12, 0.22, p0, t0, 0.01],
      [0.02, 1.42, 0.25, p0, t0, 0.03],
      [0.38, 1.06, 0.21, p1, t1, 0.01],
      [0.7, 0.72, 0.18, p0, t0, -0.02],
    ]
    for (const [sx_, sy_, sr, pal, tip, hd] of spikes) {
      shard(q, sx_ * size * 0.18, -0.02, sx_ * size * 0.76, sy_ * size, sr * size, hd, pal, tip, 5)
    }
    glowDisc((u, v, d) => q(u, v + size * 0.52, d), size * 1.15, size * 1.2, 0.05, gCol, 0.22, gCol, 0.07, 12)
  }
  // Long, staggered paving joints, brass riveted edge rails, and flush inspection cover.
  pad([-6.95, 57.05, 3.0, 2.95], Y0 + 0.005, 0.012, '#2c2035')
  const tile = ['#31223d', '#4d3756', '#3f2c4b', '#352341', '#503759']
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 4; j++) {
      const x = -7.64 + i * 0.772,
        z = 56.99 + j * 0.761
      const p = (u, v) => [x + u, 0.099, z + v]
      const a = 0.012 + 0.12 * randomAt(i * 31 + j),
        b = 0.023 + 0.09 * randomAt(i + j * 13 + 70)
      const row = [
        [a, 0.006],
        [0.765 - b, 0.006],
        [0.765, b],
        [0.765, 0.755 - a],
        [0.765 - a, 0.755],
        [b, 0.755],
        [0.007, 0.755 - b],
        [0.007, a],
      ].map(([u, v]) => p(u, v))
      const c = tile[(i + j * 3) % tile.length]
      fan(p(0.375, 0.382), row, [c], tile[(i * 3 + j) % tile.length])
      quad(row[0], row[1], p(0.762 - b, 0.012), p(a, 0.012), '#6f4e68', c)
    }
  for (const z of [57.075, 59.195]) {
    B(-4.671, 0.101, z, 5.84, 0.002, 0.034, '#c97b3f', 0, 0, 0, true)
    for (let r = 0; r < 15; r++) B(-7.42 + r * 0.39, 0.103, z, 0.018, 0.002, 0.018, '#ffe8a1', 0, 0, 0, true)
  }
  B(-4.531, 0.101, 58.123, 0.505, 0.003, 0.385, '#a46633')
  B(-4.531, 0.102, 58.123, 0.478, 0.003, 0.358, '#e0a55e')
  B(-4.531, 0.104, 58.123, 0.432, 0.002, 0.314, '#352542')
  for (const x of [-4.701, -4.361]) for (const z of [58.01, 58.236]) B(x, 0.105, z, 0.022, 0.002, 0.022, '#ffe8a1', 0, 0, 0, true)
  // Painted contact shadows grounding walls, benches, pedestal, boulders, and rock fin (zero obstruction)
  shadowStrip(-7.15, -3.65, 56.82, 57.32, 0.1004, 0.58)
  shadowStrip(-3.65, -1.0, 57.02, 57.88, 0.1004, 0.56)
  shadowStrip(-5.26, -4.58, 59.24, 58.88, 0.1004, 0.54) // UNDERSTONE south end shadow
  shTri([-5.22, 0.1004, 59.22], [-5.22, 0.1004, 61.28], [-5.72, 0.1004, 61.28], '#0c0518', 0.58, '#0c0518', 0.58, '#0c0518', 0)
  shTri([-5.22, 0.1004, 59.22], [-5.72, 0.1004, 61.28], [-5.72, 0.1004, 59.22], '#0c0518', 0.58, '#0c0518', 0, '#0c0518', 0)
  shadowStrip(-4.58, -3.72, 60.02, 59.58, 0.1004, 0.48)
  shadowDisc(-4.44, 0.1005, 56.86, 0.56, 0.42, 0.64) // induction coupler pedestal
  shadowDisc(-2.55, 0.1005, 57.42, 1.15, 0.52, 0.58) // east workshop bench
  shadowDisc(-1.22, 0.1005, 59.68, 0.72, 0.68, 0.55) // east bend rock fin
  shadowDisc(-4.53, 0.1004, 58.12, 0.32, 0.25, 0.28) // floor hatch seam
  for (const [bx, bz, br] of [[-7.0, 56.5, 0.55], [-6.1, 56.62, 0.58], [-5.2, 56.6, 0.42], [-3.94, 56.6, 0.42], [-1.24, 56.58, 0.44]]) {
    shadowDisc(bx, 0.1005, bz, br, br * 0.82, 0.52)
  }
  for (const [x, z, r] of [[-7.5, 58.3, 1.45], [-5.6, 58.3, 1.2], [-2.6, 58.8, 1.25]]) {
    const glow = new T.Mesh(disc, pool())
    glow.rotation.x = -PI / 2
    glow.position.copy(V(x, Y0 + 0.027, z))
    glow.scale.setScalar(r)
    groups.cave0.add(glow)
  }
  // Neck, spun shade, copper rim, protective iron cage ribs, cut-glass drop & warm glow halo/cone.
  function lantern(x, y, z, top, coneBot = 0.95, coneR = 0.92) {
    const p = (u, v, d) => [x + u, y + d, z + v]
    const section = (r, h) => ring(p, r, r, h, 8)
    let prev = section(0.031, top - y)
    for (const [r, h, c] of [
      [0.031, 0.133, gold],
      [0.079, 0.098, iron],
      [0.079, 0.069, gold],
      [0.168, 0.002, iron],
      [0.168, -0.016, gold],
      [0.062, 0.009, fire],
      [0.058, -0.058, ['#fffed1']],
      [0.024, -0.108, fire],
    ]) {
      const here = section(r, h)
      join(prev, here, c, c)
      prev = here
    }
    fan(p(0, 0, -0.12), prev, fire, '#fff8c9')
    // Four slim forged-iron lamp guard cage ribs around the glowing drop
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + 0.38,
        cx = cos(a),
        cz = sin(a)
      quad(
        p(0.082 * cx, 0.082 * cz, -0.012),
        p(0.088 * cx, 0.088 * cz, -0.012),
        p(0.052 * cx, 0.052 * cz, -0.118),
        p(0.046 * cx, 0.046 * cz, -0.118),
        '#1e1328',
        '#3a2540',
      )
    }
    // Warm barn-lantern additive bulb halo (both east-west & north-south planes) + soft downward light cone
    glowDisc((u, v, d) => [x + d, y - 0.06 + v, z + u], 0.38, 0.36, 0, '#ffcc55', 0.38, '#ff7a18', 0.12, 14)
    glowDisc((u, v, d) => [x + u, y - 0.06 + v, z + d], 0.38, 0.36, 0, '#ffcc55', 0.32, '#ff7a18', 0.1, 14)
    glowCone(x, y - 0.04, z, 0.14, coneBot, coneR, '#ffaa33', 0.115, 12)
  }
  lantern(-5.981, 2.304, 56.808, 2.665, 0.65, 0.88)
  lantern(-4.897, 2.265, 59.462, 2.646, 1.08, 1.02)
  lantern(-2.581, 2.273, 57.448, 2.717, 0.88, 1.05)
  function hose(points) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i]
      const line = t => a.map((v, j) => v + t * (b[j] - v))
      const span = (t, u, r, c) => {
        const v = V(...line(u)).sub(V(...line(t))),
          q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize())
        B(...line((t + u) / 2), r, v.length(), r, c, q)
      }
      span(-0.025, 1.025, 0.048, '#241934')
      span(0.155, 0.265, 0.067, '#ff7825')
    }
  }
  hose([
    [-6.49, 2.695, 60.07],
    [-5.71, 2.494, 60.135],
    [-5.18, 2.456, 60.06],
    [-4.897, 2.58, 59.462],
    [-4.61, 2.67, 59.377],
    [-4.21, 2.68, 59.22],
  ])
  hose([
    [-6.19, 2.724, 57.443],
    [-5.487, 2.673, 57.585],
    [-4.749, 2.695, 57.348],
    [-4.001, 2.686, 57.235],
    [-3.646, 2.665, 57.34],
    [-3.256, 2.497, 57.346],
    [-2.564, 2.414, 57.442],
  ])
}

export function buildExitBend(cave) {
  const {B, rock, quad, glowDisc, slate, plane, west, crag} = cave
  const {crawler, pocket} = createShardlings(cave)
  // ===== The bend & stepped strata arch framing the tunnel exit toward the illuminated workshop beyond.
  // Rock fin stands inside S5 (x -1.46..-0.84), shuts only the north end of the sightline, leaving z 57.0..58.5 open.
  const th = PI / 2 - 0.4,
    FX = -1.15,
    FZ = 59.8,
    FT = 0.34 // FZ was 59.25; moved north to clear the art3 Amber Forge (z to 58.8)
  let yf = Y0
  ;[0.5, 0.4, 0.55, 0.35, 0.5, 0.45].forEach((t, i) => {
    B(FX, yf + t / 2, FZ, 1.6, t, FT, rock(i + 110), 0, th, 0)
    yf += t
  })
  // Faceted stepped strata pilasters & corbel arch framing the east exit (strictly outside z in [57.0, 60.0], y >= 2.67)
  crag(plane(-0.98, 0.082, 56.905), 0.48, 2.58, 2, 6, 112)
  crag(west(-1.24, 0.082, 60.82), 0.76, 2.58, 2, 6, 128)
  for (const [sy, sx0, sx1, sh] of [[2.28, -1.44, -1.02, 0.18], [2.46, -1.52, -0.96, 0.2]]) {
    B((sx0 + sx1) / 2, sy + sh / 2, 56.82, sx1 - sx0, sh, 0.26, ROCK2[3])
  }
  // Stepped amethyst-slate soffit arch chevron framing the east exit lip (y >= 2.67 -> >= 2.59 m clear headroom)
  for (let i = 0; i < 5; i++) {
    const za = 57.02 + i * 0.59,
      zb = za + 0.56
    const yOff = i === 2 ? 0.04 : i === 1 || i === 3 ? 0.02 : 0
    quad(
      [-1.46, 2.675 + yOff, za],
      [-1.46, 2.675 + yOff, zb],
      [-0.96, 2.725 + yOff, zb],
      [-0.96, 2.725 + yOff, za],
      slate[i % slate.length],
      slate[(i + 2) % slate.length],
    )
  }
  // Warm golden-amber bounce light spilling in from the illuminated workshop beyond the tunnel exit
  glowDisc((u, v, d) => [-0.82 + d, 1.48 + v, 58.35 + u], 1.35, 1.25, 0, '#ffcf78', 0.22, '#ff9a38', 0.07, 16)
  glowDisc((u, v, d) => [-1.08 + u, 0.106 + d, 58.35 + v], 0.85, 0.95, 0, '#ffc564', 0.16, '#ff8c2e', 0.04, 14)

  // Two expressive Shardling hatchlings flanking the glowing bend geode (footprint stays inside the old fin).
  const fin = (u, v, d) => {
    const depth = FT / 2 + 0.068 + d
    return [FX + cos(th) * u * 0.716 - sin(th) * depth, 1.42 + v * 1.134, FZ + sin(th) * u * 0.716 + cos(th) * depth]
  }
  pocket(fin, false)
  const hatch = (h, z) => (u, v, d) => [-1.621 - 0.405 * u - d, h + v, z - u]
  crawler(hatch(1.916, 59.448), 0.215, 0.19)
  crawler(hatch(0.831, 59.467), 0.29, -0.18)
}
