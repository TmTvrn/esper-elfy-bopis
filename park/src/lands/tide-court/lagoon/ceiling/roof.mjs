// The roof around the window: glazed turquoise facets, amethyst beside the frame, a dark edge board, and large facets to the back wall.
import {T, block, join} from '../../../../style/pbr/kit.mjs'
import {room} from '../../../../style/pbr/room-light.mjs'
import {NOISE} from '../../../../style/pbr/recipes.mjs'
import {hull} from './shapes.mjs'
import {HEX} from './window.mjs'

const noise = (i, j, k = 0) => {
  const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453
  return (v - Math.floor(v)) * 2 - 1
}
const lerp = (a, b, k) => a + (b - a) * k
/** y along a line of [x, z] points */
function along(line, x) {
  let i = 0
  while (i < line.length - 2 && x > line[i + 1][0]) i++
  const [a, b] = [line[i], line[i + 1]]
  return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]))
}
const EDGE = [[-1.99, -5.19], [-0.78, -5.31], [1.0, -5.3], [2.06, -5.2]]
/** How far (x, z) lies under the glass, in meters; 0 or less outside. */
function glazed(x, z) {
  const t = (z + 3.95) / Math.cos(Math.atan(0.376))
  return Math.min(...HEX.map((a, i) => {
    const b = HEX[(i + 1) % 6]
    return ((b[0] - a[0]) * (t - a[1]) - (b[1] - a[1]) * (x - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1])
  })) + 0.02
}

const wet = []
/** A grid of thick facets: at(i, j) gives a corner; each tile bulges down toward the guest and leaves a narrow joint. */
function tiles(s, cols, rows, at, look, {bulge = 0.04, joint = 0.008, thick = 0.07, seed = 1} = {}) {
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)],
        mid = [0, 1, 2].map(k => q.reduce((a, p) => a + p[k] / 4, 0)),
        size = Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2]) || 1,
        pts = []
      for (const p of q) {
        const k = 1 - joint / (size / 2),
          c = [lerp(mid[0], p[0], k), p[1], lerp(mid[2], p[2], k)]
        pts.push(c, [c[0], c[1] + thick, c[2]], [lerp(mid[0], c[0], 0.88), c[1] - 0.012, lerp(mid[2], c[2], 0.88)])
      }
      // two high points off the middle break each tile into a few uneven planes
      for (const [a, b] of [[0, 1], [2, 3]]) {
        const u = 0.25 + 0.2 * noise(i, j, seed + a)
        pts.push([0, 1, 2].map(k => lerp(mid[k], (q[a][k] + q[b][k]) / 2, u) - (k === 1 ? bulge * (1 + 0.5 * noise(i, j, seed + b + 3)) + 0.012 : 0)))
      }
      const n = Math.floor((noise(i, j, seed + 9) + 1) * 1.5),
        g = hull(pts)
      // the water light lies only on the faces seen from below: the first five of the eight around
    const all = g.attributes.position.array
    wet.push(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(all.slice(0, 50 * 8 * 18).filter((_, i) => Math.floor(i / 18) % 8 < 5), 3)))
      s.add(look[0], g, look[1 + Math.min(n, look.length - 2)])
    }
}

