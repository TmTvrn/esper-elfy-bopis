// The post where the lagoon begins. Its face toward the lagoon (-x) is what a guest sees. Turnaround, as built
// (see refs/post/lilac-buds.webp and refs/post/tide-fern.webp):
//   front  upright tarred-blue boards with cut edges, a pale weathered batten down the far corner, held by brass nails. Top down: the thick
//          ropes that cross into one knot and end in one straight bound tail; an oval brass porthole with 12 rivets and 6 turned handles,
//          behind its domed glass a bright turquoise aquarium with sand, pebbles, two tufts of twisted tide fern tipped with glass beads,
//          two rising strings of bubbles and a 10 cm Plip looking out at the guest; two brass eyes with a slack line; a sun-faded red and
//          weathered cream swim ring with cord laid around it four times; a green glass float in a net on a braided strop; a crust of lilac
//          mineral crystal buds; a heavy teal plinth with 9 dark moss cushions near the far corner.
//   sides  the drum stands 9 cm off the boards, the ring 9 cm, the float at most 18 cm. Ends and back are boards like the front.
import {T, block, hull, turned, tube, ring, ball, TAU} from '../../../../style/pbr/kit.mjs'
import {CURB, SEAL, STONE} from './shared.mjs'
import {plip} from '../plip.mjs'

const FACE = 2.35, // the boards
  FAR = -2.04,
  NEAR = -0.2
const BOARD = {b: '#7d6652', k: [0], along: 'y', wear: 0.3},
  LIGHT = {a: '#6c789a', c: '#667192', ...BOARD},
  DARK = {a: '#5d6888', c: '#576180', ...BOARD},
  PLINTH = {a: '#5f9490', b: '#b89070', c: '#4e807e', k: [0], along: 'z', wear: 0.6},
  BRASS = {smooth: 60},
  ROPE = {a: '#b88248', b: '#5a3218', c: '#d8ae70', smooth: 70},
  CREAM = {a: '#d8c29e', b: '#7d6044', c: '#efe2c8', rough: 0.48, wear: 0.55, smooth: 50},
  RED = {a: '#c8382c', b: '#78241c', c: '#d87860', rough: 0.52, wear: 0.55},
  GROWTH = {a: '#ff7a8a', b: '#c43e52', c: '#ffe0e4', k: [0], wear: 0.05, smooth: 35},
  BUD = {a: '#b48cd8', b: '#5a3a8c', c: '#f0d8ff', k: [0.8]}

export function post(s) {
  boards(s)
  porthole(s)
  ropes(s)
  swimRing(s)
  float(s)
  growths(s)
}

