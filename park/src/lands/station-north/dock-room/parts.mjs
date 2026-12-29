// Shared geometry helpers and coordinate projections for Arrival Dock.
import {T, V, block, turned, tube, ball, slab, warp, PI, TAU} from '../../../style/pbr/kit.mjs'
import {BRASS, BRIGHT_GOLD, ENAMEL_NAVY, EYE_DARK, EYE_WHITE, LAMP_WARM, LEAF_GREEN, PETAL_PINK} from './looks.mjs'

const {sin, cos} = Math

export const CAM = {at: [0, 2.1, 0], look: [12, 1.2, -10], fov: 68}

/** Smiling sun/wheel emblem used on banners, DOCK sign, boat bow and cap badge. Faces +z. */
export function smileEmblem(s, pos, r = 0.22, {turn = [0, 0, 0], rim = true} = {}) {
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(...turn)), V(1, 1, 1))
  const put = (mat, geo, opt = {}) => s.add(mat, geo.clone().applyMatrix4(m), opt)
  if (rim) put('brass', turned([[r * 1.12, 0], [r * 1.12, 0.024], [r * 0.96, 0.03], [r * 0.96, 0]], 16).rotateX(PI / 2), {smooth: 45, ...BRASS})
  put('brass', turned([[r, 0], [r, 0.018], [r * 0.85, 0.026], [0, 0.028]], 16).rotateX(PI / 2), {smooth: 45, ...BRIGHT_GOLD})
  for (const e of [-1, 1]) put('enamel', ball(r * 0.13, 1).scale(0.85, 1.15, 0.4).translate(e * r * 0.3, r * 0.16, 0.026), {smooth: 45, ...ENAMEL_NAVY})
  put('enamel', tube([[-r * 0.36, -r * 0.12, 0.026], [-r * 0.16, -r * 0.28, 0.026], [r * 0.16, -r * 0.28, 0.026], [r * 0.36, -r * 0.12, 0.026]], r * 0.06, {n: 6}), {smooth: 45, ...ENAMEL_NAVY})
}

/** Faceted hanging folded-paper-style warm lantern with brass cap, ribs and finial. */
export function paperLantern(s, pos, scale = 1) {
  const [x, y, z] = pos
  const r = 0.34 * scale
  // glowing hexagonal folded-paper body
  const body = turned([
    [0, -0.52 * scale],
    [0.1 * scale, -0.44 * scale],
    [r, -0.02 * scale],
    [r * 1.03, 0.06 * scale],
    [0.14 * scale, 0.34 * scale],
    [0, 0.38 * scale],
  ], 6)
  s.add('lamp', body, {at: [x, y, z], ...LAMP_WARM})
  // brass top cap, bottom collar and drop finial
  s.add('brass', turned([
    [0.12 * scale, 0.32 * scale],
    [0.18 * scale, 0.36 * scale],
    [0.1 * scale, 0.44 * scale],
    [0.04 * scale, 0.52 * scale],
    [0, 0.55 * scale],
  ], 8), {at: [x, y, z], smooth: 40, ...BRASS})
  s.add('brass', turned([
    [0, -0.68 * scale],
    [0.06 * scale, -0.56 * scale],
    [0.12 * scale, -0.46 * scale],
    [0.09 * scale, -0.42 * scale],
  ], 8), {at: [x, y, z], smooth: 40, ...BRASS})
  // 6 brass meridian ribs
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU
    const c = cos(a), sn = sin(a)
    s.add('brass', tube([
      [x + 0.11 * scale * c, y - 0.45 * scale, z + 0.11 * scale * sn],
      [x + r * 1.04 * c, y + 0.02 * scale, z + r * 1.04 * sn],
      [x + 0.15 * scale * c, y + 0.35 * scale, z + 0.15 * scale * sn],
    ], 0.015 * scale, {n: 5}), {smooth: 40, ...BRASS})
  }
}

/** Curled brass volute / scroll ornament lying in a plane. */
export function scrollCurl(s, pos, radius = 0.22, {turn = [0, 0, 0], wire = 0.032, turns = 1.15} = {}) {
  const pts = []
  const steps = 16
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const a = t * turns * TAU
    const r = radius * (1 - 0.72 * t)
    pts.push([r * cos(a), r * sin(a), 0])
  }
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(...turn)), V(1, 1, 1))
  s.add('brass', tube(pts, t => wire * (1 - 0.45 * t), {n: 6, steps: 18}).applyMatrix4(m), {smooth: 50, ...BRIGHT_GOLD})
}

/** Small cluster of pink alien flower blossoms and leaves. */
export function flowerCluster(s, pos, r = 0.35, seed = 1) {
  const [x, y, z] = pos
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + seed * 1.3
    const d = r * (0.35 + 0.45 * ((i * 7 + seed) % 3) / 2)
    const fx = x + d * cos(a), fz = z + d * sin(a), fy = y + 0.06 + 0.06 * (i % 2)
    s.add('leaf', ball(0.08 * r / 0.35, 1).scale(1.4, 0.35, 0.9).rotateY(a), {at: [fx, fy - 0.04, fz], smooth: 45, ...LEAF_GREEN})
    s.add('cloth', ball(0.065 * r / 0.35, 1).scale(1.1, 0.65, 1.1), {at: [fx, fy, fz], smooth: 50, ...PETAL_PINK})
  }
}

/** Expressive alien eye with dark glossy orb and tiny specular highlight. */
export function alienEye(s, pos, r = 0.048, m = null) {
  const g = ball(r, 2).scale(0.92, 1.08, 0.75).translate(...pos)
  s.add('eye', m ? g.applyMatrix4(m) : g, {smooth: 60, ...EYE_DARK})
}

/** Scatter flat pink petals on a horizontal surface y. */
export function scatterPetals(s, centers, y, seed = 3) {
  centers.forEach(([x, z, r = 0.07], i) => {
    const a = ((i * 2.399 + seed) % TAU)
    const g = ball(r, 1).scale(1.35, 0.14, 0.85).rotateY(a)
    s.add('cloth', g, {at: [x, y + 0.006, z], smooth: 45, ...PETAL_PINK})
  })
}

/** Simple deterministic pseudo-random in [0, 1]. */
export const hash = i => {
  const v = sin(i * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}
