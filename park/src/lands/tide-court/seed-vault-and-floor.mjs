// Seed Court's ceiling arches, skylights, pendants and sunlit floor.
import {cos, sin, ctx} from '../../core/scene-context.mjs'

export function buildSeedVaultAndFloor({
  face,
  surface,
  plate,
  bronze,
  gold,
  sides,
  line,
  leaf,
  gem,
  fan,
  tQuad,
  aqua,
  sun,
  tri,
  plum,
  wine,
  mint,
  cream,
  star,
  bevelLeaf,
  finish,
  tint,
  tDisc,
  disc,
  chevron,
  ink,
  jade,
  finishGlass,
}) {
  // =========================================================================
  // 4. GOLDEN VAULTED ATRIUM ARCHES, SKYLIGHTS & WINGED-SEED PENDANTS
  // Strictly y <= 5.62 so nothing pokes into Level 1 (Loop floor at y = 6.0).
  // =========================================================================
  face(0, 44)
  surface(5.994, 3.154, 5.494, 1.407, ['#42214e', '#552049', '#7c3856', '#3d1840', '#782b56'], 9, 3)
  plate(0, 3.211, 1.448, 6, 0.106, 0.048, bronze, 0.014, gold)
  for (let i = -3; i <= 3; i++) {
    const u = 0.85 * i
    for (const s of sides) {
      line(
        [[u, 3.21, 1.445], [u + s * 0.08, 3.68, 1.444], [u + s * 0.29, 4.1, 1.454], [u + s * 0.42, 4.34, 1.428]],
        0.072,
        '#e37254',
        0.022,
      )
      leaf([u, 3.495, 1.466], [u + 0.32 * s, 3.99, 1.456], 0.105, i % 2 ? '#146c7d' : '#9d4388', gold)
    }
    gem(u, 3.382, 1.482, 0.075, 0.134, 0.054, gold, 6)
  }
  // Vaulted polygonal seed-case ceiling arches & stained-glass turquoise/chartreuse skylights
  face(0, 0)
  for (let i = 0; i < 8; i++) {
    const x = -8.98 + i * 1.5
    for (let j = 0; j < 4; j++) {
      const z = 45.42 + j * 1.82
      const skylight = (i >= 4 && j <= 1) || ((i + j) % 4 === 0 && i >= 2)
      const c = skylight ? '#1698a8' : ['#682850', '#4f1d42', '#421b4d', '#802f52', '#401b40'][(i + j * 2) % 5]
      const p = [x, 5.572, z],
        q = [x + 1.5, 5.572, z],
        r = [x + 1.5, 5.572, z + 1.82],
        t = [x, 5.572, z + 1.82]
      fan([p, q, r, t], [x + 0.75, 5.298, z + 0.91], c, skylight ? 1.45 : 0.62)
      if (skylight) {
        // Glowing faceted aquamarine & gold skylight crystal insert
        const m = [x + 0.75, 5.285, z + 0.91]
        tQuad(
          [x + 0.28, 5.48, z + 0.32],
          [x + 1.22, 5.48, z + 0.32],
          [x + 1.22, 5.48, z + 1.5],
          [x + 0.28, 5.48, z + 1.5],
          aqua,
          '#8affea',
          sun,
          '#75ffda',
        )
        tri([x + 0.25, 5.52, z + 0.91], [x + 0.75, 5.52, z + 0.28], m, '#24c6d4', '#88fff2', aqua)
        tri([x + 1.25, 5.52, z + 0.91], [x + 0.75, 5.52, z + 1.54], m, '#a6e844', sun, '#54e8d2')
      }
      for (const s of sides) {
        const a = [x + 0.75, 5.085, z + 0.91],
          b = [x + 0.75 + s * 0.75, 5.599, z]
        const k = [x + 0.75 + s * 0.33, 5.128, z + 0.53]
        tri(a, k, b, bronze, '#fa9468', plum)
        tri(a, b, [x + 0.75 + s * 0.1, 5.38, z + 0.51], gold, plum, wine)
        line([a, k, b], 0.024, gold, 0.016)
        if ((i + j) % 3 === 0) leaf(a, [x + 0.75 + s * 0.71, 5.439, z + 1.76], 0.22, j === 1 ? '#cee036' : '#0892a0', mint)
      }
    }
  }
  // Five suspended winged-seed blossom pendant lanterns (clear of the green crown)
  for (const [x, z, y, r] of [
    [5.81, 45.711, 4.218, 0.315],
    [5.357, 45.912, 4.698, 0.29],
    [6.174, 45.99, 4.43, 0.2],
    [3.23, 46.809, 4.431, 0.385],
    [2.69, 46.734, 4.012, 0.265],
  ]) {
    face(x, z, 0.65)
    line([[0, 5.6, 0], [0, y, 0]], 0.02, gold)
    gem(0, y + 0.09, 0, r * 0.34, r * 0.41, r * 0.34, gold, 6)
    gem(0, y - r * 0.46, 0, r * 0.38, r * 0.67, r * 0.38, '#ffbe14', 7)
    gem(0, y - r * 0.48, 0, r * 0.24, r * 0.48, r * 0.24, cream, 6)
    star(0, y - r * 0.466, r * 0.378, r * 0.39, cream)
    for (const s of sides)
      for (const j of sides) {
        bevelLeaf(
          [0, y, 0],
          [r * s, y - r * 0.48, j * r * 0.36],
          r * 0.225,
          '#7a2fa0',
          j === 1 ? '#f594ff' : '#b44fd0',
          sun,
          gold,
          0.085 * s,
        )
      }
  }
  finish('details0', 'Seed Court • vault, rest bay and fountain')

  // =========================================================================
  // 5. WARM SUNLIT FLOOR, DAPPLED LIGHT POOLS, FOOTPRINTS & CHEVRONS
  // Note: under face(0,0), local u maps to plan x = -u, local v maps to plan z = v!
  // =========================================================================
  face(0, 0)
  const fields = ['#945274', '#b3676e', '#cc7b6d', '#cf8782', '#a85a6f', '#9d5572', '#9f6580', '#7a4b69']
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 13; j++) {
      const u = -11 + i * 0.86,
        v = 42.34 + j * 0.884
      const p = [u, 0.008, v],
        q = [u + 0.86, 0.008, v],
        r = [u + 0.86, 0.008, v + 0.884],
        s = [u, 0.008, v + 0.884]
      const c = fields[(i * 7 + j * 5 + i * j) % 8]
      // Warm diagonal sunlit pool across the open right walkway (u∈[-5.5,-1.5], v∈[44,51])
      const sunBand = Math.max(0, 1 - Math.hypot((u + 3.3) * 0.42, (v - 47.2) * 0.26))
      const k = (0.74 + 0.44 * cos(i * 0.72 + j * 0.89)) * (1 + 0.22 * sunBand)
      tri(p, q, r, tint(c, 0.78), tint(c, k), c)
      tri(p, r, s, c, tint(c, 0.72 + k * 0.54), tint(c, 0.66))
      if ((i + 2 * j) % 4 === 1 && u > -7.5 && u < -0.5) {
        const a = [u + 0.08, 0.0095, v + 0.14],
          b = [u + 0.78, 0.0095, v + 0.68]
        tri(a, [u + 0.31, 0.0095, v + 0.24], b, c, '#ffc86e', '#f29a76')
        tri(a, b, [u + 0.5, 0.0095, v + 0.6], c, '#ffe288', '#f7aa74')
      }
    }
  // Soft translucent sunlit leaf-dapple pools raking across the right walkway
  for (const [du, dv, rx, rz] of [
    [-2.6, 45.8, 1.05, 0.62],
    [-3.4, 47.3, 1.2, 0.68],
    [-2.1, 48.6, 0.95, 0.58],
    [-4.6, 49.4, 1.15, 0.55],
    [-1.8, 44.4, 0.95, 0.6],
  ]) {
    tDisc(du, 0.011, dv, rx, rz, '#ffe588', 8, false, 0.25)
  }
  // Three-toed glowing visitor footprint inlays leading from foreground to the map
  for (let i = 0; i < 7; i++) {
    const t = i / 6,
      u = -7.56 + 3.049 * t + 0.082 * (-1) ** i,
      v = 50.937 - 4.064 * t + 0.108 * (-1) ** i
    const c = i < 5 ? '#ffc86a' : mint
    disc(u, 0.012, v, 0.076, 0.07, c, 7)
    for (let j = -1; j <= 1; j++) disc(u + 0.09 * cos(j * 0.797 - 0.866), 0.013, v + 0.09 * sin(j * 0.797 - 0.866), 0.031, 0.041, c, 6)
  }
  // Sweeping flush golden guide arc & crisp V-shaped directional brass chevrons
  const arcPts = []
  for (let j = 0; j < 10; j++) {
    const u = -4.18 + 0.36 * j,
      v = 46.84 - 0.021 * j * j
    arcPts.push([u, 0.012, v])
    if (j < 8) chevron(u, v, 0.36, -0.042 * j, 0.145, 0.014, gold, sun)
  }
  line(arcPts, 0.016, gold, 0.012)
  // Grounded baked contact shadows + glowing mint footlight halo under signpost
  for (const [x, v, r, d] of [[4.21, 46.2, 0.72, 0.56], [7.624, 45.932, 1.76, 0.48], [3.635, 49.647, 0.36, 0.62]]) {
    disc(-x, 0.015, v, r, d, ink, 14, false, 2.74)
    disc(-x, 0.016, v, r * 0.8, d * 0.76, '#150d24', 12)
  }
  tDisc(-4.2, 0.0175, 46.2, 0.86, 0.68, mint, 14, false, 0.15)
  // Sprouting golden-jade finials along the curving helix balcony facing Seed Court
  let prev = null
  for (const [s, x, y, z] of ctx.helix || []) {
    if (z < 35 || y > 3.65) {
      prev = null
      continue
    }
    const a = Math.atan2(z - 28, x),
      u = -13.85 * cos(a),
      v = 28 + 13.85 * sin(a)
    const p = [u, y + 1.094, v]
    if (prev) line([prev, p], 0.022, gold)
    prev = p
    if (Math.floor(s * 2) % 4 === 0) {
      for (const k of sides) leaf([u, y + 0.938, v], [u + 0.16 * k, y + 1.235, v + 0.035], 0.052, jade, sun)
      gem(u, y + 1.192, v, 0.044, 0.086, 0.048, sun, 5)
    }
  }
  finish('details0', 'Seed Court • path to the spring')
  finishGlass('details0', 'Seed Court • skylight panes, water glow and sun dapples', 0.34)
}
