// The ground. Turnaround, as built:
//   stone   a thick oval river stone of 20 uneven sides, 3 cm high: a sunk foot, a broad cut edge with a few chips knocked out of it and
//           a plain flat top, worn smooth. A dark damp seal where it meets the resin.
//   ripples three thin inlays round each stone, flush, aqua inside, blue, then violet outside. Where two sets meet, the neighbor's wins
//           the middle: no line crosses into another stone's inner water, and all stop short of the stones.
//   tracks  three damp prints of three round toes, left and right of a line as somebody walks, and two puddles: a dark film with a bead.
import {T, hull, TAU} from '../../../../style/pbr/kit.mjs'
import {CURB, SEAL, BEAD, STONE, RING, sheet, band, print} from './shared.mjs'

// middle and width of each stone, outer radius of its ripples
const STONES = [[-0.98, -2.125, 0.32, 0.54], [-0.56, -2.21, 0.39, 0.58], [-0.04, -2.41, 0.4, 0.6], [0.45, -2.63, 0.35, 0.56], [0.82, -2.89, 0.29, 0.42]]
const WATER = {a: '#1e566a', b: '#082636', c: '#d8fbff', k: [0.6]}
const STRIP = -1.845 // the near edge of the curb: inlays stop here
const HOP = 12, // seconds between two hops
  FIRST = 6

