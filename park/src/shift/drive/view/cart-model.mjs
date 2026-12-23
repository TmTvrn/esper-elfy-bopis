// The crew's cart, close up, because it is in view all day: rubber corners, a glass-edged basket, a bar with grips and a bell,
// a rail to stand on, and a row of lamps that fills as the line charges. Forward is +z in the kit, away from the pusher.
import * as T from 'three'
import {define, mix, PI} from '../../../core/prop-kit.mjs'
import {LANDS} from '../../../core/lands.mjs'
import {TOTES} from '../../work-tools.mjs'
import {piece, plate, CREAM} from '../../stage/stage-kit.mjs'

const ORANGE = LANDS.crew.seat[0],
  RUST = LANDS.crew.seat[1],
  DARK = '#1c1826',
  RUBBER = '#2b2836',
  SLATE = '#33425e',
  SKY = '#5d7f9a',
  STEEL = '#dfe6ec',
  GOLD = '#f2bb4c'
/** Basket floor, and the room inside it. */
export const BED = {y: 0.65, w: 0.54, d: 0.78}
const HALF = {x: 0.3, z: 0.43},
  BAR = {y: 1.02, z: -0.5}
const tube = (b, p, r, c, o = {}) => b.bar(p, r, {c, n: 8, seg: (p.length - 1) * 5, ...o})