function boards(s) {
  s.add('ceramic', block(0.3, 4.9, 1.8, 0.01), {at: [2.52, 2.45, -1.12], ...SEAL}) // shows in the gaps
  const tone = i => ((i * 5) % 7 < 3 ? LIGHT : DARK)
  const wide = (NEAR - FAR) / 13
  for (const [x, lean] of [[FACE + 0.012, 0], [2.678, 5]])
    for (let i = 0; i < 13; i++) s.add('paintedWood', block(0.026, 4.9 - ((i * 3) % 4) * 0.01, wide - 0.012, 0.011), {at: [x + ((i * 7) % 3) * 0.004, 2.45, FAR + (i + 0.5) * wide], ...tone(i + lean)})
  for (const z of [FAR + 0.012, NEAR - 0.012]) for (let i = 0; i < 2; i++) s.add('paintedWood', block(0.147, 4.9, 0.026, 0.007), {at: [2.4455 + i * 0.149, 2.45, z], ...tone(i)})
  // the batten on the far corner, pale where hands and water have been, nailed on
  s.add('wood', block(0.05, 4.9, 0.052, 0.012), {at: [FACE - 0.002, 2.45, FAR + 0.02], a: '#8e8078', b: '#4a3c3a', c: '#6e7484', along: 'y', wear: 0.6})
  for (let y = 0.4; y < 4.6; y += 0.55) s.add('brass', turned([[0.011, 0], [0.01, 0.004], [0.005, 0.008], [0, 0.009]], 6), {at: [FACE - 0.026, y, FAR + 0.02], turn: [0, 0, TAU / 4], ...BRASS})
  // plinth and its ledge
  s.add('paintedWood', block(0.38, 0.19, 1.88, 0.022), {at: [2.5, 0.095, -1.12], ...PLINTH})
  s.add('paintedWood', block(0.41, 0.05, 1.9, 0.016), {at: [2.497, 0.212, -1.12], ...PLINTH})
  // 9 dark-green moss cushions of 3–4 overlapping lumps each, mostly near the far corner around z -1.9
  const moss = {a: '#4c5a24', b: '#28331a', c: '#6d7a34', wear: 0.1, smooth: 45}
  const cushions = [
    [-1.99, 2.31, 0.024, 4, true],
    [-1.94, 2.305, 0.028, 4, true],
    [-1.9, 2.315, 0.026, 4, false],
    [-1.85, 2.302, 0.024, 3, true],
    [-1.8, 2.32, 0.022, 3, false],
    [-1.72, 2.308, 0.021, 3, true],
    [-1.6, 2.315, 0.02, 3, false],
    [-1.42, 2.306, 0.019, 3, true],
    [-1.18, 2.312, 0.018, 3, false],
  ]
  cushions.forEach(([cz, cx, R, lumps, drape], cIdx) => {
    for (let k = 0; k < lumps; k++) {
      const a = (k / lumps) * TAU + cIdx * 1.1,
        off = k === 0 ? 0 : R * 0.65,
        r = R * (k === 0 ? 1 : 0.65 + 0.2 * ((k * 0.618 + cIdx * 0.23) % 1)),
        lx = cx + Math.cos(a) * off * 0.55 - (drape && k === lumps - 1 ? 0.014 : 0),
        ly = drape && k === lumps - 1 ? 0.222 : 0.236,
        lz = cz + Math.sin(a) * off * 1.1
      s.add('stone', ball(r, 0), {at: [lx, ly, lz], size: [0.85, drape && k === lumps - 1 ? 0.95 : 0.48, 1.15], ...moss})
    }
  })
}

/** A cross-section carried round an upright oval on the face. profile: [inset from the oval, height off the boards]. */
function oval(cy, cz, high, wide, profile, n = 48) {
  const at = ([inset, out], a) => [FACE - out, cy + (high - inset) * Math.sin(a), cz + (wide - inset) * Math.cos(a)],
    p = []
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * TAU, ((i + 1) / n) * TAU]
    for (let k = 0; k + 1 < profile.length; k++) {
      const [A, B, C, D] = [at(profile[k], a), at(profile[k], b), at(profile[k + 1], b), at(profile[k + 1], a)]
      p.push(...A, ...B, ...C, ...A, ...C, ...D)
    }
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3))
}
const GLASS = {k: [0.05], wear: 0.25, smooth: 70}
const EYE = {y: 1.73, z: -1.825, high: 0.31, wide: 0.205}

/** One flat, thin tide-fern ribbon (1.6 cm wide, 0.3 cm thick), twisting 180° from foot to tip and bowing to one side. */
function tideRibbon(foot, high, bowZ, bowX, twistDir) {
  const steps = 10,
    hw = 0.008, // 1.6 cm wide
    ht = 0.0015, // 0.3 cm thick
    rings = []
  let tip = foot
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      cx = foot[0] + bowX * Math.sin(t * Math.PI),
      cy = foot[1] + high * t,
      cz = foot[2] + bowZ * Math.sin(t * Math.PI * 0.85),
      phi = twistDir * Math.PI * t,
      [cp, sp] = [Math.cos(phi), Math.sin(phi)],
      // width axis rotates in the x-z plane as the ribbon twists 180°
      [wx, wz] = [sp * hw, cp * hw],
      [tx, tz] = [cp * ht, -sp * ht]
    rings.push([
      [cx - wx - tx, cy, cz - wz - tz],
      [cx + wx - tx, cy, cz + wz - tz],
      [cx + wx + tx, cy, cz + wz + tz],
      [cx - wx + tx, cy, cz - wz + tz],
    ])
    if (i === steps) tip = [cx, cy + 0.007, cz]
  }
  const p = []
  for (let i = 0; i < steps; i++) {
    for (let e = 0; e < 4; e++) {
      const ne = (e + 1) % 4,
        [A, B, C, D] = [rings[i][e], rings[i][ne], rings[i + 1][ne], rings[i + 1][e]]
      p.push(...A, ...B, ...C, ...A, ...C, ...D)
    }
  }
  // top cap
  const top = rings[steps]
  p.push(...top[0], ...top[1], ...top[2], ...top[0], ...top[2], ...top[3])
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.computeVertexNormals()
  return {geo, tip}
}

