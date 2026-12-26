// Terraced basalt lava-rock walkway, glowing magma stepping stones, protective brass-and-obsidian
// viewing rails, Attic Plaza pergola beams, copper-crater ember lanterns, and overhead crystal gondola.
import {Set3, block, turned, tube, ball, ring, PI} from '../../../style/pbr/kit.mjs'
import {
  BASALT_ASH, BASALT_DARK, BASALT_MID, BRASS, COPPER, GLASS_GONDOLA, IRON,
  LANTERN_GLOW, MAGMA_AMBER, MAGMA_CORE, MAGMA_RED, OBSIDIAN, PLAZA_STONE,
  PLAZA_TILE, STEEL, TIMBER,
} from './looks.mjs'

export const ready = true

export function build() {
  const s = new Set3('plaza')
  buildFloorAndLavaPath(s)
  buildViewingRails(s)
  buildPergolaAndLanterns(s)
  buildCrystalGondola(s)
  return {group: s.finish()}
}

function buildFloorAndLavaPath(s) {
  // Base Attic Plaza stone terrace slab
  s.add('stone', block(13.0, 0.22, 12.6, 0.02), {at: [0.5, -0.11, -0.4], ...PLAZA_STONE})

  // Concentric inlaid brass & stone plaza medallion rings around the Lava Cube
  s.add('stone', turned([[0, 0], [2.45, 0], [2.45, 0.03], [2.38, 0.04], [0, 0.04]], 24), {at: [0, 0, 0], smooth: 40, ...BASALT_DARK})
  s.add('brass', ring(2.44, 0.032, {n: 32, m: 8}), {at: [0, 0.03, 0], turn: [PI / 2, 0, 0], smooth: 50, ...BRASS})
  s.add('brass', ring(3.65, 0.024, {n: 36, m: 8}), {at: [0, 0.014, 0], turn: [PI / 2, 0, 0], smooth: 50, ...COPPER})

  // Recessed glowing magma moat channel circling the cube's octagonal basalt plinth
  s.add('lamp', ring(1.52, 0.14, {n: 24, m: 8}), {at: [0, 0.02, 0], turn: [PI / 2, 0, 0], scale: [1, 1, 0.25], smooth: 45, ...MAGMA_RED})
  s.add('lamp', ring(1.52, 0.06, {n: 24, m: 6}), {at: [0, 0.045, 0], turn: [PI / 2, 0, 0], scale: [1, 1, 0.25], smooth: 45, ...MAGMA_AMBER})

  // Multi-tiered octagonal basalt plinth directly beneath the Lava Cube (y = 0..0.38)
  s.add('stone', turned([[0, 0], [1.42, 0], [1.38, 0.18], [0, 0.18]], 8), {at: [0, 0.02, 0], turn: [0, PI / 8, 0], smooth: 18, ...BASALT_DARK})
  s.add('stone', turned([[0, 0], [1.26, 0], [1.2, 0.2], [0, 0.2]], 8), {at: [0, 0.18, 0], turn: [0, PI / 8, 0], smooth: 18, ...BASALT_MID})
  s.add('brass', ring(1.24, 0.024, {n: 8, m: 6}), {at: [0, 0.36, 0], turn: [PI / 2, 0, PI / 8], smooth: 25, ...BRASS})

  // Winding lava-rock walkway from east-front (+x) curving around the cube toward Ember Peak (-z)
  const pathPts = [
    [5.6, -1.1], [4.4, -1.0], [3.3, -0.75], [2.4, -0.15],
    [1.8, -1.6], [0.8, -2.5], [-0.4, -3.2], [-1.4, -4.4], [-1.8, -5.6],
  ]
  for (let i = 0; i < pathPts.length - 1; i++) {
    const [x0, z0] = pathPts[i], [x1, z1] = pathPts[i + 1]
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2
    const len = Math.hypot(x1 - x0, z1 - z0)
    const ang = -Math.atan2(z1 - z0, x1 - x0)
    // Dark cooled-crust trough + glowing lava seam underneath stepping stones
    s.add('stone', block(len + 0.16, 0.024, 1.75, 0.008), {at: [mx, 0.012, mz], turn: [0, ang, 0], ...OBSIDIAN})
    s.add('lamp', block(len + 0.1, 0.022, 1.25, 0.006), {at: [mx, 0.022, mz], turn: [0, ang, 0], ...(i % 2 ? MAGMA_RED : MAGMA_AMBER)})
  }

  // Sculpted hexagonal basalt stepping stones set over the glowing lava walkway
  const stones = [
    [4.9, -1.05, 0.34, 0.07], [4.3, -0.82, 0.3, 0.06], [4.1, -1.3, 0.28, 0.07],
    [3.55, -0.88, 0.35, 0.08], [3.15, -0.42, 0.31, 0.07], [2.9, -1.15, 0.29, 0.06],
    [2.45, -0.62, 0.33, 0.075], [2.15, -1.45, 0.34, 0.08], [1.65, -1.85, 0.32, 0.07],
    [1.15, -2.35, 0.35, 0.08], [0.55, -2.75, 0.32, 0.07], [-0.15, -3.15, 0.36, 0.085],
    [-0.85, -3.75, 0.33, 0.075], [-1.35, -4.45, 0.34, 0.08], [-1.68, -5.2, 0.32, 0.07],
    [2.95, 0.12, 0.3, 0.065], [3.55, -0.15, 0.28, 0.06],
  ]
  stones.forEach(([sx, sz, r, h], idx) => {
    s.add('stone', turned([[0, 0], [r, 0], [r * 0.94, h], [0, h]], 6), {
      at: [sx, 0.015, sz], turn: [0, idx * 0.55, 0], smooth: 16,
      ...(idx % 3 === 0 ? BASALT_ASH : BASALT_MID),
    })
  })
  // Glowing ember cinders dotting the stepping-stone gaps
  for (const [cx, cz] of [[3.25, -0.65], [2.65, -0.35], [2.1, -1.05], [1.35, -2.05], [0.25, -2.95]]) {
    s.add('lamp', ball(0.045, 1).scale(1.2, 0.45, 1.2), {at: [cx, 0.03, cz], smooth: 40, ...MAGMA_CORE})
  }

  // Foreground Attic Plaza patterned stone pavers on the guest viewing apron (x = 1.8..5.5, z = 0.8..3.8)
  for (let ix = 0; ix < 4; ix++) {
    for (let iz = 0; iz < 3; iz++) {
      s.add('stone', block(0.86, 0.018, 0.86, 0.006), {
        at: [2.25 + ix * 0.94, 0.008, 1.35 + iz * 0.94],
        ...((ix + iz) % 2 ? PLAZA_TILE : BASALT_ASH),
      })
    }
  }

  // Sculpted volcanic basalt border boulders edging the plaza back & flanks
  const boulders = [
    [-3.1, 2.2, 0.65, 0.48], [-3.5, 0.6, 0.78, 0.62], [-3.4, -1.1, 0.72, 0.54],
    [-3.1, -2.8, 0.82, 0.66], [-2.6, -4.3, 0.68, 0.5], [2.4, -3.6, 0.62, 0.45],
    [3.5, -2.9, 0.56, 0.4], [-1.2, 3.6, 0.74, 0.52], [0.6, 3.8, 0.6, 0.42],
  ]
  boulders.forEach(([bx, bz, r, h], i) => {
    s.add('stone', ball(r, 1).scale(1.15, h / r, 0.95), {
      at: [bx, h * 0.45, bz], turn: [0.1, i * 0.9, 0.08], smooth: 16,
      ...(i % 2 ? BASALT_DARK : BASALT_MID),
    })
  })
}

