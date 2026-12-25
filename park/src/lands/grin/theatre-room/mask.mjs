// Grin Theatre — the two-faced guardian mask (half violet calm + turquoise eye, half lacquer red sly + orange eye),
// curved jester-cap horns with gold balls, carved violet 4-finger hands gripping a 3-tube golden ring,
// gathered velvet curtains inside the ring, and pulsing eyes in tick(t).
import {Set3, T, block, slab, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, IRON, VELVET, LACQUER, VIOLET, WOOD} from './looks.mjs'
import {halfFaceShell, jesterHorn, addGrippingHand, ellipsePoints, gatheredRingCurtain} from './mask/sculpt.mjs'

export const ready = true

const GOLD_POLISHED = {...GOLD, a: '#f8cb6e', wear: 0.72}

/** Create one almond-shaped glowing eye lens with a shader whose intensity pulses via `uGlow`. */
function makeLivingEye({at, turn, colorA, colorB}) {
  const geo = new T.SphereGeometry(0.18, 14, 10)
  geo.scale(1.22, 0.48, 0.36)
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
        vec3 col = mix(uA, uB, pow(c, 1.5)) * (0.88 + 0.65 * pow(c, 2.2)) * uGlow;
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
  // Tangent angle along ellipse
  const tx = -Math.sin(ang) * rx
  const ty = Math.cos(ang) * ry
  const rotZ = Math.atan2(ty, tx)

  // Heavy chamfered brass clamp collar spanning all 3 tubes (~0.46 m radial)
  s.add('brass', block(0.24, 0.48, 0.24, 0.018), {
    at: [x, y, cz],
    turn: [0, 0, rotZ],
    ...GOLD,
  })
  // Four raised hexagonal bolts on the front face of the clamp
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
  //    Three tubes thick: two thick gold tubes + thinner dark tube between them.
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

  // Six heavy brass clamps with bolts around the ring
  for (const deg of [8, 172, 212, 246, 294, 328]) {
    addRingClamp(s, {cx, cy, cz, rx: rxMid, ry: ryMid, ang: (deg * PI) / 180})
  }

  // Loop at the upper left of the ring (sits cleanly beside the violet face at C1)
  s.add('brass', ring(0.34, 0.072, {n: 18, m: 8}), {
    at: [-9.08, 4.98, cz],
    turn: [0, 0.14, 0],
    ...GOLD,
  })
  s.add('brass', block(0.18, 0.24, 0.18, 0.015), {
    at: [-8.84, 4.74, cz],
    turn: [0, 0, 0.65],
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

  // Smooth sculpted cheeks & faces (smooth: 80 per lead's guidance!), joined cleanly at center
  s.add('enamel', halfFaceShell(-1), {at: [mx - 0.015, my, mz], smooth: 80, ...VIOLET})
  s.add('enamel', halfFaceShell(1), {at: [mx + 0.015, my, mz], smooth: 80, ...LACQUER})

  // Crisp narrow gold dividing ridge down the central seam between the two faces
  s.add(
    'brass',
    tube(
      [
        [mx, my + 0.56, mz + 0.44],
        [mx, my + 0.08, mz + 0.50],
        [mx, my - 0.55, mz + 0.44],
        [mx, my - 0.88, mz + 0.22],
      ],
      0.020,
      {n: 5, steps: 8},
    ),
    GOLD,
  )

  // Solid dark timber mounting back behind mask
  s.add('wood', block(1.85, 1.45, 0.14, 0.03), {at: [mx, my + 0.08, mz - 0.14], ...WOOD})

  // Crisp cut brow ridges & sleek tapered carved nose bridges (smooth: 0 for crisp cuts!)
  // Left (violet, calm) brow + nose ridge
  s.add(
    'enamel',
    tube(
      [
        [mx - 0.08, my + 0.28, mz + 0.46],
        [mx - 0.46, my + 0.34, mz + 0.47],
        [mx - 0.86, my + 0.20, mz + 0.34],
      ],
      0.062,
      {n: 5, steps: 6},
    ),
    VIOLET,
  )
  s.add(
    'enamel',
    tube(
      [
        [mx - 0.08, my + 0.26, mz + 0.48],
        [mx - 0.11, my - 0.10, mz + 0.58],
        [mx - 0.09, my - 0.36, mz + 0.55],
      ],
      0.068,
      {n: 5, steps: 5},
    ),
    VIOLET,
  )

  // Right (lacquer red, sly upturned) brow + nose ridge
  s.add(
    'enamel',
    tube(
      [
        [mx + 0.08, my + 0.24, mz + 0.46],
        [mx + 0.46, my + 0.42, mz + 0.47],
        [mx + 0.88, my + 0.32, mz + 0.32],
      ],
      0.062,
      {n: 5, steps: 6},
    ),
    LACQUER,
  )
  s.add(
    'enamel',
    tube(
      [
        [mx + 0.08, my + 0.24, mz + 0.48],
        [mx + 0.11, my - 0.10, mz + 0.58],
        [mx + 0.09, my - 0.36, mz + 0.55],
      ],
      0.068,
      {n: 5, steps: 5},
    ),
    LACQUER,
  )

  // Pointed curved jester-cap horns (NOT cat ears!) with crisp cuts (smooth: 0) & gold balls at tips
  const hornL = jesterHorn(-1)
  const hornR = jesterHorn(1)
  s.add('enamel', hornL.geo, {at: [mx, my, mz], ...VIOLET})
  s.add('enamel', hornR.geo, {at: [mx, my, mz], ...LACQUER})
  for (const [h, side] of [
    [hornL, -1],
    [hornR, 1],
  ]) {
    s.add('brass', ring(0.28, 0.034, {n: 12, m: 5}), {
      at: [mx + h.base[0], my + h.base[1], mz + h.base[2]],
      turn: [PI / 2 - 0.2, side * 0.35, 0],
      ...GOLD,
    })
    s.add('brass', ball(0.095, 2), {
      at: [mx + h.tip[0], my + h.tip[1] - 0.075, mz + h.tip[2]],
      ...GOLD,
    })
  }

  // Thin raised gold scrolls sitting cleanly proud of both cheeks & temples
  const scrollL = [
    [mx - 0.18, my + 0.54, mz + 0.51],
    [mx - 0.54, my + 0.60, mz + 0.46],
    [mx - 0.84, my + 0.42, mz + 0.34],
    [mx - 0.72, my + 0.28, mz + 0.40],
  ]
  const scrollL2 = [
    [mx - 0.34, my - 0.36, mz + 0.54],
    [mx - 0.70, my - 0.22, mz + 0.43],
    [mx - 0.86, my + 0.02, mz + 0.33],
  ]
  const scrollR = [
    [mx + 0.18, my + 0.54, mz + 0.51],
    [mx + 0.54, my + 0.62, mz + 0.46],
    [mx + 0.86, my + 0.42, mz + 0.34],
    [mx + 0.74, my + 0.28, mz + 0.40],
  ]
  const scrollR2 = [
    [mx + 0.34, my - 0.38, mz + 0.54],
    [mx + 0.72, my - 0.20, mz + 0.43],
    [mx + 0.88, my + 0.04, mz + 0.33],
  ]
  for (const pts of [scrollL, scrollL2, scrollR, scrollR2]) {
    s.add('brass', tube(pts, 0.022, {n: 5, steps: 10}), GOLD)
  }

  // Aged wood cracks on both faces + one prominent crack on the red cheek mended with a gold bow-tie wedge!
  s.add(
    'wood',
    tube(
      [
        [mx - 0.56, my - 0.06, mz + 0.48],
        [mx - 0.52, my - 0.32, mz + 0.51],
        [mx - 0.44, my - 0.58, mz + 0.44],
      ],
      0.013,
      {n: 4, steps: 5},
    ),
    WOOD,
  )
  s.add(
    'wood',
    tube(
      [
        [mx + 0.48, my - 0.05, mz + 0.50],
        [mx + 0.42, my - 0.34, mz + 0.54],
        [mx + 0.34, my - 0.64, mz + 0.45],
      ],
      0.015,
      {n: 4, steps: 5},
    ),
    WOOD,
  )
  // Gleaming gold bow-tie mending wedge sitting cleanly proud across the red cheek crack
  const wedgeGeo = slab(
    [
      [-0.14, -0.065],
      [-0.04, -0.03],
      [0.04, -0.03],
      [0.14, -0.065],
      [0.14, 0.065],
      [0.04, 0.03],
      [-0.04, 0.03],
      [-0.14, 0.065],
    ],
    0.032,
    0.006,
  )
  s.add('brass', wedgeGeo, {
    at: [mx + 0.42, my - 0.34, mz + 0.55],
    turn: [0.14, 0.25, -0.22],
    ...GOLD,
  })

  // Dark iron eye-socket rims framing both glowing eyes
  s.add('steel', ring(0.21, 0.028, {n: 14, m: 5}), {
    at: [mx - 0.48, my + 0.11, mz + 0.38],
    turn: [0.05, -0.18, -0.10],
    size: [1.24, 0.52, 1],
    ...IRON,
  })
  s.add('steel', ring(0.21, 0.028, {n: 14, m: 5}), {
    at: [mx + 0.48, my + 0.14, mz + 0.38],
    turn: [0.05, 0.18, 0.16],
    size: [1.24, 0.52, 1],
    ...IRON,
  })

  // Living glowing eyes (rich turquoise left, warm amber-orange right) pulsing gently in turn in tick(t)
  const eyeL = makeLivingEye({
    at: [mx - 0.48, my + 0.11, mz + 0.39],
    turn: [0.05, -0.18, -0.10],
    colorA: '#0da8b0',
    colorB: '#8cfcf2',
  })
  const eyeR = makeLivingEye({
    at: [mx + 0.48, my + 0.14, mz + 0.39],
    turn: [0.05, 0.18, 0.16],
    colorA: '#d93808',
    colorB: '#ffb638',
  })
  s.own(eyeL.mesh)
  s.own(eyeR.mesh)

  // ---------------------------------------------------------------------------
  // 4. TWO CARVED VIOLET HANDS gripping the ring at [-8.75, 3.96, -9.4] & [-5.76, 4.0, -9.4]
  // ---------------------------------------------------------------------------
  addGrippingHand(s, {at: [-8.75, 3.96, -9.42], side: -1, look: VIOLET})
  addGrippingHand(s, {at: [-5.76, 4.00, -9.42], side: 1, look: VIOLET})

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
