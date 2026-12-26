// Reusable clockwork & botanical geometry helpers for Clockwork Garden.
import {T, PI, TAU, block, turned, slab, tube, ring, ball, leaf} from '../../../style/pbr/kit.mjs'
import {BRASS, POLISHED_BRASS, IVORY_ENAMEL, INK_ENAMEL, LEAF_EMERALD, LEAF_CHARTREUSE, AMBER_CRYSTAL} from './looks.mjs'

/**
 * Adds a beveled toothed clockwork gear lying in the XY plane (axle along Z).
 * Uses clean low-poly teeth, concentric rim, spokes, and a turned center hub.
 */
export function addGear(s, material, look, {R = 0.4, teeth = 14, depth = 0.045, spokes = 5, hubR = R * 0.22, rimW = R * 0.14, at = [0, 0, 0], turn = [0, 0, 0], into, smooth = 35} = {}) {
  const m = new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), new T.Vector3(1, 1, 1))
  const put = (matName, geo, opts, sm = smooth) => s.add(matName, geo, {matrix: m, into, smooth: sm, ...opts})

  // Outer gear toothed ring via slab with inner cutout hole
  const rOut = R,
    rRoot = R * 0.87,
    rIn = Math.max(hubR * 1.15, rRoot - rimW)
  const outline = []
  for (let i = 0; i < teeth; i++) {
    const a0 = ((i - 0.32) * TAU) / teeth,
      a1 = ((i - 0.16) * TAU) / teeth,
      a2 = ((i + 0.16) * TAU) / teeth,
      a3 = ((i + 0.32) * TAU) / teeth
    outline.push(
      [rRoot * Math.cos(a0), rRoot * Math.sin(a0)],
      [rOut * Math.cos(a1), rOut * Math.sin(a1)],
      [rOut * Math.cos(a2), rOut * Math.sin(a2)],
      [rRoot * Math.cos(a3), rRoot * Math.sin(a3)],
    )
  }
  const hole = []
  const hn = Math.max(12, Math.min(24, teeth))
  for (let i = 0; i < hn; i++) {
    const a = (i * TAU) / hn
    hole.push([rIn * Math.cos(a), rIn * Math.sin(a)])
  }
  const gRim = slab(outline, depth, Math.min(0.006, depth * 0.2), {holes: [hole], curve: 1})
  gRim.translate(0, 0, -depth / 2)
  put(material, gRim, look, 0)

  // Spokes
  const spLen = rIn - hubR * 0.65
  const spW = Math.max(0.018, R * 0.085)
  for (let i = 0; i < spokes; i++) {
    const a = (i * TAU) / spokes
    const gSp = block(spLen, spW, depth * 0.65, Math.min(0.004, spW * 0.2))
    gSp.translate(hubR * 0.65 + spLen / 2, 0, 0)
    gSp.rotateZ(a)
    put(material, gSp, look, 0)
  }

  // Turned hub boss along Z
  const gHub = turned([[0, -depth * 0.72], [hubR * 0.85, -depth * 0.72], [hubR, -depth * 0.55], [hubR, depth * 0.55], [hubR * 0.85, depth * 0.72], [0, depth * 0.72]], 10)
  gHub.rotateX(PI / 2)
  put(material, gHub, look, 40)
}

/**
 * Adds a sharp raked-tooth escapement wheel lying in the XY plane.
 */
export function addEscapement(s, material, look, {R = 0.28, teeth = 12, depth = 0.032, at = [0, 0, 0], turn = [0, 0, 0], into} = {}) {
  const m = new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), new T.Vector3(1, 1, 1))
  const rOut = R,
    rRoot = R * 0.78,
    rIn = R * 0.62
  const outline = []
  for (let i = 0; i < teeth; i++) {
    const a0 = ((i - 0.15) * TAU) / teeth,
      a1 = ((i + 0.18) * TAU) / teeth,
      a2 = ((i + 0.34) * TAU) / teeth
    outline.push(
      [rRoot * Math.cos(a0), rRoot * Math.sin(a0)],
      [rOut * Math.cos(a1), rOut * Math.sin(a1)],
      [rRoot * Math.cos(a2), rRoot * Math.sin(a2)],
    )
  }
  const hole = Array.from({length: 12}, (_, i) => [rIn * Math.cos((i * TAU) / 12), rIn * Math.sin((i * TAU) / 12)])
  const g = slab(outline, depth, 0.004, {holes: [hole]})
  g.translate(0, 0, -depth / 2)
  s.add(material, g, {matrix: m, into, smooth: 0, ...look})
  for (let i = 0; i < 4; i++) {
    const sp = block(rIn * 2, R * 0.075, depth * 0.65, 0.003)
    sp.rotateZ((i * PI) / 4)
    s.add(material, sp, {matrix: m, into, smooth: 0, ...look})
  }
  const hub = turned([[0, -depth * 0.7], [R * 0.16, -depth * 0.7], [R * 0.18, 0], [R * 0.16, depth * 0.7], [0, depth * 0.7]], 8)
  hub.rotateX(PI / 2)
  s.add(material, hub, {matrix: m, into, smooth: 40, ...look})
}

/**
 * Adds an ornate double-loop brass wind-up key. Stem runs along +Y from 0 to 1.0*scale, bow loops in XY plane.
 */
