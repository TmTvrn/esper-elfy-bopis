// Distant scenic vista: left terraced waterfall wall, Wonder Wheel Ferris wheel, right tower pylon, golden shell stage, mountains and ringed planet.
import {Set3, T, V, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sheet} from '../../../style/pbr/parts.mjs'
import {BRASS, BRIGHT_GOLD, ENAMEL_NAVY, FOAM_WHITE, LAMP_SOFT, LAMP_WARM, LEAF_GREEN, OLD_GOLD, PETAL_PINK, SAIL_PURPLE, STONE_DARK, STONE_QUAY, WATER_LAKE} from './looks.mjs'
import {flowerCluster} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('backdrop')
  leftTerraceWaterfall(s)
  wonderWheel(s)
  rightTowerPylon(s)
  shellStage(s)
  distantMountains(s)
  ringedPlanet(s)
  return {group: s.finish()}
}

function leftTerraceWaterfall(s) {
  // Warm sunlit terraced stone wall on the left behind the quay with arched alcove, lush flowers and cascading waterfall
  s.add('stone', block(15, 8.2, 1.4, 0.08), {at: [1.2, 3.9, -13.2], ...STONE_QUAY})
  s.add('stone', block(15, 0.48, 1.9, 0.05), {at: [1.2, 2.85, -12.7], ...STONE_QUAY})
  s.add('stone', block(15, 0.48, 1.9, 0.05), {at: [1.2, 5.55, -12.7], ...STONE_QUAY})
  // Arched alcove pillars & warm recessed glow on upper left wall
  for (const ax of [-2.4, -0.4, 1.6]) {
    s.add('stone', block(0.55, 2.5, 0.65, 0.04), {at: [ax, 4.15, -12.3], ...STONE_DARK})
  }
  // Warm glowing terrace lanterns
  for (const [x, y] of [[-1.6, 3.6], [-0.4, 6.0], [1.2, 3.6], [-2.2, 6.1]]) {
    s.add('lamp', block(0.32, 0.46, 0.24, 0.04), {at: [x, y, -12.1], ...LAMP_WARM})
  }
  // Cascading bright turquoise waterfall pouring down right behind the dock worker
  s.add('water', sheet((u, v) => [-0.2 + u * 2.2, 0.45 + v * 2.5, -12.0 + 0.42 * sin(v * PI * 0.5)], 10, 10), {
    smooth: 55, a: '#52e2e8', b: '#1688a8', c: '#ffffff', k: [0.78, 0, 0, 0], rough: 0.14,
  })
  // White foam streaks & misty plunge pool at waterfall base
  s.add('stone', ball(1.25, 2).scale(1.25, 0.36, 0.72), {at: [0.9, 0.65, -11.75], smooth: 50, ...FOAM_WHITE})
  for (const fx of [0.2, 0.9, 1.6]) {
    s.add('stone', tube([[fx, 2.9, -12.0], [fx + 0.08, 1.7, -11.65], [fx, 0.6, -11.6]], 0.075, {n: 5}), {smooth: 40, ...FOAM_WHITE})
  }
  // Upper waterfall cascade
  s.add('water', sheet((u, v) => [-1.8 + u * 1.4, 5.6 + v * 2.8, -12.2 + 0.25 * sin(v * PI * 0.5)], 6, 8), {
    smooth: 55, a: '#52e2e8', b: '#1688a8', c: '#ffffff', k: [0.78, 0, 0, 0], rough: 0.14,
  })
  // Abundant pink & green alien foliage draping over every ledge
  const bushes = [
    [-2.4, 3.15, -11.9, 0.9], [-1.1, 3.15, -11.8, 0.85], [2.4, 3.1, -11.9, 0.85],
    [-1.4, 5.8, -12.0, 0.85], [0.4, 5.8, -12.0, 0.8], [2.1, 5.8, -12.0, 0.75],
    [-0.5, 0.95, -11.5, 0.75], [2.3, 0.95, -11.5, 0.78], [3.6, 0.95, -11.5, 0.72],
  ]
  bushes.forEach(([x, y, z, r], i) => flowerCluster(s, [x, y, z], r, i + 3))
}

function wonderWheel(s) {
  // Iconic Wonder Wheel Ferris wheel positioned on the right background (u ~ 0.84)
  const cx = 29.5, cy = 8.8, cz = -4.2, R = 6.4
  const m = new T.Matrix4().compose(V(cx, cy, cz), new T.Quaternion().setFromEuler(new T.Euler(0, -0.88, 0)), V(1, 1, 1))
  const put = (mat, geo, opt = {}) => s.add(mat, geo.clone().applyMatrix4(m), opt)

  put('cloth', ring(R, 0.22, {n: 32, m: 8}), {smooth: 45, ...SAIL_PURPLE})
  put('brass', ring(R * 0.88, 0.14, {n: 32, m: 8}), {smooth: 45, ...BRIGHT_GOLD})
  put('brass', ring(R * 0.16, 0.16, {n: 16, m: 8}), {smooth: 45, ...BRIGHT_GOLD})
  put('lamp', ball(R * 0.14, 2), {...LAMP_WARM})

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU
    const c = cos(a), sn = sin(a)
    put('brass', tube([[0, 0, 0], [R * c, R * sn, 0]], 0.07, {n: 5, straight: true}), {smooth: 35, ...OLD_GOLD})
    put('lamp', ball(0.36, 1).translate((R + 0.28) * c, (R + 0.28) * sn, 0), {...LAMP_SOFT})
  }
  for (const sgn of [-1, 1]) {
    put('stone', tube([[0, 0, 0], [sgn * 3.8, -cy - 0.5, 0.6]], 0.36, {n: 6, straight: true}), {smooth: 30, ...STONE_DARK})
  }
}

