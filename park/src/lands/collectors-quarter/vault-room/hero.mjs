// Zippermaw, the star of the vault: one eye, one roar, and arms thrown up because he loves being looked at.
import {Set3, turned, tube, block, hull, warp, slab, T, PI, TAU} from '../../../style/pbr/kit.mjs'
import {orb, limb, fuse, carve, sculpt} from '../../../style/pbr/sculpt.mjs'
import {CAST, STEEL, BRASS, OLD_BRASS} from './looks.mjs'
import {stand} from './gallery.mjs'
import {STAR, stage, sides, bean, horn, cap, hit, print, cuff, eye, loop, oval, ribbed, pointing} from './cast.mjs'
import {spark} from './parts.mjs'
export const ready = true
const RED = '#bc1410',
  BODY = '#121b26',
  FANG = CAST.fang,
  CREAM = '#f3d9a6',
  DEEP = '#d0243a'

const above = f => (x, y, z) => Math.max(f(x, y, z), -y + 0.004), // cut level where it stands
  pair = fn => [-1, 1].forEach(fn)
const trunk = above(fuse(0.12, orb([0, 0.5, 0], [0.5, 0.44, 0.38]), orb([0, 0.82, -0.02], [0.41, 0.34, 0.31]), limb([-0.3, 0.36, 0.0], [-0.42, 0.14, 0.02], 0.165, 0.16), limb([0.3, 0.36, 0.0], [0.42, 0.14, 0.02], 0.165, 0.16), orb([-0.45, 0.1, 0.1], [0.225, 0.15, 0.24]), orb([0.45, 0.1, 0.1], [0.225, 0.15, 0.24]))),
  skull = fuse(0.16, orb([0, 1.2, 0.06], [0.59, 0.4, 0.46]), orb([0.02, 1.54, 0.08], [0.4, 0.31, 0.38])),
  MOUTH = [0.02, 1.16],
  WIDE = [0.43, 0.245],
  head = carve(0.04, skull, orb([MOUTH[0], MOUTH[1], 0.52], [0.43, 0.25, 0.4]))
