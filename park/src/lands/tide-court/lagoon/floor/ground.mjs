// The ground. Turnaround, as built:
//   stone   a thick oval river stone of 14 uneven sides, 3 cm high: a sunk foot, a belly that stands out a little, a cut edge and a flat
//           top with a three-toed footprint worn 6 mm into it, a film of water in the hollow. A dark damp seal where it meets the resin.
//   ripples four thin inlays round each stone (the fourth is a hairline between the second and third), flush, aqua inside, blue, then violet outside, each broken at two short joints.
//   tracks  three damp prints (a soft pad, three round toes apart) and two puddles: a dark film with a bead of water round it that catches light.
import {T, hull, TAU} from '../../../../style/pbr/kit.mjs'
import {CURB, TEAL, BEAD, RING, sheet, band, print} from './shared.mjs'

// middle and width of each stone, outer radius of its ripples
const STONES = [[-0.98, -2.125, 0.32, 0.54], [-0.56, -2.21, 0.39, 0.58], [-0.04, -2.41, 0.4, 0.6], [0.45, -2.63, 0.35, 0.56], [0.82, -2.89, 0.29, 0.42]]
const STONE = {a: '#e2c8ae', b: '#80604e', c: '#f6e2ca', wear: 0.35}
const WATER = {a: '#1e566a', b: '#082636', c: '#d8fbff', k: [0.6]}
const STRIP = -1.845 // the near edge of the curb: inlays stop here
const HOP = 12, // seconds between two hops
  FIRST = 6