/** Height of the band's slope at depth z. */
const slope = z => 3.28 + ((z + 4) * (3.28 - 2.87)) / 1.2
/** One long layer of the band, unbroken from side to side: from z0 (near) to z1 (far), where its edge hangs 5.5 cm low and waves. */
function layer(z0, z1, n) {
  // the wave: a point every half meter, smooth between them
  const knots = Array.from({length: 27}, (_, i) => [noise(i, n, 1), noise(i, n, 2)])
  const wave = (x, k) => {
    const u = (x + 5.5) / 0.5, i = Math.max(0, Math.min(24, Math.floor(u))), f = u - i, e = f * f * (3 - 2 * f)
    return lerp(knots[i][k], knots[i + 1][k], e)
  }
  const STEP = 0.25, cols = Math.round(12.5 / STEP)
  const ring = x => {
    const dy = 0.045 * wave(x, 0), dz = 0.06 * wave(x, 1),
      // behind the glass the layer keeps above it
      over = z => 0.13 * Math.max(0, Math.min(1, glazed(x, z) / 0.18)),
      at = (z, y) => [x, y + over(z), z],
      mid = (z0 + z1 + dz) / 2
    return [
      at(z0, slope(z0) + 0.025),
      at(lerp(z0, mid, 0.6), slope(lerp(z0, mid, 0.6)) - 0.008 + 0.015 * wave(x + 0.2, 1)),
      at(mid, slope(mid) - 0.035 + 0.02 * wave(x + 0.3, 0)),
      at(z1 + dz + 0.09, slope(z1 + 0.09) - 0.04 + dy * 0.7),
      at(z1 + dz + 0.025, slope(z1) - 0.062 + dy),
      at(z1 + dz, slope(z1) - 0.045 + dy),
      at(z1 + dz + 0.01, slope(z1) + 0.03 + dy),
      at(z0, slope(z0) + 0.1),
    ]
  }
  const pos = [], rings = Array.from({length: cols + 1}, (_, i) => ring(-5.5 + i * STEP))
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < 8; j++) {
      const k = (j + 1) % 8, [a, b, c, d] = [rings[i][j], rings[i][k], rings[i + 1][k], rings[i + 1][j]]
      pos.push(...a, ...b, ...c, ...a, ...c, ...d)
    }
  for (const [i, flip] of [[0, false], [cols, true]])
    for (let j = 1; j < 7; j++) {
      const [a, b, c] = [rings[i][0], rings[i][j], rings[i][j + 1]]
      pos.push(...a, ...(flip ? b : c), ...(flip ? c : b))
    }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}