/** Porthole water gradient backplane (light turquoise at top, deep at bottom) + bright curved reflection on the domed glass pane. */
function portholeFx(cy, cz, high, wide) {
  const n = 36,
    p = [],
    uv = [],
    kind = []
  // 1. Back water oval (kind = 0) cut back 3 mm inside brass inner rim and 4 mm off back wall to avoid z-fighting
  const bh = high - 0.098,
    bw = wide - 0.098,
    bx = FACE - 0.015,
    center = [bx, cy, cz]
  for (let i = 0; i < n; i++) {
    const [a0, a1] = [(i / n) * TAU, ((i + 1) / n) * TAU],
      p0 = [bx, cy + bh * Math.sin(a0), cz + bw * Math.cos(a0)],
      p1 = [bx, cy + bh * Math.sin(a1), cz + bw * Math.cos(a1)]
    // Faces point toward -x (out into the lagoon)
    p.push(...center, ...p0, ...p1)
    uv.push(0, 0, Math.cos(a0), Math.sin(a0), Math.cos(a1), Math.sin(a1))
    kind.push(0, 0, 0)
  }
  // 2. Curved glass reflection overlay (kind = 1), inset 6 mm inside brass rim and 4 mm proud of glass dome
  const gh = high - 0.102,
    gw = wide - 0.102
  const domeX = r => FACE - (0.078 + 0.019 * (1 - r * r))
  const rSteps = [0, 0.55, 0.85, 1.0]
  for (let ri = 0; ri < 3; ri++) {
    const [r0, r1] = [rSteps[ri], rSteps[ri + 1]],
      [x0, x1] = [domeX(r0), domeX(r1)]
    for (let i = 0; i < n; i++) {
      const [a0, a1] = [(i / n) * TAU, ((i + 1) / n) * TAU],
        [c0, s0, c1, s1] = [Math.cos(a0), Math.sin(a0), Math.cos(a1), Math.sin(a1)]
      const A = [x0, cy + gh * r0 * s0, cz + gw * r0 * c0],
        B = [x0, cy + gh * r0 * s1, cz + gw * r0 * c1],
        C = [x1, cy + gh * r1 * s1, cz + gw * r1 * c1],
        D = [x1, cy + gh * r1 * s0, cz + gw * r1 * c0]
      if (ri === 0) {
        p.push(...A, ...D, ...C)
        uv.push(0, 0, r1 * c0, r1 * s0, r1 * c1, r1 * s1)
        kind.push(1, 1, 1)
      } else {
        p.push(...A, ...D, ...C, ...A, ...C, ...B)
        uv.push(r0 * c0, r0 * s0, r1 * c0, r1 * s0, r1 * c1, r1 * s1, r0 * c0, r0 * s0, r1 * c1, r1 * s1, r0 * c1, r0 * s1)
        kind.push(1, 1, 1, 1, 1, 1)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    .setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    .setAttribute('kind', new T.Float32BufferAttribute(kind, 1))
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `
        attribute float kind;
        varying vec2 vUv; varying float vK;
        void main(){ vUv=uv; vK=kind; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
      `,
      fragmentShader: `
        varying vec2 vUv; varying float vK;
        void main(){
          float r = length(vUv);
          if (vK < 0.5) {
            // Aquarium water backdrop: bright sunlit turquoise at top, deep ocean blue-teal at bottom
            float t = clamp(vUv.y * 0.5 + 0.5, 0.0, 1.0);
            vec3 deep = vec3(0.05, 0.24, 0.36);
            vec3 mid = vec3(0.14, 0.56, 0.66);
            vec3 top = vec3(0.46, 0.90, 0.92);
            vec3 col = mix(deep, mid, smoothstep(0.0, 0.58, t));
            col = mix(col, top, smoothstep(0.50, 1.0, t));
            // soft sunlit caustic sheen near top
            float ray = smoothstep(0.3, 1.0, t) * (0.5 + 0.5 * sin(vUv.x * 9.0 + vUv.y * 4.0));
            col += vec3(0.14, 0.22, 0.20) * ray * 0.35;
            // subtle vignette toward brass drum
            col *= mix(1.0, 0.62, smoothstep(0.68, 1.0, r));
            gl_FragColor = vec4(col, 1.0);
          } else {
            // Bright curved specular reflection on the domed glass pane
            float ang = atan(vUv.y, vUv.x);
            // Main upper-left crescent arc (z < 0 is left in camera view -> vUv.x < 0, vUv.y > 0)
            float arc1 = exp(-pow((r - 0.72) / 0.075, 2.0)) * smoothstep(0.25, 0.75, cos(ang - 2.25));
            // Secondary smaller bright glint near upper-left
            float dot1 = exp(-dot(vUv - vec2(-0.42, 0.52), vUv - vec2(-0.42, 0.52)) / 0.018);
            // Subtle lower-right rim bounce
            float arc2 = exp(-pow((r - 0.80) / 0.055, 2.0)) * smoothstep(0.55, 0.92, cos(ang + 0.85)) * 0.35;
            float a = clamp(arc1 * 0.58 + dot1 * 0.42 + arc2, 0.0, 0.75) * smoothstep(1.0, 0.88, r);
            if (a < 0.01) discard;
            gl_FragColor = vec4(vec3(0.92, 0.99, 1.0), a);
          }
        }
      `,
    }),
  )
  m.name = 'porthole water and reflection'
  return m
}

