// Water play corner of the Agate Lagoon (S7, level 0), along the west wall facing east: Splash Targets (z 44.35..46.75) and
// Triple Spray blasters over the Puddlepuff tub (z 49.2..50.9), with the Sniffle cabinet between them, and the Slime Division
// bench on the east wall by the Goo Sluice exit (x -27.5..-26.62, z 45.65..47.85).
// Products 181-197 "Slime and water toys". Presentation only: no stock or schedule rows.
// Original names and art only: no playing cards, no Earth animals, no real marks.

// Original names and art only: no playing cards, no Earth animals, no real marks. "Three Aces" is replaced by "Drop Trio";
// Tumbletub is replaced by "Puddlepuff"; the radiation trefoil of the old Slime Division logo is replaced by a spiral gauge.
import * as T from 'three'
import puddleArt from '../../../assets/logos/prevn32-puddlepuff-wall.jpg?inline' // N32 Neon study, 2.56:1 crop
import tripleArt from '../../../assets/logos/prevn31-triple-spray-box.jpg?inline' // N31 Neon study, box-front label
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import {placeCast} from '../../people/sculpted-cast.mjs'
import {canvasMat, emblem, slimeDivision, sludgeWord, header, tankDecal} from './water-toy-plates.mjs'
import {tau} from '../../core/math.mjs'

const PI = Math.PI
const F = ctx.D.levels['0'] + 0.08
const NAVY = '#13306a',
  NAVY2 = '#1b3a86',
  LIME = '#7fe030',
  SKY = '#4fb4f0',
  WHITE = '#f4fbff',
  ORANGE = '#ff8a1f',
  RED = '#f2493a',
  BLUE = '#2f6fe8',
  GREEN = '#6fd62a'

// Puddlepuff logo: #196 Tumbletub's graphic style (puffy inflatable letters, one colour each, bobbing on a clear water line)
// under a new name, with a ringed-planet float as the central symbol in place of the floating rings.

