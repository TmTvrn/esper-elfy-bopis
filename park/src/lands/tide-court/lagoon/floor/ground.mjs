// The ground. Turnaround, as built (see refs/floor/stepping-stone.webp):
//   stone   a worn oval river stone of 32 sides, 3.4 cm high: 3 to 5 angular chips in the beveled rim, a shallow polished hollow in the
//           middle (3.8 mm deep), a dark damp foot collar all around, and one fine hairline crack in the largest stone.
//   ripples four soft inlaid light rings per stone (3 turquoise, 1 violet outside), 1.6 cm inner to 1.0 cm outer, 2 mm above the floor,
//           paler core and darker edge, 1 or 2 short gaps. Nearer stones cover farther ones cleanly with zero crossings.
//   tracks  seven damp 3-toe tracks (16 cm long, no pad) from right front to the washroom, dark wet blue inside with bright water rim,
//           and a rounded-lobe violet puddle with a pale rim and two drops beside it.
import {T, hull, TAU} from '../../../../style/pbr/kit.mjs'
import {CURB, SEAL, BEAD, STONE, RING, sheet, band, print} from './shared.mjs'

// middle and width of each stone, outer radius of its ripples (ordered nearest to farthest)
const STONES = [[-0.98, -2.125, 0.32, 0.54], [-0.56, -2.21, 0.39, 0.58], [-0.04, -2.41, 0.4, 0.6], [0.45, -2.63, 0.35, 0.56], [0.82, -2.89, 0.29, 0.42]]
const WATER = {a: '#103c52', b: '#051a28', c: '#d8fbff', k: [0.6]}
const RIM = {...BEAD, smooth: 60}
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
      {stone, collar} = riverStone(x, z, rx, rz, i)
    s.add('stone', stone, STONE)
    s.add('ceramic', collar, SEAL)
    if (i === 2) s.add('ceramic', crackRibbon(x, z, rx, rz), SEAL)

    // Nearer stone's violet ring covers farther stones cleanly; no crossings anywhere.
    const hidden = ([u, v]) =>
      v > STRIP ||
      STONES.some(
        ([sx, sz, sw, sR], j) =>
          ((u - sx) / (sw / 2 + 0.025)) ** 2 + ((v - sz) / (0.375 * sw + 0.025)) ** 2 < 1 ||
          (j < i && Math.hypot(u - sx, v - sz) < sR + 0.012),
      )
    // Three evenly spaced turquoise rings + one violet ring outside; 1.6 cm inner to 1.0 cm outer, 2 mm above floor.
    const rings = [
      [0.46, 0.016, false, 0],
      [0.64, 0.014, false, 0.2],
      [0.82, 0.012, false, 0.4],
      [1.0, 0.01, true, 0.6],
    ]
    rings.forEach(([k, wide, violet, when], rIdx) => {
      const y = 0.002 + i * 0.00004 + rIdx * 0.00001,
        gaps = (i + rIdx) % 2 === 0 ? 1 : 2,
        edgeLook = violet ? RING[2] : RING[1],
        coreLook = violet ? RIM : RING[0]
      for (const arc of arcs(x, z, R * k, wide, i * 1.7 + rIdx * 2.1, hidden, gaps, 0.045, violet ? 0.14 : 0.25)) {
        s.add('ceramic', band(arc.inner, arc.outer, y), edgeLook)
        s.add('ceramic', band(arc.coreIn, arc.coreOut, y + 0.00025), coreLook)
        const g = band(arc.inner, arc.outer, y + 0.0006).attributes.position.array
        glow.p.push(...g)
        for (let q = 0; q < g.length / 3; q++) glow.at.push(FIRST + i * 0.62 + when)
      }
    })
  })

  // Seven damp 3-toe tracks from right front ~(2.1, -2.2) to the washroom at (3.3, -4.8), alternating left and right.
  const tracks = [
    [1.92, -2.38, 0.36],
    [2.3, -2.76, 0.5],
    [2.38, -3.16, 0.35],
    [2.72, -3.56, 0.5],
    [2.8, -3.96, 0.36],
    [3.12, -4.38, 0.51],
    [3.26, -4.78, 0.38],
  ]
  for (const [x, z, head] of tracks) damp(s, print(x, z, head), 0.0048, 0.0095)

  // Prominent violet puddle at right front (picture 0.85, 0.89 -> ~2.18, -2.18): ~0.55 x 0.25 m, rounded lobes, pale rim, two small drops.
  const blot = (cx, cz, rx, rz, seed) =>
    Array.from({length: 29}, (_, i) => {
      const a = ((i % 28) / 28) * TAU,
        k = 1 + 0.19 * Math.sin(3 * a + seed) + 0.12 * Math.cos(5 * a + seed * 2.3)
      return [cx + rx * k * Math.cos(a), cz + rz * k * Math.sin(a)]
    })
  damp(s, blot(2.16, -2.16, 0.255, 0.115, 0.9), 0.0042, 0.011, RING[2])
  for (const [x, z, rx, rz, seed] of [
    [1.82, -2.14, 0.032, 0.022, 2.1],
    [2.36, -2.06, 0.024, 0.018, 4.3],
  ])
    damp(s, blot(x, z, rx, rz, seed), 0.0032, 0.006, RING[2])

  // small rings where water drips: by the bucket, the little boat and the table's foot
  for (const [x, z, R] of [[-0.62, -3.75, 0.2], [0.02, -3.95, 0.2], [0.86, -4.1, 0.16]])
    for (const k of [0.55, 1]) for (const arc of arcs(x, z, R * k, 0.007, R * 30 + k * 5 + x, v => v[1] > STRIP, 3, 0.5)) s.add('ceramic', band(arc.inner, arc.outer, 0.003), RIM)
  // a few violet chips that came off the crystals
  for (const [x, z, r, t] of [[2.24, -2.3, 0.016, 0.4], [2.31, -2.38, 0.01, 2], [2.16, -2.27, 0.008, 4], [2.52, -2.22, 0.012, 1.2]])
    s.add('ceramic', hull([0, 1, 2].flatMap(j => [[x + 1.8 * r * Math.cos(t + j * 2.1), 0.001, z + r * Math.sin(t + j * 2.1)]]).concat([[x, r * 0.8, z], [x + r * 0.5, r * 0.6, z]])), RING[2])

  // the guest nobody sees: every 12 seconds the ripples light up, stone after stone, inside to outside. Dark at time 0.
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(glow.p, 3)).setAttribute('when', new T.Float32BufferAttribute(glow.at, 1))
  const time = {value: 0}
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: {time},
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: 'attribute float when;uniform float time;varying float k;void main(){float d=(time-when-.12)/.2;k=exp(-d*d);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying float k;void main(){if(k<.01)discard;gl_FragColor=vec4(vec3(.45,.95,1.)*k*.9,1.);}',
    }),
  )
  m.name = 'floor hop'
  m.userData.moving = true
  s.own(m)
  return t => (time.value = t % HOP)
}