export function ground(s) {
  const flat = [-Math.PI / 2, 0, 0]
  s.add('resin', new T.PlaneGeometry(14.5, 12.5), {at: [1.75, 0, -5.75], turn: flat, a: '#308cb4', b: '#176690', c: '#8ce8e8', k: [0.7]})
  // the strip between lagoon and walk and the seam that runs back toward the washroom: each one quiet band with hairline joints
  s.add('ceramic', slabOn(-5.5, -1.98, 9, -1.845, 0.005), CURB)
  s.add('ceramic', slabOn(3.825, -6.7, 3.975, -3.35, 0.005), CURB)
  const line = (x0, z0, x1, z1) => s.add('ceramic', sheet([[[x0, 0.0054, z0], [x1, 0.0054, z0], [x1, 0.0054, z1]], [[x0, 0.0054, z0], [x1, 0.0054, z1], [x0, 0.0054, z1]]]), SEAL)
  line(-5.5, -1.98, 9, -1.974)
  line(3.825, -6.7, 3.831, -3.35)
  for (let x = -3.1; x < 9; x += 2.4) line(x, -1.974, x + 0.003, -1.853)
  line(3.831, -4.95, 3.967, -4.947)

  const glow = {p: [], at: []}
  STONES.forEach(([x, z, w, R], i) => {
    const [rx, rz] = [w / 2, 0.375 * w],
      chips = 5 + (i % 3), // 5 to 7 in the cut edge
      pts = [],
      seal = [[], []]
    for (let j = 0; j <= 32; j++) {
      const a = ((j % 32) / 32) * TAU + 0.03 * Math.sin(i * 7 + (j % 32) * 2.3),
        k = 1 + 0.008 * Math.sin(i * 3.1 + (j % 32) * 4.7),
        at = (inset, y) => [x + (rx * k - inset) * Math.cos(a), y, z + (rz * k - inset) * Math.sin(a)]
      seal[0].push([x + (rx * k - 0.006) * Math.cos(a), z + (rz * k - 0.006) * Math.sin(a)])
      seal[1].push([x + (rx * k + 0.006) * Math.cos(a), z + (rz * k + 0.006) * Math.sin(a)])
      if (j === 32) break
      const chip = ((j * chips + i * 7) % 32) < chips
      pts.push(at(0.006, -0.002), at(0, 0.01), chip ? at(0.007, 0.014) : at(0.002, 0.019), at(chip ? 0.027 : 0.022, 0.034))
    }
    s.add('stone', hull(pts), STONE)
    s.add('ceramic', band(seal[0], seal[1], 0.0012), SEAL)

    // no line comes closer than 2 cm to a stone, nor inside the middle ring of a neighbor
    const hidden = ([u, v]) => v > STRIP || STONES.some(([sx, sz, sw, sR], j) => ((u - sx) / (sw / 2 + 0.025)) ** 2 + ((v - sz) / (0.375 * sw + 0.025)) ** 2 < 1 || (j > i && Math.hypot(u - sx, v - sz) < 0.5 * sR))
    for (const [k, wide, c, when] of [[0.5, 0.013, 0, 0], [0.7, 0.013, 1, 0.25], [1, 0.015, 2, 0.5]]) {
      const y = 0.0062 + i * 0.0002 + k * 0.0001
      for (const arc of arcs(x, z, R * k, wide, i * 1.7 + k * 4, hidden)) {
        s.add('ceramic', band(arc.inner, arc.outer, y), RING[c])
        const g = band(arc.inner, arc.outer, y + 0.0006).attributes.position.array
        glow.p.push(...g)
        for (let q = 0; q < g.length / 3; q++) glow.at.push(FIRST + i * 0.62 + when)
      }
    }
  })
  // damp tracks of three toes, turned toward the stones, 6 cm to either side of the way walked
  ;[[2.31, -2.67], [2.82, -2.94], [3.13, -3.28]].forEach(([x, z], i) => {
    const side = i % 2 ? -0.06 : 0.06
    damp(s, print(x + side * 0.6, z + side * 0.8, -2.15), 0.004, 0.0028)
  })
  const blot = (cx, cz, rx, rz, seed) => Array.from({length: 29}, (_, i) => {
    const a = ((i % 28) / 28) * TAU,
      k = 1 + 0.2 * Math.sin(3 * a + seed) + 0.11 * Math.sin(5 * a + seed * 3)
    return [cx + rx * k * Math.cos(a), cz + rz * k * Math.sin(a)]
  })
  damp(s, blot(2.11, -2.11, 0.2, 0.065, 1), 0.0045)
  for (const [x, z, r] of [[2.34, -2.19, 0.017], [1.9, -2.22, 0.012], [1.63, -2.1, 0.009], [2.62, -2.55, 0.01], [3, -3.02, 0.012]]) damp(s, blot(x, z, r, r, x * 9), 0.0015)
  // small rings where water drips: by the bucket, the little boat and the table's foot
  for (const [x, z, R] of [[-0.62, -3.75, 0.2], [0.02, -3.95, 0.2], [0.86, -4.1, 0.16]])
    for (const k of [0.55, 1]) for (const arc of arcs(x, z, R * k, 0.007, R * 30 + k * 5 + x, v => v[1] > STRIP, 3, 0.5)) s.add('ceramic', band(arc.inner, arc.outer, 0.003), {...BEAD, smooth: 60})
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
/** Rings broken at short joints; what `hidden` says is cut away. */
function arcs(cx, cz, r, wide, turn, hidden, gaps = 2, open = 0.09) {
  const out = []
  for (let g = 0; g < gaps; g++) {
    const a = turn + (g / gaps) * TAU,
      n = Math.ceil((r * TAU) / gaps / 0.05) + 2
    let inner = [],
      outer = []
    const close = () => (inner.length > 1 && out.push({inner, outer}), (inner = []), (outer = []))
    for (let i = 0; i <= n; i++) {
      const t = a + (i / n) * (TAU / gaps - open),
        at = k => [cx + k * Math.cos(t), cz + k * Math.sin(t)],
        [p, q] = [at(r - wide / 2), at(r + wide / 2)]
      if (hidden(p) || hidden(q)) close()
      else inner.push(p), outer.push(q)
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
/** Water standing on the floor: a dark film and the bead round its edge. high: how far the bead stands up, width: of its slope. */
function damp(s, outline, high, width) {
  s.add('water', film(outline, high * 0.5), WATER)
  const n = outline.length - 1,
    mid = outline.slice(0, n).reduce((a, [x, z]) => [a[0] + x / n, a[1] + z / n], [0, 0]),
    ring = (k, y) => outline.map(([x, z]) => {
      const d = Math.hypot(x - mid[0], z - mid[1]) || 1
      return [x + ((x - mid[0]) / d) * k, y, z + ((z - mid[1]) / d) * k]
    }),
    wide = width ?? Math.min(0.007, high * 2),
    [a, b, c] = [ring(-wide, high * 0.5), ring(-wide * 0.3, high), ring(wide * 0.4, 0.0004)],
    t = []
  for (let i = 0; i < n; i++) for (const [p, q] of [[a, b], [b, c]]) t.push([p[i], p[i + 1], q[i + 1]], [p[i], q[i + 1], q[i]])
  s.add('ceramic', sheet(t), {...BEAD, smooth: 60})
}
