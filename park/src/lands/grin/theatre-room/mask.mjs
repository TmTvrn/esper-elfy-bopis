// Grin Theatre — the two-faced guardian mask (half violet calm + turquoise eye, half lacquer red sly + orange eye),
// pointed caps with brass bands, long carved violet hands over a 3-tube golden ring,
// gathered velvet curtains inside the ring, and pulsing eyes in tick(t).
import {Set3, T, block, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, IRON, VELVET, WOOD} from './looks.mjs'
import {ellipsePoints, gatheredRingCurtain} from './mask/sculpt.mjs'
import {addFaces, addHands} from './mask/faces.mjs'

export const ready = true

const GOLD_POLISHED = {...GOLD, a: '#f8cb6e', wear: 0.72}

/** Create one small almond glowing eye lens (fills ~1/3 of the deep black hollow) pulsing via `uGlow`. */
function makeLivingEye({at, turn, colorA, colorB}) {
  const geo = new T.SphereGeometry(1, 20, 12)
  const mat = new T.ShaderMaterial({
    uniforms: {
      uA: {value: new T.Color(colorA)},
      uB: {value: new T.Color(colorB)},
      uGlow: {value: 1.0},
    },
    vertexShader: `
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uA;
      uniform vec3 uB;
      uniform float uGlow;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float c = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
        vec3 col = mix(uA, uB, pow(c, 1.35)) * (1.05 + 0.85 * pow(c, 2.0)) * uGlow;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
  const m = new T.Mesh(geo, mat)
  m.position.set(...at)
  m.rotation.set(...turn)
  return {mesh: m, mat}
}

/** Add a heavy brass clamp with 4 hex bolts wrapping all 3 tubes of the ring at angle `ang`. */
function addRingClamp(s, {cx, cy, cz, rx, ry, ang}) {
  const x = cx + Math.cos(ang) * rx
  const y = cy + Math.sin(ang) * ry
  const tx = -Math.sin(ang) * rx
  const ty = Math.cos(ang) * ry
  const rotZ = Math.atan2(ty, tx)

  s.add('brass', block(0.24, 0.48, 0.24, 0.018), {
    at: [x, y, cz],
    turn: [0, 0, rotZ],
    ...GOLD,
  })
  const nx = Math.cos(rotZ + PI / 2), ny = Math.sin(rotZ + PI / 2)
  const ux = Math.cos(rotZ), uy = Math.sin(rotZ)
  for (const du of [-0.075, 0.075]) {
    for (const dn of [-0.15, 0.15]) {
      s.add('steel', ball(0.026, 1), {
        at: [x + ux * du + nx * dn, y + uy * du + ny * dn, cz + 0.125],
        ...IRON,
      })
    }
  }
}

export function build() {
  const s = new Set3('mask')

  // ---------------------------------------------------------------------------
  // 1. GREAT GOLDEN RING at z = -9.6, middle [-7.35, 2.75], rx = 2.25, ry = 2.20
  // ---------------------------------------------------------------------------
  const cx = -7.35, cy = 2.75, cz = -9.6
  const rxOuter = 2.34, ryOuter = 2.29
  const rxMid = 2.20, ryMid = 2.15
  const rxInner = 2.06, ryInner = 2.01

  s.add('brass', tube(ellipsePoints(cx, cy, cz, rxOuter, ryOuter, 44), 0.088, {n: 10, steps: 48}), {smooth: 60, ...GOLD})
  s.add('brass', tube(ellipsePoints(cx, cy, cz - 0.02, rxMid, ryMid, 44), 0.056, {n: 8, steps: 48}), {smooth: 60, ...DARK_GOLD})
  s.add('brass', tube(ellipsePoints(cx, cy, cz, rxInner, ryInner, 44), 0.086, {n: 10, steps: 48}), {smooth: 60, ...GOLD})

  // Bright rubbed touch-wear sleeves on the inner tube at guest hand height (y ≈ 1.1..1.8)
  s.add(
    'brass',
    tube(ellipsePoints(cx, cy, cz + 0.008, rxInner, ryInner, 10, PI + 0.42, PI + 0.82), 0.090, {n: 8, steps: 10}),
    {smooth: 60, ...GOLD_POLISHED},
  )
  s.add(
    'brass',
    tube(ellipsePoints(cx, cy, cz + 0.008, rxInner, ryInner, 10, -0.82, -0.42), 0.090, {n: 8, steps: 10}),
    {smooth: 60, ...GOLD_POLISHED},
  )

  for (const deg of [8, 172, 212, 246, 294, 328]) {
    addRingClamp(s, {cx, cy, cz, rx: rxMid, ry: ryMid, ang: (deg * PI) / 180})
  }

  s.add('brass', ring(0.36, 0.062, {n: 40, m: 10, arc: PI * 1.62}), {
    at: [-8.92, 5.22, cz],
    turn: [0, 0.14, -0.5],
    size: [0.86, 1.15, 1],
    smooth: 60,
    ...GOLD,
  })
  // ---------------------------------------------------------------------------
  // 2. GATHERED VELVET CURTAIN inside the ring (keeps x in [-8.9, -5.9] up to y 3.6 free!)
  // ---------------------------------------------------------------------------
  s.add('velvet', gatheredRingCurtain(-1, {cx, cy, cz: -9.92}), {smooth: 40, ...VELVET})
  s.add('velvet', gatheredRingCurtain(1, {cx, cy, cz: -9.92}), {smooth: 40, ...VELVET})

  // ---------------------------------------------------------------------------
  // 3. TWO-FACED GUARDIAN MASK at z = -9.4, chin [-7.5, 4.33], width ~2.6, horn tips y = 6.6
  // ---------------------------------------------------------------------------
  const mx = -7.45, my = 5.25, mz = -9.38

  s.add('wood', block(1.5, 1.2, 0.14, 0.03), {at: [mx, my, mz - 0.26], ...WOOD}) // it hangs on this board
  const [eyeL, eyeR] = addFaces(s).map(e => {
    const x = makeLivingEye({at: e.at, turn: e.turn, colorA: e.colors[0], colorB: e.colors[1]})
    x.mesh.scale.set(...e.size)
    return s.own(x.mesh), x
  })

  // ---------------------------------------------------------------------------
  // 4. TWO LONG CARVED HANDS over the ring
  // ---------------------------------------------------------------------------
  addHands(s)

  const group = s.finish()
  return {
    group,
    tick: t => {
      const wave = Math.sin(t * 1.4)
      eyeL.mat.uniforms.uGlow.value = 1.0 + 0.28 * wave
      eyeR.mat.uniforms.uGlow.value = 1.0 - 0.28 * wave
    },
  }
}
