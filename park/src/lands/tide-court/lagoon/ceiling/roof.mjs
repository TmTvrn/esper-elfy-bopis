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
const EDGE = [[-1.99, -5.05], [-0.78, -5.5], [1.0, -5.45], [2.06, -5.15]]
/** Is (x, z) under the window? Then the roof there must stay above the glass. */
function glazed(x, z) {
  const t = (z + 3.95) / Math.cos(Math.atan(0.376))
  return HEX.every((a, i) => {
    const b = HEX[(i + 1) % 6]
    return (b[0] - a[0]) * (t - a[1]) - (b[1] - a[1]) * (x - a[0]) > -0.12
  })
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
      wet.push(g)
      s.add(look[0], g, look[1 + Math.min(n, look.length - 2)])
    }
}

export function roof(s) {
  wet.length = 0
  const TEAL = ['ceramic', {a: '#4cc6cc', b: '#23808e', c: '#c5f6ee', k: [0], wear: 0.3}, {a: '#35a9bc', b: '#1a6a7e', c: '#a9ebe8', k: [0], wear: 0.3}, {a: '#74d8d0', b: '#2f909a', c: '#e0fff4', k: [0], wear: 0.3}]
  // ---- the sloping band from the window down to the dark edge
  tiles(
    s,
    8,
    4,
    (i, j) => {
      const inner = i > 0 && i < 8,
        x = lerp(-1.95, 2.3, i / 8) + (inner ? 0.14 * noise(i, j, 1) : 0),
        ex = Math.max(-1.99, Math.min(2.06, x)),
        k = j / 4 + (j > 0 && j < 4 ? 0.07 * noise(i, j, 2) : 0),
        z = lerp(-3.55, along(EDGE, ex), k),
        base = z > -4 ? 3.28 + (z + 4) * 0.42 : lerp(2.9, 3.28, (z - along(EDGE, ex)) / (-4 - along(EDGE, ex)))
      // strata: every row lies a step below the one behind it
      return [x, base + (glazed(x, z) ? 0.13 : 0.01) + (j < 4 ? 0.035 * noise(i, j, 3) : -0.01), z]
    },
    TEAL,
  )
  // ---- the dark edge board, three lengths
  for (let i = 0; i < 3; i++) {
    const [a, b] = [EDGE[i], EDGE[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      turn = [0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0]
    s.add('paintedWood', block(l - 0.008, 0.1, 0.11, 0.022), {at: [(a[0] + b[0]) / 2, 2.87, (a[1] + b[1]) / 2], turn, a: '#234c58', b: '#8a6a48', c: '#163842', k: [0], wear: 0.22})
  }
  // ---- large facets behind, up to the back wall
  const FAR = ['ceramic', TEAL[1], TEAL[2], TEAL[2]]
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
  const VIOLET = [{a: '#c466e8', b: '#56219a', c: '#ffc2ee', k: [1.5]}, {a: '#9e46c4', b: '#43187a', c: '#f494cc', k: [1.3]}]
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
        vec2 u=vL.xz*vec2(1.7,5.2)+vec2(n3(vL*2.2+uTime*.12),n3(vL*2.2-uTime*.1))*1.5;
        float line=net(u,uTime*.6),soft=n3(vec3(u*.6,uTime*.2));
        vec3 n=normalize(cross(dFdx(vL),dFdy(vL)));
        float near_=exp(-length((vL.xz-vec2(.22,-4.4))*vec2(.55,.8)));
        float face=.55+.45*abs(n.x+n.z*.6);
        gl_FragColor=vec4(uInk*(line*line*(.2+.8*soft)+.05*soft*face+.3*smoothstep(.66,.9,n3(vec3(vL.x*1.3+uTime*.1,vL.z*11.,vL.y*6.)))*(1.-.5*face*soft))*(.35+near_),1.);
      }`,
  })
  const mesh = new T.Mesh(join(list), m)
  mesh.name = 'ceiling water light'
  mesh.userData.moving = true
  return mesh
}
