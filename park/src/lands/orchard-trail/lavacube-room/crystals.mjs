// Glowing volcanic crystal clusters, alien geological beacon posts, expedition field crates,
// and an alien geological scout studying the Sector 13 Lava Cube.
import {Set3, T, V, block, turned, tube, ball, ring, PI} from '../../../style/pbr/kit.mjs'
import {
  BASALT_DARK, BASALT_MID, BRASS, COPPER, CREAM, CRYSTAL_AMBER, CRYSTAL_CYAN,
  CRYSTAL_VIOLET, IRON, LANTERN_GLOW, MAGMA_AMBER, OBSIDIAN, SKIN_LILAC,
  SKIN_TEAL, STEEL, SUIT_PLUM,
} from './looks.mjs'

export const ready = true

export function build() {
  const s = new Set3('crystals')
  buildCrystalClusters(s)
  buildGeologicalBeacons(s)
  buildExpeditionGear(s)
  buildGeologicalScout(s)
  return {group: s.finish()}
}

function addCrystalCluster(s, [x, y, z], mat, sc = 1, seed = 0) {
  // Basalt outcrop mound
  s.add('stone', ball(0.38 * sc, 1).scale(1.25, 0.55, 1.15), {at: [x, y + 0.14 * sc, z], smooth: 16, ...BASALT_DARK})
  // 5 faceted hexagonal glowing crystal spires bursting upward at natural angles
  const spires = [
    [0, 0, 0.13, 0.88, 0.08, -0.06],
    [0.16, 0.08, 0.1, 0.64, 0.28, -0.22],
    [-0.15, 0.1, 0.095, 0.58, -0.32, -0.18],
    [0.06, -0.16, 0.09, 0.52, 0.22, 0.3],
    [-0.12, -0.14, 0.08, 0.44, -0.24, 0.28],
  ]
  spires.forEach(([dx, dz, r, h, rx, rz], i) => {
    const a = seed + i * 0.7
    s.add('lamp', turned([[r * sc, 0], [r * 0.88 * sc, h * 0.72 * sc], [0, h * sc]], 6), {
      at: [x + dx * sc, y + 0.12 * sc, z + dz * sc],
      turn: [rx, a, rz], smooth: 14, ...mat,
    })
  })
}

function buildCrystalClusters(s) {
  addCrystalCluster(s, [-1.95, 0, 1.65], CRYSTAL_VIOLET, 1.15, 0.3)
  addCrystalCluster(s, [-2.15, 0, -1.55], CRYSTAL_AMBER, 1.05, 1.1)
  addCrystalCluster(s, [1.65, 0, -2.05], CRYSTAL_CYAN, 1.08, 2.2)
  addCrystalCluster(s, [2.1, 0, 3.05], CRYSTAL_VIOLET, 0.85, 0.8)
  addCrystalCluster(s, [-0.55, 0, 2.65], CRYSTAL_AMBER, 0.82, 1.7)
}

function addBeaconPost(s, [x, y, z], glowMat, yaw = 0) {
  // Slender obsidian-and-brass alien geological survey beacon with rotating brass gyro-rings & glowing crystal core
  s.add('stone', turned([[0.22, 0], [0.18, 0.16], [0.1, 0.26], [0, 0.26]], 6), {at: [x, y, z], smooth: 18, ...OBSIDIAN})
  // Tripod brass legs bracing the central mast
  for (let i = 0; i < 3; i++) {
    const a = yaw + (i / 3) * PI * 2
    s.add('brass', tube([[x + Math.cos(a) * 0.24, y + 0.02, z + Math.sin(a) * 0.24], [x, y + 0.68, z]], 0.022, {n: 6}), {smooth: 40, ...COPPER})
  }
  s.add('brass', turned([[0.048, 0.18], [0.036, 1.62]], 10), {at: [x, y, z], smooth: 45, ...IRON})
  s.add('brass', ring(0.11, 0.018, {n: 14, m: 6}), {at: [x, y + 1.56, z], turn: [PI / 2, 0, 0], smooth: 45, ...BRASS})
  // Floating glowing mineral crystal core encircled by twin canted brass gyro-rings
  s.add('lamp', turned([[0, 0], [0.095, 0.16], [0, 0.34]], 6), {at: [x, y + 1.64, z], smooth: 16, ...glowMat})
  s.add('brass', ring(0.19, 0.016, {n: 20, m: 6}), {at: [x, y + 1.81, z], turn: [0.65, yaw, 0.3], smooth: 50, ...BRASS})
  s.add('brass', ring(0.15, 0.014, {n: 18, m: 6}), {at: [x, y + 1.81, z], turn: [-0.55, yaw + 0.8, -0.4], smooth: 50, ...COPPER})
  // Top telemetry spire
  s.add('brass', tube([[x, y + 2.0, z], [x, y + 2.28, z]], 0.012, {n: 6}), {smooth: 40, ...STEEL})
  s.add('lamp', ball(0.032, 1), {at: [x, y + 2.3, z], smooth: 45, ...glowMat})
}

function buildGeologicalBeacons(s) {
  addBeaconPost(s, [-2.35, 0, 0.1], CRYSTAL_CYAN, 0.4)
  addBeaconPost(s, [0.45, 0, -2.35], CRYSTAL_AMBER, 1.2)
  addBeaconPost(s, [-0.85, 0, 2.95], CRYSTAL_VIOLET, 2.1)
}