export function addWindUpKey(s, {scale = 0.5, at = [0, 0, 0], turn = [0, 0, 0], into, look = POLISHED_BRASS} = {}) {
  const m = new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), new T.Vector3(scale, scale, scale))
  const put = (geo, sm = 40) => s.add('brass', geo, {matrix: m, into, smooth: sm, ...look})

  // Turned fluted shaft with collar rings
  put(
    turned(
      [
        [0, 0],
        [0.085, 0],
        [0.095, 0.06],
        [0.065, 0.12],
        [0.055, 0.48],
        [0.1, 0.53],
        [0.105, 0.59],
        [0.065, 0.64],
        [0.055, 0.85],
        [0.085, 0.92],
        [0, 0.95],
      ],
      10,
    ),
  )

  // Twin ornate bow loops left & right
  for (const side of [-1, 1]) {
    const loop = ring(0.24, 0.042, {n: 12, m: 6})
    loop.scale(1.08, 0.92, 0.85)
    loop.translate(side * 0.26, 0.92, 0)
    put(loop, 45)
    // Inner scroll curl
    const curl = ring(0.09, 0.022, {n: 10, m: 5})
    curl.translate(side * 0.18, 0.84, 0)
    put(curl, 45)
  }
  // Top crown finial
  const fin = turned([[0, 0], [0.07, 0.03], [0.05, 0.12], [0.085, 0.17], [0, 0.24]], 8)
  fin.translate(0, 1.05, 0)
  put(fin, 40)
}

/**
 * Adds a crisp enamel & brass clock dial facing +Z (zero garbled text — uses sculpted radial hour batons).
 */
export function addClockFace(s, {R = 0.42, depth = 0.07, at = [0, 0, 0], turn = [0, 0, 0], into, hourAng = 0.6, minAng = 2.4} = {}) {
  const m = new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), new T.Vector3(1, 1, 1))

  // Brass bezel ring
  const bezel = ring(R, R * 0.09, {n: 24, m: 8})
  bezel.translate(0, 0, depth * 0.5)
  s.add('brass', bezel, {matrix: m, into, smooth: 45, ...POLISHED_BRASS})

  // Recessed ivory enamel dial plate
  const dial = turned([[0, 0], [R * 0.96, 0], [R * 0.96, depth * 0.45], [0, depth * 0.45]], 24)
  dial.rotateX(PI / 2)
  s.add('enamel', dial, {matrix: m, into, smooth: 35, ...IVORY_ENAMEL})

  // 12 radial hour markers (cardinal 12/3/6/9 are bolder brass diamonds, others sleek ink batons)
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12
    const cardinal = i % 3 === 0
    const len = cardinal ? R * 0.18 : R * 0.11
    const w = cardinal ? R * 0.048 : R * 0.024
    const tick = block(w, len, depth * 0.18, 0.002)
    tick.translate(0, R * 0.76, depth * 0.48)
    tick.rotateZ(a)
    s.add(cardinal ? 'brass' : 'enamel', tick, {matrix: m, into, smooth: 0, ...(cardinal ? BRASS : INK_ENAMEL)})
  }

  // Sculpted hour & minute hands
  for (const [ang, len, w, zOff] of [
    [hourAng, R * 0.5, R * 0.045, depth * 0.56],
    [minAng, R * 0.72, R * 0.032, depth * 0.62],
  ]) {
    const hand = block(w, len, depth * 0.14, 0.002)
    hand.translate(0, len * 0.38, zOff)
    hand.rotateZ(-ang)
    s.add('enamel', hand, {matrix: m, into, smooth: 0, ...INK_ENAMEL})
  }

  // Center brass cap nut
  const cap = ball(R * 0.075, 1)
  cap.translate(0, 0, depth * 0.66)
  s.add('brass', cap, {matrix: m, into, smooth: 50, ...POLISHED_BRASS})
}

/**
 * Adds a spring-driven alien mechanical bloom: coiled brass stem, curved alien leaves, faceted petals & glowing crystal core.
 */
export function addMechanicalBloom(s, {scale = 1, height = 0.75, petalLook, coreLook = AMBER_CRYSTAL, at = [0, 0, 0], turn = [0, 0, 0], into} = {}) {
  const m = new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), new T.Vector3(scale, scale, scale))

  // Coiled brass spring stem
  const coilPts = Array.from({length: 19}, (_, i) => {
    const t = i / 18
    const r = 0.065 * (1 - 0.55 * t)
    return [r * Math.cos(t * TAU * 2.5), t * height * 0.55, r * Math.sin(t * TAU * 2.5)]
  })
  s.add('brass', tube(coilPts, 0.015, {n: 6, steps: 24}), {matrix: m, into, smooth: 45, ...POLISHED_BRASS})
  // Upper stem stalk
  s.add('brass', tube([[0, height * 0.52, 0], [0.02, height * 0.78, 0.02], [0, height, 0]], 0.018, {n: 6, steps: 8}), {matrix: m, into, smooth: 45, ...BRASS})

  // 4 sweeping alien leaves around base/mid-stem
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + 0.35
    const lf = leaf(0.42, 0.16, 0.45, 5)
    lf.rotateX(0.55)
    lf.rotateY(a)
    lf.translate(0, height * 0.22 + (i % 2) * 0.12, 0)
    s.add('leaf', lf, {matrix: m, into, smooth: 80, ...(i % 2 ? LEAF_CHARTREUSE : LEAF_EMERALD)})
  }

  // Brass gear calyx under the flower head
  addGear(s, 'brass', BRASS, {R: 0.14, teeth: 10, depth: 0.02, spokes: 4, at: [0, height * 0.96, 0], turn: [PI / 2, 0, 0], into})

  // 6 sculpted mechanical petals blooming outward
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6
    const pet = leaf(0.24, 0.12, 0.32, 4)
    pet.rotateX(0.92)
    pet.rotateY(a)
    pet.translate(0, height, 0)
    s.add('leaf', pet, {matrix: m, into, smooth: 70, ...petalLook})
  }

  // Glowing crystal stamen orb
  const orb = ball(0.075, 1)
  orb.translate(0, height + 0.04, 0)
  s.add('crystal', orb, {matrix: m, into, smooth: 0, ...coreLook})
}
