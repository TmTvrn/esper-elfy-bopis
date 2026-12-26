// The glass sun, the teal Post Moon in its ring, and three small moons that travel on the tracks of rings.mjs.
import {Set3, T, turned, tube, block, join, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD} from './looks.mjs'
import {track, stand} from './rings.mjs'
import {globe, glassAlight, stud, strokes, sign, WAX} from './works.mjs'
export const ready = true
export const SUN = [2.95, 3.66, 2.97]
export const TEAL = [1.26, 3.7, 4.22]
// [track, angle now, how far it swings to and fro (in radians, or it would hit the teal planet), radius, how far below the track]
export const MOONS = {rose: [3, 4.29, 0.35, 0.235, 0.02], pearl: [3, 0.55, 0.3, 0.12, 0.1], blush: [1, 1.18, 0.25, 0.17, 0.04]}
const SM = {smooth: 40}
const cos = Math.cos,
  sin = Math.sin

/** Brass wire along rows of points. */
const wires = (rows, r, n = 4) => join(rows.map(p => tube(p, r, {n, straight: true})))
/** A ball of glass between fine ribs: `n` panes round, `m` from pole to pole. */
function moon(r, n, m, wire, seed, sides = 4) {
  const lats = Array.from({length: m * 2 + 1}, (_, k) => {
      const b = PI / 2 - 0.12 - (k / (m * 2)) * (PI - 0.24)
      return [r * sin(b), r * cos(b)]
    }),
    glass = globe(lats, n * 2, {seed, per: () => 2}),
    P = glass.userData.rings
  // one tone for a pane, though it is made of four facets
  const T_ = glass.attributes.tone
  for (let i = 0; i < T_.count; i++) {
    const quad = Math.floor(i / 6),
      k = Math.floor(quad / (n * 2)) >> 1,
      j = (quad % (n * 2)) >> 1,
      v = Math.sin(j * 127.1 + k * 311.7 + seed * 74.7) * 43758.5453
    T_.setX(i, v - Math.floor(v))
  }
  // round to the light, so that only the ribs draw the panes
  const N = glass.attributes.position.array.map((_, i, A) => A[i])
  glass.setAttribute('normal', new T.Float32BufferAttribute(N, 3)).normalizeNormals()
  const up = P.map(l => l.map(p => p.map(v => v * 1.006))),
    ribs = [
      ...Array.from({length: n}, (_, i) => up.map(l => l[i * 2])),
      ...Array.from({length: m - 1}, (_, k) => {
        const l = up[(k + 1) * 2]
        return [...l, l[0]]
      }),
    ]
  return {glass, ribs: wires(ribs, wire, sides)}
}

