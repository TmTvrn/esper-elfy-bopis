// The violet crystals at both sides, the rock they grow from, the ceiling over them, two branches with star lamps, the vines,
// the drop pendants and the bubbles. Places are the reviewer's, issue 196.
import {Set3, T, V, hull, turned, tube, rope, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {mat} from '../../../style/pbr/materials.mjs'
import {chance, aim, shard, rock, star, frond, drop, split} from './crystals/shapes.mjs'

export const ready = true

// Four crystal color sets (strictly <= 4): near/low pale pink-lilac, mid amethyst, far/high deep violet, and almost-white single tips.
const GEM = {
  pale: {a: '#f8dcff', b: '#b876d4', c: '#ffffff', k: [1.7, 1]},
  pink: {a: '#e284c8', b: '#82349a', c: '#ffd8f0', k: [1.5, 1]},
  mid: {a: '#9a44b8', b: '#461a72', c: '#f0a8e6', k: [1.3, 1]},
  deep: {a: '#582086', b: '#220a40', c: '#cc6ec8', k: [1.05, 1]},
}
// the faces turned to the lagoon's light and the faces turned away: beveled edges take the lit face tone (no pale wire stripes)
const TONES = {pale: ['pink', 'pale'], pink: ['mid', 'pink'], mid: ['deep', 'mid'], deep: ['deep', 'mid']}
const BRANCH = {a: '#b87434', b: '#5a3014', coat: 0.4, along: 'x', wear: 0.3}
const ROPE = {a: '#c9a36a', b: '#6f4a28', c: '#efd9ab', wear: 0.2}
const WARM = {a: '#ffe4a8', b: '#c89048', c: '#fff2cc', k: [0.02], coat: 0.2, rough: 0.3}
const LIT = {a: '#ff9a20', b: '#a85c00', c: '#fff0a8', k: [1.2]}

export function build() {
  const s = new Set3('crystals')
  const add = (look, g) => s.add('crystal', g, {...GEM[look], wear: 0.1, rough: 0.08})
  // large faces and 2.5 cm beveled edges share the crystal's own light/shadow family so bevels catch real light without pale wire lines
  const gem = (look, g) => {
    for (const [tone, part] of split(g)) add(tone === 2 ? TONES[look][1] : TONES[look][tone], part)
  }
  const brass = (g, o) => s.add('brass', g, o)
  const cord = (pts, r = 0.006) => s.add('rope', tube(pts, r, {n: 6, straight: pts.length === 2}), ROPE)

  // ── rock seams: what the crystals grow from ──────────────────────────────────────────────────────────────────
  const stone = g => s.add('stone', g, {a: '#3c3450', b: '#1c1730', c: '#64567a', wear: 0.2})
  const seam = (from, to, n, r, seed) => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        p = from.map((v, k) => v + (to[k] - v) * t)
      stone(rock(p, r * 1.7, r, r * 1.3, seed + i, 16))
    }
  }
  seam([-4.6, 3.5, -4.3], [-2.2, 3.62, -3.3], 8, 0.24, 3)
  seam([2.55, 3.62, -3.1], [4.5, 3.3, -4.0], 7, 0.25, 21)
  seam([-4.95, 3.4, -3.7], [-4.85, 1.9, -3.6], 5, 0.24, 41)
  seam([4.5, 3.45, -3.4], [4.6, 2.5, -3.5], 4, 0.24, 51)

  // ── crystals (thick 6-sided columns, 0.45–0.9 m hero thickness, chunky side crystals from foot) ──────────────
  let seed = 1
  const grow = (look, root, mid, len, wide) => gem(look, shard(root, mid, len, wide / 2, seed++, 6))
  // chunky short side crystals around the foot of each large gem (never thin splinters)
  const brood = (look, root, mid, n, size) => {
    const rnd = chance(seed * 57 + 5),
      d = V(mid).sub(V(root)).normalize()
    for (let i = 0; i < n; i++) {
      const dir = d.clone().add(V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.75)).normalize(),
        len = size * (0.65 + 0.7 * rnd()),
        from = V(root).add(V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.32)),
        to = from.clone().addScaledVector(dir, len * 1.1)
      grow(look, from.toArray(), to.toArray(), len, len * 0.52)
    }
  }
  // 1. huge, left: pale pink-lilac near the guest
  grow('pink', [-5.0, 3.6, -3.9], [-3.98, 2.9, -3.6], 1.4, 0.88)
  brood('pink', [-4.7, 3.45, -3.7], [-4.0, 3.0, -3.3], 2, 0.38)
  grow('mid', [-4.9, 3.3, -3.6], [-3.95, 2.62, -3.35], 0.65, 0.48)
  // 2. huge, left, deep violet high behind the branch
  grow('deep', [-4.6, 3.9, -5.0], [-3.78, 2.98, -4.6], 1.25, 0.88)
  brood('deep', [-4.45, 3.8, -4.85], [-3.7, 3.1, -4.5], 2, 0.36)
  grow('deep', [-4.3, 3.9, -4.9], [-3.0, 3.2, -4.55], 0.82, 0.6)
  grow('deep', [-5.0, 3.0, -5.0], [-4.25, 2.55, -4.7], 0.8, 0.56)
  // 3. middle, left + fill dark gap around (-3.0, 3.5, -3.6) with two medium crystals pointing down toward guest
  grow('mid', [-3.15, 3.65, -2.9], [-2.66, 3.02, -2.65], 0.72, 0.46)
  grow('deep', [-3.2, 3.85, -3.75], [-3.09, 3.13, -3.6], 0.64, 0.54)
  grow('pale', [-2.85, 3.85, -3.85], [-2.92, 3.14, -3.7], 0.48, 0.4) // single glowing pale tip
  grow('deep', [-3.6, 3.85, -3.4], [-3.55, 3.22, -3.2], 0.62, 0.48)
  grow('deep', [-2.5, 3.9, -4.2], [-2.45, 3.3, -3.9], 0.52, 0.44)
  // Dark gap fill #1 around (-3.0, 3.5, -3.6)
  grow('mid', [-3.06, 3.74, -3.74], [-2.96, 3.36, -3.46], 0.46, 0.28)
  grow('deep', [-2.82, 3.7, -3.7], [-2.78, 3.34, -3.42], 0.38, 0.24)
  brood('pink', [-2.9, 3.6, -3.4], [-2.7, 3.1, -3.2], 2, 0.24)
  // 4. front left, near/low pale pink-lilac
  grow('pink', [-4.75, 2.65, -3.7], [-3.74, 2.27, -3.4], 0.74, 0.7)
  grow('mid', [-4.75, 2.45, -3.85], [-3.82, 2.02, -3.75], 0.45, 0.34)
  grow('pink', [-4.9, 2.9, -3.3], [-4.15, 2.68, -3.05], 0.68, 0.52)
  grow('mid', [-4.9, 2.2, -3.4], [-4.2, 2.0, -3.15], 0.45, 0.34)
  brood('mid', [-4.75, 2.55, -3.5], [-4.1, 2.45, -3.2], 2, 0.3)
  // 5. low group left of the stage, near/low pale pink-lilac grown from the floor
  grow('pink', [-4.65, -0.1, -3.8], [-4.34, 0.75, -3.72], 1.25, 0.54)
  brood('pink', [-4.55, 0.05, -3.55], [-4.2, 0.35, -3.3], 2, 0.28)
  grow('deep', [-4.75, -0.1, -3.55], [-4.55, 0.55, -3.25], 0.8, 0.46)
  grow('mid', [-4.55, -0.1, -4.0], [-4.3, 0.45, -3.98], 0.55, 0.38)
  grow('pink', [-5.0, 0.7, -3.3], [-4.55, 1.35, -3.15], 0.72, 0.46)
  stone(rock([-4.75, 0, -3.75], 0.62, 0.22, 0.6, 71))
  // 6. huge, right: pink-lilac hero tip down, deep violet high neighbors
  grow('pink', [3.3, 4.1, -3.0], [3.02, 3.42, -3.0], 0.78, 0.84)
  brood('mid', [3.0, 3.75, -3.4], [2.7, 3.4, -3.2], 2, 0.28)
  grow('deep', [3.9, 3.95, -3.9], [3.78, 3.14, -3.8], 0.82, 0.64)
  grow('pale', [2.55, 3.95, -3.3], [2.52, 3.42, -3.3], 0.46, 0.38) // single glowing pale tip
  grow('deep', [3.75, 4.0, -3.9], [3.0, 3.28, -3.6], 0.64, 0.52)
  grow('deep', [4.2, 3.4, -4.0], [3.34, 2.56, -3.7], 0.62, 0.48)
  // Dark gap fill #2 around (3.6, 3.45, -3.6)
  grow('mid', [3.62, 3.7, -3.74], [3.52, 3.34, -3.46], 0.48, 0.3)
  grow('deep', [3.38, 3.64, -3.68], [3.32, 3.32, -3.42], 0.38, 0.24)
  // 7 & 8. middle & lower right: rich amethyst columns with deep shadows
  grow('deep', [4.35, 3.55, -3.55], [3.34, 2.97, -3.6], 0.82, 0.58)
  grow('mid', [4.4, 3.35, -3.35], [3.34, 2.68, -3.1], 0.54, 0.48)
  grow('pink', [4.6, 3.3, -3.0], [3.95, 2.85, -2.85], 0.72, 0.54)
  grow('deep', [4.8, 3.5, -4.2], [4.15, 2.75, -4.1], 0.9, 0.72)
  grow('mid', [4.55, 3.0, -3.45], [4.02, 2.5, -3.2], 0.48, 0.36)
  brood('deep', [4.3, 3.4, -3.3], [3.8, 3.1, -3.0], 2, 0.32)

  // the lowest ones at the right, near/low pink-lilac
  grow('pink', [4.25, 3.2, -3.15], [3.2, 2.47, -3.0], 0.58, 0.54)
  grow('mid', [4.3, 3.2, -3.5], [3.45, 2.6, -3.36], 0.44, 0.46)
  grow('deep', [4.4, 2.9, -3.3], [3.62, 2.36, -3.2], 0.4, 0.36)

  // ── the two branches, golden wood, each rooted in a brass cuff ────────────────────────────────────────────────
  const branch = (pts, grooves, seed0, rootAtEnd) => {
    const curve = new T.CatmullRomCurve3(pts.map(p => V(p)), false, 'centripetal'),
      line = curve.getSpacedPoints(70),
      rnd = chance(seed0),
      knots = [0.13, 0.31, 0.5, 0.68, 0.87].map(u => u + (rnd() - 0.5) * 0.06),
      worn = grooves.map(z => line.reduce((a, p, i) => (Math.abs(p.z - z) < Math.abs(line[a].z - z) ? i : a), 0) / 70),
      bump = (u, at, w) => Math.exp(-(((u - at) / w) ** 2)),
      r = u => 0.028 - 0.012 * u + knots.reduce((a, k) => a + 0.009 * bump(u, k, 0.014), 0) - worn.reduce((a, k) => a + 0.008 * bump(u, k, 0.012), 0)
    s.add('wood', tube(line.map(p => p.toArray()), r, {n: 8, straight: true}), {...BRANCH})
    knots.forEach((u, i) => {
      if (i % 2) return
      const p = curve.getPointAt(u),
        d = curve.getTangentAt(u).cross(V(0, i % 4 ? -1 : 1, 0.5)).normalize()
      s.add('wood', aim(turned([[0.016, 0], [0.012, 0.04], [0.014, 0.05], [0, 0.056]], 6), p.toArray(), d.toArray()), BRANCH)
    })
    const end = (u, profile, sign) => brass(aim(turned(profile, 10), curve.getPointAt(u).toArray(), curve.getTangentAt(u).multiplyScalar(sign).toArray()))
    const cuff = [[0, -0.05], [0.075, -0.045], [0.08, -0.01], [0.055, 0], [0.052, 0.045], [0.06, 0.055], [0.04, 0.07], [0.032, 0.07]],
      cap = [[0.022, -0.035], [0.03, -0.03], [0.028, 0.008], [0.016, 0.022], [0, 0.026]]
    end(rootAtEnd ? 1 : 0, cuff, rootAtEnd ? -1 : 1)
    end(rootAtEnd ? 0 : 1, cap, rootAtEnd ? -1 : 1)
    return line
  }
  const left = branch([[-3.62, 2.42, -3.6], [-2.83, 2.4, -3.05], [-2.25, 2.61, -3.1], [-2.05, 2.87, -3.6], [-1.93, 2.93, -3.8]], [], 9)
  const right = branch([[2.4, 3.04, -4.6], [2.66, 3.05, -4.3], [2.78, 2.73, -3.4], [3.2, 2.66, -3.45], [3.86, 2.48, -3.6]], [-4.1, -3.8], 17, true)
  stone(rock([-3.72, 2.42, -3.68], 0.16, 0.14, 0.14, 81))
  stone(rock([3.96, 2.47, -3.66], 0.16, 0.14, 0.14, 82))
  // ── star lamps: glass over a warm core, a brass cap, a cord from a collar on the branch ────────────────────────
  const lamp = ([x, y, z], wide, line) => {
    const R = wide / 2 / 0.95,
      yaw = Math.atan2(-x, -z),
      p = line.reduce((a, q) => (Math.hypot(q.x - x, q.z - z) < Math.hypot(a.x - x, a.z - z) ? q : a)),
      top = y + R
    // each of the five ridges has a light and a deeper side, so that the star keeps its form while it glows
    const P = star(R, 0.062, 0.014).attributes.position.array
    for (const odd of [0, 1]) {
      const side = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P.filter((_, i) => Math.floor(i / 36) % 2 === odd), 3))
      s.add('lamp', side, {at: [x, y, z], turn: [0, yaw, 0], ...LIT, ...(odd ? {a: '#ffb020', c: '#ffd24c'} : {a: '#ffd040', c: '#ffee9c'})})
    }
    // the round core that glows hottest in the middle
    s.add('lamp', ball(R * 0.3, 2), {at: [x, y, z], turn: [0, yaw, 0], size: [1, 1, 0.056 / (R * 0.3)], smooth: 60, ...LIT, a: '#ffe890', c: '#ffffff'})
    brass(turned([[0, -0.03], [0.026, -0.026], [0.032, -0.008], [0.02, 0.012], [0.008, 0.026], [0, 0.028]], 8), {at: [x, top, z]})
    brass(ring(0.016, 0.004, {n: 10, m: 5}), {at: [x, top + 0.035, z], turn: [0, yaw, 0]})
    brass(ring(0.037, 0.009, {n: 12, m: 5}), {at: [p.x, p.y, p.z], turn: [0, PI / 2, 0]})
    cord([[x, top + 0.045, z], [p.x, p.y - 0.025, p.z]], 0.012)
  }
  lamp([-2.8, 2.13, -3.0], 0.23, left)
  lamp([-2.28, 2.39, -3.1], 0.2, left)
  lamp([-1.96, 2.69, -3.8], 0.18, left)
  lamp([2.59, 2.8, -4.3], 0.21, right)
  lamp([2.82, 2.45, -3.4], 0.24, right)
  lamp([3.73, 2.3, -3.56], 0.19, right)

  // ── vines in front of the crystals: fresh yellow-green heart-shaped leaves in overlapping clusters of 3–5 ───────
  const LONG = {a: '#7c9624', b: '#405412', c: '#b2cc38', wear: 0}
  const LEAF = [LONG, {a: '#c8dc34', b: '#78901c', c: '#f0f868', wear: 0}]
  const leafAt = (p, yaw, tilt, roll, long, wide, tone, skew = 0.22) =>
    s.add('leaf', frond(long, wide, 0.008, 0.44, 0.22, skew), {at: p, turn: [PI - tilt, yaw, roll], ...tone, side: 'both', smooth: 45})
  const vine = (top, low, n, spread, seed0, pods = 0) => {
    const rnd = chance(seed0),
      [x, y, z] = top,
      h = y - low[1],
      yaw = Math.atan2(-x, -z),
      pts = Array.from({length: 7}, (_, i) => {
        const t = i / 6
        return [x + (low[0] - x) * t + 0.05 * Math.sin(t * 9 + seed0), y - h * t, z + (low[2] - z) * t + 0.03 * Math.cos(t * 8)]
      }),
      curve = new T.CatmullRomCurve3(pts.map(p => V(p)))
    const stem = LONG
    s.add('leaf', tube([...pts, [low[0] + 0.04, low[1] - 0.04, low[2]], [low[0] + 0.06, low[1], low[2]]], u => 0.017 - 0.012 * u, {n: 5, steps: 24}), stem)
    // side twigs 40% shorter, each hanging 3–6 cm lower at its end, bearing overlapping clusters of 3–5 heart leaves turned toward the light
    const nodes = Math.max(4, Math.round(n * 0.42))
    for (let i = 0; i < nodes; i++) {
      const t = 0.1 + (0.86 * (i + 0.5)) / nodes,
        side = i % 2 ? 1 : -1,
        p = curve.getPointAt(Math.min(1, t)),
        // 40% shorter side twigs
        out = spread * 0.6 * (0.2 + 0.3 * rnd()) * side,
        droop = 0.03 + 0.03 * rnd(), // hangs 3–6 cm lower at its end
        q = [p.x + Math.cos(yaw) * out, p.y - droop, p.z - Math.sin(yaw) * out + 0.04 * rnd()]
      s.add('leaf', tube([p.toArray(), [(p.x + q[0]) / 2, p.y - droop * 0.25, (p.z + q[2]) / 2], q], 0.005, {n: 4, steps: 4}), stem)
      const count = 3 + (i % 3) // overlapping cluster of 3 to 5 heart leaves
      for (let c = 0; c < count; c++) {
        const frac = c / count,
          long = 0.055 + 0.055 * rnd(), // 5.5 to 11 cm long
          wide = long * (0.84 + 0.14 * rnd()),
          offX = (frac - 0.4) * 0.035 * Math.cos(yaw),
          offY = -c * 0.018 + (rnd() - 0.5) * 0.012,
          offZ = -(frac - 0.4) * 0.035 * Math.sin(yaw) + c * 0.008,
          skew = (c % 2 ? 1 : -1) * (0.18 + 0.12 * rnd())
        // turn toward the lagoon light (yaw) with gentle overlapping fan
        leafAt([q[0] + offX, q[1] + offY, q[2] + offZ], yaw + (rnd() - 0.5) * 0.55, 0.22 + 0.35 * rnd(), -side * (0.15 + 0.45 * frac), long, wide, LEAF[(i + c) % 3 === 0 ? 0 : 1], skew)
      }
    }
    for (let i = 0; i < pods; i++) {
      const p = curve.getPointAt(0.45 + 0.25 * i),
        a = [p.x + (i % 2 ? -1 : 1) * 0.09, p.y - 0.09, p.z + 0.07]
      cord([p.toArray(), a], 0.005)
      s.add('glass', drop(0.038, 0.11), {at: a, ...WARM, wear: 0})
      s.add('lamp', ball(0.019, 0), {at: [a[0], a[1] - 0.05, a[2]], ...LIT})
      brass(turned([[0.026, -0.012], [0.022, 0.004], [0.008, 0.016], [0, 0.018]], 6), {at: a})
    }
  }
  vine([-2.95, 3.6, -3.05], [-2.82, 2.37, -2.93], 22, 0.26, 5, 3)
  vine([-2.18, 3.65, -3.3], [-2.13, 3.1, -3.25], 12, 0.22, 12)
  vine([2.45, 3.7, -3.2], [2.43, 3.0, -3.15], 16, 0.26, 23)
  vine([3.55, 3.5, -2.9], [3.62, 3.02, -2.75], 8, 0.14, 29, 1)

  // Hanging strands beside the doorway: 3–4 uneven-length strands per group with smaller heart-shaped leaves turned toward the light
  const roofY = z => 3.28 - (-4 - z) * 0.34
  for (const [i, [x, z]] of [[-2.73, -4.2], [-2.05, -4.6], [2.66, -5.0], [3.35, -5.0]].entries()) {
    const rnd = chance(61 + i),
      yaw = Math.atan2(-x, -z),
      across = [Math.cos(yaw), -Math.sin(yaw)],
      strands = 3 + (i % 2) // 3 to 4 strands per group
    for (let j = 0; j < strands; j++) {
      const [sx, sz] = [x + (j - (strands - 1) / 2) * 0.11 * across[0], z + (j - (strands - 1) / 2) * 0.11 * across[1] + (j % 2) * 0.045],
        top = roofY(sz) + 0.05,
        long = 0.22 + 0.34 * rnd() + (j === 1 ? 0.08 : 0), // clearly uneven lengths
        steps = Math.max(3, Math.round(long / 0.095))
      s.add('leaf', tube([[sx, top, sz], [sx, top - long + 0.05, sz]], 0.005, {n: 4, straight: true}), LONG)
      for (let k = 0; k < steps; k++)
        for (const side of [-1, 1]) {
          const y = top - 0.06 - (k / steps) * (long - 0.1) - (side > 0 ? 0.018 : 0),
            lLen = 0.052 + 0.032 * rnd() // smaller heart leaves: 5.2–8.4 cm
          leafAt([sx + side * 0.012 * across[0], y, sz + side * 0.012 * across[1]], yaw + side * 0.2 + (rnd() - 0.5) * 0.5, 0.18 + 0.28 * rnd(), -side * (0.18 + 0.42 * rnd()), lLen, lLen * 0.88, LEAF[(j + k) % 3 === 0 ? 0 : 1], side * 0.2)
        }
    }
  }

  // ── drop pendants, the pink one where the picture had a starfish, and the string of drops on the left ──────────
  const pendant = ([x, y, z], wide, long, look, up) => {
    gem(look, drop(wide / 2, long).translate(x, y + long / 2, z))
    brass(turned([[wide * 0.3, -0.02], [wide * 0.36, 0], [wide * 0.2, 0.02], [0, 0.028]], 8), {at: [x, y + long / 2, z]})
    brass(ring(0.014, 0.004, {n: 10, m: 5}), {at: [x, y + long / 2 + 0.035, z]})
    cord([[x, y + long / 2 + 0.04, z], [x, up, z]])
  }
  pendant([-1.95, 2.82, -5.65], 0.13, 0.3, 'pink', 3.3)
  pendant([2.99, 2.74, -5.2], 0.13, 0.3, 'pink', 3.3)
  pendant([-3.05, 2.68, -4.5], 0.16, 0.24, 'pink', 3.55)
  const garland = [[-4.73, 2.97, -6.0], [-3.64, 2.77, -6.0], [-2.51, 2.8, -6.3]]
  const sags = [0.08, 0.1]
  for (let i = 0; i < 2; i++) s.add('rope', rope(garland[i], garland[i + 1], sags[i], 0.012), ROPE)
  for (const p of garland) {
    cord([p, [p[0], 3.45, p[2]]], 0.008)
    brass(ring(0.028, 0.008, {n: 10, m: 5}), {at: p})
  }
  for (let i = 0; i < 6; i++) {
    const seg = i < 3 ? 0 : 1,
      t = [0.24, 0.52, 0.8][i % 3],
      p = garland[seg].map((v, k) => v + (garland[seg + 1][k] - v) * t - (k === 1 ? sags[seg] * Math.sin(t * PI) : 0))
    brass(turned([[0.02, -0.03], [0.022, -0.012], [0.008, 0.004], [0, 0.006]], 6), {at: p})
    s.add('glass', drop(0.036 + (i % 2) * 0.008, 0.11 + (i % 3) * 0.015), {at: [p[0], p[1] - 0.028, p[2]], ...WARM, wear: 0})
  }

  ceiling(s)

  const group = s.finish()

  // ── bubbles: four, rising slowly, all one draw ────────────────────────────────────────────────────────────────
  const spots = [[-1.8, 3.21, -3.3, 0.16], [-2.32, 3.1, -3.4, 0.09], [1.86, 2.69, -4.2, 0.18], [3.21, 2.4, -4.2, 0.16]]
  const bubbles = new T.InstancedMesh(new T.IcosahedronGeometry(0.5, 3), mat('glass', {stuck: true, k: [0.05], wear: 0}), spots.length)
  bubbles.name = 'crystals bubbles'
  bubbles.userData.moving = true
  bubbles.frustumCulled = false
  group.add(bubbles)
  const m = new T.Matrix4()
  const tick = t => {
    spots.forEach(([x, y, z, d], i) => {
      const u = ((t * 0.04 + 0.5 + i * 0.0) % 1) - 0.5,
        k = d * Math.min(1, (0.5 - Math.abs(u)) * 8)
      m.makeScale(k, k, k).setPosition(x + 0.03 * Math.sin(t * 0.7 + i) - 0.03 * Math.sin(i), y + u * 0.4, z)
      bubbles.setMatrixAt(i, m)
    })
    bubbles.instanceMatrix.needsUpdate = true
  }
  tick(0)
  return {group, tick}
}