function porthole(s) {
  const {y, z, high, wide} = EYE
  // flange, drum, then the second step that holds the glass (starts 4 mm off boards so outer ring never z-fights planks)
  s.add('brass', oval(y, z, high, wide, [[0, 0.005], [0, 0.04], [0.012, 0.056], [0.05, 0.058], [0.058, 0.05], [0.058, 0.076], [0.066, 0.094], [0.08, 0.096], [0.09, 0.084], [0.094, 0.056], [0.094, 0.01]]), BRASS)
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU
    s.add('brass', turned([[0.015, 0], [0.015, 0.006], [0.01, 0.013], [0, 0.016]], 6), {at: [FACE - 0.056, y + (high - 0.03) * Math.sin(a), z + (wide - 0.03) * Math.cos(a)], turn: [0, 0, TAU / 4], ...BRASS})
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + TAU / 4,
      [dy, dz] = [Math.sin(a), Math.cos(a)]
    // a turned grip: neck, collar, knob
    s.add('brass', turned([[0.02, 0], [0.013, 0.012], [0.013, 0.032], [0.02, 0.038], [0.02, 0.044], [0.012, 0.048], [0.022, 0.064], [0.022, 0.076], [0.012, 0.088], [0, 0.09]], 8), {at: [FACE - 0.028, y + (high - 0.008) * dy, z + (wide - 0.008) * dz], turn: [Math.atan2(dz, dy), 0, 0], ...BRASS})
  }
  // aquarium water gradient backdrop + curved glass reflection
  s.own(portholeFx(y, z, high, wide))
  const low = y - high + 0.094
  // sand bed with a few small pebbles
  for (let i = 0; i < 9; i++) {
    const r = 0.018 + 0.012 * ((i * 0.618) % 1)
    s.add('stone', hull([[0, -r, -r], [-r, -r, 0], [0, -r, r], [0, r * 0.4, 0], [-r * 0.7, 0, r * 0.3], [0, 0, -r * 0.8]]), {at: [FACE - 0.012, low + 0.018 + Math.abs(i - 4) * 0.008, z + (i - 4) * 0.022], ...STONE})
  }
  for (const [dx, dy, dz, r, dark] of [
    [-0.032, 0.018, -0.055, 0.011, true],
    [-0.038, 0.014, -0.018, 0.009, false],
    [-0.042, 0.016, 0.024, 0.012, true],
    [-0.034, 0.022, 0.062, 0.008, false],
    [-0.046, 0.012, -0.002, 0.007, true],
  ])
    s.add('ceramic', ball(r, 0), {at: [FACE + dx, low + dy, z + dz], size: [0.9, 0.55, 1.2], ...(dark ? SEAL : CURB)})

  // Two tufts of tide fern: 3 flat twisted ribbons per tuft, side by side with clear separation (no crossings),
  // 1.6 cm wide, 0.3 cm thick, 9–16 cm high, 180° twist, each ending in a clearly visible 0.9 cm glass bead.
  const ribbons = [
    // Left/far tuft (3 side-by-side ribbons fanning gently outward)
    [[FACE - 0.036, low + 0.024, z - 0.07], 0.11, -0.015, -0.004, 1],
    [[FACE - 0.038, low + 0.02, z - 0.048], 0.155, -0.004, -0.008, -1],
    [[FACE - 0.04, low + 0.02, z - 0.024], 0.105, 0.012, -0.004, 1],
    // Right/near tuft (3 side-by-side ribbons fanning gently outward)
    [[FACE - 0.044, low + 0.02, z + 0.032], 0.098, -0.01, -0.004, -1],
    [[FACE - 0.042, low + 0.022, z + 0.054], 0.138, 0.004, -0.007, 1],
    [[FACE - 0.04, low + 0.026, z + 0.075], 0.092, 0.014, -0.004, -1],
  ]
  for (const [foot, h, bowZ, bowX, twistDir] of ribbons) {
    const {geo, tip} = tideRibbon(foot, h, bowZ, bowX, twistDir)
    s.add('ceramic', geo, GROWTH)
    s.add('glass', ball(0.009, 0), {at: tip, ...GLASS})
  }

  // A 10 cm Plip floating behind the glass, looking out at the guest
  plip(s, [FACE - 0.044, y + 0.008, z + 0.006], {high: 0.1, turn: -0.9})

  // 14 bubbles of very different sizes rising in two strings behind the pane
  const bubbles = [
    // Left string (8 bubbles)
    [-0.08, -0.062, 0.0045, -0.048],
    [-0.04, -0.054, 0.007, -0.052],
    [0.01, -0.064, 0.005, -0.05],
    [0.055, -0.052, 0.011, -0.054],
    [0.095, -0.06, 0.006, -0.05],
    [0.13, -0.046, 0.016, -0.055],
    [0.165, -0.032, 0.0085, -0.052],
    [0.188, -0.014, 0.005, -0.048],
    // Right string (6 bubbles)
    [-0.05, 0.056, 0.005, -0.05],
    [0.0, 0.048, 0.008, -0.054],
    [0.048, 0.062, 0.013, -0.052],
    [0.092, 0.05, 0.0055, -0.05],
    [0.135, 0.044, 0.01, -0.054],
    [0.175, 0.028, 0.0065, -0.05],
  ]
  for (const [dy, dz, r, dx] of bubbles) s.add('glass', ball(r, r >= 0.011 ? 1 : 0), {at: [FACE + dx, y + dy, z + dz], ...GLASS})
  // domed glass pane cut back cleanly inside the brass inner seat (0.096 > 0.094) to eliminate any z-fighting
  s.add('glass', oval(y, z, high - 0.096, wide - 0.096, [[0, 0.072], [0.04, 0.084], [0.085, 0.09], [0.106, 0.092]]), GLASS)
}