const star = (n, r0, r1, turn = 0) => Array.from({length: 2 * n}, (_, i) => {
  const a = ((i + turn) / (2 * n)) * TAU,
    r = i % 2 ? r0 : r1
  return [r * Math.sin(a), r * Math.cos(a)]
})
/** Zippermaw, 1.86 to his skull. */
export function zippermaw(put, q = 1, {gaze = [-0.12, -0.3], iris, look = 0} = {}) {
  const c = 0.05 * q ** 0.75,
    fine = q < 1.6
  // body of dark rubber, zigzag masks on it
  put('matte', sculpt(trunk, {lo: [-0.76, -0.1, -0.48], hi: [0.76, 1.24, 0.46], cell: c}), BODY)
  // the sun on his belly, and the furnace in it
  const y = 0.58
  put('gloss', print(trunk, star(12, 0.23, 0.435, 0), {from: [0, y, 1], up: 0.01, cell: 0.075 * q}), RED)
  put('gloss', print(trunk, star(12, 0.205, 0.375, 0), {from: [0, y, 1], up: 0.021, cell: 0.075 * q}), '#f08a1c')
  const z = hit(trunk, [0, y, 1], [0, 0, -1]).at[2]
  put('gloss', turned([[0.23, -0.05], [0.235, 0.02], [0.225, 0.04], [0.205, 0.045], [0.195, 0.03]], sides(26, q)).rotateX(PI / 2), RED, {at: [0, y, z]})
  put('lamp', turned([[0.2, 0], [0.192, 0.05], [0.165, 0.098], [0.12, 0.135], [0.06, 0.158], [0, 0.165]], sides(24, q)).rotateX(PI / 2), {a: '#c83400', c: '#ffa41a', k: [1.2, 0, 0, 1], smooth: 60, stuck: true}, {at: [0, y, z]})
  pair(e => {
    // zigzag flank, laid around the hip
    if (fine) {
      const zig = [[-0.2, 0.16], [-0.07, 0.1], [-0.05, 0.2], [0.06, 0.09], [0.11, 0.17], [0.2, 0.02], [0.12, -0.02], [0.2, -0.12], [0.07, -0.11], [0.05, -0.21], [-0.05, -0.13], [-0.2, -0.2]].map(([a, b]) => [e * a * -1, b])
      if (e < 0) zig.reverse()
      put('gloss', print(trunk, zig.reverse(), {from: [e * 1, 0.52, 0.14], yaw: e * 1.32, up: 0.009, cell: 0.08}), '#a81a1e')
    }
    // ribbed arms thrown up, a cuff with teeth, a mitt with three claws
    const S = [e * 0.33, 0.86, -0.02],
      W = [e * 0.82, 1.24, 0.1],
      H = [e * 0.89, 1.39, 0.13]
    put('matte', tube([S, [e * 0.55, 0.98, 0.02], [e * 0.72, 1.13, 0.06], W], fine ? ribbed(0.14, 0.112, 7, 0.02) : 0.125, {n: sides(12, q), steps: fine ? 28 : 5}), BODY)
    put('gloss', cuff([e * 0.735, 1.145, 0.065], W, 0.122, 0.14, {teeth: 7, deep: 0.06, r2: 0.13, up: 0.012}), RED)
    if (fine) put('gloss', cuff(W, [e * 0.735, 1.145, 0.065], 0.13, 0.05, {teeth: 7, deep: 0.03, up: 0.018}), CREAM)
    const mitt = fuse(0.05, orb(H, [0.15, 0.145, 0.115]), limb(W, H, 0.12, 0.11), limb(H, [e * 0.72, 1.47, 0.17], 0.05, 0.05), ...[-1, 0, 1].map(i => limb(H, [H[0] + e * (0.055 + 0.02 * i) + i * 0.085, H[1] + 0.12 - Math.abs(i) * 0.02, H[2] + 0.03], 0.06, 0.055)))
    put('matte', sculpt(mitt, {lo: [H[0] - 0.29, H[1] - 0.3, H[2] - 0.19], hi: [H[0] + 0.29, H[1] + 0.25, H[2] + 0.2], cell: c * 0.86}), BODY)
    for (const i of [-1, 0, 1]) {
      const a = [H[0] + e * (0.055 + 0.02 * i) + i * 0.085, H[1] + 0.12 - Math.abs(i) * 0.02, H[2] + 0.04]
      put('gloss', bean(a, [a[0] + e * 0.012 + i * 0.03, a[1] + 0.066, a[2] + 0.04], 0.056, 0.04, sides(9, q), q > 1.6 ? 2 : 3), FANG)
    }
    put('gloss', bean([e * 0.73, 1.47, 0.18], [e * 0.68, 1.53, 0.21], 0.046, 0.024, sides(9, q), 2), '#ff9a7c')
    // ankles and feet with three round claws
    put('gloss', cuff([e * 0.4, 0.235, 0.01], [e * 0.36, 0.36, 0.0], 0.18, 0.13, {teeth: 8, deep: 0.055, up: 0.014, back: 0.03}), RED)
    if (fine) put('gloss', turned([[0.17, -0.02], [0.207, -0.012], [0.209, 0.012], [0.17, 0.02]], sides(18, q)), CREAM, {at: [e * 0.401, 0.232, 0.01], turn: [0, 0, e * 0.3]})
    for (const i of [-1, 0, 1]) put('gloss', bean([e * 0.45 + i * 0.14, 0.074, 0.27 - Math.abs(i) * 0.05], [e * 0.45 + i * 0.15, 0.062, 0.335 - Math.abs(i) * 0.055], 0.074, 0.056, sides(10, q), 3), FANG)
  })
  // the head: glossy, tilted down to whoever stands there
  const up = put.turned([0, 1.1, 0], [0.13, look, 0])
  up('gloss', sculpt(head, {lo: [-0.7, 0.72, -0.5], hi: [0.7, 1.96, 0.62], cell: c}), (x, y, z) => (z > 0.05 && ((x - MOUTH[0]) / 0.445) ** 2 + ((y - MOUTH[1]) / 0.262) ** 2 < 1 ? DEEP : RED))
  // his throat is lit from the furnace below
  up('lamp', new T.SphereGeometry(1, sides(20, q), 8, 0, TAU, 0, PI / 2).rotateX(-PI / 2).scale(0.43, 0.25, 0.4).scale(0.985, 0.985, 0.985), {a: '#3a0206', c: '#7a0c0c', k: [1.2, 0, 0, 1], smooth: 60, stuck: true, side: 'both'}, {at: [MOUTH[0], MOUTH[1], 0.52]})
  const lip = oval(skull, MOUTH, WIDE, fine ? 30 : 14, {sink: 0.012})
  up('gloss', loop(lip, 0.05, sides(8, q)), '#c81c14')
  // tongue, with the groove of a thing that is always out
  up('gloss', warp(turned([[0, -0.07], [0.16, -0.06], [0.25, 0], [0.2, 0.055], [0.1, 0.075], [0, 0.07]], sides(16, q)), (x, y, z) => [x * 1.05, y + 0.12 * z - 0.045 * Math.exp(-((x / 0.05) ** 2)) * (y > 0 ? 1 : 0), z * 1.1]), '#e2403e', {at: [0.02, 1.035, 0.32]})
  // four fangs above, four below
  ;[[-0.72, 0.17], [-0.26, 0.145], [0.24, 0.145], [0.7, 0.17]].forEach(([a, h], i) => {
    const p = hit(skull, [MOUTH[0] + 0.41 * Math.sin(a), MOUTH[1] + 0.24 * Math.cos(a), 1.5], [0, 0, -1]).at
    p[2] -= 0.035
    up('gloss', horn([p[0], p[1] + 0.02, p[2]], [p[0] * 0.93, p[1] - h, p[2] - 0.015], 0.074, {n: sides(9, q), steps: fine ? 5 : 2, bend: [0, 0, 0.012]}), FANG)
    const b = hit(skull, [MOUTH[0] + 0.4 * Math.sin(a * 1.12), MOUTH[1] - 0.24 * Math.cos(a * 1.12), 1.5], [0, 0, -1]).at
    b[2] -= 0.035
    up('gloss', horn([b[0], b[1] - 0.02, b[2]], [b[0] * 0.95, b[1] + h * (i % 3 ? 0.85 : 1.05), b[2] - 0.01], 0.068, {n: sides(9, q), steps: fine ? 5 : 2}), FANG)
  })
  // the one eye between two fat lids
  const E = [0.02, 1.605, 0.285]
  eye(up, E, 0.236, {q, iris: iris ?? '#25a24a', gaze, wide: 0.66, black: 0.36})
  const lid = oval(skull, [0.02, 1.605], [0.265, 0.195], fine ? 26 : 12, {sink: -0.006, shape: a => 1 + 0.05 * Math.cos(2 * a)})
  up('gloss', loop(lid, 0.038, sides(7, q)), '#b81a18')
  // a heavy upper lid, so that the roar has a mood
  up('gloss', turned([[0.248, 0], [0.254, 0.02], [0.248, 0.05], [0.19, 0.16], [0.095, 0.226], [0, 0.248]], sides(22, q)), '#a81410', {at: E, turn: [-0.42, 0, 0]})
  // five horns, banded cream and red
  for (const [a, b, r, bend] of [
    [[-0.41, 1.44, -0.02], [-0.92, 1.97, -0.1], 0.165, [0.03, 0.03, 0]],
    [[0.43, 1.44, -0.02], [0.94, 1.94, -0.1], 0.165, [-0.03, 0.03, 0]],
    [[-0.52, 1.16, -0.02], [-0.8, 1.3, -0.04], 0.1, [0, -0.02, 0]],
    [[0.52, 1.18, -0.02], [0.79, 1.36, -0.04], 0.1, [0, -0.02, 0]],
    [[0.02, 1.68, -0.1], [0.05, 2.2, -0.3], 0.13, [0, 0.03, 0.03]],
  ]) {
    const cut = [0, 0.42, 0.52, 0.66, 0.74, 1]
    for (let i = 0; i < 5; i++) up('gloss', horn(a, b, r, {bend, from: cut[i], to: cut[i + 1], n: sides(13, q), steps: i ? 1 : 2, fat: i % 2 ? 0.006 : 0}), i % 2 ? CREAM : RED)
  }
  // steel zipper down the back, its puller left hanging where somebody stopped
  const n = fine ? 13 : 9
  for (let i = 0; i < n; i++) {
    const h = hit(trunk, [0, 0.24 + (i / (n - 1)) * 0.68, -1], [0, 0, 1])
    put('steel', block(0.05, 0.022 * Math.min(1.6, q), 0.03, 0.006), {...STEEL, stuck: true}, {at: [i % 2 ? 0.014 : -0.014, h.at[1], h.at[2]]})
  }
  const pull = hit(trunk, [0, 0.66, -1], [0, 0, 1]).at
  put('steel', slab([[-0.03, 0], [0.03, 0], [0.036, -0.11], [0.02, -0.15], [-0.02, -0.15], [-0.036, -0.11]], 0.016, 0.004), {...STEEL, stuck: true}, {at: [0, pull[1], pull[2] - 0.03]})
}
export function build() {
  const s = new Set3('hero'),
    {at} = stand(3)
  zippermaw(stage(s, {at, turn: [0, -0.06, 0]}), STAR)
  // the hang tag of the first one ever made, still on his wrist
  const t = [at[0] + 0.74, at[1] + 0.86, at[2] + 0.2]
  s.add('brass', tube([[t[0] - 0.02, t[1] + 0.22, t[2] - 0.06], [t[0] + 0.02, t[1] + 0.1, t[2] + 0.03], [t[0], t[1], t[2]]], 0.005, {n: 4}), {smooth: 35, ...OLD_BRASS})
  s.add('brass', slab([[-0.045, -0.13], [0.045, -0.13], [0.055, -0.03], [0.02, 0.01], [-0.02, 0.01], [-0.055, -0.03]], 0.01, 0.003), {at: t, turn: [0, 0.1, 0.12], smooth: 35, ...BRASS})
  const group = s.finish()
  group.userData.moves = true
  return {
    group,
    tick: t => {
      const k = 1 + 0.012 * Math.sin(t * 1.5) // he breathes
      group.scale.set(1, k, 1)
      group.position.y = at[1] * (1 - k)
    },
  }
}