function buildViewingRails(s) {
  // Protective brass-and-obsidian viewing rails curving along the back-west & south plaza edge
  const railRuns = [
    [[-3.6, 3.3], [-1.8, 3.55], [0.1, 3.65], [2.0, 3.55], [3.8, 3.3]],
    [[-3.8, -4.6], [-3.8, -2.4], [-3.8, -0.2], [-3.8, 2.0], [-3.6, 3.3]],
  ]
  for (const run of railRuns) {
    for (let i = 0; i < run.length; i++) {
      const [px, pz] = run[i]
      // Octagonal obsidian post with brass foot collar & glowing ember orb finial
      s.add('stone', turned([[0.13, 0], [0.11, 0.14], [0.075, 0.94], [0.095, 1.0], [0, 1.0]], 8), {
        at: [px, 0, pz], smooth: 20, ...OBSIDIAN,
      })
      s.add('brass', ring(0.11, 0.02, {n: 12, m: 6}), {at: [px, 0.14, pz], turn: [PI / 2, 0, 0], smooth: 45, ...BRASS})
      s.add('brass', ring(0.088, 0.018, {n: 12, m: 6}), {at: [px, 0.92, pz], turn: [PI / 2, 0, 0], smooth: 45, ...BRASS})
      s.add('lamp', ball(0.068, 2), {at: [px, 1.07, pz], smooth: 50, ...LANTERN_GLOW})
      if (i > 0) {
        const [ax, az] = run[i - 1]
        // Double brass safety rails between posts
        s.add('brass', tube([[ax, 0.88, az], [px, 0.88, pz]], 0.026, {n: 8}), {smooth: 45, ...BRASS})
        s.add('brass', tube([[ax, 0.46, az], [px, 0.46, pz]], 0.018, {n: 8}), {smooth: 45, ...COPPER})
      }
    }
  }
}