const rope = (s, points, r = 0.022, steps = 0) => s.add('rope', tube(points, r, {n: 6, steps: steps || (points.length - 1) * 4}), ROPE)
/** Turns of line round a thing: a short coil along an axis. */
function whip(s, [x, y, z], axis, R, r, turns = 3) {
  const pts = []
  for (let i = 0; i <= turns * 7; i++) {
    const a = (i / 7) * TAU,
      d = (i / (turns * 7) - 0.5) * turns * r * 2,
      p = [Math.cos(a) * R, Math.sin(a) * R]
    pts.push(axis === 'y' ? [x + p[0], y + d, z + p[1]] : axis === 'z' ? [x + p[0], y + p[1], z + d] : [x + d, y + p[0], z + p[1]])
  }
  rope(s, pts, r, turns * 7)
}
/** A brass eye screwed into the boards, its ring standing off them. */
function eye(s, y, z) {
  s.add('brass', turned([[0.028, 0], [0.028, 0.008], [0.014, 0.014], [0.011, 0.03], [0, 0.031]], 8), {at: [FACE, y, z], turn: [0, 0, TAU / 4], ...BRASS})
  s.add('brass', ring(0.024, 0.0075, {n: 12, m: 5}), {at: [FACE - 0.045, y - 0.008, z], turn: [0, TAU / 4, 0], ...BRASS})
}

