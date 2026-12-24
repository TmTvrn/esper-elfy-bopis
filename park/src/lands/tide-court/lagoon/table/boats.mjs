// Toy sailboats: a wooden hull with a chine, deck and rudder, two bellied cloth sails with corded hems and one mark of this world each.
import {T, V, turned, slab, tube, ball, join, TAU, PI} from '../../../../style/pbr/kit.mjs'
import {skin, quad, sheet} from './shapes.mjs'

// along the hull: place, half beam, keel height, sheer height (all as parts of length, beam and depth)
const STATIONS = [[-0.5, 0.66, 0.34, 1.02], [-0.36, 0.9, 0.08, 0.92], [-0.14, 1, 0, 0.86], [0.08, 0.98, 0, 0.86], [0.27, 0.8, 0.06, 0.94], [0.4, 0.5, 0.24, 1.08], [0.5, 0.03, 0.72, 1.24]]

/** The hull. Bow toward +x, bottom at 0. */
export function hullShape(L, H = L * 0.2, B = L * 0.36) {
  const cut = STATIONS.map(([x, b, k, y]) => ({x: x * L, b: (b * B) / 2, k: k * H, y: y * H})),
    side = (c, e) => [[c.x, c.y, e * c.b], [c.x, c.y - 0.34 * H, e * c.b * 0.96], [c.x, c.k + 0.16 * (c.y - c.k), e * c.b * 0.6], [c.x, c.k, 0]],
    out = [],
    deck = [],
    rims = [[], []]
  for (let i = 0; i < cut.length - 1; i++) {
    const [p, q] = [cut[i], cut[i + 1]]
    for (const e of [-1, 1]) {
      const [a, b] = [side(p, e), side(q, e)]
      for (let j = 0; j < 3; j++) out.push(...quad(a[j], b[j], b[j + 1], a[j + 1]))
    }
    deck.push(...quad([p.x, p.y - 0.1 * H, -p.b * 0.9], [p.x, p.y - 0.1 * H, p.b * 0.9], [q.x, q.y - 0.1 * H, q.b * 0.9], [q.x, q.y - 0.1 * H, -q.b * 0.9]))
  }
  const s = side(cut[0], 1),
    t = side(cut[0], -1)
  out.push(...quad(s[0], s[1], t[1], t[0]), ...quad(s[1], s[2], t[2], t[1]), [s[2], s[3], t[2]])
  for (const c of cut) rims[0].push([c.x, c.y, c.b]), rims[1].push([c.x, c.y, -c.b])
  const stripe = rims.map((r, i) => tube(r.map(([x, y, z]) => [x * 0.99, y - 0.36 * H, z + (i ? -1 : 1) * 0.003]), L * 0.009, {n: 5, straight: true}))
  return {
    wood: join([
      skin(out, [0, H * 0.7, 0]),
      // rubbing strake and rudder
      ...stripe,
      new T.BoxGeometry(L * 0.07, H * 0.85, L * 0.018).translate(-0.53 * L, H * 0.55, 0),
      tube([[-0.53 * L, H * 0.95, 0], [-0.44 * L, H * 1.2, 0]], L * 0.012, {n: 5, straight: true}),
    ]),
    deck: join([skin(deck, [0, -9, 0]), ...rims.map(r => tube(r, L * 0.015, {n: 6, straight: true})), tube([rims[0][0], rims[1][0]], L * 0.015, {n: 6, straight: true})]),
  }
}
/** A sail between mast (u = 0) and leech (u = 1); h runs from the foot to the head. */
const sailPoint = (mast, head, clew, belly) => (u, h, off = 0) => {
  const a = V(mast).lerp(V(head), h),
    b = V(clew).lerp(V(head), h),
    p = a.lerp(b, u * 1)
  p.z += belly * Math.sin(PI * u) * Math.sin(PI * Math.min(1, h * 0.8 + 0.1)) + off
  return p.toArray()
}
const MARKS = {
  ring: [Array.from({length: 17}, (_, i) => [0.5 + 0.24 * Math.cos((i / 16) * TAU), 0.3 + 0.13 * Math.sin((i / 16) * TAU)]), Array.from({length: 9}, (_, i) => [0.5 + 0.08 * Math.cos((i / 8) * TAU), 0.3 + 0.045 * Math.sin((i / 8) * TAU)])],
  drop: [[[0.45, 0.5], [0.57, 0.36], [0.64, 0.27], [0.59, 0.19], [0.45, 0.165], [0.31, 0.19], [0.27, 0.27], [0.33, 0.36], [0.45, 0.5]]],
  wave: [[[0.14, 0.2], [0.3, 0.29], [0.46, 0.22], [0.62, 0.15], [0.78, 0.24], [0.74, 0.3], [0.68, 0.27]], [[0.18, 0.1], [0.32, 0.15], [0.46, 0.1], [0.6, 0.06]]],
}
/**
 * A whole boat into part `into` (or none). plan: {L, tall, wood, pale, sails: [[x of clew, height of head, color fn(h) → 0 | 1]], mark, markOn}
 * cols: the two cloth colors and the wood, as [material, options].
 */