/** Worn oval river stone with 3–5 angular rim chips, a shallow concave hollow (<= 4 mm), and a dark damp base collar. */
function riverStone(cx, cz, rx, rz, i) {
  const N = 32,
    chips = 3 + (i % 3),
    chipAngles = Array.from({length: chips}, (_, c) => (((c + 0.4) / chips) * TAU + i * 1.15 + 0.22 * Math.sin(c * 2.7 + i)) % TAU)
  const rings = [[], [], [], [], []],
    cRings = [[], [], []]
  for (let j = 0; j < N; j++) {
    const a = (j / N) * TAU + 0.02 * Math.sin(i * 7 + j * 2.3),
      k = 1 + 0.012 * Math.sin(i * 3.1 + a * 3) + 0.007 * Math.cos(i * 5.3 + a * 5),
      [ca, sa] = [Math.cos(a), Math.sin(a)]
    let chip = 0
    for (const ca0 of chipAngles) {
      let d = Math.abs(a - ca0)
      if (d > Math.PI) d = TAU - d
      if (d < 0.14) chip = Math.max(chip, 1 - d / 0.14)
    }
    const pt = (inset, y) => [cx + Math.max(0.01, rx * k - inset) * ca, y, cz + Math.max(0.01, rz * k - inset) * sa]
    rings[0].push(pt(0.006, -0.002))
    rings[1].push(pt(0, 0.011))
    rings[2].push(pt(0.003 + chip * 0.014, 0.021 - chip * 0.004))
    rings[3].push(pt(0.021 + chip * 0.016, 0.034 - chip * 0.006))
    rings[4].push([cx + (rx * k - 0.022) * 0.52 * ca, 0.0312, cz + (rz * k - 0.022) * 0.52 * sa])
    cRings[0].push(pt(-0.018, 0.0008))
    cRings[1].push(pt(-0.003, 0.0045))
    cRings[2].push(pt(0.002, 0.009))
  }
  const p = [],
    pushTri = (a, b, c) => p.push(...a, ...b, ...c),
    center = [cx, 0.0302, cz] // 3.8 mm below rim (<= 4 mm)
  for (let j = 0; j < N; j++) {
    const nj = (j + 1) % N
    // Side walls and top dish (counter-clockwise outward winding)
    for (let r = 0; r < 4; r++) {
      const [a, b, c, d] = [rings[r][j], rings[r][nj], rings[r + 1][nj], rings[r + 1][j]]
      pushTri(a, c, b)
      pushTri(a, d, c)
    }
    pushTri(rings[4][j], center, rings[4][nj])
  }
  const stone = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3))
  stone.computeVertexNormals()

  const cp = []
  for (let j = 0; j < N; j++) {
    const nj = (j + 1) % N
    for (let r = 0; r < 2; r++) {
      const [a, b, c, d] = [cRings[r][j], cRings[r][nj], cRings[r + 1][nj], cRings[r + 1][j]]
      cp.push(...a, ...c, ...b, ...a, ...d, ...c)
    }
  }
  const collar = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(cp, 3))
  collar.computeVertexNormals()
  return {stone, collar}
}