define(
  'ride_cart_frame',
  b => {
    // a rounded tray low down, and a deep one on top
    b.chamfer(0.5, 0.06, 0.74, 0, 0.225, 0, {c: [RUST, ORANGE], r: 0.028})
    b.chamfer(0.44, 0.016, 0.66, 0, 0.262, 0, {c: SLATE, r: 0.006})
    for (let i = -3; i <= 3; i++) b.box(0.4, 0.006, 0.018, 0, 0.272, i * 0.088, {c: mix(SLATE, SKY, 0.5)})
    b.chamfer(0.6, 0.05, 0.84, 0, 0.612, 0, {c: [RUST, ORANGE], r: 0.022})
    b.chamfer(0.55, 0.014, 0.79, 0, 0.642, 0, {c: SLATE, r: 0.005})
    for (const x of [-0.2, 0, 0.2]) b.box(0.012, 0.003, 0.72, x, 0.65, 0, {c: mix(SLATE, SKY, 0.35)})
    // the spine between the trays: two swept arms and a cross brace, so it reads as one bent piece
    for (const s of [-1, 1]) {
      tube(b, [[s * 0.17, 0.25, -0.3], [s * 0.21, 0.36, -0.27], [s * 0.22, 0.5, -0.12], [s * 0.22, 0.6, 0.04]], 0.021, STEEL)
      tube(b, [[s * 0.17, 0.25, 0.3], [s * 0.2, 0.34, 0.3], [s * 0.21, 0.48, 0.32], [s * 0.21, 0.6, 0.3]], 0.019, STEEL)
      // side panel: a soft wing with a cut, in cream and slate
      b.slab(
        [[-0.36, 0], [0.3, 0], [0.36, 0.05], [0.33, 0.13], [-0.28, 0.13], [-0.36, 0.08]],
        0.018,
        s * 0.306,
        0.655,
        0,
        {c: CREAM, ry: -PI / 2, bevel: 0.004},
      )
      b.box(0.004, 0.018, 0.5, s * 0.318, 0.72, 0.0, {c: ORANGE})
      // upper rail, open towards the pusher
      tube(b, [[s * 0.296, 0.86, -0.36], [s * 0.3, 0.88, 0.1], [s * 0.296, 0.88, 0.36]], 0.0135, STEEL)
      for (const z of [-0.2, 0.02, 0.24])
        tube(b, [[s * 0.3, 0.77, z], [s * 0.3, 0.875, z]], 0.008, SKY, {n: 6, seg: 1})
      // uprights to the bar
      tube(b, [[s * 0.27, 0.6, -0.39], [s * 0.29, 0.8, -0.41], [s * 0.292, 0.96, -0.46], [s * 0.262, BAR.y, BAR.z]], 0.0185, STEEL)
    }
    tube(b, [[-0.27, 0.88, 0.41], [0, 0.89, 0.43], [0.27, 0.88, 0.41]], 0.0135, STEEL)
    // a shield on the nose with the crew's three dots
    b.slab(
      [[-0.15, -0.06], [0.15, -0.06], [0.18, 0.03], [0.13, 0.08], [-0.13, 0.08], [-0.18, 0.03]],
      0.02,
      0,
      0.735,
      0.43,
      {c: CREAM, bevel: 0.005},
    )
    for (const x of [-0.06, 0, 0.06]) b.cyl(0.018, 0.008, x, 0.74, 0.446, {c: x ? SLATE : ORANGE, rx: PI / 2, n: 14})
    // the rail for the feet
    tube(
      b,
      [[-0.2, 0.24, -0.34], [-0.2, 0.17, -0.47], [-0.17, 0.15, -0.5], [0.17, 0.15, -0.5], [0.2, 0.17, -0.47], [0.2, 0.24, -0.34]],
      0.015,
      STEEL,
      {smooth: false},
    )
    b.chamfer(0.33, 0.026, 0.09, 0, 0.162, -0.49, {c: RUBBER, r: 0.01})
    for (const z of [-0.51, -0.49, -0.47]) b.box(0.3, 0.004, 0.008, 0, 0.177, z, {c: ORANGE})
    // folded bags, tape and a cold pack below
    for (let i = 0; i < 5; i++) b.box(0.22, 0.012, 0.28, -0.1, 0.282 + i * 0.013, 0.14, {c: i % 2 ? '#a87c4e' : '#cf9f68'})
    b.cyl(0.055, 0.05, 0.12, 0.298, 0.2, {c: '#f3dfb0', n: 18})
    b.cyl(0.03, 0.054, 0.12, 0.298, 0.2, {c: ORANGE, n: 12})
    b.chamfer(0.19, 0.09, 0.24, 0.11, 0.318, -0.14, {c: ['#6fbcd8', '#a8e2f4'], r: 0.03})
  },
  {ground: false},
)
define(
  'ride_cart_bar',
  b => {
    tube(b, [[-0.262, 0, 0], [-0.1, 0.006, -0.008], [0.1, 0.006, -0.008], [0.262, 0, 0]], 0.0175, STEEL, {n: 10})
    for (const s of [-1, 1]) {
      b.bar([[s * 0.095, 0.006, -0.008], [s * 0.255, 0, 0]], 0.0245, {c: RUBBER, n: 12, smooth: false})
      for (let i = 0; i < 5; i++)
        b.ring(0.0245, 0.0035, s * (0.11 + i * 0.033), 0.004 - i * 0.001, -0.006 + i * 0.0015, {c: ORANGE, ry: PI / 2, n: 14, m: 5})
      b.ball(0.029, s * 0.268, 0, 0, {c: ORANGE, n: 12, s: [0.6, 1, 1]})
    }
    // a pod in the middle, for the lamps
    b.chamfer(0.15, 0.036, 0.06, 0, 0.02, 0.012, {c: [DARK, SLATE], r: 0.014, rx: 0.5})
  },
  {ground: false},
)
define('ride_cart_lamp', b => b.chamfer(0.036, 0.013, 0.01, 0, 0, 0, {c: '#ffffff', glow: true, r: 0.004}), {ground: false})
define(
  'ride_cart_bell',
  b => {
    b.lathe([[0.031, 0], [0.033, 0.004], [0.032, 0.012], [0.024, 0.026], [0.01, 0.033], [0.001, 0.034]], 0, 0, 0, {c: GOLD, n: 20})
    b.ball(0.006, 0, 0.037, 0, {c: CREAM, n: 8})
    b.cyl(0.012, 0.02, 0, -0.008, 0, {c: DARK, n: 10})
  },
  {ground: false},
)
/** One corner of a tray: rubber bumper and its bracket. Drawn for +x, +z; the others are mirrored. */
function bumper(b) {
  b.bar(
    [[-0.13, 0, 0.012], [-0.05, 0, 0.012], [-0.012, 0, -0.012], [0.006, 0, -0.05], [0.006, 0, -0.14]],
    0.029,
    {c: RUBBER, n: 10, seg: 14},
  )
  b.bar(
    [[-0.12, 0.004, 0.034], [-0.045, 0.004, 0.034], [0.012, 0.004, 0.012], [0.03, 0.004, -0.045], [0.03, 0.004, -0.13]],
    0.0085,
    {c: ORANGE, n: 6, seg: 14},
  )
  b.ball(0.031, -0.13, 0, 0.012, {c: RUBBER, n: 10})
  b.ball(0.031, 0.006, 0, -0.14, {c: RUBBER, n: 10})
  b.chamfer(0.09, 0.03, 0.09, -0.055, -0.005, -0.055, {c: SKY, r: 0.01})
}
/** Both bumpers and the post of the basket between them: what crumples together. */
define(
  'ride_cart_corner',
  b => {
    b.at(0, 0.225, 0, 0, bumper)
    b.at(0, 0.612, 0, 0, bumper)
    b.bar([[-0.03, 0.62, -0.03], [-0.004, 0.73, -0.01], [-0.004, 0.88, -0.01], [-0.03, 0.905, -0.02]], 0.0155, {c: STEEL, n: 8, seg: 9})
    b.ball(0.026, -0.004, 0.888, -0.01, {c: ORANGE, n: 12})
  },
  {ground: false},
)
define(
  'ride_cart_fork',
  b => {
    for (const s of [-1, 1]) b.chamfer(0.009, 0.1, 0.036, s * 0.036, 0.03, -0.004, {c: STEEL, r: 0.003})
    b.chamfer(0.084, 0.02, 0.05, 0, 0.085, 0, {c: STEEL, r: 0.006})
    b.cyl(0.02, 0.12, 0, 0.14, 0, {c: DARK, n: 12})
    for (let i = 0; i < 4; i++) b.ring(0.027, 0.006, 0, 0.108 + i * 0.016, 0, {c: ORANGE, rx: PI / 2, n: 14, m: 5}) // its spring
  },
  {ground: false},
)
define(
  'ride_cart_wheel',
  b => {
    b.cyl(0.082, 0.05, 0, 0, 0, {c: DARK, rz: PI / 2, n: 22})
    b.ring(0.07, 0.013, 0.02, 0, 0, {c: RUBBER, ry: PI / 2, n: 20, m: 6})
    b.ring(0.07, 0.013, -0.02, 0, 0, {c: RUBBER, ry: PI / 2, n: 20, m: 6})
    b.cyl(0.05, 0.056, 0, 0, 0, {c: GOLD, rz: PI / 2, n: 16})
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const a = (i * PI * 2) / 5
        b.cyl(0.0095, 0.006, s * 0.029, Math.cos(a) * 0.031, Math.sin(a) * 0.031, {c: DARK, rz: PI / 2, n: 8})
      }
    b.cyl(0.014, 0.066, 0, 0, 0, {c: CREAM, rz: PI / 2, n: 10})
  },
  {ground: false},
)