export function build() {
  const s = new Set3('sun'),
    own = (g, m, into, at = [0, 0, 0]) => {
      const mesh = new T.Mesh(g, m)
      mesh.name = 'glass alight'
      mesh.position.set(...at)
      into.add(mesh)
      return mesh
    }

  // ---- the sun: a lantern of twelve sides. The big panes below, a zigzag seam round the waist, small panes above
  const R = 0.48,
    LATS = [[0.455, 0.12], [0.36, 0.3], [0.19, 0.445], [0.0, 0.468, 0.055], [-0.22, 0.425], [-0.395, 0.235], [-0.475, 0.055]],
    AMBER = {a: '#ffb020', b: '#b04e04', hot: '#ffec90', core: [-0.05, -0.2, -0.06], k: [1.14, 0.22, 0.4, 2]},
    ball = globe(LATS, 12, {seed: 3, per: k => (k < 3 ? 1 : 2)}),
    P = ball.userData.rings,
    seams = []
  for (let i = 0; i < 12; i++) {
    if (i % 2 === 0) for (const k of [3, 4, 5]) seams.push([P[k][i], P[k + 1][i]])
    seams.push([P[2][i], P[3][i]], [P[0][i], P[1][i]], [P[1][i], P[2][i]])
  }
  for (const k of [1, 2, 3, 5, 6]) seams.push([...P[k], P[k][0]])
  // the rays: a crown that opens toward whoever comes in, and six more behind it
  const view = new T.Vector3(SUN[0], SUN[1] - 1.53, SUN[2]).normalize(),
    right = view.clone().cross(new T.Vector3(0, 1, 0)).normalize(),
    up = right.clone().cross(view),
    pos = [],
    tone = [],
    foot = [],
    // turn: 0 is straight up as seen from the entrance, clockwise. back: how far the ray leans away from there
    ray = (turn, back, long, wide, k = 0, root = 0.4) => {
      const d = up.clone().multiplyScalar(cos(turn) * cos(back)).addScaledVector(right, sin(turn) * cos(back)).addScaledVector(view, sin(back)),
        side = d.clone().cross(view).normalize(),
        over = side.clone().cross(d),
        base = d.clone().multiplyScalar(root),
        tip = d.clone().multiplyScalar(long),
        B = [[wide, 0], [0, wide * 0.8], [-wide, 0], [0, -wide * 0.8]].map(([x, y]) => base.clone().addScaledVector(side, x).addScaledVector(over, y))
      B.forEach((b, i) => {
        const c = B[(i + 1) % 4],
          mid = 0.34,
          [b1, c1] = [b.clone().lerp(tip, mid), c.clone().lerp(tip, mid)],
          put = (v, f) => (pos.push(...v), tone.push([0.75, 0.35, 0.55, 0.2][(i + k) % 4]), foot.push(f))
        for (const [v, f] of [[b, 0.02], [c1, 0.45], [b1, 0.45], [b, 0.02], [c, 0.02], [c1, 0.45], [b1, 0.45], [c1, 0.45], [tip, 1]]) put(v, f)
        seams.push([b.toArray(), tip.toArray()])
      })
    }
  ray(0, 0.06, 0.7, 0.15)
  ray(0.44, 0.45, 0.72, 0.075, 1)
  ray(-0.44, 0.45, 0.72, 0.075, 1)
  for (const e of [-1, 1]) {
    ray(e * 0.92, 0.05, 0.93, 0.155, 2 + e)
    ray(e * 1.42, 0.12, 0.8, 0.09, 1)
    ray(e * 1.84, 0.02, 0.93, 0.105, 2)
    ray(e * 2.4, 0.3, 0.72, 0.075, 3)
  }
  // and for those who stand behind it: six round the far side and one straight away. The ball hides them from the entrance
  for (let i = 0; i < 6; i++) ray(0.52 + (i * TAU) / 6, 1, i % 5 ? 0.88 : 0.76, 0.135, i)
  ray(0, 1.5, 0.92, 0.14, 2)
  // a few lean toward the entrance, or the ball is bare from the kiosk
  for (const e of [-1, 1]) {
    ray(e * 0.68, -0.55, 0.76, 0.085, 1)
    ray(e * 1.6, -0.6, 0.78, 0.095, 2)
    ray(e * 2.35, -0.35, 0.74, 0.085)
  }
  const spikes = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('tone', new T.Float32BufferAttribute(tone, 1)).setAttribute('foot', new T.Float32BufferAttribute(foot, 1))
  {
    // the ball and its rays in one mesh, every pane flat
    const g = new T.BufferGeometry(),
      both = (n, k) => g.setAttribute(n, new T.Float32BufferAttribute([...ball.attributes[n].array, ...spikes.attributes[n].array], k))
    both('position', 3), both('tone', 1), both('foot', 1)
    g.computeVertexNormals()
    const N = g.attributes.normal,
      Q = g.attributes.position
    for (let i = 0; i < N.count; i++) if (N.getX(i) * Q.getX(i) + N.getY(i) * Q.getY(i) + N.getZ(i) * Q.getZ(i) < 0 && g.attributes.foot.getX(i) === 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i))
    const m = glassAlight(AMBER)
    m.side = T.DoubleSide
    own(g, m, s.group, SUN)
  }
  const SEAM = {...GOLD, a: '#b0762c', b: '#5a2e0a', wear: 0.2, rough: 0.36}
  s.add('brass', wires(seams, 0.012), {at: SUN, ...SEAM, ...SM})
  s.add('brass', turned([[0, -0.535], [0.018, -0.53], [0.03, -0.51], [0.02, -0.495], [0.035, -0.485], [0.062, -0.475], [0.062, -0.46], [0, -0.455]], 10), {at: SUN, ...GOLD, ...SM})
  s.add('brass', turned([[0.16, 0.42], [0.15, 0.45], [0.09, 0.47], [0.06, 0.5], [0.06, 0.62]], 12), {at: SUN, ...GOLD, ...SM})

  // ---- the Post Moon, threaded on the second track like a bead
  const post = moon(0.42, 14, 6, 0.0045, 5)
  own(post.glass, glassAlight({a: '#18b4a8', b: '#06405a', hot: '#7ffff0', core: [0, -0.26, 0], k: [0.95, 0.15, 1, 0.75]}), s.group, TEAL)
  s.add('brass', post.ribs, {at: TEAL, ...DARK_GOLD, a: '#c49a58', ...SM})
  s.add('brass', turned([[0, -0.462], [0.03, -0.456], [0.04, -0.44], [0.066, -0.43], [0.074, -0.412], [0.06, -0.4]], 12), {at: TEAL, ...DARK_GOLD, ...SM})
  s.add('brass', turned([[0.085, 0.4], [0.08, 0.425], [0.04, 0.44], [0.018, 0.45], [0.014, 0.6]], 12), {at: TEAL, ...DARK_GOLD, ...SM})
  // where the track runs into the glass
  for (let k = 0, was = 0; k <= 400; k++) {
    const a = 3.4 + (k / 400) * 1.8,
      p = track(1, a),
      inside = Math.hypot(...p.map((v, i) => v - TEAL[i])) < 0.42
    if (k && inside !== was) {
      const {d} = stand(1, a)
      if (!inside) d.negate()
      s.add('brass', turned([[0.13, -0.05], [0.15, -0.04], [0.15, -0.015], [0.128, 0.0], [0.128, 0.03], [0.0, 0.05]].reverse().map(([r, y]) => [r, -y]), 14), {matrix: new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d)).setPosition(...p), ...DARK_GOLD, ...SM})
    }
    was = inside
  }
  // its ring: flat, two rims and a cut field, rolled a little to one side
  const away = new T.Vector3(TEAL[0], 0, TEAL[2]).normalize(),
    ringM = new T.Matrix4().makeRotationAxis(away, -0.34).setPosition(...TEAL),
    O = {matrix: ringM, ...SM}
  for (const [a, b] of [[0.565, 0.605], [0.745, 0.785]]) s.add('brass', turned([[a + 0.008, -0.022], [b - 0.008, -0.022], [b, -0.014], [b, 0.014], [b - 0.008, 0.022], [a + 0.008, 0.022], [a, 0.014], [a, -0.014], [a + 0.008, -0.022]], 44), {...O, ...GOLD})
  s.add('brass', turned([[0.6, -0.009], [0.75, -0.009], [0.75, 0.009], [0.6, 0.009], [0.6, -0.009]], 44), {...O, ...GOLD, a: '#d8a44e', b: '#40240c', rough: 0.2})
  for (const e of [-1, 1])
    for (let k = 0; k < 40; k++) {
      const M = ringM.clone().multiply(new T.Matrix4().makeRotationY((k / 40) * TAU)).multiply(new T.Matrix4().makeTranslation(0, e * 0.0105, 0.675)).multiply(new T.Matrix4().makeRotationX(e > 0 ? -PI / 2 : PI / 2))
      if (k % 5 === 0) s.add('brass', stud(0.015, 6).rotateX(PI / 2), {matrix: M, ...GOLD, ...SM})
      else s.add('enamel', strokes(k % 5 === 3 ? [[-0.014, -0.045, -0.014, 0.045, 0.009], [0.014, -0.045, 0.014, 0.045, 0.009]] : sign(k * 7, 0, 0, 0.082)), {matrix: M, ...WAX})
    }
  // four spokes hold the ring
  for (let k = 0; k < 4; k++) {
    const a = 0.785 + (k * PI) / 2
    s.add('brass', tube([[0.41 * cos(a), 0, 0.41 * sin(a)], [0.57 * cos(a), 0, 0.57 * sin(a)]], 0.012, {n: 6, straight: true}), {...O, ...DARK_GOLD})
  }

  // ---- the small moons, each under a carriage that runs on its track
  const KIND = {
      rose: [{a: '#ff3f9e', b: '#8a1458', hot: '#ffc4e0', core: [0, -0.12, 0], k: [0.85, 0.09, 1, 0]}, 10],
      blush: [{a: '#ff52a6', b: '#9a1a62', hot: '#ffd0e4', core: [0, -0.06, 0], k: [0.85, 0.07, 1, 0]}, 9],
      pearl: [{a: '#ffe0b4', b: '#b88a64', hot: '#fffae0', core: [0, 0, 0], k: [0.7, 0.05, 0.7, 0]}, 8],
    },
    go = []
  for (const [name, [k, a, swing, r, drop]] of Object.entries(MOONS)) {
    const [look, n] = KIND[name],
      at = track(k, a),
      part = s.part(name, at),
      y = -drop - r - 0.05,
      m = moon(r, n, 5, 0.0032, n, 3)
    own(m.glass, glassAlight(look), part, [0, y, 0])
    s.add('brass', m.ribs, {into: name, at: [0, y, 0], ...GOLD, ...SM})
    const g = (geo, o = {}) => s.add('brass', geo, {into: name, ...GOLD, ...SM, ...o})
    // a belt a little above the middle with two bolts, a cap, and the hook of the carriage
    const by = 0.34,
      br = Math.sqrt(1 - by * by) * r
    if (name !== 'pearl') g(turned([[br - 0.004, by * r - 0.02], [br + 0.012, by * r - 0.016], [br + 0.014, by * r], [br + 0.01, by * r + 0.014], [br - 0.012, by * r + 0.018]], 24), {at: [0, y, 0]})
    g(turned([[r * 0.42, r * 0.9], [r * 0.36, r * 0.97], [r * 0.14, r * 1.05], [0.012, r * 1.1], [0.011, -y - 0.03]], 12), {at: [0, y, 0]})
    g(turned([[0, -r * 1.08], [r * 0.09, -r * 1.05], [r * 0.16, -r * 0.99], [r * 0.16, -r * 0.95]], 8), {at: [0, y, 0]})
    const {o} = stand(k, a),
      turn = Math.atan2(o.x, o.z)
    g(block(0.08, 0.024, [0, 0.26, 0.2, 0.17][k], 0.007), {at: [0, -0.052, 0], turn: [0, turn, 0]})
    for (const e of [-1, 1]) g(block(0.07, 0.09, 0.016, 0.005), {at: [o.x * e * [0, 0.13, 0.1, 0.082][k], -0.01, o.z * e * [0, 0.13, 0.1, 0.082][k]], turn: [0, turn, 0]})
    go.push([part, k, a, swing])
  }
  return {
    group: s.finish(),
    tick(t) {
      go.forEach(([p, k, a, swing], i) => {
        const f = a + swing * sin(t * (0.09 + 0.02 * i))
        p.position.set(...track(k, f))
        p.rotation.y = f - a // the tracks run against the clock seen from above, and so does the turn
      })
    },
  }
}