/** One fine jagged hairline crack running partway across the top of the largest stone. */
function crackRibbon(cx, cz, rx, rz) {
  const pts = [
    [0.72, 0.42, 0.0342, 0.0022],
    [0.46, 0.28, 0.0324, 0.002],
    [0.2, 0.06, 0.0312, 0.0018],
    [-0.02, 0.1, 0.0308, 0.0015],
    [-0.24, -0.06, 0.0313, 0.0011],
    [-0.44, -0.18, 0.0319, 0.0005],
  ]
  const tris = []
  for (let i = 0; i + 1 < pts.length; i++) {
    const [u0, v0, y0, w0] = pts[i],
      [u1, v1, y1, w1] = pts[i + 1],
      [x0, z0, x1, z1] = [cx + u0 * rx, cz + v0 * rz, cx + u1 * rx, cz + v1 * rz],
      d = Math.hypot(x1 - x0, z1 - z0) || 1,
      [nx, nz] = [-(z1 - z0) / d, (x1 - x0) / d]
    const a = [x0 + nx * w0, y0, z0 + nz * w0],
      b = [x0 - nx * w0, y0, z0 - nz * w0],
      c = [x1 - nx * w1, y1, z1 - nz * w1],
      e = [x1 + nx * w1, y1, z1 + nz * w1]
    tris.push([a, b, c], [a, c, e])
  }
  return sheet(tris)
}

/** A flush tile from corner to corner, its top at y, with a small cut round the edge. */
function slabOn(x0, z0, x1, z1, y) {
  const c = 0.008,
    p = []
  for (const x of [x0, x1]) for (const z of [z0, z1]) p.push([x, -0.02, z], [x, y - 0.004, z], [x + (x === x0 ? c : -c), y, z + (z === z0 ? c : -c)])
  return hull(p)
}

/** Rings broken at short joints; what `hidden` says is cut away. Returns outer edge and narrower core rows. */
function arcs(cx, cz, r, wide, turn, hidden, gaps = 2, open = 0.05, coreHalf = 0.25) {
  const out = []
  for (let g = 0; g < gaps; g++) {
    const a = turn + (g / gaps) * TAU,
      n = Math.ceil((r * TAU) / gaps / 0.065) + 2
    let inner = [],
      outer = [],
      coreIn = [],
      coreOut = []
    const close = () => {
      if (inner.length > 1) out.push({inner, outer, coreIn, coreOut})
      inner = []
      outer = []
      coreIn = []
      coreOut = []
    }
    for (let i = 0; i <= n; i++) {
      const t = a + (i / n) * (TAU / gaps - open),
        at = k => [cx + k * Math.cos(t), cz + k * Math.sin(t)],
        [p, q] = [at(r - wide / 2), at(r + wide / 2)]
      if (hidden(p) || hidden(q)) close()
      else inner.push(p), outer.push(q), coreIn.push(at(r - wide * coreHalf)), coreOut.push(at(r + wide * coreHalf))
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

/** Water standing on the floor: a dark (or violet) film and a bright bead round its edge. */
function damp(s, outline, high, width, fillLook) {
  if (fillLook) s.add('ceramic', film(outline, high * 0.55), fillLook)
  else s.add('water', film(outline, high * 0.55), WATER)
  const n = outline.length - 1,
    mid = outline.slice(0, n).reduce((a, [x, z]) => [a[0] + x / n, a[1] + z / n], [0, 0]),
    ring = (k, y) =>
      outline.map(([x, z]) => {
        const d = Math.hypot(x - mid[0], z - mid[1]) || 1
        return [x + ((x - mid[0]) / d) * k, y, z + ((z - mid[1]) / d) * k]
      }),
    wide = width ?? Math.min(0.008, high * 2),
    [a, b, c] = [ring(-wide * 0.6, high * 0.55), ring(0, high), ring(wide * 0.6, 0.0006)],
    t = []
  for (let i = 0; i < n; i++) for (const [p, q] of [[a, b], [b, c]]) t.push([p[i], p[i + 1], q[i + 1]], [p[i], q[i + 1], q[i]])
  s.add('ceramic', sheet(t), RIM)
}