const CORNERS = {fl: [-1, -1], fr: [1, -1], bl: [-1, 1], br: [1, 1]} // three.js: x right, z back
export const CHARGE_COLORS = ['#fff3c8', '#19d3ff', '#ffb000', '#ff4a2e']

/** Where the charge runs: from the nose along the rails and up to the bar. */
export const CART_GLOW = [-1, 1].map(s => [
  [0, 0.905, -0.448],
  [s * 0.2, 0.9, -0.44],
  [s * 0.296, 0.898, -0.36],
  [s * 0.302, 0.898, -0.1],
  [s * 0.298, 0.88, 0.34],
  [s * 0.3, 0.94, 0.44],
  [s * 0.275, 1.02, 0.482],
  [s * 0.2, 1.045, 0.49],
  [s * 0.085, 1.046, 0.492],
])
/** How high the body rides on its springs. */
export const REST = 0.045

/**
 * The cart as a group whose parts move by themselves. In userData:
 * corners {fl, fr, bl, br}: a pivot at each corner, to crumple; wheels: four casters {turn, shake, spin}, drawn by forks and tires; load: the basket floor, for a pile;
 * sprung: everything above the wheels; bar, bell, lamps and grips (the hands).
 */
export function buildCart() {
  const cart = new T.Group(),
    sprung = new T.Group(),
    corners = {},
    wheels = []
  cart.name = 'cart_day'
  cart.add(sprung)
  sprung.add(piece('ride_cart_frame'))
  for (const [k, [x, z]] of Object.entries(CORNERS)) {
    const c = (corners[k] = new T.Group())
    c.position.set(x * HALF.x, 0, z * HALF.z)
    c.name = 'corner_' + k
    const p = piece('ride_cart_corner')
    p.scale.set(x, 1, -z)
    c.add(p)
    sprung.add(c)
    const w = {turn: new T.Group(), shake: new T.Group(), spin: new T.Group(), front: z < 0}
    w.turn.position.set(x * 0.235, 0.082, z * 0.33)
    w.turn.add(w.shake, w.spin)
    cart.add(w.turn)
    wheels.push(w)
  }
  const bar = piece('ride_cart_bar')
  bar.position.set(0, BAR.y, -BAR.z)
  sprung.add(bar)
  const bell = piece('ride_cart_bell')
  bell.position.set(0.062, 0.028, 0)
  bell.rotation.x = 0.35
  bar.add(bell)
  // Four forks, four wheels and three lamps are one draw call each.
  const many = (name, n) => {
    const one = piece(name).children[0],
      m = new T.InstancedMesh(one.geometry, one.material, n)
    m.userData.shared = true
    m.frustumCulled = false
    m.name = name
    return m
  }
  const forks = many('ride_cart_fork', 4),
    tires = many('ride_cart_wheel', 4)
  cart.add(forks, tires)
  const lamps = many('ride_cart_lamp', 3),
    at = new T.Object3D()
  lamps.material = new T.MeshBasicMaterial({toneMapped: false})
  lamps.userData.own = true
  for (let i = 0; i < 3; i++) {
    at.position.set(-0.064 + i * 0.036, 0.041, 0.004)
    at.rotation.x = 0.5
    at.updateMatrix()
    lamps.setMatrixAt(i, at.matrix)
    lamps.setColorAt(i, new T.Color('#3a4460'))
  }
  bar.add(lamps)
  const grips = [-1, 1].map(s => {
    const h = piece('hand_bar')
    h.position.set(s * 0.175, 0.004, 0.003)
    bar.add(h)
    return h
  })
  const load = new T.Group()
  load.position.y = BED.y
  load.name = 'load'
  sprung.add(load)
  Object.assign(cart.userData, {corners, wheels, forks, tires, load, sprung, bar, bell, lamps, grips, bed: BED})
  return cart
}

/** The four totes, standing in the basket. */
export function buildTotes(load) {
  return TOTES.map((c, i) => {
    const t = piece('tote_pick_' + i),
      n = plate(i + 1, 0.125, 0.1, {size: 0.95, px: 160, bg: CREAM})
    n.position.set(0, 0.335, 0.177)
    t.add(n)
    t.position.set(i % 2 ? 0.137 : -0.137, 0, i < 2 ? 0.19 : -0.19)
    t.items = []
    t.units = []
    load.add(t)
    return t
  })
}