function rightTowerPylon(s) {
  // Tall vertical dark-purple & brass landmark pylon framing the right side in front of Wonder Wheel (u ~ 0.86)
  const px = 25.0, pz = -1.2
  s.add('enamel', turned([
    [0.68, 0], [0.64, 4.8], [0.56, 9.6], [0.92, 13.8], [1.14, 16.5],
  ], 10), {at: [px, 0, pz], smooth: 40, a: '#3d305c', b: '#1c1430', c: '#6b5496', rough: 0.45})
  s.add('brass', turned([[0.74, 5.4], [0.8, 5.7], [0.74, 6.0]], 12), {at: [px, 0, pz], smooth: 45, ...BRIGHT_GOLD})
  s.add('lamp', turned([[0.7, 6.0], [0.7, 6.45]], 12), {at: [px, 0, pz], ...LAMP_WARM})
  for (const side of [-1, 1]) {
    s.add('paintedWood', tube([
      [px + side * 0.68, 5.7, pz], [px + side * 1.1, 6.05, pz], [px + side * 1.0, 6.75, pz],
    ], 0.13, {n: 6}), {smooth: 45, a: '#247e88', b: '#10444c', c: '#54b8be'})
  }
}

function shellStage(s) {
  // Golden scalloped amphitheater stage clearly visible on the far right shore (u ~ 0.91, v ~ 0.43)
  const sx = 26.8, sy = 0.18, sz = 0.95
  const m = new T.Matrix4().compose(V(sx, sy, sz), new T.Quaternion().setFromEuler(new T.Euler(0, -1.05, 0)), V(1, 1, 1))
  const put = (mat, geo, opt = {}) => s.add(mat, geo.clone().applyMatrix4(m), opt)

  put('stone', block(6.2, 0.8, 3.0, 0.1), {at: [0, 0.4, 0], ...STONE_QUAY})
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.31
    const pts = [
      [0, 0.7, -0.75],
      [sin(a) * 1.65, 2.35 + cos(a) * 1.35, -0.15],
      [sin(a) * 3.15, 1.55 + cos(a) * 2.45, 0.55],
    ]
    put('stone', tube(pts, t => 0.34 + 0.18 * sin(t * PI), {n: 6}), {smooth: 45, a: '#f0c48e', b: '#9c683e', c: '#fff4d8', rough: 0.44})
  }
  put('lamp', ball(1.4, 2).scale(1.35, 0.68, 0.48).translate(0, 1.4, 0.15), {...LAMP_SOFT})
}

function distantMountains(s) {
  // Soft sunlit distant mountain peaks behind the Wonder Wheel and far-right cliff edge
  const peaks = [
    [13, -0.5, -26, 9.0, 12.5, 7.0, '#6c98aa', '#385e74', '#e4f0f8'],
    [25, -0.5, -24, 10.5, 14.2, 8.0, '#78a0b2', '#3c6074', '#fff2e4'],
    [40, -0.5, -12, 12.0, 15.5, 8.5, '#7e9cb0', '#446078', '#eee2d8'],
    [44, -0.5, 8.0, 11.5, 17.0, 9.0, '#889aa8', '#4a5c70', '#f0d8c4'],
  ]
  peaks.forEach(([x, y, z, rx, ry, rz, a, b, c]) => {
    s.add('stone', turned([[rx, 0], [rx * 0.68, ry * 0.45], [rx * 0.26, ry * 0.82], [0, ry]], 7), {
      at: [x, y, z], smooth: 25, a, b, c, rough: 0.78,
    })
  })
  // Distant turquoise waterfall ribbon down the sunlit center peak
  s.add('water', sheet((u, v) => [21.5 + u * 1.1, 0.4 + v * 9.2, -16.8], 4, 8), {
    smooth: 45, a: '#5ae4ec', b: '#1884a4', c: '#ffffff', k: [0.8, 0, 0, 0], rough: 0.14,
  })
}

function ringedPlanet(s) {
  // Pale alien ringed gas giant high in the morning sky (top-center-left)
  const px = 13.5, py = 16.2, pz = -20.5
  s.add('stone', ball(3.1, 2), {at: [px, py, pz], smooth: 60, a: '#b8d8f6', b: '#78a8dc', c: '#eef6ff', rough: 0.9})
  s.add('stone', ring(5.2, 0.62, {n: 28, m: 6}).scale(1, 1, 0.12).rotateX(1.18).rotateZ(0.42), {
    at: [px, py, pz], smooth: 50, a: '#d8ecff', b: '#94c0ec', c: '#ffffff', rough: 0.85,
  })
}
