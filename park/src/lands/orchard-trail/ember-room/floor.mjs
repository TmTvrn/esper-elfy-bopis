// Stone plaza floor: large rounded lava slabs with glowing orange joints near Ember Peak, cool dusty slate beyond.
import {Set3, block, turned, ball, warp} from '../../../style/pbr/kit.mjs'
import {pt, FACE_YAW} from './frame.mjs'

export const ready = true

export function build() {
  const s = new Set3('floor')

  // Deep glowing lava under-bed near the volcano foot so cracks between slabs glow warm orange
  s.add('lamp', turned([[2.3, -0.02], [2.3, 0.008], [0, 0.008]], 16), {
    at: pt(-0.35, 0, 4.1),
    a: '#ff7b24',
    k: [1.3],
  })

  // Cool dark plaza sub-floor extending across the whole covered plaza
  s.add('stone', block(18, 0.16, 18, 0.02), {
    at: pt(0, -0.09, 6.5),
    turn: [0, FACE_YAW, 0],
    a: '#2b283b',
    b: '#1a1826',
    c: '#38344d',
    wear: 0.2,
  })

  // Rounded basalt paving slabs laid around the volcano & plaza
  const slabs = [
    [-1.45, 2.75, 0.72, 0.56, 0.12, '#352b3e'],
    [-0.65, 2.55, 0.76, 0.58, -0.08, '#382d40'],
    [0.18, 2.50, 0.78, 0.60, 0.05, '#33293c'],
    [1.05, 2.65, 0.80, 0.58, -0.14, '#352c3f'],
    [1.85, 2.75, 0.76, 0.60, 0.10, '#362f42'],
    [-1.80, 3.45, 0.74, 0.62, -0.10, '#352c40'],
    [-1.02, 3.25, 0.70, 0.56, 0.16, '#302638'],
    [-1.55, 4.15, 0.78, 0.62, 0.06, '#362d42'],
    [1.45, 3.45, 0.76, 0.62, -0.08, '#383145'],
    [2.20, 3.55, 0.78, 0.64, 0.12, '#393247'],
    [-0.95, 1.85, 0.82, 0.62, 0.08, '#3b354a'],
    [-0.08, 1.80, 0.84, 0.62, -0.06, '#3b354a'],
    [0.82, 1.88, 0.84, 0.62, 0.11, '#3a3449'],
    [1.68, 2.00, 0.82, 0.64, -0.05, '#3b354a'],
    [-2.55, 4.85, 1.15, 0.95, 0.04, '#36364d'],
    [-1.35, 5.45, 1.25, 1.00, -0.06, '#34344a'],
    [1.95, 5.20, 1.20, 0.95, 0.08, '#34344a'],
    [-2.80, 6.40, 1.50, 1.25, -0.05, '#303045'],
    [-0.90, 6.90, 1.65, 1.30, 0.03, '#303045'],
    [1.20, 6.80, 1.65, 1.30, -0.04, '#303045'],
    [3.10, 6.40, 1.50, 1.25, 0.06, '#303045'],
  ]
  for (const [r, d, w, l, rot, col] of slabs) {
    s.add('stone', block(w, 0.075, l, 0.028), {
      at: pt(r, 0.012, d),
      turn: [0, FACE_YAW + rot, 0],
      a: col,
      b: '#1d1929',
      c: '#483f59',
      wear: 0.25,
    })
  }

  // Glowing lava puddles & hairline crack veins right at the mountain foot
  const veins = [
    [-1.20, 2.95, 0.55, 0.055, 0.38],
    [-0.88, 3.45, 0.62, 0.065, -0.25],
    [-1.42, 3.78, 0.52, 0.050, 0.18],
    [-0.25, 2.85, 0.45, 0.048, -0.42],
  ]
  for (const [r, d, len, wid, rot] of veins) {
    s.add('lamp', block(len, 0.018, wid, 0.004), {
      at: pt(r, 0.046, d),
      turn: [0, FACE_YAW + rot, 0],
      a: '#ff8a2b',
      k: [1.5],
    })
  }

  // Mossy rock cushions near the foot of the volcano & left archway
  const mossSpots = [
    [-1.38, 0.06, 3.55, 0.24],
    [-0.08, 0.06, 3.28, 0.20],
    [0.08, 0.06, 3.15, 0.16],
    [-1.45, 0.06, 2.25, 0.22],
  ]
  for (const [r, y, d, rad] of mossSpots) {
    const g = warp(ball(rad, 1), (x, y, z) => [x * 1.18, y * 0.42, z])
    s.add('moss', g, {at: pt(r, y, d), a: '#4f7a38', b: '#325224', smooth: 32})
  }

  return {group: s.finish(), tick: () => {}}
}