function ropes(s) {
  const x = FACE - 0.022
  // two thick falls from above cross into one knot
  eye(s, 3.42, -1.7)
  eye(s, 3.25, -1.4)
  rope(s, [[x, 3.41, -1.7], [x - 0.004, 2.98, -1.87], [x, 2.66, -1.95], [x - 0.012, 2.42, -1.985]])
  rope(s, [[x, 3.24, -1.4], [x - 0.004, 2.78, -1.63], [x - 0.008, 2.55, -1.84], [x - 0.012, 2.39, -1.985]])
  whip(s, [x - 0.012, 2.4, -1.985], 'y', 0.034, 0.014, 2)
  // one straight tail, its end bound
  rope(s, [[x - 0.012, 2.4, -1.99], [x - 0.008, 2.17, -2.008], [x, 1.95, -2.02]], 0.019, 8)
  whip(s, [x, 1.965, -2.019], 'y', 0.021, 0.0065, 4)
  // the slack line below the porthole
  eye(s, 1.385, -1.9)
  eye(s, 1.45, -1.3)
  rope(s, [[x - 0.022, 1.36, -1.9], [x - 0.024, 1.275, -1.78], [x - 0.02, 1.27, -1.64], [x - 0.024, 1.32, -1.46], [x - 0.022, 1.425, -1.3]], 0.015)
  for (const [y, z] of [[1.345, -1.89], [1.41, -1.315]]) whip(s, [x - 0.022, y, z], 'y', 0.015, 0.006, 3)
}

