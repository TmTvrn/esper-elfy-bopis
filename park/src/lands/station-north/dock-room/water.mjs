// Clear turquoise morning lake water with visible submerged river stones, glowing alien blue fish sprite, petals, and floating lantern buoys.
import {Set3, turned, tube, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sheet} from '../../../style/pbr/parts.mjs'
import {BRASS, BRIGHT_GOLD, FOAM_WHITE, LAMP_WARM, STONE_DARK, WATER_LAKE} from './looks.mjs'
import {hash, paperLantern, scatterPetals} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('water')
  lakeSurface(s)
  lakebedStones(s)
  blueSwimmer(s)
  waterPetals(s)
  buoys(s)
  return {group: s.finish()}
}

function lakeSurface(s) {
  // Expansive clear turquoise water plane covering the foreground & distant lake
  s.add('water', sheet((u, v) => [-6 + u * 62, 0.02, -4.1 + v * 46], 24, 20), {smooth: 60, ...WATER_LAKE})
  // Deep turquoise lakebed below water for rich underwater color contrast
  s.add('resin', sheet((u, v) => [-6 + u * 62, -0.52, -4.1 + v * 46], 8, 8), {
    a: '#0d566c', b: '#062c3e', c: '#288fa0', k: [0.6, 0, 0, 0], rough: 0.5,
  })
  // Shoreline foam ribbon along the quay wall
  s.add('stone', tube([[-2, 0.04, -3.92], [4, 0.04, -3.88], [10, 0.04, -3.92], [18, 0.04, -3.9], [26, 0.04, -3.92]], 0.075, {n: 6}), {smooth: 45, ...FOAM_WHITE})
}

function lakebedStones(s) {
  // Smooth submerged river stones visible through the clear turquoise foreground water
  const stones = [
    [4.4, -0.34, -0.2, 0.55, 0.24, 0.48],
    [5.2, -0.36, 0.45, 0.65, 0.26, 0.52],
    [6.1, -0.32, 0.1, 0.58, 0.25, 0.46],
    [6.9, -0.35, 0.72, 0.72, 0.28, 0.55],
    [5.6, -0.38, -0.95, 0.48, 0.22, 0.42],
    [3.8, -0.35, -1.55, 0.46, 0.22, 0.38],
    [7.8, -0.36, 0.25, 0.6, 0.25, 0.5],
    [4.8, -0.37, 1.15, 0.52, 0.24, 0.46],
  ]
  stones.forEach(([x, y, z, rx, ry, rz], i) => {
    s.add('stone', ball(1, 2).scale(rx, ry, rz).rotateY(hash(i) * PI), {
      at: [x, y, z], smooth: 55, a: '#3a7a78', b: '#183e44', c: '#6aa8a0', rough: 0.65,
    })
  })
}

function blueSwimmer(s) {
  // Small stylized alien blue glow-fin water sprite visible in the clear foreground water
  const fx = 4.25, fy = -0.14, fz = -0.85
  const yaw = 0.55
  s.add('enamel', ball(0.14, 2).scale(1.65, 0.72, 0.62).rotateY(yaw), {
    at: [fx, fy, fz], smooth: 55, a: '#1e7be8', b: '#0a3678', c: '#6cd4ff', rough: 0.18,
  })
  // Tail fin & dorsal crest
  s.add('enamel', ball(0.11, 1).scale(1.2, 0.85, 0.22).rotateY(yaw + 0.25), {
    at: [fx - 0.24 * cos(yaw), fy, fz + 0.24 * sin(yaw)], smooth: 45, a: '#3aa8ff', b: '#104e98', c: '#9ceeff',
  })
  s.add('lamp', ball(0.03, 1), {at: [fx + 0.16 * cos(yaw), fy + 0.03, fz - 0.16 * sin(yaw)], a: '#88f4ff', b: '#2288aa', c: '#ffffff', k: [1.3, 0, 0, 0]})
}

function waterPetals(s) {
  // Pink flower petals floating gently along the waterline & bow wake
  scatterPetals(s, [
    [3.2, -2.4, 0.075], [3.65, -2.0, 0.08], [4.1, -2.35, 0.07], [4.55, -1.85, 0.075],
    [3.85, -1.35, 0.085], [3.4, -1.65, 0.07], [4.8, -1.1, 0.07], [5.3, -0.75, 0.065],
    [3.1, -0.95, 0.08], [4.35, -0.45, 0.07], [5.95, -0.35, 0.065], [6.6, -0.05, 0.07],
  ], 0.032, 11)
}

function buoys(s) {
  // Floating golden-base lantern buoys out on the right side of the lake
  const spots = [
    [13.4, 0.02, 1.35, 0.92],
    [16.8, 0.02, -0.65, 0.78],
    [14.8, 0.02, -2.8, 0.65],
  ]
  for (const [x, y, z, sc] of spots) {
    s.add('brass', turned([
      [0.48 * sc, -0.04], [0.54 * sc, 0.05], [0.46 * sc, 0.14], [0.22 * sc, 0.22], [0, 0.24],
    ], 12), {at: [x, y, z], smooth: 45, ...BRASS})
    paperLantern(s, [x, y + 0.64 * sc, z], sc * 0.78)
  }
}
