// Hero Sector 13 Cracked-Basalt Lava Cube Monolith: interlocking dark basalt armor plates
// over a blazing molten magma core, jagged glowing crater top with rising ember sparks,
// copper thermal conduits, and a standalone Sector 13 brass-and-basalt plaza lectern.
import {Set3, T, V, block, turned, tube, ball, ring, PI} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {
  BASALT_ASH, BASALT_DARK, BASALT_MID, BRASS, COPPER, CREAM, IRON,
  MAGMA_AMBER, MAGMA_CORE, MAGMA_RED, OBSIDIAN, STEEL,
} from './looks.mjs'

export const ready = true

export function build() {
  const s = new Set3('cube')
  buildLavaCubeMonolith(s)
  buildLecternPlaque(s)
  return {group: s.finish()}
}

function buildLavaCubeMonolith(s) {
  const ry = 0.24 // gently angled east-south-east toward the artLavaCube camera
  const baseY = 0.36
  const m = new T.Matrix4().compose(V(0, baseY, 0), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), V(1, 1, 1))
  const put = (mat, geo, opt = {}) => s.add(mat, geo.clone().applyMatrix4(m), opt)

  // 1. Inner glowing molten magma core (visible through all fissures & crater top!)
  put('lamp', block(1.52, 1.54, 1.52, 0.08), {smooth: 35, ...MAGMA_RED})
  put('lamp', block(1.38, 1.58, 1.38, 0.1).translate(0, 0.02, 0), {smooth: 40, ...MAGMA_AMBER})

  // 2. Interlocking cracked-basalt armor slabs wrapping all 4 vertical faces with jagged magma fissures!
  // Each face is composed of 5 offset chamfered basalt plates leaving crisp glowing magma veins between them.
  const facePlates = [
    // [u, v, w, h, d, rz, mat]
    [-0.44, 0.38, 0.72, 0.72, 0.19, 0.03, BASALT_DARK],
    [0.42, 0.34, 0.74, 0.66, 0.2, -0.025, BASALT_MID],
    [-0.4, 1.16, 0.76, 0.68, 0.19, -0.02, BASALT_MID],
    [0.44, 1.14, 0.72, 0.72, 0.2, 0.035, BASALT_DARK],
    [0.02, 0.76, 0.42, 0.38, 0.22, 0.12, BASALT_ASH],
  ]
  for (let side = 0; side < 4; side++) {
    const fm = m.clone().multiply(new T.Matrix4().makeRotationY((side * PI) / 2))
    for (const [u, v, w, h, d, rz, mat] of facePlates) {
      const g = block(w, h, d, 0.045).rotateZ(rz).translate(u, v, 0.78)
      s.add('stone', g.applyMatrix4(fm), {smooth: 18, ...mat})
    }
    // Glowing diagonal magma fissure veins peeking proudly through the cracks
    s.add('lamp', block(0.06, 1.32, 0.04, 0.01).rotateZ(0.24).translate(-0.04, 0.82, 0.79).applyMatrix4(fm), {smooth: 30, ...MAGMA_AMBER})
    s.add('lamp', block(1.28, 0.055, 0.04, 0.01).rotateZ(-0.14).translate(0.02, 0.76, 0.79).applyMatrix4(fm), {smooth: 30, ...MAGMA_CORE})
  }

  // 3. Heavy obsidian & brass corner buttresses + thermal copper conduit pipes anchoring the cube to the plinth
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * 0.86, cz = sz * 0.86
      // Stepped obsidian corner armor claw
      put('stone', block(0.24, 0.42, 0.24, 0.035).translate(cx, 0.22, cz), {smooth: 18, ...OBSIDIAN})
      put('brass', block(0.26, 0.06, 0.26, 0.012).translate(cx, 0.44, cz), {smooth: 30, ...BRASS})
      // Upper corner brass clamp bracket
      put('brass', block(0.22, 0.18, 0.22, 0.02).translate(cx * 0.96, 1.42, cz * 0.96), {smooth: 30, ...COPPER})
      // Curved copper thermal conduit running down from upper clamp into the basalt plinth
      put('brass', tube([
        [cx * 0.98, 1.38, cz * 0.98],
        [cx * 1.12, 1.18, cz * 1.12],
        [cx * 1.14, 0.35, cz * 1.14],
        [cx * 1.04, 0.02, cz * 1.04],
      ], 0.034, {n: 8}), {smooth: 45, ...COPPER})
      // Brass pressure gauge dial on the front-facing conduits
      if (sx > 0) {
        put('brass', turned([[0.085, 0], [0.085, 0.035], [0, 0.035]], 12).rotateZ(-PI / 2).translate(cx * 1.16, 0.84, cz * 1.14), {smooth: 45, ...BRASS})
        put('enamel', turned([[0.064, 0], [0.064, 0.015], [0, 0.015]], 12).rotateZ(-PI / 2).translate(cx * 1.18, 0.84, cz * 1.14), {smooth: 45, ...CREAM})
      }
    }
  }

  // 4. Luminous Volcanic Crater Top (y = 1.54..1.98 in cube-local coords, world y ~ 1.9..2.34)
  // Jagged dark basalt crater crown rim encircling the glowing magma pool
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2
    const rx = Math.cos(a) * 0.72, rz = Math.sin(a) * 0.72
    const h = 0.24 + 0.14 * ((i * 7) % 3) / 2
    put('stone', turned([[0.22, 0], [0.16, h * 0.7], [0.05, h], [0, h]], 6).rotateZ(Math.cos(a) * 0.18).rotateX(-Math.sin(a) * 0.18).translate(rx, 1.54, rz), {
      smooth: 16, ...(i % 2 ? BASALT_DARK : BASALT_MID),
    })
  }
  // Concentric glowing magma pool layers inside the crater
  put('lamp', turned([[0, 0], [0.68, 0], [0.68, 0.06], [0, 0.08]], 18).translate(0, 1.56, 0), {smooth: 45, ...MAGMA_RED})
  put('lamp', turned([[0, 0], [0.5, 0], [0.46, 0.1], [0, 0.14]], 16).translate(0, 1.6, 0), {smooth: 50, ...MAGMA_AMBER})
  put('lamp', ball(0.28, 2).scale(1.2, 0.55, 1.2).translate(0, 1.72, 0), {smooth: 55, ...MAGMA_CORE})
  // Bubbling magma domes & rising glowing ember sparks hovering above the crater!
  const sparks = [
    [-0.22, 1.98, 0.14, 0.055], [0.18, 2.12, -0.16, 0.048], [0.04, 2.34, 0.06, 0.042],
    [-0.14, 2.48, -0.12, 0.034], [0.28, 2.02, 0.22, 0.038], [-0.26, 2.24, -0.04, 0.036],
  ]
  sparks.forEach(([sx, sy, sz, r], idx) => {
    put('lamp', ball(r, 1).scale(1, 1.35, 1).translate(sx, sy, sz), {
      smooth: 40, ...(idx % 2 ? MAGMA_CORE : MAGMA_AMBER),
    })
  })
  // Glowing molten magma trickle cascading from the front-east fissure notch into the moat!
  put('lamp', tube([[0.82, 0.78, 0.04], [0.95, 0.44, 0.06], [1.14, 0.02, 0.08], [1.46, -0.32, 0.1]], 0.042, {n: 8}), {smooth: 45, ...MAGMA_AMBER})
  put('lamp', ball(0.14, 2).scale(1.4, 0.32, 1.2).translate(1.48, -0.32, 0.1), {smooth: 45, ...MAGMA_CORE})
}