const RING3 = {x: FACE - 0.058, y: 1.07, z: -1.855, R: 0.142, r: 0.043}
function swimRing(s) {
  const {x, y, z, R, r} = RING3,
    at = (a, dx = 0, out = 0) => [x + dx, y + (R + out) * Math.sin(a), z - (R + out) * Math.cos(a)]
  for (let i = 0; i < 8; i++) {
    const red = i % 2 === 0,
      a0 = (i / 8) * TAU + 0.3,
      span = TAU / 8,
      pts = Array.from({length: 7}, (_, k) => at(a0 + (k / 6) * span))
    s.add('vinyl', tube(pts, red ? r : r * 0.95, {n: 10, steps: 5}), red ? {...RED, smooth: 50} : CREAM)
    // the raised hem where two parts are welded
    s.add('vinyl', tube([at(a0 - 0.035), at(a0 + 0.035)], r * 1.07, {n: 10, steps: 1, straight: false}), CREAM)
    // fine cracks and rubbed spots on the weathered cream bands
    if (!red) {
      const am = a0 + span * 0.5
      // fine dark hairline crack hugging the outer face of the cream band
      s.add('ceramic', tube([at(am - 0.1, -r * 0.9, 0.006), at(am, -r * 0.95, -0.003), at(am + 0.09, -r * 0.89, 0.007)], 0.0012, {n: 4, steps: 2}), SEAL)
      // rubbed pale matte scuff spot flush on the outer curve
      s.add('stone', ball(0.013, 0), {at: at(am + 0.06, -r * 0.9, 0.009), size: [0.22, 0.85, 1.1], ...STONE})
    }
  }
  // cord laid around the swim ring four times (at 4 lashing points) + perimeter grab-line, hung from the eye above, knotted tail below
  const wraps = [0.68, 1.48, 2.26, 3.85]
  for (const a of wraps) {
    const axis = Math.abs(Math.sin(a)) > 0.7 ? 'z' : 'y'
    whip(s, at(a), axis, r + 0.004, 0.008, 2)
  }
  // perimeter grab-line running around the outside of the ring between the 4 cord wraps
  for (let i = 0; i < 4; i++) {
    const a0 = wraps[i],
      a1 = i < 3 ? wraps[i + 1] : wraps[0] + TAU,
      am = (a0 + a1) * 0.5
    rope(s, [at(a0, -0.01, r + 0.008), at(am, -0.018, r + 0.02), at(a1, -0.01, r + 0.008)], 0.0075, 4)
  }
  // hanging loops from the upper two wraps to the brass eye above
  for (const a of [1.22, 1.95]) {
    rope(s, [at(a, -0.006, r + 0.006), [x - 0.004, 1.335, -1.875 + (a - 1.55) * 0.05], [FACE - 0.045, 1.378, -1.9]], 0.01)
  }
  const [bx, by, bz] = at(-TAU / 4, 0, r)
  rope(s, [[bx, by + 0.01, bz], [bx + 0.004, by - 0.05, bz + 0.006], [bx + 0.01, by - 0.09, bz]], 0.011)
  s.add('rope', ball(0.022, 1), {at: [bx + 0.01, by - 0.095, bz], size: [1, 1.3, 1], ...ROPE})
  rope(s, [[bx + 0.01, by - 0.11, bz], [bx + 0.012, by - 0.15, bz - 0.008]], 0.007)
}

function float(s) {
  const c = [FACE - 0.098, 0.71, -1.69],
    R = 0.092
  s.add('ceramic', ball(R, 3), {at: c, ...CURB, a: '#3f9a98', b: '#24666c', c: '#3f9a98'})
  const at = (lat, lon, k = 1.045) => [c[0] + R * k * Math.cos(lat) * Math.sin(lon), c[1] + R * k * Math.sin(lat), c[2] + R * k * Math.cos(lat) * Math.cos(lon)]
  for (let i = 0; i < 6; i++)
    for (const way of [-1, 1])
      rope(s, Array.from({length: 7}, (_, k) => {
        const lat = -1.25 + (k / 6) * 2.5
        return at(lat, (i / 6) * TAU + way * lat * 0.82)
      }), 0.0055, 9)
  for (const lat of [-1.25, 1.25]) whip(s, at(lat, 0, 0).map((v, i) => (i === 1 ? c[1] + R * 1.01 * Math.sin(lat) : c[i])), 'y', R * 1.02 * Math.cos(lat), 0.007, 2)
  // a braided strop up to the slack line, with an eye splice at the top
  const top = [c[0], c[1] + R * 1.04, c[2]],
    end = [FACE - 0.044, 1.28, -1.68]
  for (let strand = 0; strand < 3; strand++)
    rope(s, Array.from({length: 17}, (_, i) => {
      const t = i / 16,
        a = t * TAU * 3.5 + (strand / 3) * TAU
      return [top[0] + (end[0] - top[0]) * t + 0.009 * Math.cos(a), top[1] + (end[1] - 0.035 - top[1]) * t, top[2] + (end[2] - top[2]) * t + 0.009 * Math.sin(a)]
    }), 0.0085, 24)
  whip(s, [end[0], end[1] - 0.04, end[2]], 'y', 0.016, 0.0055, 3)
  whip(s, [end[0], end[1], end[2]], 'z', 0.022, 0.0075, 2)
}