function buildPergolaAndLanterns(s) {
  // Sculpted volcanic basalt Attic Plaza parapet & glowing vent alcoves behind the west edge (x = -4.35)
  s.add('stone', block(0.55, 1.35, 8.2, 0.04), {at: [-4.45, 0.68, -0.55], smooth: 18, ...BASALT_DARK})
  s.add('stone', block(0.68, 0.16, 8.4, 0.025), {at: [-4.45, 1.38, -0.55], smooth: 22, ...OBSIDIAN})
  s.add('brass', block(0.72, 0.045, 8.44, 0.008), {at: [-4.45, 1.47, -0.55], ...BRASS})
  // Faceted volcanic crag silhouettes & glowing ember vent grilles along the parapet
  for (let i = 0; i < 4; i++) {
    const vz = -3.4 + i * 1.9
    s.add('stone', ball(0.68, 1).scale(0.65, 1.45, 1.1), {at: [-4.85, 1.55 + (i % 2) * 0.25, vz], turn: [0.1, i * 0.6, 0.12], smooth: 14, ...BASALT_MID})
    s.add('lamp', block(0.08, 0.42, 0.56, 0.015), {at: [-4.16, 0.62, vz], ...MAGMA_RED})
    for (let k = -1; k <= 1; k++) {
      s.add('brass', block(0.12, 0.46, 0.045, 0.008), {at: [-4.12, 0.62, vz + k * 0.16], ...IRON})
    }
  }
  // Twin copper-and-obsidian brazier pylons flanking the Ember Peak trailhead (x = -3.85, z = -4.6 and 3.4)
  for (const bz of [-4.5, 3.4]) {
    s.add('stone', turned([[0.32, 0], [0.26, 1.65], [0.34, 1.82], [0, 1.82]], 6), {at: [-3.95, 0, bz], smooth: 18, ...OBSIDIAN})
    s.add('brass', turned([[0.36, 0], [0.42, 0.18], [0.28, 0.22], [0, 0.22]], 10), {at: [-3.95, 1.82, bz], smooth: 35, ...COPPER})
    s.add('lamp', ball(0.2, 2).scale(1.1, 0.85, 1.1), {at: [-3.95, 2.08, bz], smooth: 50, ...MAGMA_AMBER})
  }

  // Four towering Attic Plaza copper-and-timber corner columns supporting the overhead pavilion frame
  const cols = [[-3.5, -4.2], [-3.5, 3.1], [3.5, -4.2], [3.5, 3.1]]
  for (const [cx, cz] of cols) {
    s.add('stone', turned([[0.28, 0], [0.24, 0.45], [0, 0.45]], 8), {at: [cx, 0, cz], smooth: 18, ...OBSIDIAN})
    s.add('wood', turned([[0.17, 0.42], [0.15, 4.65]], 10), {at: [cx, 0, cz], smooth: 35, ...TIMBER})
    s.add('brass', ring(0.19, 0.028, {n: 16, m: 6}), {at: [cx, 0.46, cz], turn: [PI / 2, 0, 0], smooth: 45, ...COPPER})
    s.add('brass', ring(0.18, 0.028, {n: 16, m: 6}), {at: [cx, 4.48, cz], turn: [PI / 2, 0, 0], smooth: 45, ...BRASS})
    // Angled timber & copper knee-braces supporting overhead beams
    const sx = cx > 0 ? -1 : 1, sz = cz > 0 ? -1 : 1
    s.add('wood', tube([[cx, 3.85, cz], [cx + sx * 0.72, 4.58, cz]], 0.055, {n: 6}), {smooth: 25, ...TIMBER})
    s.add('wood', tube([[cx, 3.85, cz], [cx, 4.58, cz + sz * 0.72]], 0.055, {n: 6}), {smooth: 25, ...TIMBER})
  }
  // Overhead timber pergola beams + copper tie brackets & secondary lattice purlins (y = 4.65)
  for (const z of [-4.2, -1.8, 0.65, 3.1]) {
    s.add('wood', block(7.6, 0.24, 0.22, 0.025), {at: [0, 4.66, z], ...TIMBER})
    s.add('brass', block(7.6, 0.04, 0.25, 0.008), {at: [0, 4.54, z], ...COPPER})
  }
  for (const x of [-3.5, -1.2, 1.2, 3.5]) {
    s.add('wood', block(x === -3.5 || x === 3.5 ? 0.24 : 0.12, x === -3.5 || x === 3.5 ? 0.26 : 0.14, 7.8, 0.02), {at: [x, 4.76, -0.55], ...TIMBER})
  }

  // Hanging copper-crater ember lanterns suspended from the pergola beams
  const lanterns = [
    [2.4, 3.65, 2.3], [-2.2, 3.65, 2.2], [2.4, 3.65, -2.5], [-2.2, 3.65, -2.5],
  ]
  for (const [lx, ly, lz] of lanterns) {
    s.add('brass', tube([[lx, 4.6, lz], [lx, ly + 0.34, lz]], 0.018, {n: 8}), {smooth: 45, ...COPPER})
    // Fluted copper-crater shade cap
    s.add('brass', turned([
      [0.32, 0], [0.3, 0.08], [0.22, 0.2], [0.1, 0.3], [0, 0.33],
    ], 12), {at: [lx, ly + 0.06, lz], smooth: 40, ...COPPER})
    s.add('brass', ring(0.32, 0.02, {n: 16, m: 6}), {at: [lx, ly + 0.06, lz], turn: [PI / 2, 0, 0], smooth: 45, ...BRASS})
    // Warm glowing faceted amber lantern core
    s.add('lamp', ball(0.18, 2).scale(0.92, 1.2, 0.92), {at: [lx, ly - 0.08, lz], smooth: 50, ...LANTERN_GLOW})
    s.add('brass', turned([[0.06, 0], [0.02, -0.1], [0, -0.14]], 8), {at: [lx, ly - 0.26, lz], smooth: 40, ...BRASS})
  }
}

