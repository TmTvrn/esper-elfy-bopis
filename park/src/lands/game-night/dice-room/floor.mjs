// Dark polished club floor with glowing neon curve inlays, scattered confetti, and foreground worn steel track threshold with bolts.
import {Set3, block, turned, tube, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'
import {BRASS, FLOOR_DARK, LAMP_WARM, NEON_CYAN, STEEL_WORN, WOOD_DARK} from './looks.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('floor')
  mainFloor(s)
  threshold(s)
  neonCurves(s)
  confetti(s)
  return {group: s.finish()}
}

function mainFloor(s) {
  // Large polished dark violet-slate club floor
  s.add('resin', block(14, 0.12, 16, 0.01), {at: [0, -0.06, -6.5], ...FLOOR_DARK})
  // Subtle tiled floor bevel lines in the foreground/midground
  for (let x = -4.5; x <= 4.5; x += 1.5) {
    s.add('stone', block(0.025, 0.008, 12, 0.002), {at: [x, 0.002, -7.5], a: '#1a1228', b: '#0c0816', c: '#2e2044', rough: 0.7})
  }
  for (let z = -2.8; z >= -11.8; z -= 1.5) {
    s.add('stone', block(10, 0.008, 0.025, 0.002), {at: [0, 0.002, z], a: '#1a1228', b: '#0c0816', c: '#2e2044', rough: 0.7})
  }
}

function threshold(s) {
  // Foreground worn steel & brass threshold plates with dual track grooves and bolts (z = -1.3..-2.25)
  s.add('wood', block(11, 0.04, 1.3, 0.01), {at: [0, -0.01, -1.3], ...WOOD_DARK})
  // Steel threshold plates with recessed track grooves
  for (const z of [-1.62, -1.96, -2.18]) {
    s.add('steel', block(11, 0.026, 0.16, 0.006), {at: [0, 0.006, z], ...STEEL_WORN, along: 'x'})
  }
  // Dark dirt-filled track grooves between steel strips
  for (const z of [-1.79, -2.07]) {
    s.add('stone', block(11, 0.018, 0.12, 0.002), {at: [0, -0.002, z], a: '#241b1c', b: '#100a0c', c: '#3a2e2e', rough: 0.9})
  }
  // Brass rivets/bolts along the front threshold plate
  for (let x = -3.4; x <= 3.4; x += 0.68) {
    s.add('brass', turned([[0.036, 0], [0.036, 0.014], [0.02, 0.02], [0, 0.022]], 8), {at: [x, 0.016, -2.18], smooth: 40, ...BRASS})
  }
}

function neonCurves(s) {
  // Glowing neon curves inlaid flush into the dark polished floor
  const curves = [
    [[-1.8, -4.4], [-1.35, -4.75], [-1.25, -5.2], {a: '#38f8ec', b: '#10949c', c: '#d8ffff', k: [1.5, 0, 0, 0]}],
    [[0.15, -4.15], [0.65, -4.25], [1.05, -4.05], {a: '#ffd848', b: '#b88212', c: '#fff8c0', k: [1.5, 0, 0, 0]}],
    [[-0.35, -4.75], [0.22, -4.95], [0.65, -4.75], {a: '#ff52b4', b: '#9a1868', c: '#ffc4e8', k: [1.5, 0, 0, 0]}],
    [[-0.1, -5.65], [0.35, -5.95], [0.8, -5.75], {a: '#38f8ec', b: '#10949c', c: '#d8ffff', k: [1.4, 0, 0, 0]}],
  ]
  for (const [a, b, c, look] of curves) {
    s.add('lamp', tube([[a[0], 0.01, a[1]], [b[0], 0.01, b[1]], [c[0], 0.01, c[1]]], 0.024, {n: 6}), {smooth: 45, ...look})
  }
}

function confetti(s) {
  // Colorful tiny stars & confetti pieces scattered across the polished floor
  const spots = [
    [-1.4, -3.5, '#ffd848'], [-0.8, -3.9, '#ff52b4'], [-0.2, -3.4, '#38f8ec'],
    [0.5, -3.6, '#ffd848'], [0.9, -4.4, '#c8ff4a'], [-1.1, -5.0, '#ff8a3c'],
    [-0.4, -5.4, '#38f8ec'], [0.3, -5.1, '#ff52b4'], [-1.7, -4.2, '#c8ff4a'],
    [1.1, -3.2, '#ff52b4'], [-0.5, -4.3, '#ffd848'], [0.1, -6.2, '#ffd848'],
  ]
  spots.forEach(([x, z, col], i) => {
    const g = i % 2 === 0
      ? star(0.055, 0.025, 0.012, 5).rotateX(PI / 2).rotateY(i * 0.9)
      : ball(0.032, 1).scale(1.3, 0.15, 0.9).rotateY(i * 1.1)
    s.add('enamel', g, {at: [x, 0.01, z], a: col, b: '#2a1838', c: '#ffffff', rough: 0.3})
  })
}