export function buildWaterPlayCorner() {
  const {put, box, beam, tube} = ctx
  const G = ctx.group('water0')
  const M = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    const m = new T.Mesh(geo, mat)
    m.position.copy(V(x, y, z))
    m.scale.set(sx, sy, sz)
    m.rotation.set(rx, ry, rz)
    G.add(m)
    return m
  }
  const plate = (key, cw, ch, draw, x, y, z, w, h, angle) => {
    const o = new T.Mesh(new T.PlaneGeometry(w, h), canvasMat(key, cw, ch, draw))
    o.position.copy(V(x, y, z))
    o.rotation.y = angle
    G.add(o)
    return o
  }
  const sph = new T.SphereGeometry(1, 18, 12),
    cube = new T.BoxGeometry(1, 1, 1),
    cyl = new T.CylinderGeometry(1, 1, 1, 24)
  const glass = (c, o = 0.4) =>
    new T.MeshStandardMaterial({color: c, transparent: true, opacity: o, roughness: 0.12, depthWrite: false, side: T.DoubleSide})
  const gloss = c => new T.MeshStandardMaterial({color: c, roughness: 0.28})
  const foamMat = new T.MeshBasicMaterial({color: '#eefcff', transparent: true, opacity: 0.86, side: T.DoubleSide, depthWrite: false})
  const rippleMat = new T.MeshBasicMaterial({color: '#d6f7ff', transparent: true, opacity: 0.74, side: T.DoubleSide, depthWrite: false})
  // Lightweight horizontal ripple & foam strips (y = 0, upward normals, placed +0.005..0.011 m proud of water)
  function crescentGeo(R, w, arc, segs = 14) {
    const pos = [],
      idx = []
    for (let i = 0; i <= segs; i++) {
      const t = i / segs,
        a = (t - 0.5) * arc,
        hw = w * 0.5 * sin(t * PI),
        ca = cos(a),
        sa = sin(a)
      pos.push((R - hw) * ca, 0, (R - hw) * sa, (R + hw) * ca, 0, (R + hw) * sa)
      if (i < segs) {
        const k = i * 2
        idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  function ovalFoamGeo(rx, rz, w, segs = 32) {
    const pos = [],
      idx = []
    for (let i = 0; i <= segs; i++) {
      const t = i / segs,
        a = t * tau,
        wi = w * (0.72 + 0.28 * sin(a * 5)),
        ca = cos(a),
        sa = sin(a)
      pos.push((rx - wi) * ca, 0, (rz - wi) * sa, rx * ca, 0, rz * sa)
      if (i < segs) {
        const k = i * 2
        idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  const ringFoamGeo = (R, w, segs = 24) => ovalFoamGeo(R + w * 0.5, R + w * 0.5, w, segs)
  const col = (x, y, z, r, h, c, lit = false) => put('post', x, y + h / 2, z, r, h, r, c, 0, 0, 0, lit)
  const ball = (x, y, z, rx, ry, rz, c, lit = false, kind = 'round') => put(kind, x, y, z, rx, ry, rz, c, 0, 0, 0, lit)
  const E = PI / 2,
    S = 0,
    N = PI,
    Wd = -PI / 2 // sign angles: faces east, south, north, west

  // =====================================================================================================================
  //  WATER PLAY CORNER, west wall of Agate Lagoon
  // =====================================================================================================================
  const WALL = -35.5
  const ZC = 45.55 // game centre line
  // ---- floor mat and throw line --------------------------------------------------------------------------------------
  box(-33.95, F + 0.012, ZC, 0.9, 0.024, 2.5, '#1d4fa6')
  box(-34.37, F + 0.014, ZC, 0.06, 0.028, 2.5, '#7fe030')
  box(-33.55, F + 0.014, ZC, 0.04, 0.028, 2.5, '#f4fbff')
  for (let i = 0; i < 5; i++) box(-33.95, F + 0.028, ZC - 1.0 + i * 0.5, 0.2, 0.01, 0.34, '#9fd8ff') // five foot pads: stand here

  // ---- Splash Targets table and basin --------------------------------------------------------------------------------
  const TT = F + 0.7
  box(-34.96, TT - 0.025, ZC, 1.0, 0.05, 2.4, NAVY) // open-edge table top (0.65 m clear underneath)
  box(-34.455, TT - 0.02, ZC, 0.02, 0.03, 2.42, LIME, 0, 0, 0, true) // lime trim under the open front lip
  box(-35.12, F + 0.36, ZC, 0.03, 0.58, 2.24, NAVY2) // recessed modesty panel (0.64 m deep knee clearance)
  for (const sz of [-1, 1]) {
    box(-35.42, F + 0.325, ZC + sz * 1.12, 0.07, 0.65, 0.07, '#0b2150')
    box(-34.56, F + 0.325, ZC + sz * 1.12, 0.07, 0.65, 0.07, '#0b2150')
  }
  box(-35.3, F + 0.14, ZC, 0.24, 0.03, 2.2, '#0b2150') // rear stretcher rail (clear of front footrests)
  plate(
    'skirt',
    1024,
    160,
    (a, w, h) => header(a, w, h, 'SPLASH TARGETS', '#9cf03a', '#0b2150', '#ffffff', 'TIP THEM BACK WITH THE WATER GUN'),
    -35.1,
    F + 0.38,
    ZC,
    2.0,
    0.31,
    E,
  )
  // basin: open-top navy tray with a 4-sided rim lip so the water & ripples read cleanly
  const BY = TT
  box(-34.97, BY + 0.02, ZC, 0.84, 0.04, 2.1, NAVY2)
  for (const sz of [-1, 1]) box(-34.97, BY + 0.1, ZC + sz * 1.03, 0.86, 0.16, 0.05, NAVY2)
  box(-35.39, BY + 0.1, ZC, 0.05, 0.16, 2.01, NAVY2)
  box(-34.55, BY + 0.1, ZC, 0.05, 0.16, 2.01, NAVY2)
  for (const sz of [-1, 1]) box(-34.97, BY + 0.185, ZC + sz * 1.03, 0.9, 0.02, 0.08, '#27489c') // north/south lighter rim lips
  box(-35.385, BY + 0.185, ZC, 0.07, 0.02, 1.98, '#27489c')
  box(-34.555, BY + 0.185, ZC, 0.07, 0.02, 1.98, '#27489c') // west/east lighter rim lips
  const SWY = BY + 0.1
  box(-34.97, BY + 0.095, ZC, 0.76, 0.01, 1.98, SKY, 0, 0, 0, true) // water (top at SWY)
  // subtle directional crescent ripples & pale-foam edges inside the basin (+0.005..0.011 m proud of SWY)
  for (const [x, z, w, d] of [
    [-35.335, ZC, 0.022, 1.92],
    [-34.605, ZC, 0.022, 1.92],
    [-34.97, ZC - 0.975, 0.74, 0.022],
    [-34.97, ZC + 0.975, 0.74, 0.022],
  ])
    M(new T.PlaneGeometry(w, d), foamMat, x, SWY + 0.005, z, 1, 1, 1, -PI / 2, 0, 0)
  M(crescentGeo(0.074, 0.014, 3.2, 14), foamMat, -34.62, SWY + 0.006, ZC, 1, 1, 1, 0, PI, 0) // foam collar on water side of gun post
  M(crescentGeo(0.12, 0.011, 1.7, 12), rippleMat, -34.62, SWY + 0.008, ZC, 1, 1, 1, 0, PI, 0)
  for (const [R, w, arc, dy] of [[0.14, 0.016, 2.2, 0.007], [0.22, 0.013, 1.8, 0.009], [0.3, 0.01, 1.4, 0.011]])
    M(crescentGeo(R, w, arc, 14), rippleMat, -35.2, SWY + dy, ZC, 1, 1, 1, 0, 0, 0) // concentric wake from middle target splash
  for (const [x, z, R, w, arc, ry, dy] of [
    [-35.2, ZC - 0.72, 0.11, 0.014, 2.0, 0.1, 0.007],
    [-35.2, ZC - 0.72, 0.18, 0.01, 1.4, 0.2, 0.009],
    [-35.16, ZC + 0.68, 0.12, 0.011, 1.5, -0.25, 0.007],
    [-34.92, ZC - 0.36, 0.1, 0.01, 1.4, -0.5, 0.008],
    [-34.9, ZC + 0.38, 0.11, 0.01, 1.4, 0.45, 0.008],
  ])
    M(crescentGeo(R, w, arc, 12), rippleMat, x, SWY + dy, z, 1, 1, 1, 0, ry, 0)
  // water gun on a lime swivel at the front, aiming at the middle target
  col(-34.62, BY + 0.04, ZC, 0.06, 0.16, LIME)
  col(-34.62, BY + 0.2, ZC, 0.075, 0.03, '#0b2150')
  beam([-34.5, BY + 0.31, ZC], [-35.0, BY + 0.38, ZC], 0.04, NAVY2)
  box(-34.62, BY + 0.27, ZC, 0.14, 0.08, 0.07, LIME)
  put('post', -34.52, BY + 0.31, ZC, 0.045, 0.05, 0.045, LIME, 0, 0, E)
  for (const x of [-34.82, -34.94]) put('post', x, BY + 0.365, ZC, 0.05, 0.035, 0.05, LIME, 0, 0, E)
  put('post', -35.02, BY + 0.385, ZC, 0.025, 0.04, 0.025, '#e8f4ff', 0, 0, E)
  box(-34.66, BY + 0.42, ZC, 0.08, 0.05, 0.045, '#ff8a1f') // top sight / trigger knob
  // water arc to the middle target and the splash around it
  tube([[-35.04, BY + 0.39, ZC], [-35.12, BY + 0.48, ZC], [-35.2, BY + 0.43, ZC], [-35.27, BY + 0.33, ZC]], 0.012, '#cdf3ff', true, true)
  for (const [dx, dy, dz, r] of [
    [-0.02, 0.16, 0.06, 0.014],
    [0.03, 0.2, -0.07, 0.012],
    [-0.01, 0.27, 0.12, 0.016],
    [0.05, 0.1, 0.16, 0.012],
    [0, 0.32, -0.1, 0.013],
    [0.04, 0.24, 0.2, 0.011],
    [-0.03, 0.12, -0.15, 0.013],
    [0.02, 0.4, 0.0, 0.012],
    [0.06, 0.3, -0.2, 0.01],
  ])
    ball(-35.27 + dx, BY + 0.33 + dy, ZC + dz, r, r, r, '#e8faff', true, 'seed')
  for (let k = 0; k < 7; k++) {
    const an = (k * tau) / 7
    ball(-35.2 + 0.05 * cos(an), BY + 0.12, ZC + 0.16 * sin(an), 0.018, 0.012, 0.018, '#ffffff', true, 'seed')
  }

  // ---- three tip-back alien knockdown targets ------------------------------------------------------------------------
  // Authored upright at a hinge (hx, hy, hz); a tilt about the north axis tips the top toward the wall. lx is thickness (east), ly is up.
  const HX = -35.24,
    HY = BY + 0.2
  function target(zh, tilt, pal, variant) {
    const ca = cos(tilt),
      sa = sin(tilt),
      k = 1.35
    const P = (lx, ly) => [HX + k * (lx * ca - ly * sa), HY + k * (lx * sa + ly * ca)]
    const part = (kind, lx, ly, dz, sx, sy, sz, c, lit = false, rzx = 0) => {
      const [x, y] = P(lx, ly)
      put(kind, x, y, zh + dz * k, sx * k, sy * k, sz * k, c, 0, 0, tilt + rzx, lit)
    }
    const [skin, dark] = pal
    // hinge brackets and the pin
    for (const s of [-1, 1]) box(HX, HY - 0.02, zh + s * 0.16, 0.07, 0.08, 0.04, '#0b2150')
    put('post', HX, HY, zh, 0.02, 0.34, 0.02, LIME, PI / 2, 0, 0)
    part('box', 0, 0.05, 0, 0.04, 0.1, 0.2, dark) // neck tab
    // chest hit pad: white target disc with a ring, facing the player
    part('post', 0.03, 0.15, 0, 0.075, 0.025, 0.075, WHITE, false, E)
    part('post', 0.045, 0.15, 0, 0.045, 0.025, 0.045, dark, false, E)
    part('post', 0.06, 0.15, 0, 0.02, 0.025, 0.02, WHITE, false, E)
    if (variant === 'cyclops') {
      // one big eye, antenna with a glowing tip
      part('round', 0, 0.33, 0, 0.026, 0.2, 0.17, skin)
      part('round', 0.03, 0.35, 0, 0.03, 0.085, 0.085, '#ffffff')
      part('round', 0.065, 0.35, 0, 0.02, 0.04, 0.04, '#0b1a40')
      part('box', 0.012, 0.2, 0, 0.02, 0.04, 0.1, dark)
      const [x1, y1] = P(0, 0.52),
        [x2, y2] = P(0, 0.6)
      beam([x1, y1, zh], [x2, y2, zh], 0.011, dark)
      const [x3, y3] = P(0, 0.62)
      ball(x3, y3, zh, 0.04, 0.04, 0.04, ORANGE, true, 'seed')
    } else if (variant === 'dome') {
      // tall dome, three small eyes, bent antennae
      part('round', 0, 0.34, 0, 0.026, 0.23, 0.15, skin)
      for (const dz of [-0.07, 0, 0.07]) part('round', 0.028, 0.4 - (dz === 0 ? 0.0 : 0.03), dz, 0.022, 0.04, 0.04, '#ffffff')
      for (const dz of [-0.07, 0, 0.07]) part('round', 0.05, 0.4 - (dz === 0 ? 0.0 : 0.03), dz, 0.012, 0.02, 0.02, '#0b1a40')
      part('box', 0.014, 0.22, 0, 0.02, 0.025, 0.1, dark)
      for (const s of [-1, 1]) {
        const [x1, y1] = P(0, 0.55),
          [x2, y2] = P(0, 0.63)
        beam([x1, y1, zh + s * 0.09], [x2, y2, zh + s * 0.15], 0.01, dark)
        const [x3, y3] = P(0, 0.65)
        ball(x3, y3, zh + s * 0.16, 0.03, 0.03, 0.03, '#ffe14a', true, 'seed')
      }
    } else {
      // wide spikehorn with a toothy grin
      part('round', 0, 0.31, 0, 0.026, 0.17, 0.19, skin)
      for (const s of [-1, 1]) {
        const [x, y] = P(0, 0.5)
        put('spire', x, y, zh + s * 0.12 * k, 0.045 * k, 0.14 * k, 0.045 * k, dark, -s * 0.4, 0, tilt)
      }
      part('round', 0.03, 0.37, 0, 0.03, 0.06, 0.06, '#ffe14a')
      part('round', 0.058, 0.37, 0, 0.015, 0.04, 0.015, '#0b1a40')
      part('box', 0.03, 0.2, 0, 0.02, 0.04, 0.2, '#4a0f12')
      for (const dz of [-0.07, -0.02, 0.03, 0.08]) part('box', 0.042, 0.22, dz, 0.012, 0.025, 0.03, '#ffffff')
    }
  }
  target(ZC - 0.72, 0.5, [RED, '#7a1d18'], 'spike') // taken a hit and mid-tip
  target(ZC, 0.95, [BLUE, '#143a8e'], 'dome') // knocked back
  target(ZC + 0.72, 0, [GREEN, '#2f7a14'], 'cyclops') // still standing
  // splash star where the middle target was hit
  box(-35.3, BY + 0.27, ZC, 0.02, 0.09, 0.2, '#d8f6ff', 0, 0, 0, true)

  // ---- backboard, awning, bulbs, header, emblem ----------------------------------------------------------------------
  box(WALL + 0.03, F + 1.46, ZC, 0.05, 1.5, 2.5, '#cfe6fa') // backboard
  box(WALL + 0.058, F + 0.78, ZC, 0.012, 0.04, 2.5, LIME, 0, 0, 0, true)
  for (let i = 0; i < 10; i++) box(WALL + 0.062, F + 0.9 + 0.0, ZC - 1.15 + i * 0.255, 0.012, 0.03 + (i % 2) * 0.0, 0.12, '#1c4aa8') // carnival rail ticks
  for (let i = 0; i < 10; i++) box(WALL + 0.062, F + 1.28, ZC - 1.15 + i * 0.255, 0.012, 0.5, 0.05, i % 2 ? '#9cf03a' : '#ffd21a') // stripes behind the targets
  const nS = 12
  for (let i = 0; i < nS; i++) {
    // striped awning, sloping down toward the player
    const z = ZC - 1.2 + ((i + 0.5) * 2.4) / nS
    put('box', WALL + 0.3, F + 2.27, z, 0.55, 0.035, 2.4 / nS + 0.002, i % 2 ? WHITE : LIME, 0, 0, -0.36)
    put('round', WALL + 0.53, F + 2.15, z, 0.1, 0.085, (2.4 / nS) * 0.52, i % 2 ? '#4d8fe8' : ORANGE) // scallop
  }
  for (let i = 0; i < nS + 1; i++) {
    const z = ZC - 1.2 + (i * 2.4) / nS
    ball(WALL + 0.56, F + 2.04, z, 0.022, 0.022, 0.022, i % 3 ? '#fff2b0' : '#ffb0d0', true, 'seed')
  } // bulb string
  plate(
    'hdr-targets',
    1024,
    160,
    (a, w, h) => header(a, w, h, 'SPLASH TARGETS', '#9cf03a', '#0b2150', '#ffffff', 'KNOCK THE ALIENS BACK'),
    WALL + 0.07,
    F + 1.88,
    ZC,
    1.7,
    0.27,
    E,
  )
  for (const [dz, c, l] of [[1.0, '#58d83a', true], [1.1, '#2a7bff', true], [1.2, '#4a1a1a', false]])
    ball(WALL + 0.085, F + 1.88, ZC + dz, 0.035, 0.035, 0.035, c, l, 'seed') // hit lamps
  plate('emblem', 512, 512, emblem, WALL + 0.07, F + 3.1, ZC, 1.22, 1.22, E) // #192-derived emblem, header for the water-toy corner
  box(WALL + 0.045, F + 3.1, ZC, 0.03, 1.3, 1.3, '#061738')

  // ---- Triple Spray blasters on a pegboard (companion product) ----------------------------------------------------------
  const ZN = 50.05 // north group centre
  box(WALL + 0.035, F + 1.5, ZN, 0.05, 1.16, 1.7, '#14336f')
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 12; c++)
      if ((r + c) % 2 === 0) ball(WALL + 0.065, F + 0.98 + r * 0.11, ZN - 0.78 + c * 0.14, 0.007, 0.007, 0.007, '#7fa8ec', false, 'seed')
  plate(
    'hdr-triple',
    1024,
    128,
    (a, w, h) => header(a, w, h, 'TRIPLE SPRAY', '#ffffff', '#0b2150', '#9cf03a', 'THREE JETS · DROP TRIO SPLASH'),
    WALL + 0.075,
    F + 2.15,
    ZN,
    1.5,
    0.2,
    E,
  )
  // A blaster is authored along u (muzzle at +u, drawn to the south), y up, v toward the shopper (east).
  const tankMat = glass('#8fe0ff', 0.5),
    tankGeo = cyl
  function blaster(cx, cy, cz, pal) {
    const [body, pump, cap] = pal
    const B = (u, y, v) => [cx + v, cy + y, cz - u]
    const bx = (u, y, v, l, h, w, c, lit = false) => {
      const [X, Y, Z] = B(u, y, v)
      put('box', X, Y, Z, w, h, l, c, 0, 0, 0, lit)
    }
    bx(-0.02, -0.01, 0.0, 0.4, 0.085, 0.07, body) // body
    bx(-0.15, -0.1, 0, 0.05, 0.16, 0.06, body) // grip
    bx(-0.1, -0.09, 0.035, 0.012, 0.07, 0.03, ORANGE) // trigger
    bx(0.02, -0.075, 0.0, 0.2, 0.035, 0.075, pump) // pump handle
    for (let i = 0; i < 5; i++) bx(-0.05 + i * 0.04, -0.075, 0.04, 0.012, 0.025, 0.01, '#4aa010')
    // clear tank with a water line, aliens on its side
    const [tx, ty, tz] = B(-0.02, 0.1, 0.0)
    M(tankGeo, tankMat, tx, ty, tz, 0.07, 0.3, 0.07, PI / 2, 0, 0)
    bx(-0.02, 0.075, 0, 0.27, 0.04, 0.1, SKY, true)
    const [dx, dy, dz] = B(-0.02, 0.115, 0.075)
    const d = new T.Mesh(new T.PlaneGeometry(0.2, 0.07), canvasMat('tankdecal', 384, 128, tankDecal))
    d.position.copy(V(dx, dy, dz))
    d.rotation.y = E
    G.add(d)
    const [cx2, cy2, cz2] = B(-0.16, 0.175, 0)
    put('post', cx2, cy2, cz2, 0.028, 0.03, 0.028, cap)
    // three-jet turret
    bx(0.2, 0.0, 0, 0.04, 0.11, 0.11, cap)
    const [ux, uy, uz] = B(0.225, 0, 0)
    put('post', ux, uy, uz, 0.085, 0.04, 0.085, cap, PI / 2, 0, 0)
    for (const [a, c] of [[0, '#2a7bff'], [2.1, LIME], [4.2, '#ff4a3a']]) {
      const [nx, ny, nz] = B(0.255, 0.035 * sin(a + 0.6), 0.035 * cos(a + 0.6))
      put('post', nx, ny, nz, 0.018, 0.04, 0.018, c, PI / 2, 0, 0)
    }
  }
  // N31 boxed Triple Spray stock: three flat boxes down each side of the blasters, the package illustration on every front
  for (const zb of [ZN - 0.6, ZN + 0.6])
    for (let r = 0; r < 3; r++) {
      const yb = F + 1.2 + r * 0.32
      put('box', WALL + 0.11, yb, zb, 0.08, 0.2, 0.31, '#1d5fd0')
      const l = new T.Mesh(new T.PlaneGeometry(0.3, 0.2), canvasMat('triplebox', 256, 171, tripleArt))
      l.position.copy(V(WALL + 0.152, yb, zb))
      l.rotation.y = E
      G.add(l)
    }
  blaster(WALL + 0.14, F + 1.15, ZN, ['#2a6fd6', LIME, '#ff8a1f'])
  blaster(WALL + 0.14, F + 1.47, ZN, ['#ff8a1f', '#2a7bff', '#7fe030'])
  blaster(WALL + 0.14, F + 1.79, ZN, ['#7a4ce0', LIME, '#ff8a1f'])
  for (let i = 0; i < 3; i++) {
    beam([WALL + 0.07, F + 1.07 + i * 0.32, ZN - 0.22], [WALL + 0.12, F + 1.07 + i * 0.32, ZN - 0.22], 0.008, '#e8e8f0')
    beam([WALL + 0.07, F + 1.07 + i * 0.32, ZN + 0.14], [WALL + 0.12, F + 1.07 + i * 0.32, ZN + 0.14], 0.008, '#e8e8f0')
  }

  // ---- Puddlepuff float-ring tub (Tumbletub #196 style, new name and symbol) -----------------------------------------------
  // Open-knee stand (0.68 m clear height, 0.50 m clear depth, 1.50 m wide between end legs; flush clear of Sniffle sightlines)
  const TY = F + 0.72
  box(WALL + 0.34, TY - 0.02, ZN, 0.66, 0.04, 1.66, NAVY) // open-edge cantilevered table deck
  box(WALL + 0.68, TY - 0.02, ZN, 0.022, 0.03, 1.66, LIME, 0, 0, 0, true) // bright lime open front lip
  box(WALL + 0.09, F + 0.34, ZN, 0.16, 0.68, 1.5, NAVY) // recessed rear support wall
  for (const sz of [-1, 1]) box(WALL + 0.3, F + 0.34, ZN + sz * 0.78, 0.54, 0.68, 0.06, '#0b2150') // outer end frames only (recessed from front edge)
  plate(
    'puddle-stand',
    768,
    112,
    (a, w, h) => header(a, w, h, 'PUDDLEPUFF', '#ffffff', '#2f8fd0', '#ffffff'),
    WALL + 0.175,
    F + 0.38,
    ZN,
    1.2,
    0.17,
    E,
  )
  // Oval mint tub with crisp raised hollow rim (top F+.848) cleanly separated from recessed water (PWY = F+.812)
  const PX = WALL + 0.33,
    PWY = TY + 0.092
  M(cyl, gloss('#9be7d0'), PX, TY + 0.039, ZN, 0.288, 0.078, 0.718) // tub lower oval hull
  const rimShape = new T.Shape()
  rimShape.absellipse(0, 0, 0.302, 0.732, 0, tau, false, 0)
  const rimHole = new T.Path()
  rimHole.absellipse(0, 0, 0.256, 0.686, 0, tau, true, 0)
  rimShape.holes.push(rimHole)
  const rimGeo = new T.ExtrudeGeometry(rimShape, {
    depth: 0.044,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 1,
    curveSegments: 24,
  })
  M(rimGeo, gloss('#b2f2de'), PX, TY + 0.08, ZN, 1, 1, 1, -PI / 2, 0, 0) // raised rolled oval rim lip
  M(cyl, new T.MeshStandardMaterial({color: '#52cce8', roughness: 0.18}), PX, PWY - 0.006, ZN, 0.258, 0.012, 0.688) // recessed glossy water surface
  // Pale-foam oval shoreline edge hugging the inner tub wall (+0.005 m proud of PWY)
  M(ovalFoamGeo(0.253, 0.683, 0.02, 32), foamMat, PX, PWY + 0.005, ZN)
  // Three bobbing inflatable float rings with crisp inner/outer waterline foam collars
  const ringGeo = new T.TorusGeometry(0.118, 0.04, 12, 28)
  const outerCollar = ringFoamGeo(0.164, 0.014, 24),
    innerCollar = ringFoamGeo(0.068, 0.012, 18)
  const floats = [
    ['#ffc61a', 0.002, 49.59, 0.012, 0.06, 0.04, 0],
    ['#2f7be8', -0.018, 49.94, 0.014, -0.05, -0.05, 0.04],
    ['#9a6cf0', 0.014, 50.29, 0.011, 0.05, 0.03, -0.04],
  ]
  for (const [c, dx, z, dy, rx, ry, rz] of floats) {
    M(ringGeo, gloss(c), PX + dx, PWY + dy, z, 1, 1, 1, PI / 2 + rx, ry, rz)
    M(outerCollar, foamMat, PX + dx, PWY + 0.007, z)
    M(innerCollar, foamMat, PX + dx, PWY + 0.007, z)
  }
  // Ringed-planet float at the north end with waterline foam collar & directional ripple
  M(sph, gloss('#ffb420'), PX, PWY + 0.085, 50.61, 0.095, 0.095, 0.095)
  M(new T.TorusGeometry(0.15, 0.022, 12, 28), gloss('#8fe8ff'), PX, PWY + 0.085, 50.61, 1, 1, 1, PI / 2 + 0.22, 0, 0.25)
  M(ringFoamGeo(0.056, 0.013, 18), foamMat, PX, PWY + 0.007, 50.61)
  M(crescentGeo(0.095, 0.012, 2.0, 12), rippleMat, PX, PWY + 0.009, 50.61, 1, 1, 1, 0, -1.2, 0)
  // Directional concentric crescent ripple arcs around the bobbing float rings (+0.009..0.011 m proud of PWY)
  for (const [dx, z, R, w, arc, ry, dy] of [
    [0.002, 49.59, 0.192, 0.013, 1.35, -PI / 2, 0.009],
    [0.002, 49.59, 0.212, 0.009, 0.95, -PI / 2 + 0.15, 0.011],
    [-0.018, 49.94, 0.188, 0.014, 1.65, 0.25, 0.009],
    [-0.018, 49.94, 0.218, 0.01, 1.2, 0.15, 0.011],
    [-0.018, 49.94, 0.186, 0.01, 1.1, PI - 0.3, 0.01],
    [0.014, 50.29, 0.188, 0.013, 1.5, PI + 0.35, 0.009],
    [0.014, 50.29, 0.214, 0.009, 1.05, PI + 0.25, 0.011],
  ])
    M(crescentGeo(R, w, arc, 14), rippleMat, PX + dx, PWY + dy, z, 1, 1, 1, 0, ry, 0)
  for (const [dz, dx, r, c] of [[-0.58, 0.08, 0.02, '#ffffff'], [0.14, 0.16, 0.018, '#ffffff'], [-0.24, -0.15, 0.016, '#e8faff']])
    ball(PX + dx, PWY + 0.01, ZN + dz, r, r, r, c, true, 'seed')
  plate('puddlepuff', 512, 200, puddleArt, WALL + 0.06, F + 2.7, ZN, 1.55, 0.605, E)

  // =====================================================================================================================
  //  SLIME DIVISION stretch lab and the Sludge Wink placeholder: S7 east wall, just outside the Goo Sluice exit
  //  (the sluice interior is full). Authored in bench-local coordinates (x along the bench, z toward the wall,
  //  front faces -z) and rotated 90 degrees onto the east wall: it faces west into the aisle.
  // =====================================================================================================================
  const XW = -26.62,
    ZB = 46.75,
    XB = -38.5,
    ZBK = 39.84 // wall face, bench centre along the wall, authoring origin
  const R = (x, z) => [XW + (z - ZBK), ZB - (x - XB)]
  const lbox = (x, y, z, w, h, d, c, lit = false) => {
    const [X, Z] = R(x, z)
    put('box', X, y, Z, d, h, w, c, 0, 0, 0, lit)
  }
  const lball = (x, y, z, rx, ry, rz, c, lit = false, kind = 'round') => {
    const [X, Z] = R(x, z)
    put(kind, X, y, Z, rz, ry, rx, c, 0, 0, 0, lit)
  }
  const lbeam = (a, b, r, c) => {
    const [X1, Z1] = R(a[0], a[2]),
      [X2, Z2] = R(b[0], b[2])
    beam([X1, a[1], Z1], [X2, b[1], Z2], r, c)
  }
  const ltube = (pts, r, c, lit = false, sm = false) =>
    tube(
      pts.map(([x, y, z]) => {
        const [X, Z] = R(x, z)
        return [X, y, Z]
      }),
      r,
      c,
      lit,
      sm,
    )
  const lplate = (key, cw, ch, draw, x, y, z, w, h) => {
    const [X, Z] = R(x, z)
    return plate(key, cw, ch, draw, X, y, Z, w, h, Wd)
  }
  const BZ = 39.4,
    BT = F + 0.8
  // lab bench: steel top, black body, orange hazard kick
  lbox(-38.5, BT - 0.04, BZ, 2.2, 0.07, 0.88, '#aeb6c2')
  lbox(-38.5, F + 0.37, BZ, 2.1, 0.74, 0.8, '#1f1736')
  lbox(-38.5, F + 0.06, BZ, 2.12, 0.09, 0.82, '#ff8a1f')
  for (let i = 0; i < 8; i++) lbox(-39.45 + i * 0.25, F + 0.085, BZ - 0.411, 0.12, 0.03, 0.01, '#1b1030')
  // header: the Slime Division logo, kept as drawn, trefoil swapped for a spiral gauge
  lplate('slimediv', 1024, 640, (a, w, h) => slimeDivision(a, w, h), -38.5, F + 3.55, ZBK - 0.02, 1.9, 1.19)
  // hero: Jellykeep, a translucent jelly creature with a key, boot and coins sealed inside
  const [jx, jz] = R(-39.22, BZ + 0.02)
  col(jx, BT, jz, 0.33, 0.025, '#1b1030')
  placeCast(G, 'jellykeep', V(jx, BT + 0.025, jz), [0.64, 0.72, 0.64], Wd)
  // new pack: the Stretch Pot. A squat square tub, ribbed black lid with a yellow pull-ring, label on the front
  const pot = (x, y, z, slime, flavour, fc) => {
    lbox(x, y + 0.085, z, 0.2, 0.17, 0.2, slime)
    lplate('pot-' + flavour, 512, 320, (a, w, h) => slimeDivision(a, w, h, flavour, fc), x, y + 0.085, z - 0.101, 0.17, 0.108)
    lbox(x, y + 0.185, z, 0.215, 0.04, 0.215, '#14101f')
    const [X, Z] = R(x, z)
    put('band', X, y + 0.215, Z, 0.045, 0.045, 0.045, '#ffd21a', E, 0, 0)
  }
  lbox(-38.32, BT + 0.045, BZ, 1.0, 0.09, 0.46, '#2b2250')
  lbox(-38.32, BT + 0.1, BZ + 0.2, 1.0, 0.2, 0.22, '#2b2250')
  const flav = [
    ['#a4f01c', 'JELLYKEEP', '#ff9a1f'],
    ['#8a3fe0', 'QUIVER GLOP', '#ff9a1f'],
    ['#ff4fa0', 'PINK POUR', '#ffd21a'],
    ['#2fd0e8', 'COOL CHILL', '#ff9a1f'],
  ]
  for (let i = 0; i < 4; i++) {
    pot(-38.67 + i * 0.23, BT + 0.2, BZ + 0.2, ...flav[i])
    pot(-38.67 + i * 0.23, BT + 0.09, BZ - 0.06, ...flav[(i + 1) % 4])
  }
  // Quiver Glop pack character: a pink comma-creature spilling from a bucket
  const [qx, qz] = R(-37.61, BZ - 0.11)
  placeCast(G, 'jelly_gardener', V(qx, BT, qz), [0.38, 0.52, 0.39], Wd)
  // stretch gauge: a ruler rail, and one slime strand pulled from an open pot up to the hook
  lbox(-37.45, BT + 0.55, BZ + 0.32, 0.06, 1.1, 0.04, '#aeb6c2')
  for (let i = 0; i < 10; i++) lbox(-37.415, BT + 0.1 + i * 0.1, BZ + 0.32, 0.012, 0.05, 0.03, i % 2 ? '#ffd21a' : '#1b1030')
  lbeam([-37.45, BT + 1.08, BZ + 0.32], [-37.66, BT + 1.08, BZ + 0.32], 0.02, '#aeb6c2')
  lball(-37.66, BT + 1.06, BZ + 0.32, 0.03, 0.03, 0.03, '#ffd21a', false, 'seed')
  ltube(
    [[-37.65, BT + 0.38, BZ + 0.2], [-37.62, BT + 0.7, BZ + 0.26], [-37.65, BT + 0.95, BZ + 0.31], [-37.66, BT + 1.05, BZ + 0.32]],
    0.012,
    '#b6f43a',
    false,
    true,
  )
  {
    const [X, Z] = R(-38.3, BZ - 0.8)
    put('post', X, F + 0.01, Z, 0.45, 0.014, 0.3, '#9ae83a')
    const [X2, Z2] = R(-37.7, BZ - 0.95)
    put('post', X2, F + 0.012, Z2, 0.22, 0.014, 0.16, '#8a3fe0')
  }

  // Sludge Wink placeholder (#185): plush lettering on a wall shelf above the bench. A W with the face, a heart-and-bandage
  // charm hanging from the K, punk spikes, a slime teardrop. Name and product type are still open.
  const WX = -38.5,
    WZ = 39.68,
    WY = F + 1.78,
    FUR = '#f1e8d4'
  lbox(WX, WY - 0.03, WZ - 0.02, 1.3, 0.04, 0.42, '#14101e')
  lbox(WX, WY - 0.01, WZ - 0.2, 1.32, 0.025, 0.02, '#ff4f9c')
  const wl = (x0, pts, r = 0.04) => {
    for (const [p, q] of pts) lbeam([x0 + p[0], WY + p[1], WZ - 0.12], [x0 + q[0], WY + q[1], WZ - 0.12], r, FUR)
  }
  wl(WX - 0.52, [[[0, 0.42], [0.08, 0]], [[0.08, 0], [0.17, 0.26]], [[0.17, 0.26], [0.26, 0]], [[0.26, 0], [0.34, 0.42]]], 0.045) // W
  lball(WX - 0.35, WY + 0.25, WZ - 0.17, 0.05, 0.028, 0.013, '#8a3fe0', true)
  lball(WX - 0.35, WY + 0.25, WZ - 0.18, 0.008, 0.024, 0.006, '#14101e') // purple almond eye, slit pupil
  lbox(WX - 0.35, WY + 0.31, WZ - 0.17, 0.12, 0.012, 0.01, '#14101e') // lid line: the wink
  lball(WX - 0.37, WY + 0.17, WZ - 0.17, 0.012, 0.022, 0.01, '#7fe030', true) // slime teardrop
  for (let i = 0; i < 5; i++) {
    const [X, Z] = R(WX - 0.52 + i * 0.085, WZ - 0.12)
    put('spire', X, WY + 0.46, Z, 0.02, 0.1, 0.02, i % 2 ? '#ff4f9c' : '#14101e')
  } // punk crest
  wl(WX - 0.12, [[[0, 0], [0, 0.42]]]) // I
  wl(WX - 0.02, [[[0, 0], [0, 0.42]], [[0, 0.42], [0.16, 0]], [[0.16, 0], [0.16, 0.42]]]) // N
  wl(WX + 0.28, [[[0, 0], [0, 0.42]], [[0, 0.21], [0.17, 0.42]], [[0, 0.21], [0.17, 0]]]) // K
  // charm: ring, chain, a bigger black heart with a pink bandage cross hanging from the K's foot
  const kx = WX + 0.45,
    ky = WY
  lbeam([kx, ky - 0.02, WZ - 0.12], [kx, ky - 0.12, WZ - 0.13], 0.005, '#cfd6e0')
  lball(kx, ky - 0.13, WZ - 0.13, 0.014, 0.014, 0.014, '#cfd6e0', false, 'seed')
  lbeam([kx, ky - 0.14, WZ - 0.13], [kx + 0.01, ky - 0.22, WZ - 0.15], 0.005, '#cfd6e0')
  const hx = kx + 0.012,
    hy = ky - 0.34,
    hz = WZ - 0.16
  lball(hx - 0.045, hy + 0.04, hz, 0.055, 0.055, 0.03, '#1b1722', false, 'seed')
  lball(hx + 0.045, hy + 0.04, hz, 0.055, 0.055, 0.03, '#1b1722', false, 'seed')
  {
    const [X, Z] = R(hx, hz)
    put('spire', X, hy - 0.04, Z, 0.1, 0.13, 0.03, '#1b1722', 0, 0, PI)
  }
  lbox(hx, hy + 0.01, hz - 0.032, 0.14, 0.035, 0.01, '#ff8bc0')
  lbox(hx, hy + 0.01, hz - 0.034, 0.035, 0.14, 0.01, '#ff8bc0')
  lplate('sludge-word', 512, 200, sludgeWord, WX, WY + 0.9, ZBK - 0.02, 1.1, 0.43)
}