function buildExpeditionGear(s) {
  // Copper-banded Sector 13 expedition trunks & sample vials near the south-east viewing edge
  const crates = [
    [2.75, 0, 2.35, 0.42, 0.72, 0.44, 0.48],
    [2.3, 0, 2.85, -0.25, 0.56, 0.34, 0.4],
  ]
  for (const [cx, cy, cz, ry, w, h, d] of crates) {
    s.add('stone', block(w, h, d, 0.025), {at: [cx, cy + h / 2, cz], turn: [0, ry, 0], ...OBSIDIAN})
    s.add('brass', block(w + 0.03, 0.055, d + 0.03, 0.01), {at: [cx, cy + h * 0.82, cz], turn: [0, ry, 0], ...COPPER})
    s.add('brass', block(w + 0.03, 0.045, d + 0.03, 0.01), {at: [cx, cy + h * 0.18, cz], turn: [0, ry, 0], ...BRASS})
  }
  // Glowing mineral sample vials resting on the larger crate
  for (let i = 0; i < 3; i++) {
    const mat = [CRYSTAL_CYAN, CRYSTAL_VIOLET, MAGMA_AMBER][i]
    s.add('lamp', turned([[0.036, 0], [0.036, 0.14], [0.024, 0.17], [0, 0.17]], 10), {
      at: [2.62 + i * 0.12, 0.44, 2.3 + i * 0.04], smooth: 45, ...mat,
    })
    s.add('brass', turned([[0.032, 0], [0.032, 0.03], [0, 0.03]], 10), {
      at: [2.62 + i * 0.12, 0.61, 2.3 + i * 0.04], smooth: 40, ...BRASS,
    })
  }
}

function buildGeologicalScout(s) {
  // Charming alien geological scout standing beside the expedition crates (x = 1.65, z = 2.38) scanning the Lava Cube!
  const sx = 1.65, sz = 2.38, yaw = -2.42
  const m = new T.Matrix4().compose(V(sx, 0, sz), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)), V(1, 1, 1))
  const put = (mat, geo, opt = {}) => s.add(mat, geo.clone().applyMatrix4(m), opt)

  // Boots & expedition field suit
  for (const side of [-1, 1]) {
    put('stone', block(0.14, 0.11, 0.22, 0.03).translate(side * 0.12, 0.055, 0.03), {smooth: 35, ...OBSIDIAN})
    put('cloth', turned([[0.068, 0.09], [0.078, 0.45]], 10).translate(side * 0.12, 0, 0), {smooth: 45, ...SUIT_PLUM})
  }
  put('cloth', turned([[0.25, 0.36], [0.22, 0.68], [0.2, 0.96], [0.13, 1.08], [0, 1.08]], 14), {smooth: 50, ...SUIT_PLUM})
  put('brass', turned([[0.23, 0.64], [0.23, 0.71]], 14), {smooth: 45, ...BRASS})
  // Copper geological backpack with glowing core cylinder
  put('brass', block(0.28, 0.36, 0.16, 0.03).translate(0, 0.78, -0.22), {smooth: 35, ...COPPER})
  put('lamp', turned([[0.055, 0], [0.055, 0.22], [0, 0.22]], 10).translate(0, 0.68, -0.31), {smooth: 45, ...CRYSTAL_CYAN})
  // Teal alien head with ear frills, twin glowing antennae, and brass explorer visor
  put('skin', ball(0.21, 3).scale(1.06, 0.94, 0.98).translate(0, 1.26, 0.02), {smooth: 60, ...SKIN_TEAL})
  for (const side of [-1, 1]) {
    put('skin', ball(0.055, 1).scale(1.6, 0.55, 0.4).translate(side * 0.24, 1.26, 0), {smooth: 45, ...SKIN_TEAL})
    put('skin', tube([[side * 0.08, 1.42, 0.02], [side * 0.15, 1.56, 0.06]], 0.015, {n: 6}), {smooth: 45, ...SKIN_TEAL})
    put('lamp', ball(0.034, 1).translate(side * 0.16, 1.58, 0.06), {smooth: 45, ...CRYSTAL_AMBER})
    put('enamel', ball(0.042, 2).scale(1, 1, 0.55).translate(side * 0.08, 1.29, 0.19), {smooth: 50, ...CREAM})
    put('enamel', ball(0.025, 2).scale(1, 1, 0.55).translate(side * 0.08, 1.29, 0.21), {smooth: 50, ...OBSIDIAN})
  }
  // Brass explorer cap with glowing forehead headlamp
  put('brass', turned([[0.18, 0], [0.19, 0.08], [0.12, 0.14], [0, 0.15]], 12).translate(0, 1.42, 0.01), {smooth: 45, ...COPPER})
  put('lamp', ball(0.038, 1).translate(0, 1.47, 0.18), {smooth: 45, ...LANTERN_GLOW})
  // Arms: right arm holding up a glowing cyan geological crystal scanner toward the Lava Cube!
  put('cloth', tube([[0.19, 0.9, 0.02], [0.3, 0.88, 0.2], [0.24, 0.98, 0.36]], 0.044, {n: 8}), {smooth: 45, ...SUIT_PLUM})
  put('brass', block(0.12, 0.16, 0.08, 0.015).translate(0.24, 1.01, 0.42), {smooth: 35, ...BRASS})
  put('lamp', block(0.09, 0.1, 0.02, 0.005).translate(0.24, 1.02, 0.46), {smooth: 35, ...CRYSTAL_CYAN})
  put('cloth', tube([[-0.19, 0.9, 0.02], [-0.26, 0.68, 0.1]], 0.044, {n: 8}), {smooth: 45, ...SUIT_PLUM})
}