/** Large quiet facets over both sides: violet in front, dark slate behind the turquoise band that the ceiling brings. */
function ceiling(s) {
  const violet = g => s.add('crystal', g, {...GEM.deep, wear: 0.1, rough: 0.08}),
    slate = g => s.add('stone', g, {a: '#2c3a4c', b: '#182230', c: '#4a5c70', wear: 0.2})
  const fill = (xs, ZS, YS, paint, salt) => {
    const rnd = chance(salt),
      top = 4.3,
      grid = xs.map((x, i) => ZS.map((z, j) => [x + (i && i < xs.length - 1 ? (rnd() - 0.5) * 0.35 : 0), YS[j] + (rnd() - 0.3) * 0.1, z + (j && j < ZS.length - 1 ? (rnd() - 0.5) * 0.2 : 0)]))
    for (let i = 0; i < xs.length - 1; i++)
      for (let j = 0; j < ZS.length - 1; j++) {
        const c = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]],
          mid = [0, 1, 2].map(k => c.reduce((a, p) => a + p[k], 0) / 4)
        mid[0] += (rnd() - 0.5) * 0.3
        mid[1] -= 0.02 + 0.07 * rnd()
        paint(hull([...c, ...c.map(p => [p[0], top, p[2]]), mid]))
      }
  }
  for (const [xs, salt] of [[[-5.6, -4.6, -3.7, -2.8, -1.9, -1.2], 101], [[1.8, 2.5, 3.2, 4.2, 5.2, 6.1, 7.0], 202]]) {
    fill(xs, [-1.9, -2.9, -4.15], [3.95, 3.66, 3.3], violet, salt)
    fill(xs, [-5.15, -6.4, -7.7], [3.04, 3.38, 3.72], slate, salt + 1) // stays above the tiles at the back
  }
  // the left side in front, down to the floor
  const wall = (x, inward, zs, ys, salt, paint) => {
    const rnd = chance(salt),
      grid = zs.map((z, i) => ys.map((y, j) => [x + inward * (rnd() * 0.22), y + (j && j < ys.length - 1 ? (rnd() - 0.5) * 0.3 : 0), z + (i && i < zs.length - 1 ? (rnd() - 0.5) * 0.3 : 0)]))
    for (let i = 0; i < zs.length - 1; i++)
      for (let j = 0; j < ys.length - 1; j++) {
        const c = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]],
          mid = [0, 1, 2].map(k => c.reduce((a, p) => a + p[k], 0) / 4)
        mid[0] += inward * (0.08 + 0.14 * rnd())
        paint(hull([...c, ...c.map(p => [x - inward * 0.2, p[1], p[2]]), mid]))
      }
  }
  wall(-5.3, 1, [-1.9, -2.7, -3.5, -4.2, -5.0], [-0.1, 0.8, 1.7, 2.6, 3.4, 4.2], 303, violet)
  // above the mirrors the sky is open: one strip up to the roof
  const rnd = chance(707)
  for (let i = 0; i < 5; i++) {
    const [a, b] = [3.2 + i * 0.76, 3.96 + i * 0.76],
      c = [[a, 2.9, -7.62], [b, 2.9, -7.62], [b, 3.42, -7.62], [a, 3.42, -7.62]]
    slate(hull([...c, ...c.map(p => [p[0], p[1], -7.76]), [(a + b) / 2 + (rnd() - 0.5) * 0.25, 3.15, -7.5 - rnd() * 0.08]]))
  }
}