export function roof(s) {
  wet.length = 0
  const TEAL = ['ceramic', {a: '#52c8cc', b: '#1d6876', c: '#a9ebe8', k: [0], wear: 0.3, rough: 0.14}]
  // ---- three long glossy layers from the window down to the dark edge, each with a soft wavy lip
  for (const [z0, z1, n] of [[-3.6, -4.42, 1], [-4.34, -4.84, 2], [-4.76, -5.2, 3]]) {
    const g = layer(z0, z1, n)
    wet.push(g)
    s.add(TEAL[0], g, {...TEAL[1], smooth: 38})
  }
  // ---- the dark edge board, three lengths
  for (let i = 0; i < 3; i++) {
    const [a, b] = [EDGE[i], EDGE[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      turn = [0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0]
    s.add('paintedWood', block(l - 0.008, 0.1, 0.11, 0.022), {at: [(a[0] + b[0]) / 2, 2.87, (a[1] + b[1]) / 2], turn, a: '#234c58', b: '#8a6a48', c: '#163842', k: [0], wear: 0.22})
  }
  // ---- large facets behind, up to the back wall
  const FAR = ['ceramic', {a: '#35a9bc', b: '#1a6a7e', c: '#a9ebe8', k: [0], wear: 0.3}, {a: '#2c8b98', b: '#175260', c: '#8fd6d2', k: [0], wear: 0.2}]
  const back = z => lerp(2.9, 4.5, (z + 5.45) / (-11.65 + 5.45))
  tiles(
    s,
    7,
    4,
    (i, j) => {
      const k = j / 4,
        x0 = lerp(-1.99, -5.6, Math.min(1, k * 2.2)),
        x1 = lerp(2.3, 3.2, Math.min(1, k * 2.2)),
        x = lerp(x0, x1, i / 7) + (i > 0 && i < 7 && j > 0 ? 0.3 * noise(i, j, 5) : 0),
        front = along(EDGE, Math.max(-1.99, Math.min(2.06, x))) - 0.03,
        z = lerp(front, -11.7, k ** 1.15)
      return [x, back(z) + (j > 0 ? 0.09 * noise(i, j, 6) : -0.02), z]
    },
    FAR,
    {bulge: 0.09, joint: 0.012, thick: 0.12, seed: 4},
  )
  // ---- amethyst beside the frame: big cut stones, points toward the floor
  const VIOLET = [{a: '#9a48c4', b: '#3a1668', c: '#f09ad8', k: [0.8]}, {a: '#7a2e94', b: '#2c1140', c: '#d878ac', k: [0.7]}]
  const gem = (x, y, z, rx, ry, rz, n) => {
    const pts = []
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + noise(n, i) * 0.3,
        k = 1 + 0.2 * noise(n, i, 2)
      pts.push([x + rx * k * Math.cos(a), y + ry * 0.25 * noise(n, i, 3), z + rz * k * Math.sin(a)], [x + rx * 0.45 * Math.cos(a + 0.4), y - ry * (0.75 + 0.2 * noise(n, i, 4)), z + rz * 0.45 * Math.sin(a + 0.4)])
    }
    pts.push([x + rx * 0.3 * noise(n, 8), y - ry, z + rz * 0.3 * noise(n, 9)], [x, y + ry, z])
    s.add('crystal', hull(pts), {...VIOLET[n % 2], wear: 0.3})
  }
  const STONES = [
    // left of the frame
    [-1.55, 3.5, -3.45, 0.38, 0.2, 0.34], [-1.02, 3.66, -3.12, 0.34, 0.2, 0.3], [-1.75, 3.6, -2.85, 0.36, 0.26, 0.36], [-1.22, 3.76, -2.5, 0.42, 0.24, 0.36], [-1.82, 3.47, -3.85, 0.3, 0.18, 0.3], [-0.62, 3.95, -2.35, 0.4, 0.22, 0.34],
    // right of the frame
    [2.08, 3.52, -3.42, 0.36, 0.22, 0.34], [1.6, 3.69, -3.08, 0.33, 0.2, 0.3], [2.25, 3.63, -2.82, 0.36, 0.28, 0.34], [1.75, 3.78, -2.48, 0.4, 0.24, 0.36], [2.35, 3.48, -3.86, 0.28, 0.17, 0.3], [1.15, 3.96, -2.34, 0.42, 0.22, 0.34],
  ]
  STONES.forEach((g, n) => gem(...g, n + 3))
  // ---- a closed shell above it all, so no sky shows through a joint
  const shell = {a: '#1a4250', b: '#102a36', c: '#24505c', k: [0], wear: 0, coat: 0}
  s.add('paintedWood', block(4.5, 0.08, 4.3, 0.02), {at: [0.22, 4.25, -1.4], ...shell})
  s.add('paintedWood', block(4.5, 0.08, 1.9, 0.02), {at: [0.22, 3.9, -4.4], turn: [-0.45, 0, 0], ...shell})
  const roofAt = (x, z) => [x, back(z) + 0.2, z]
  const pts = [[-5.62, -6.4], [3.22, -6.4], [3.22, -11.7], [-5.62, -11.7]].flatMap(([x, z]) => [roofAt(x, z), [x, back(z) + 0.26, z]])
  s.add('paintedWood', hull(pts), shell)
  s.add('paintedWood', block(4.5, 0.06, 1.5, 0.015), {at: [0.1, 3.38, -5.7], turn: [0.25, 0, 0], ...shell})
  s.own(waterLight(wet))
}

/** Water light on the roof: the same facets once more, adding only thin moving lines and a soft wash from the window. */
function waterLight(list) {
  const m = new T.ShaderMaterial({
    uniforms: {uTime: room.uTime, uInk: {value: new T.Color('#9ff4ea')}},
    transparent: true,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneFactor,
    blendSrcAlpha: T.ZeroFactor,
    blendDstAlpha: T.OneFactor,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: 'varying vec3 vP,vL;void main(){vL=position;vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',
    fragmentShader: `uniform float uTime;uniform vec3 uInk;varying vec3 vP,vL;
      ${NOISE}
      void main(){
        // broad streaks lying along x, drifting
        float warp=n3(vL*vec3(1.1,3.,2.)+uTime*.1)*1.6;
        float a=n3(vec3(vL.x*.9+uTime*.08,vL.z*11.+warp,vL.y*5.)),b=n3(vec3(vL.x*1.7-uTime*.11,vL.z*19.+warp*1.7,3.));
        float wide=smoothstep(.52,.85,a),thin=pow(max(0.,1.-abs(b-.5)*2.),10.)*smoothstep(.35,.7,n3(vL*1.9));
        float near_=exp(-length((vL.xz-vec2(.22,-4.4))*vec2(.4,.6)));
        gl_FragColor=vec4(uInk*(wide*.3+thin*.6+wide*thin*.35)*(.55+near_),1.);
      }`,
  })
  const mesh = new T.Mesh(join(list), m)
  mesh.name = 'ceiling water light'
  mesh.userData.moving = true
  return mesh
}
