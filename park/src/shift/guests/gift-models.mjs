// The thirteen little things as models, about hand high, standing on y = 0 with the front along +z. buildGift(id)
// returns a fresh group of shared geometry and material: place it, scale it, drop it. Nothing needs freeing.
import * as T from 'three'
import {builder, solid, lit, glass, mix} from '../../core/prop-kit.mjs'

const INK = '#231a3c',
  GOLD = '#f2bb4c',
  CREAM = '#fff1cc',
  GLASS = '#cdeaff'
// the park's shared paint moves people; these are things
const paint = solid.clone()
paint.onBeforeCompile = () => {}
paint.customProgramCacheKey = () => 'gift'
const PAINT = {solid: paint, glow: lit, glass}

const MODELS = {
  pocket_sun(b) {
    b.lathe([[0.02, 0], [0.075, 0.005], [0.075, 0.03], [0.055, 0.04]], 0, 0, 0, {n: 14, c: '#7a4a86'})
    b.ball(0.055, 0, 0.125, 0, {n: 12, glow: true, c: '#ffd34d'})
    b.ball(0.085, 0, 0.125, 0, {n: 14, glass: true, c: '#ffe9a8'})
    b.around(8, () => b.cyl(0.008, 0.035, 0, 0.125, 0.068, {r2: 0.001, rx: Math.PI / 2, n: 5, glow: true, c: '#ff9a3c'}))
    b.cyl(0.028, 0.022, 0, 0.215, 0, {c: GOLD, n: 10})
    for (const s of [-1, 1]) b.ball(0.008, s * 0.02, 0.132, -0.054, {glow: true, c: INK})
  },
  third_pebble(b) {
    b.ball(0.09, 0, 0.062, 0, {s: [1.15, 0.75, 0.95], detail: 0, c: ['#5d6a86', '#9aa8c4']})
    for (const [x, y, r] of [[-0.04, 0.078, 0.022], [0.04, 0.078, 0.022], [0, 0.114, 0.018]]) {
      b.ball(r, x, y, -0.072 + (y > 0.1 ? 0.02 : 0), {n: 10, c: '#fffdf4'})
      b.ball(r * 0.5, x, y, -0.072 - r * 0.75 + (y > 0.1 ? 0.02 : 0), {n: 8, c: INK})
    }
    b.ball(0.025, 0.06, 0.02, -0.06, {detail: 0, c: '#7ad66a'})
  },
  tide_globe(b) {
    b.cyl(0.08, 0.045, 0, 0.022, 0, {r2: 0.065, n: 14, c: '#2f8a8f'})
    b.ring(0.067, 0.008, 0, 0.047, 0, {rx: Math.PI / 2, c: GOLD})
    b.lathe([[0.001, 0.055], [0.066, 0.075], [0.07, 0.09], [0.001, 0.095]], 0, 0, 0, {n: 16, c: '#3fb6e8'})
    b.ball(0.022, 0.02, 0.108, 0, {s: [1.5, 0.8, 0.8], n: 10, c: '#ff8a6a'})
    b.tri([0.05, 0.108, 0], [0.07, 0.128, 0], [0.07, 0.092, 0], {c: '#ff8a6a'})
    b.ball(0.012, -0.03, 0.105, 0.01, {c: CREAM})
    b.ball(0.088, 0, 0.125, 0, {n: 16, glass: true, c: GLASS})
  },
  spring_hopper(b) {
    const coil = []
    for (let i = 0; i <= 40; i++) coil.push([0.045 * Math.cos(i * 0.95), 0.012 + i * 0.002, 0.045 * Math.sin(i * 0.95)])
    b.bar(coil, 0.008, {n: 5, seg: 80, c: '#c9d4ea'})
    b.ball(0.07, 0, 0.15, 0, {s: [1, 0.85, 1], n: 14, c: ['#3f9e54', '#8be06a']})
    for (const s of [-1, 1]) {
      b.ball(0.028, s * 0.034, 0.2, -0.035, {n: 10, c: '#fffdf4'})
      b.ball(0.013, s * 0.034, 0.202, -0.062, {n: 8, c: INK})
      b.ball(0.022, s * 0.05, 0.012, -0.03, {s: [1, 0.55, 1.4], c: '#d9632f'})
    }
    b.ring(0.028, 0.007, 0, 0.15, 0.085, {ry: Math.PI / 2, c: GOLD})
    b.cyl(0.006, 0.03, 0, 0.15, 0.066, {rx: Math.PI / 2, c: GOLD})
  },
  kite_fish(b) {
    b.cyl(0.05, 0.016, 0, 0.008, 0, {n: 12, c: '#5a3d6e'})
    b.cyl(0.004, 0.14, 0, 0.08, 0, {n: 5, c: GOLD})
    const nose = [0.11, 0.18, 0],
      top = [0.0, 0.25, 0],
      low = [0.0, 0.11, 0],
      tail = [-0.075, 0.175, 0]
    for (const [z, a, c] of [[-0.028, '#ff77a8', '#ffd94a'], [0.028, '#5fe0e8', '#ff9a5c']]) {
      const mid = [0.015, 0.18, z]
      b.tri(nose, top, mid, {c: a})
      b.tri(nose, mid, low, {c})
      b.tri(top, tail, mid, {c})
      b.tri(mid, tail, low, {c: a})
      b.ball(0.011, 0.066, 0.19, z * 0.75, {c: INK})
    }
    b.tri(tail, [-0.13, 0.23, 0], [-0.11, 0.17, 0], {c: '#fff8e8'})
    b.tri(tail, [-0.11, 0.17, 0], [-0.13, 0.12, 0], {c: '#fff8e8'})
  },
  teacup_cactus(b) {
    b.cyl(0.085, 0.012, 0, 0.006, 0, {n: 16, c: CREAM})
    b.lathe([[0.04, 0.012], [0.062, 0.04], [0.072, 0.095], [0.062, 0.095], [0.001, 0.08]], 0, 0, 0, {n: 16, c: '#e2587f'})
    b.ring(0.072, 0.005, 0, 0.095, 0, {rx: Math.PI / 2, c: GOLD})
    b.ring(0.028, 0.008, 0.083, 0.057, 0, {c: '#e2587f'})
    b.ball(0.045, 0, 0.13, 0, {s: [1, 1.25, 1], n: 10, c: ['#2f8f5c', '#7ad66a']})
    b.ball(0.022, 0.042, 0.155, 0, {s: [0.8, 1.2, 0.8], n: 8, c: '#7ad66a'})
    b.ball(0.015, 0, 0.19, 0, {detail: 0, c: '#ffd94a'})
    for (const s of [-1, 1]) b.ball(0.006, s * 0.016, 0.14, -0.044, {c: INK})
    for (let i = 0; i < 7; i++)
      b.cyl(0.002, 0.022, 0.044 * Math.cos(i * 2.4), 0.1 + i * 0.01, 0.044 * Math.sin(i * 2.4), {
        rz: Math.PI / 2,
        ry: -i * 2.4,
        n: 3,
        c: CREAM,
      })
  },
  storm_bottle(b) {
    b.lathe(
      [[0.001, 0.004], [0.062, 0.01], [0.072, 0.09], [0.055, 0.15], [0.025, 0.17], [0.025, 0.2]],
      0,
      0,
      0,
      {n: 14, glass: true, c: GLASS},
    )
    b.cyl(0.03, 0.035, 0, 0.215, 0, {r2: 0.034, n: 10, c: '#b98a52'})
    for (const [x, y, z, r] of [[-0.022, 0.105, 0, 0.028], [0.012, 0.118, 0.008, 0.034], [0.036, 0.102, -0.008, 0.022]])
      b.ball(r, x, y, z, {n: 9, c: '#8a86b8'})
    b.slab(
      [[0.006, 0.09], [-0.022, 0.052], [-0.004, 0.056], [-0.016, 0.02], [0.024, 0.066], [0.006, 0.062], [0.022, 0.09]],
      0.008,
      0,
      0,
      0,
      {glow: true, c: '#ffe45c'},
    )
    for (const x of [-0.035, 0.035]) b.ball(0.006, x, 0.05, 0, {s: [1, 1.8, 1], glow: true, c: '#7fd8ff'})
    b.ring(0.028, 0.006, 0, 0.17, 0, {rx: Math.PI / 2, c: '#ff77a8'})
  },
  best_bay(b) {
    b.box(0.11, 0.045, 0.08, 0, 0.022, 0, {c: '#4a2c68', bevel: 0.006})
    b.box(0.07, 0.022, 0.004, 0, 0.022, -0.042, {c: GOLD})
    b.at(0, 0.045, 0, 0, () => {
      b.cyl(0.012, 0.045, 0.004, 0.022, 0, {rz: -0.12, c: GOLD})
      b.lathe(
        [[0.01, 0.04], [0.05, 0.075], [0.062, 0.14], [0.05, 0.14], [0.001, 0.09]],
        0.008,
        0,
        0,
        {n: 14, rz: -0.12, c: ['#c98a2a', '#ffe08a']},
      )
      for (const s of [-1, 1]) b.ring(0.028, 0.007, 0.012 + s * 0.064, 0.105, 0, {c: GOLD})
      b.ball(0.02, 0.022, 0.172, 0, {gem: true, glow: true, c: '#7ff0ff'})
    })
  },
  shell_horn(b) {
    // one tube that winds in and narrows to a point, with a flared pink mouth
    const spiral = []
    for (let i = 0; i <= 36; i++) {
      const t = i / 36,
        a = t * Math.PI * 3.6,
        R = 0.072 * (1 - t) + 0.006
      spiral.push([0.015 - R * Math.cos(a), 0.092 + R * Math.sin(a), 0.035 * t])
    }
    const thick = t => 0.04 * (1 - t) ** 0.9 + 0.006
    b.bar(spiral, thick, {n: 10, seg: 70, c: ['#ff8f7a', '#ffd0ae']})
    for (let i = 4; i < 30; i += 4) {
      const [x, y, z] = spiral[i]
      b.ball(thick(i / 36) * 0.34, x, y, z - thick(i / 36), {n: 8, c: '#c2486a'})
    }
    const [x, y, z] = spiral[0]
    b.cyl(0.04, 0.05, x, y - 0.022, z, {r2: 0.052, n: 14, open: true, c: '#ffc0a8'})
    b.ring(0.052, 0.008, x, y - 0.048, z, {rx: Math.PI / 2, c: CREAM})
    b.cyl(0.038, 0.004, x, y - 0.03, z, {n: 14, c: '#96405c'})
    b.cyl(0.075, 0.016, 0, 0.008, 0, {n: 16, c: '#3d7f55'})
  },
  cart_cozy(b) {
    b.cyl(0.032, 0.24, 0, 0.034, 0, {rz: Math.PI / 2, n: 10, c: '#8d9ab8'})
    for (let i = 0; i < 9; i++)
      b.ring(0.037, 0.012, -0.07 + i * 0.0175, 0.034, 0, {ry: Math.PI / 2, m: 6, n: 14, c: ['#e2587f', '#ffd650', '#5fd8c8'][i % 3]})
    b.ball(0.028, 0.1, 0.085, 0, {detail: 1, c: CREAM})
    b.bar([[0.075, 0.066, 0], [0.09, 0.085, 0], [0.1, 0.085, 0]], 0.004, {c: CREAM})
  },
  fast_top(b) {
    b.lathe(
      [[0.001, 0.005], [0.02, 0.03], [0.085, 0.085], [0.07, 0.11], [0.02, 0.125], [0.012, 0.175], [0.001, 0.182]],
      0,
      0.01,
      0,
      {n: 16, rz: 0.16, c: '#ff8a32'},
    )
    b.ring(0.083, 0.008, -0.014, 0.093, 0, {rx: Math.PI / 2, ry: 0.16, n: 24, c: '#35c2b4'})
    b.ring(0.11, 0.003, 0, 0.012, 0, {rx: Math.PI / 2, arc: 4.4, glow: true, c: '#fff2a8'})
    for (const s of [-1, 1]) {
      b.ball(0.015, -0.01 + s * 0.026, 0.112, -0.052, {n: 8, c: CREAM})
      b.ball(0.008, -0.01 + s * 0.026, 0.113, -0.066, {n: 8, c: INK})
    }
  },
  nothing_key(b) {
    b.box(0.1, 0.025, 0.07, 0, 0.012, 0, {c: '#5a3d6e', bevel: 0.006})
    b.ring(0.042, 0.011, 0, 0.19, 0, {m: 7, n: 20, c: GOLD})
    b.ball(0.014, 0, 0.19, 0, {gem: true, glow: true, c: '#8ff7ff'})
    b.cyl(0.011, 0.125, 0, 0.087, 0, {c: GOLD})
    b.box(0.035, 0.016, 0.012, 0.024, 0.045, 0, {c: GOLD})
    b.box(0.026, 0.016, 0.012, 0.02, 0.077, 0, {c: GOLD})
    for (const y of [0.128, 0.142]) b.ring(0.014, 0.005, 0, y, 0, {rx: Math.PI / 2, c: mix(GOLD, '#8a4a20', 0.4)})
  },
  jelly_lamp(b) {
    b.cyl(0.07, 0.022, 0, 0.011, 0, {n: 14, c: '#3f3a72'})
    b.ball(0.072, 0, 0.14, 0, {s: [1, 0.82, 1], n: 14, glass: true, c: '#e6c4ff'})
    b.ball(0.042, 0, 0.138, 0, {s: [1, 0.8, 1], n: 10, glow: true, c: '#ff9ee8'})
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257
      b.bar(
        [
          [0.045 * Math.cos(a), 0.1, 0.045 * Math.sin(a)],
          [0.025 * Math.cos(a + 0.6), 0.06, 0.025 * Math.sin(a + 0.6)],
          [0.05 * Math.cos(a), 0.022, 0.05 * Math.sin(a)],
        ],
        0.007,
        {n: 5, glow: true, c: '#c9a0ff'},
      )
    }
    for (const s of [-1, 1]) b.ball(0.009, s * 0.018, 0.148, -0.043, {glow: true, c: INK})
  },
}

const made = new Map()
export function buildGift(id) {
  let geo = made.get(id)
  if (!geo) {
    const b = builder()
    ;(MODELS[id] || MODELS.third_pebble)(b)
    made.set(id, (geo = b.done(false)))
  }
  const g = new T.Group()
  for (const k of ['solid', 'glow', 'glass'])
    if (geo[k]) {
      const m = new T.Mesh(geo[k], PAINT[k])
      m.userData.shared = true
      g.add(m)
    }
  g.name = id
  return g
}
