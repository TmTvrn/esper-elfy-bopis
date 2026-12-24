// The violet crystals at both sides, the rock they grow from, the ceiling over them, two branches with star lamps, the vines,
// the drop pendants, the bubbles, and one crystal that grew around a toy boat. Places are the reviewer's, issue 196.
import {Set3, T, V, block, hull, turned, slab, tube, rope, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {mat} from '../../../style/pbr/materials.mjs'
import {chance, aim, shard, rock, star, frond, drop, split} from './crystals/shapes.mjs'

export const ready = true

// One look for each family of crystal. Every look is one mesh.
const GEM = {
  pink: {a: '#ec7cd4', b: '#80309c', c: '#ffdcf6', k: [4.2, 1]},
  dark: {a: '#6c30a4', b: '#2c1660', c: '#d880c0', k: [1.6, 1]},
  deep: {a: '#9a3cc8', b: '#44187a', c: '#ffbcec', k: [3, 1]},
}
const BRANCH = {a: '#e0a048', b: '#7a421a', coat: 0.5, along: 'x', wear: 0.3}
const ROPE = {a: '#c9a36a', b: '#6f4a28', c: '#efd9ab', wear: 0.2}
const PALER = {dark: 'deep', deep: 'pink', pink: 'pink'}
const WARM = {a: '#ffd860', b: '#e0a030', c: '#fff0b0', k: [0.1], coat: 0.1, rough: 0.4}
const LIT = {a: '#ffc428', b: '#f0a018', c: '#ffec90', k: [2.4]}
const HOT = {a: '#fff0a0', b: '#ffd860', c: '#ffffff', k: [3]}

export function build() {
  const s = new Set3('crystals')
  const add = (look, g) => s.add('crystal', g, {...GEM[look], wear: 0.3, rough: 0.08})
  // narrow cuts, and the faces that look down at the lagoon's light, take the next paler violet: every edge and facet reads
  const gem = (look, g) => {
    for (const [tone, part] of split(g)) add(tone ? PALER[look] : look, part)
  }
  const brass = g => s.add('brass', g)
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

  // ── crystals ─────────────────────────────────────────────────────────────────────────────────────────────────
  let seed = 1
  const grow = (look, root, mid, len, wide, sides) => gem(look, shard(root, mid, len, wide / 2, seed++, sides))
  // small ones around the foot of a big one, spread less than the big one's own angle
  const brood = (look, root, mid, n, size) => {
    const rnd = chance(seed * 57 + 5),
      d = V(mid).sub(V(root)).normalize()
    for (let i = 0; i < n; i++) {
      const dir = d.clone().add(V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.8)).normalize(),
        len = size * (0.6 + 0.8 * rnd()),
        from = V(root).add(V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.35)),
        to = from.clone().addScaledVector(dir, len * 1.1)
      grow(look, from.toArray(), to.toArray(), len, len * 0.42)
    }
  }
  // huge, left: pink inside
  grow('pink', [-5.0, 3.6, -3.9], [-3.98, 2.9, -3.6], 1.4, 0.92)
  brood('pink', [-4.7, 3.45, -3.7], [-4.0, 3.0, -3.3], 5, 0.34)
  grow('pink', [-4.9, 3.3, -3.6], [-3.95, 2.62, -3.35], 0.62, 0.4)
  // huge, left, dark, behind the branch
  grow('dark', [-4.6, 3.9, -5.0], [-3.78, 2.98, -4.6], 1.25, 0.95)
  grow('dark', [-4.3, 3.9, -4.9], [-3.0, 3.2, -4.55], 0.8, 0.6)
  grow('deep', [-5.0, 3.0, -5.0], [-4.25, 2.55, -4.7], 0.8, 0.55)
  // middle, left
  grow('pink', [-3.15, 3.65, -2.9], [-2.66, 3.02, -2.65], 0.72, 0.34)
  grow('pink', [-3.2, 3.85, -3.75], [-3.09, 3.13, -3.6], 0.62, 0.52)
  grow('pink', [-2.85, 3.85, -3.85], [-2.92, 3.14, -3.7], 0.42, 0.36, 5)
  grow('deep', [-3.6, 3.85, -3.4], [-3.55, 3.22, -3.2], 0.6, 0.45)
  grow('dark', [-2.5, 3.9, -4.2], [-2.45, 3.3, -3.9], 0.5, 0.42)
  brood('pink', [-2.9, 3.6, -3.4], [-2.7, 3.1, -3.2], 5, 0.2)
  brood('dark', [-2.4, 3.65, -3.5], [-2.2, 3.2, -3.4], 4, 0.22)
  // front left, violet with a pale edge, and the small ones under it
  grow('deep', [-4.75, 2.65, -3.7], [-3.74, 2.27, -3.4], 0.72, 0.7)
  grow('deep', [-4.75, 2.45, -3.85], [-3.82, 2.02, -3.75], 0.42, 0.3, 5)
  grow('pink', [-4.9, 2.9, -3.3], [-4.15, 2.68, -3.05], 0.66, 0.5)
  grow('pink', [-4.9, 2.2, -3.4], [-4.2, 2.0, -3.15], 0.42, 0.3, 5)
  brood('deep', [-4.75, 2.55, -3.5], [-4.1, 2.45, -3.2], 4, 0.28)
  // low group left of the stage, grown from the floor
  grow('deep', [-4.65, -0.1, -3.8], [-4.34, 0.75, -3.72], 1.25, 0.5)
  grow('dark', [-4.75, -0.1, -3.55], [-4.55, 0.55, -3.25], 0.8, 0.4)
  grow('pink', [-4.55, -0.1, -4.0], [-4.3, 0.45, -3.98], 0.55, 0.34)
  grow('deep', [-5.0, 0.7, -3.3], [-4.55, 1.35, -3.15], 0.7, 0.4)
  brood('pink', [-4.55, 0.05, -3.55], [-4.2, 0.35, -3.3], 5, 0.22)
  stone(rock([-4.75, 0, -3.75], 0.62, 0.22, 0.6, 71))
  // huge, right: tip down, and its neighbors
  grow('pink', [3.3, 4.1, -3.0], [3.02, 3.42, -3.0], 0.75, 0.82)
  grow('dark', [3.9, 3.95, -3.9], [3.78, 3.14, -3.8], 0.8, 0.62)
  grow('deep', [2.55, 3.95, -3.3], [2.52, 3.42, -3.3], 0.42, 0.34, 5)
  brood('pink', [3.0, 3.75, -3.4], [2.7, 3.4, -3.2], 5, 0.24)
  grow('pink', [3.75, 4.0, -3.9], [3.0, 3.28, -3.6], 0.62, 0.5)
  grow('pink', [4.2, 3.4, -4.0], [3.34, 2.56, -3.7], 0.6, 0.42)
  // middle, right
  grow('deep', [4.35, 3.55, -3.55], [3.34, 2.97, -3.6], 0.8, 0.55)
  grow('deep', [4.4, 3.35, -3.35], [3.34, 2.68, -3.1], 0.52, 0.45)
  grow('pink', [4.6, 3.3, -3.0], [3.95, 2.85, -2.85], 0.7, 0.5)
  grow('dark', [4.8, 3.5, -4.2], [4.15, 2.75, -4.1], 0.9, 0.7)
  grow('pink', [4.55, 3.0, -3.45], [4.02, 2.5, -3.2], 0.45, 0.3, 5)
  brood('deep', [4.3, 3.4, -3.3], [3.8, 3.1, -3.0], 6, 0.3)

  // ── the crystal with the boat: violet glass round a pocket of water, dark facets behind ───────────────────────
  const Bx = 3.14,
    By = 2.43,
    Bz = -3.0
  s.add('glass', shard([4.25, 3.2, -3.15], [3.2, 2.47, -3.0], 0.56, 0.27, 301), {a: '#b06ae0', b: '#6a30a0', c: '#ffd8ff', k: [0.12], wear: 0.05})
  gem('deep', shard([4.3, 3.2, -3.5], [3.45, 2.6, -3.36], 0.4, 0.22, 302))
  gem('dark', shard([4.4, 2.9, -3.3], [3.62, 2.36, -3.2], 0.36, 0.17, 303))
  s.add('water', turned([[0, -0.085], [0.07, -0.078], [0.11, -0.05], [0.118, -0.036], [0, -0.036]], 12), {at: [Bx, By, Bz], a: '#59d8d0', k: [0.3]})
  s.add('lamp', ball(0.02, 0), {at: [Bx, By - 0.096, Bz], ...LIT})
  const boat = s.part('boat', [Bx, By - 0.028, Bz])
  const red = {into: 'boat', a: '#f0181c', c: '#c00c18', wear: 0.2}
  s.add('enamel', hull([[-0.07, 0.008, 0], [-0.045, 0.012, 0.026], [-0.045, 0.012, -0.026], [0.04, 0.012, 0.024], [0.04, 0.012, -0.024], [0.072, 0.018, 0], [-0.04, -0.014, 0.013], [-0.04, -0.014, -0.013], [0.035, -0.014, 0.012], [0.035, -0.014, -0.012], [0.05, -0.008, 0]]), red)
  s.add('enamel', block(0.006, 0.13, 0.006, 0.001), {...red, at: [0, 0.077, 0]})
  const sail = {into: 'boat', a: '#fff0d8', b: '#b89878', c: '#ffffff', wear: 0}
  s.add('paper', slab([[0.006, 0.026], [0.062, 0.03], [0.006, 0.136]], 0.004, 0), {...sail, at: [0, 0, -0.002]})
  s.add('paper', slab([[-0.006, 0.026], [-0.006, 0.108], [-0.046, 0.032]], 0.004, 0), {...sail, at: [0, 0, -0.002]})

  // ── the two branches, golden wood, each rooted in a brass cuff ────────────────────────────────────────────────
  const branch = (pts, grooves, seed0) => {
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
    end(0.0, [[0, -0.05], [0.075, -0.045], [0.08, -0.01], [0.055, 0], [0.052, 0.045], [0.06, 0.055], [0.04, 0.07], [0.032, 0.07]], 1)
    end(1.0, [[0.022, -0.035], [0.03, -0.03], [0.028, 0.008], [0.016, 0.022], [0, 0.026]], 1)
    return line
  }
  const left = branch([[-3.62, 2.42, -3.6], [-2.83, 2.4, -3.05], [-2.25, 2.61, -3.1], [-2.05, 2.87, -3.6], [-1.93, 2.93, -3.8]], [], 9)
  const right = branch([[2.4, 3.04, -4.6], [2.66, 3.05, -4.3], [2.78, 2.73, -3.4], [3.2, 2.66, -3.45], [3.86, 2.48, -3.6]], [-4.1, -3.8], 17)
  stone(rock([-3.72, 2.42, -3.68], 0.16, 0.14, 0.14, 81))
  stone(rock([3.96, 2.47, -3.66], 0.16, 0.14, 0.14, 82))
  // the free ends of the branches hang from the rock above on a cord
  for (const p of [left[68], right[2]]) cord([[p.x, p.y, p.z], [p.x, 3.75, p.z]], 0.007)
  for (const p of [left[68], right[2]]) brass(ring(0.034, 0.008, {n: 12, m: 5}), {at: [p.x, p.y, p.z], turn: [0, PI / 2, 0]})

  // ── star lamps: glass over a warm core, a brass cap, a cord from a collar on the branch ────────────────────────
  const lamp = ([x, y, z], wide, line) => {
    const R = wide / 2 / 0.95,
      yaw = Math.atan2(-x, -z),
      p = line.reduce((a, q) => (Math.hypot(q.x - x, q.z - z) < Math.hypot(a.x - x, a.z - z) ? q : a)),
      top = y + R
    s.add('glass', star(R, 0.062), {at: [x, y, z], turn: [0, yaw, 0], ...WARM, wear: 0.05})
    s.add('lamp', star(R * 0.86, 0.05, 0.006), {at: [x, y, z], turn: [0, yaw, 0], ...LIT})
    // the hot middle and five bright seams where the panes are welded
    for (const f of [1, -1])
      for (let i = 0; i < 5; i++) {
        const a = PI / 2 + (i / 5) * 2 * PI,
          end = V(R * 0.9 * Math.cos(a), R * 0.9 * Math.sin(a), f * 0.024).applyAxisAngle(V(0, 1, 0), yaw),
          from = V(0, 0, f * 0.064).applyAxisAngle(V(0, 1, 0), yaw)
        s.add('lamp', tube([[x + from.x, y + from.y, z + from.z], [x + end.x, y + end.y, z + end.z]], u => 0.006 * (1 - u) + 0.0008, {n: 4, straight: true}), HOT)
      }
    brass(turned([[0, -0.045], [0.04, -0.038], [0.048, -0.012], [0.03, 0.012], [0.01, 0.026], [0, 0.028]], 8), {at: [x, top, z]})
    brass(ring(0.016, 0.004, {n: 10, m: 5}), {at: [x, top + 0.035, z], turn: [0, yaw, 0]})
    brass(ring(0.037, 0.009, {n: 12, m: 5}), {at: [p.x, p.y, p.z], turn: [0, PI / 2, 0]})
    cord([[x, top + 0.045, z], [p.x, p.y - 0.025, p.z]])
  }
  lamp([-2.8, 2.13, -3.0], 0.3, left)
  lamp([-2.28, 2.39, -3.1], 0.27, left)
  lamp([-1.96, 2.69, -3.8], 0.24, left)
  lamp([2.59, 2.8, -4.3], 0.28, right)
  lamp([2.82, 2.45, -3.4], 0.33, right)
  lamp([3.73, 2.3, -3.56], 0.26, right)

  // ── vines in front of the crystals: a thick stem, few large folded leaves, two or three pods that glow ─────────
  const LONG = {a: '#8ea428', b: '#4a5e18', c: '#a8bc30', wear: 0}
  const LEAF = [LONG, {a: '#cce030', b: '#84961c', c: '#e8ee48', wear: 0}]
  const leafAt = (p, yaw, tilt, roll, long, wide, tone) => s.add('leaf', frond(long, wide, 0.016, 0.55), {at: p, turn: [PI - tilt, yaw, roll], ...tone, side: 'both', smooth: 50})
  const vine = (top, low, n, spread, seed0, pods = 0) => {
    const rnd = chance(seed0),
      [x, y, z] = top,
      h = y - low[1],
      yaw = Math.atan2(-x, -z),
      pts = Array.from({length: 7}, (_, i) => {
        const t = i / 6
        return [x + (low[0] - x) * t + 0.06 * Math.sin(t * 9 + seed0), y - h * t, z + (low[2] - z) * t + 0.04 * Math.cos(t * 8)]
      }),
      curve = new T.CatmullRomCurve3(pts.map(p => V(p)))
    const stem = LONG
    s.add('leaf', tube([...pts, [low[0] + 0.05, low[1] - 0.04, low[2]], [low[0] + 0.08, low[1], low[2]]], u => 0.019 - 0.014 * u, {n: 5, steps: 30}), stem)
    for (let i = 0; i < n; i++) {
      const t = 0.12 + (0.88 * (i + 0.5)) / n,
        side = i % 2 ? 1 : -1,
        p = curve.getPointAt(Math.min(1, t)),
        out = spread * (0.18 + 0.34 * rnd()) * side,
        q = [p.x + Math.cos(yaw) * out, p.y - 0.025 * rnd(), p.z - Math.sin(yaw) * out + 0.05 * rnd()],
        long = 0.14 + 0.07 * rnd() * (1.3 - t)
      s.add('leaf', tube([p.toArray(), [(p.x + q[0]) / 2, p.y + 0.015, (p.z + q[2]) / 2], q], 0.006, {n: 4, steps: 4}), stem)
      leafAt(q, yaw + (rnd() - 0.5) * 0.8, 0.1 + 0.35 * rnd(), -side * (0.3 + 0.6 * rnd()), long, long * 0.74, LEAF[rnd() < 0.55 ? 1 : 0])
    }
    for (let i = 0; i < n / 3; i++) {
      const p = curve.getPointAt(0.08 + 0.3 * rnd())
      leafAt([p.x + (rnd() - 0.5) * spread, p.y + 0.02, p.z - 0.05 * rnd()], yaw + (rnd() - 0.5) * 1.4, 0.3 + 0.6 * rnd(), (rnd() - 0.5) * 2.4, 0.14, 0.095, LEAF[0])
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
  vine([-2.95, 3.6, -3.05], [-2.82, 2.37, -2.93], 13, 0.19, 5, 3)
  vine([-2.18, 3.65, -3.3], [-2.13, 3.1, -3.25], 7, 0.15, 12)
  vine([2.45, 3.7, -3.2], [2.43, 3.0, -3.15], 10, 0.2, 23)
  vine([3.55, 3.5, -2.9], [3.62, 3.02, -2.75], 6, 0.14, 29, 1)

  // long leaves that hang behind the branches
  
  for (const [i, [x, y, z]] of [[-2.73, 2.76, -4.2], [-2.05, 2.79, -4.6], [2.66, 2.8, -5.0], [3.35, 2.91, -5.0]].entries()) {
    const rnd = chance(61 + i),
      yaw = Math.atan2(-x, -z)
    cord([[x, y + 0.12, z], [x, 3.75, z]], 0.012)
    stone(rock([x, y + 0.16, z], 0.1, 0.07, 0.09, 90 + i, 10))
    for (let j = 0; j < 8; j++) {
      const q = [x + (j - 3.5) * 0.052, y + 0.14 - 0.1 * rnd(), z + (rnd() - 0.5) * 0.16]
      leafAt(q, yaw + (rnd() - 0.5) * 1.2, 0.1 + 0.3 * rnd(), (j - 3.5) * -0.16, 0.24 + 0.2 * rnd(), 0.085, LONG)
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
    boat.rotation.z = 0.06 * Math.sin(t * 0.6)
  }
  tick(0)
  return {group, tick}
}

/** Large quiet facets that close both sides: violet in front, turquoise in the middle, dark slate to the walls. */
function ceiling(s) {
  const violet = g => s.add('crystal', g, {...GEM.dark, wear: 0.3, rough: 0.08}),
    teal = g => s.add('ceramic', g, {a: '#2f8a92', b: '#1d5a66', c: '#7fd0cc', wear: 0.1}),
    slate = g => s.add('stone', g, {a: '#3c3450', b: '#1c1730', c: '#64567a', wear: 0.2})
  const ZS = [-1.9, -2.9, -4.0, -4.4, -5.1, -5.6, -6.6, -7.7],
    YS = [3.95, 3.66, 3.36, 3.22, 2.96, 3.08, 3.12, 3.3]
  const fill = (xs, salt) => {
    const rnd = chance(salt),
      top = 4.3,
      grid = xs.map((x, i) => ZS.map((z, j) => [x + (i && i < xs.length - 1 ? (rnd() - 0.5) * 0.35 : 0), YS[j] + (rnd() - 0.4) * 0.16, z + (j && j < ZS.length - 1 ? (rnd() - 0.5) * 0.2 : 0)]))
    for (let i = 0; i < xs.length - 1; i++)
      for (let j = 0; j < ZS.length - 1; j++) {
        const c = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]],
          mid = [0, 1, 2].map(k => c.reduce((a, p) => a + p[k], 0) / 4)
        mid[0] += (rnd() - 0.5) * 0.3
        mid[1] -= 0.06 + 0.12 * rnd()
        ;(j < 3 ? violet : j < 5 ? teal : slate)(hull([...c, ...c.map(p => [p[0], top, p[2]]), mid]))
      }
  }
  fill([-5.6, -4.6, -3.7, -2.8, -1.9], 101)
  fill([2.35, 3.2, 4.2, 5.2, 6.1, 7.0], 202)
  // the sides: facets of dark rock down the left wall to the floor in front, and at the far right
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
  wall(-5.3, 1, [-1.9, -2.7, -3.5, -4.2], [-0.1, 0.8, 1.7, 2.6, 3.4, 4.2], 303, violet)
  wall(-5.45, 1, [-4.2, -5.3, -6.4, -7.7], [1.95, 2.7, 3.4, 4.2], 404, slate)
  wall(6.95, -1, [-1.9, -3.2, -4.5, -6, -7.7], [2.1, 2.9, 3.6, 4.3], 505, slate)
  for (const [x0, x1, y0, salt] of [[-5.55, -1.9, 1.95, 606], [2.35, 7.05, 2.1, 707]]) {
    const rnd = chance(salt),
      n = Math.round((x1 - x0) / 0.9),
      at = Array.from({length: n + 1}, (_, i) => x0 + ((x1 - x0) * i) / n)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 2; j++) {
        const [b, t] = [y0 + j * 0.72, y0 + (j + 1) * 0.72],
          c = [[at[i], b, -7.62], [at[i + 1], b, -7.62], [at[i + 1], t, -7.62], [at[i], t, -7.62]]
        slate(hull([...c, ...c.map(p => [p[0], p[1], -7.8]), [(at[i] + at[i + 1]) / 2 + (rnd() - 0.5) * 0.3, (b + t) / 2, -7.45 - rnd() * 0.12]]))
      }
  }
}