export function ground(s) {
  const flat = [-Math.PI / 2, 0, 0]
  s.add('resin', new T.PlaneGeometry(14.5, 12.5), {at: [1.75, 0, -5.75], turn: flat, a: '#469ab4', b: '#286f8e', c: '#8ce8e8', k: [0.7]})
  // the curb between lagoon and walk, in lengths of 1.2 m, and the seam that runs back toward the washroom
  for (let x = -5.5; x < 9; x += 1.2) s.add('ceramic', slabOn(x + 0.004, -1.98, Math.min(9, x + 1.2) - 0.004, -1.845, 0.005), CURB)
  for (let z = -6.7; z < -3.35; z += 0.84) s.add('ceramic', slabOn(3.825, z + 0.004, 3.975, z + 0.836, 0.005), CURB)
  for (const x of [3.775, 4.01]) s.add('ceramic', slabOn(x, -6.7, x + 0.018, -3.35, 0.003), TEAL)

  const glow = {p: [], at: []}
  STONES.forEach(([x, z, w, R], i) => {
    const next = STONES[i + 1] ?? [1.2, -3.2],
      head = Math.atan2(next[0] - x, -(next[1] - z)),
      tone = STONE,
      outline = k => Array.from({length: 14}, (_, j) => {
        const a = (j / 14) * TAU + 0.05 * Math.sin(i * 7 + j * 2.3),
          r = k * (w / 2) * (1 + 0.018 * Math.sin(i * 3.1 + j * 4.7))
        return [x + r * Math.cos(a), z + 0.75 * r * Math.sin(a)]
      })
    const at = (k, y) => outline(k).map(([u, v]) => [u, y, v])
    s.add('stone', hull([...at(0.95, -0.002), ...at(1.01, 0.009), ...at(0.99, 0.018), ...at(0.93, 0.0245)]), tone)
    // the top: a cap with the hollow cut out of it
    const hole = print(x, z, w * 0.58, head, 12),
      cap = new T.Shape(outline(0.93).map(([u, v]) => new T.Vector2(u, -v)))
    cap.holes = hole.map(o => new T.Path(o.slice(0, -1).map(([u, v]) => new T.Vector2(u, -v))))
    const top = new T.ExtrudeGeometry(cap, {depth: 0.0035, bevelEnabled: true, bevelThickness: 0.0016, bevelSize: 0.005, bevelOffset: -0.005, bevelSegments: 1})
    s.add('stone', top, {at: [0, 0.026, 0], turn: flat, ...tone})
    for (const o of hole) s.add('water', film(o, 0.0262), WATER)
    s.add('ceramic', band(outline(0.9), outline(1.09), 0.0012), TEAL)

    for (const [k, wide, c, when] of [[0.48, 0.022, 0, 0], [0.68, 0.019, 1, 0.22], [0.84, 0.01, 0, 0.38], [1, 0.02, 2, 0.55]]) {
      const y = 0.0062 + i * 0.0002 + k * 0.0001
      for (const arc of arcs(x, z, R * k, wide, i * 1.7 + k * 4)) {
        s.add('ceramic', band(arc.inner, arc.outer, y), RING[c])
        const g = band(arc.inner, arc.outer, y + 0.0006).attributes.position.array
        glow.p.push(...g)
        for (let q = 0; q < g.length / 3; q++) glow.at.push(FIRST + i * 0.62 + when)
      }
    }
  })
  // damp tracks of three toes, turned toward the stones
  for (const [x, z] of [[2.31, -2.67], [2.82, -2.94], [3.13, -3.28]]) for (const o of print(x, z, 0.2, -2.15, 18)) damp(s, o, 0.004)
  const blot = (cx, cz, rx, rz, seed) => Array.from({length: 29}, (_, i) => {
    const a = ((i % 28) / 28) * TAU,
      k = 1 + 0.2 * Math.sin(3 * a + seed) + 0.11 * Math.sin(5 * a + seed * 3)
    return [cx + rx * k * Math.cos(a), cz + rz * k * Math.sin(a)]
  })
  damp(s, blot(2.11, -2.11, 0.2, 0.065, 1), 0.0045)
  damp(s, blot(1.52, -2.14, 0.06, 0.035, 4), 0.003)
  for (const [x, z, r] of [[2.34, -2.19, 0.017], [1.9, -2.22, 0.012], [1.63, -2.1, 0.009], [2.62, -2.55, 0.01], [3, -3.02, 0.012]]) damp(s, blot(x, z, r, r, x * 9), 0.0015)
  // small rings where water drips: by the bucket, the little boat and the table's foot
  for (const [x, z, R] of [[-0.62, -3.75, 0.2], [0.02, -3.95, 0.2], [0.86, -4.1, 0.16]])
    for (const k of [0.55, 1]) for (const arc of arcs(x, z, R * k, 0.007, R * 30 + k * 5 + x, 3, 0.5)) s.add('ceramic', band(arc.inner, arc.outer, 0.003), {...BEAD, smooth: 60})
  // a few violet chips that came off the crystals
  for (const [x, z, r, t] of [[2.24, -2.3, 0.016, 0.4], [2.31, -2.38, 0.01, 2], [2.16, -2.27, 0.008, 4], [2.52, -2.22, 0.012, 1.2]])
    s.add('ceramic', hull([0, 1, 2].flatMap(j => [[x + 1.8 * r * Math.cos(t + j * 2.1), 0.001, z + r * Math.sin(t + j * 2.1)]]).concat([[x, r * 0.8, z], [x + r * 0.5, r * 0.6, z]])), RING[2])

  // the guest nobody sees: every 12 seconds the ripples light up, stone after stone, inside to outside. Dark at time 0.
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(glow.p, 3)).setAttribute('when', new T.Float32BufferAttribute(glow.at, 1))
  const time = {value: 0}
  const m = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: {time},
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: 'attribute float when;uniform float time;varying float k;void main(){float d=(time-when-.12)/.2;k=exp(-d*d);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float k;void main(){if(k<.01)discard;gl_FragColor=vec4(vec3(.45,.95,1.)*k*.9,1.);}',
  }))
  m.name = 'floor hop'
  m.userData.moving = true
  s.own(m)
  return t => (time.value = t % HOP)
}
/** A flush tile from corner to corner, its top at y, with a small cut round the edge. */
function slabOn(x0, z0, x1, z1, y) {
  const c = 0.008,
    p = []
  for (const x of [x0, x1]) for (const z of [z0, z1]) p.push([x, -0.02, z], [x, y - 0.004, z], [x + (x === x0 ? c : -c), y, z + (z === z0 ? c : -c)])
  return hull(p)
}
/** Rings broken at short joints; what would cross onto the walk is cut away. */
function arcs(cx, cz, r, wide, turn, gaps = 2, open = 0.09) {
  const out = []
  for (let g = 0; g < gaps; g++) {
    const a = turn + (g / gaps) * TAU,
      n = Math.ceil((r * TAU) / gaps / 0.09) + 2
    let inner = [],
      outer = []
    const close = () => (inner.length > 1 && out.push({inner, outer}), (inner = []), (outer = []))
    for (let i = 0; i <= n; i++) {
      const t = a + (i / n) * (TAU / gaps - open),
        at = k => [cx + k * Math.cos(t), cz + k * Math.sin(t)],
        q = at(r + wide / 2)
      if (q[1] > STRIP) close()
      else inner.push(at(r - wide / 2)), outer.push(q)
    }
    close()
  }
  return out
}
/** A flat fill of a closed outline around its middle. */
function film(outline, y) {
  const n = outline.length - 1,
    mid = outline.slice(0, n).reduce((a, [x, z]) => [a[0] + x / n, a[1] + z / n], [0, 0])
  return sheet(Array.from({length: n}, (_, i) => [[mid[0], y, mid[1]], [outline[i][0], y, outline[i][1]], [outline[i + 1][0], y, outline[i + 1][1]]]))
}
/** Water standing on the floor: a dark film and the bead round its edge. high: how far the bead stands up. */
function damp(s, outline, high) {
  s.add('water', film(outline, high * 0.5), WATER)
  const n = outline.length - 1,
    mid = outline.slice(0, n).reduce((a, [x, z]) => [a[0] + x / n, a[1] + z / n], [0, 0]),
    ring = (k, y) => outline.map(([x, z]) => {
      const d = Math.hypot(x - mid[0], z - mid[1]) || 1
      return [x + ((x - mid[0]) / d) * k, y, z + ((z - mid[1]) / d) * k]
    }),
    wide = Math.min(0.007, high * 2),
    [a, b, c] = [ring(-wide, high * 0.5), ring(-wide * 0.3, high), ring(wide * 0.4, 0.0004)],
    t = []
  for (let i = 0; i < n; i++) for (const [p, q] of [[a, b], [b, c]]) t.push([p[i], p[i + 1], q[i + 1]], [p[i], q[i + 1], q[i]])
  s.add('ceramic', sheet(t), {...BEAD, smooth: 60})
}