function buildCrystalGondola(s) {
  // Overhead steel sky-rail & suspended Sector 13 crystal expedition gondola gliding across z = -1.8, y = 4.15
  s.add('brass', tube([[-4.6, 4.35, -1.8], [4.6, 4.35, -1.8]], 0.036, {n: 10}), {smooth: 45, ...IRON})
  const gx = -1.2, gy = 3.45, gz = -1.8
  // Overhead bogie carriage & twin brass hanger struts
  s.add('brass', block(0.42, 0.14, 0.18, 0.02), {at: [gx, 4.34, gz], ...STEEL})
  for (const dx of [-0.14, 0.14]) {
    s.add('brass', tube([[gx + dx, 4.28, gz], [gx + dx * 1.4, gy + 0.42, gz]], 0.018, {n: 6}), {smooth: 45, ...BRASS})
  }
  // Faceted crystal-glass gondola cabin with copper keel & warm cabin lamp
  s.add('brass', turned([[0, 0], [0.36, 0.06], [0.46, 0.22], [0.44, 0.3], [0, 0.3]], 8), {at: [gx, gy - 0.25, gz], smooth: 25, ...COPPER})
  s.add('glass', turned([[0.42, 0], [0.45, 0.28], [0.32, 0.56], [0, 0.62]], 8), {at: [gx, gy + 0.03, gz], smooth: 25, ...GLASS_GONDOLA})
  s.add('brass', ring(0.45, 0.024, {n: 8, m: 6}), {at: [gx, gy + 0.06, gz], turn: [PI / 2, 0, 0], smooth: 25, ...BRASS})
  s.add('lamp', ball(0.11, 1), {at: [gx, gy + 0.28, gz], smooth: 45, ...LANTERN_GLOW})
}