export function boat(s, {L, tall, cols, big, small, mark, markOn = 'big', mast = 0.04, into, at = [0, 0, 0], yaw = 0, H = L * 0.2}) {
  const o = {at, turn: [0, yaw, 0], into},
    add = (k, g, more) => s.add(cols[k][0], g, {...cols[k][1], ...o, ...more}),
    h = hullShape(L, H),
    mx = mast * L,
    foot = H * 1.25,
    top = tall - 0.035
  add('wood', h.wood)
  add(cols.deck ? 'deck' : 'pale', h.deck)
  const face = Math.sign(Math.cos(yaw)) || 1
  const mk = cols.mast ? 'mast' : 'wood'
  add(mk, turned([[L * 0.022, H * 0.5], [L * 0.02, tall - 0.03], [0, tall - 0.028]], 8).translate(mx, 0, 0))
  add('wood', join([ball(L * 0.035, 1).translate(mx, tall - 0.012, 0), new T.BoxGeometry(L * 0.1, L * 0.03, L * 0.06).translate(mx - L * 0.1, H * 0.86, 0)]))
  add('pale', ball(L * 0.022, 1).translate(mx, tall + 0.016, 0))
  for (const [which, plan] of [['big', big], ['small', small]]) {
    const clew = [mx + plan.reach * L, foot + 0.01, 0],
      head = [mx + Math.sign(plan.reach) * L * 0.03, top * plan.high, 0],
      from = [mx + Math.sign(plan.reach) * L * 0.028, foot, 0],
      f = sailPoint(from, head, clew, L * 0.09),
      bands = plan.bands || [plan.color]
    bands.forEach((color, i) => add(color, sheet((u, v) => f(plan.reach * face > 0 ? u : 1 - u, (i + v) / bands.length), 6, bands.length > 1 ? 2 : 7)))
    const line = (g, n = 10) => Array.from({length: n + 1}, (_, i) => f(...g(i / n)))
    for (const g of [t => [0, t], t => [1, t], t => [t, 0]]) add('pale', tube(line(g), L * 0.01, {n: 5, straight: true}))
    // boom under the foot of the sail
    add(mk, tube([[mx, foot - 0.016, 0], [clew[0] + Math.sign(plan.reach) * L * 0.035, foot - 0.006, 0]], L * 0.017, {n: 6, straight: true}))
    add('pale', ball(L * 0.025, 0).translate(clew[0] + Math.sign(plan.reach) * L * 0.045, foot - 0.006, 0))
    // a stay from the masthead to the end of the deck
    add('wood', tube([[mx, tall - 0.04, 0], [Math.sign(plan.reach) * L * 0.49, H * 1.1, 0]], 0.0022, {n: 4, straight: true}))
    if (which === markOn && mark) for (const m of MARKS[mark.name]) add(mark.color, tube(m.map(([u, v]) => f(u, v, 0.006 * face)), L * 0.021, {n: 5, straight: true}))
  }
  // pennant
  add(big.color ?? big.bands[0], slab([[0, 0], [-L * 0.17, L * 0.025], [-L * 0.11, L * 0.045], [-L * 0.17, L * 0.072], [0, L * 0.085]], 0.005, 0).translate(mx, tall - L * 0.11, -0.0025))
}