function growths(s) {
  // Three chunky clusters of lilac mineral crystal buds matching refs/post/lilac-buds.webp:
  // each has a small dark stone foot, one thick hero prism (5–6 cm wide, 12–16 cm tall), and 2–3 shorter prisms leaning around it.
  const clusters = [
    // Main corner cluster on the ledge
    {
      at: [FACE - 0.032, 0.238, -1.91],
      lean: [0.08, 0, 0.34],
      footR: 0.052,
      prisms: [
        [0.029, 0.155, 0, 0, 0], // hero: 5.8 cm wide, 15.5 cm tall
        [0.021, 0.105, 0.42, 0.8, 0.022],
        [0.019, 0.095, 0.48, 2.7, 0.02],
        [0.017, 0.072, 0.38, 4.7, 0.018],
      ],
    },
    // Second cluster beside it on the ledge
    {
      at: [FACE - 0.028, 0.238, -1.78],
      lean: [-0.08, 0, 0.28],
      footR: 0.044,
      prisms: [
        [0.026, 0.13, 0, 0, 0], // hero: 5.2 cm wide, 13 cm tall
        [0.019, 0.092, 0.45, 1.4, 0.019],
        [0.017, 0.074, 0.4, 3.8, 0.018],
      ],
    },
    // Third cluster perched just above on the far corner
    {
      at: [FACE - 0.012, 0.345, -1.94],
      lean: [0.1, 0, 0.85],
      footR: 0.04,
      prisms: [
        [0.025, 0.122, 0, 0, 0], // hero: 5.0 cm wide, 12.2 cm tall
        [0.018, 0.084, 0.42, 0.6, 0.016],
        [0.016, 0.068, 0.46, 3.2, 0.015],
      ],
    },
  ]

  clusters.forEach(({at, lean, footR, prisms}, cIdx) => {
    const baseQuat = new T.Quaternion().setFromEuler(new T.Euler(...lean, 'YXZ')),
      be = new T.Euler().setFromQuaternion(baseQuat, 'YXZ')
    // small dark faceted stone foot anchoring the crystal cluster
    const footPts = []
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU,
        rk = footR * (0.85 + 0.2 * Math.sin(k * 2.3 + cIdx))
      footPts.push([rk * Math.cos(a), -0.008, rk * Math.sin(a)], [rk * 0.72 * Math.cos(a), 0.022, rk * 0.72 * Math.sin(a)])
    }
    s.add('ceramic', hull(footPts), {at, turn: [be.x, be.y, be.z], ...SEAL})

    for (const [rad, len, spread, az, off] of prisms) {
      // hexagonal shaft + crisp 6-sided pyramidal crystal point
      const pts = [],
        shoulder = len * 0.76
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU,
          [ca, sa] = [Math.cos(a), Math.sin(a)]
        pts.push([rad * ca, 0, rad * sa], [rad * 0.94 * ca, shoulder, rad * 0.94 * sa])
      }
      pts.push([0, len, 0])
      const localOff = new T.Vector3(Math.cos(az) * off, 0.008, Math.sin(az) * off).applyQuaternion(baseQuat),
        localQuat = new T.Quaternion().setFromEuler(new T.Euler(Math.sin(az) * spread, az, Math.cos(az) * spread, 'YXZ')),
        q = baseQuat.clone().multiply(localQuat),
        e = new T.Euler().setFromQuaternion(q, 'YXZ')
      s.add('crystal', hull(pts), {at: [at[0] + localOff.x, at[1] + localOff.y, at[2] + localOff.z], turn: [e.x, e.y, e.z], ...BUD})
    }
  })
}