function buildLecternPlaque(s) {
  // Standalone obsidian-and-brass expedition lectern plaque in front-left of the Lava Cube (x = 2.05, z = 1.48)
  const lx = 2.05, lz = 1.48, lyaw = 1.26 // faces cleanly toward artLavaCube viewer at [4.4, 1.62, 0.8]
  const m = new T.Matrix4().compose(V(lx, 0, lz), new T.Quaternion().setFromEuler(new T.Euler(0, lyaw, 0)), V(1, 1, 1))
  const put = (mat, geo, opt = {}) => s.add(mat, geo.clone().applyMatrix4(m), opt)

  // Tapered obsidian pedestal & brass collar
  put('stone', turned([[0.22, 0], [0.18, 0.14], [0.12, 0.92], [0.16, 0.98], [0, 0.98]], 8), {smooth: 20, ...OBSIDIAN})
  put('brass', ring(0.14, 0.018, {n: 12, m: 6}).rotateX(PI / 2).translate(0, 0.88, 0), {smooth: 45, ...BRASS})
  // Angled brass-framed dark plaque plate with generous margins
  const pm = m.clone().multiply(new T.Matrix4().makeTranslation(0, 1.04, 0.04)).multiply(new T.Matrix4().makeRotationX(-0.52))
  s.add('brass', block(0.86, 0.48, 0.05, 0.014).applyMatrix4(pm), {smooth: 35, ...BRASS})
  s.add('stone', block(0.78, 0.4, 0.055, 0.01).translate(0, 0, 0.008).applyMatrix4(pm), {smooth: 30, ...OBSIDIAN})
  // Crisp 3D procedural lettering: SECTOR XIII / LAVA CUBE
  for (const [word, y, h, mat] of [['SECTOR XIII', 0.09, 0.1, MAGMA_AMBER], ['LAVA CUBE', -0.085, 0.09, CREAM]]) {
    const {geo, wide} = lettering(word, h, 0.02, {thick: 0.24, thin: 0.13, gap: 0.13})
    const k = Math.min(1, 0.64 / Math.max(0.01, wide))
    s.add(mat.k ? 'lamp' : 'enamel', geo.scale(k, 1, 1).translate(0, y - h * 0.45, 0.038).applyMatrix4(pm), {...mat})
  }
}
