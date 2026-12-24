// The round stage. Front and back: an oval tub of upright navy staves with cut edges in a brass hoop, on a wooden foot gone green
// with water. Deck: teal planks sunk into the hoop. Front: three lamps on screwed plates behind a brass cross and ring, hung from
// hooks, and two rope swags with a knot and a tail. Back: a bilge hatch with two hinges and a drain spout. Worn: deck by the steps, hoop top.
import {T, block, hull, turned, tube, ring, ball, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {BRASS, CAGE, LAMP, STEP, MOSS, frame, put, rivet, AXIS} from './lib.mjs'

const CX = -2.55,
  CZ = -3.36,
  AX = 1.13,
  AZ = 0.68,
  ROT = -0.17 // turned about its middle so that it lies level to the guest
const M0 = new T.Matrix4().makeRotationY(ROT).setPosition(CX, 0, CZ)
/** A spot of the oval wall, in the room. */
const on = (t, out = 0) => {
  const p = new T.Vector3((AX + out) * Math.sin(t), 0, (AZ + out) * Math.cos(t)).applyMatrix4(M0)
  return [p.x, p.z]
}
const tAt = x => {
  let a = -1.35,
    b = 1.35
  for (let i = 0; i < 30; i++) on((a + b) / 2)[0] < x ? (a = (a + b) / 2) : (b = (a + b) / 2)
  return a
}
const outYaw = t => ((Math.atan2(Math.sin(t) / AX, Math.cos(t) / AZ) + ROT) * 180) / PI
/** A shape turned to an oval about the middle of the stage. */
const oval = (s, [material, look], profile, o) => s.add(material, turned(profile, 40), {size: [AX, 1, AZ], matrix: M0, ...look, ...o})

export function stage(s) {
  // staves: each one a board with cut edges, three widths and two tones
  const N = 44
  let t0 = 0
  for (let i = 0; i < N; i++) {
    const w = (TAU / N) * [1, 1.12, 0.88, 1.05, 0.95][i % 5],
      t1 = i === N - 1 ? TAU : t0 + w,
      gap = 0.004,
      pts = []
    for (const [t, side] of [[t0 + gap, 1], [t1 - gap, -1]]) {
      for (const [out, dt] of [[-0.05, 0], [-0.006, 0], [0.008 + 0.004 * ((i * 7) % 3), 0.01 * side]]) {
        const x = (AX + out) * Math.sin(t + dt),
          z = (AZ + out) * Math.cos(t + dt)
        pts.push([x, 0.09, z], [x, 0.45, z])
      }
    }
    s.add('paintedWood', hull(pts), {along: 'y', k: [0], wear: 0.34, a: '#62667a', c: '#494f64', b: '#8c7454', matrix: M0})
    t0 = t1
  }
  oval(s, ['wood', {a: '#3a3226', b: '#241e16', wear: 0.2}], [[0.93, 0.1], [0.93, 0.43]]) // closes the gaps from behind
  // the wet foot: old wood under moss, with low cushions of moss along its upper edge
  oval(s, MOSS, [[1.03, -0.01], [1.045, 0.015], [1.045, 0.08], [1.028, 0.096], [0.98, 0.102]])
  let n = 0
  for (const [from, many] of [[-1.55, 7], [-1.02, 4], [-0.5, 8], [0.12, 3], [0.5, 7], [1.08, 5], [1.7, 6], [2.7, 4], [-2.6, 4]])
    for (let i = 0; i < many; i++, n++) {
      const t = from + i * 0.033 + 0.012 * Math.sin(n * 7),
        w = 0.014 + 0.017 * Math.abs(Math.sin(n * 2.3)),
        [x, z] = on(t, 0.03 + 0.008 * Math.sin(n * 4.1))
      s.add('moss', ball(1, 0), {...MOSS[1], at: [x, 0.087 + 0.012 * Math.sin(n * 3.7), z], turn: [0, (outYaw(t) * PI) / 180 + Math.sin(n), 0], size: [w, w * 0.62, w * 0.75]})
    }
  // top hoop, proud of the staves, with rivets
  oval(s, BRASS, [[0.985, 0.425], [1.02, 0.43], [1.032, 0.444], [1.032, 0.495], [1.018, 0.51], [0.955, 0.51], [0.945, 0.496]])
  for (let i = 0; i < 24; i++) {
    const t = ((i + 0.5) / 24) * TAU,
      [x, z] = on(t, 0.028)
    put(s, frame([x, 0.468, z], outYaw(t)), BRASS, rivet(0.012), {turn: AXIS})
  }
  // the hoop is made of four lengths, joined with a strap
  for (const t of [-0.95, 0.33, 1.9, -2.6]) {
    const [x, z] = on(t, 0.03)
    put(s, frame([x, 0.467, z], outYaw(t)), BRASS, block(0.05, 0.086, 0.02, 0.006))
  }
  oval(s, ['paintedWood', {a: '#3f8a92', c: '#2f7280', b: '#b98f62', along: 'x', k: [0.16], wear: 0.5}], [[0.96, 0.47], [0.955, 0.499], [0, 0.499]])
  lamps(s)
  swag(s, tAt(-2.79), tAt(-2.33), 0.245)
  swag(s, tAt(-2.08), tAt(-1.7), 0.19)
  // back: a bilge hatch and a drain spout
  const bt = PI - 0.14,
    back = frame([on(bt, 0.012)[0], 0.27, on(bt, 0.012)[1]], outYaw(bt))
  put(s, back, BRASS, block(0.3, 0.24, 0.02, 0.008))
  put(s, back, STEP, block(0.25, 0.19, 0.02, 0.006), {at: [0, 0, 0.012]})
  for (const y of [-0.06, 0.06]) put(s, back, BRASS, block(0.08, 0.03, 0.016, 0.005), {at: [-0.1, y, 0.028]})
  put(s, back, BRASS, ring(0.025, 0.007, {n: 10, m: 5}), {at: [0.07, 0, 0.032]})
  const spout = frame([...[on(2.2, 0)[0]], 0.19, on(2.2, 0)[1]], outYaw(2.2))
  put(s, spout, BRASS, tube([[0, 0, -0.02], [0, 0, 0.05], [0, -0.04, 0.075]], 0.025, {n: 8}))
  put(s, spout, BRASS, ring(0.033, 0.008, {n: 10, m: 5}), {at: [0, 0, 0.008]})
}

function lamps(s) {
  for (const [x, y, z] of [[-2.89, 0.31, -2.68], [-2.2, 0.32, -2.68], [-1.62, 0.31, -2.79]]) {
    const t = tAt(x),
      yaw = outYaw(t),
      M = frame([x, y, Math.max(z, on(t, 0.012)[1] + 0.02)], yaw)
    // how far the wall lies behind the bulb
    const [wx, wz] = on(t, 0.012),
      d = Math.max(0.02, (x - wx) * Math.sin((yaw * PI) / 180) + (Math.max(z, wz + 0.02) - wz) * Math.cos((yaw * PI) / 180))
    put(s, M, BRASS, turned([[0.092, -d - 0.04], [0.092, -d + 0.012], [0.08, -d + 0.022], [0.072, -0.02], [0.086, -0.006], [0.084, 0.008], [0.072, 0.01], [0.068, -0.006]], 18), {turn: AXIS})
    put(s, M, LAMP, turned([[0.072, -0.012], [0.069, 0.012], [0.055, 0.033], [0.03, 0.047], [0, 0.052]], 18), {turn: AXIS})
    const arc = (dx, dy) => [-1, -0.7, -0.35, 0, 0.35, 0.7, 1].map(k => [k * 0.078 * dx, k * 0.078 * dy, 0.004 + 0.062 * Math.sqrt(Math.max(0, 1 - k * k * 0.9))])
    put(s, M, CAGE, tube(arc(0, 1).map(([, b, c]) => [0, b, c]), 0.009, {n: 6}))
    put(s, M, CAGE, ring(0.074, 0.007, {n: 18, m: 5}), {at: [0, 0, 0.012]})
    put(s, M, CAGE, tube(arc(1, 0).map(([a, , c]) => [a, 0, c + 0.002]), 0.009, {n: 5}))
    for (let i = 0; i < 4; i++) put(s, M, BRASS, rivet(0.008), {turn: AXIS, at: [0.08 * Math.cos((i + 0.5) * (PI / 2)), 0.08 * Math.sin((i + 0.5) * (PI / 2)), -d + 0.025]})
    // hung from the hoop: a tab, a link, a hook
    put(s, M, BRASS, block(0.035, 0.035, 0.03, 0.006), {at: [0, 0.098, -d + 0.02]})
    put(s, M, BRASS, ring(0.016, 0.005, {n: 10, m: 5}), {at: [0, 0.124, -d + 0.03]})
  }
}

function swag(s, a, b, low) {
  const top = 0.4,
    pts = []
  for (let i = 0; i <= 10; i++) {
    const k = i / 10,
      t = a + (b - a) * k,
      [x, z] = on(t, 0.035)
    pts.push([x, top - (top - low) * (1 - (2 * k - 1) ** 2), z])
  }
  s.add('rope', tube(pts, 0.023, {n: 8, steps: 34}))
  for (const [t, dir] of [[a, -1], [b, 1]]) {
    const [x, z] = on(t, 0.035),
      M = frame([x, top, z], outYaw(t))
    put(s, M, BRASS, turned([[0.032, -0.05], [0.032, -0.018], [0.02, -0.01]], 10), {turn: AXIS})
    put(s, M, BRASS, ring(0.027, 0.008, {n: 12, m: 5}), {at: [0, 0, 0.002]})
    s.add('rope', tube([[x, top - 0.01, z + 0.004], [x + dir * 0.018, top - 0.05, z + 0.006], [x + dir * 0.02, top - 0.11, z]], 0.015, {n: 7}))
    put(s, M, ['rope', {}], ring(0.018, 0.009, {n: 10, m: 6}), {turn: [PI / 2, 0, 0], at: [dir * 0.02, -0.075, 0]})
  }
}
