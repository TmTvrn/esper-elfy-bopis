// The round stage. Front and back: an oval tub of upright navy staves with cut edges in a brass hoop, on a wooden foot gone green
// with water. Deck: teal planks sunk into the hoop. Front: three lamps on screwed plates behind a brass cross and ring, hung from
// hooks, and two rope swags with a knot and a tail. Back: a bilge hatch with two hinges and a drain spout. Worn: deck by the steps, hoop top.
import {T, block, hull, turned, tube, ring, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {BRASS, CAGE, LAMP, STEP, frame, put, rivet, AXIS} from './lib.mjs'

const CX = -2.49,
  CZ = -3.35,
  AX = 1.0,
  AZ = 0.68
const on = (t, out = 0) => [CX + (AX + out) * Math.sin(t), CZ + (AZ + out) * Math.cos(t)] // a spot of the oval wall
const tAt = x => Math.asin((x - CX) / AX) // the angle of the front wall at x
const outYaw = t => (Math.atan2(Math.sin(t) / AX, Math.cos(t) / AZ) * 180) / PI
const oval = (s, material, profile, look) => s.add(material, turned(profile, 40), {at: [CX, 0, CZ], size: [AX, 1, AZ], ...look})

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
        const [x, z] = on(t + dt, out)
        pts.push([x, 0.09, z], [x, 0.45, z])
      }
    }
    s.add('paintedWood', hull(pts), {along: 'y', k: [0], wear: 0.34, a: '#85899c', c: '#60667e', b: '#b59a70'})
    t0 = t1
  }
  s.add('brass', turned([[0.9, 0.1], [0.9, 0.43]], 40), {at: [CX, 0, CZ], size: [AX, 1, AZ], smooth: 38}) // closes the gaps from behind
  // the wet foot and its hoop
  oval(s, 'wood', [[1.03, -0.01], [1.045, 0.015], [1.045, 0.08], [1.028, 0.095], [0.98, 0.1]], {a: '#a6a262', b: '#56603a', c: '#5f9a4c', wear: 0.8})
  oval(s, ...[BRASS[0], [[1.03, 0.092], [1.043, 0.097], [1.043, 0.108], [1.02, 0.114], [0.99, 0.114]], BRASS[1]])
  // top hoop, proud of the staves, with rivets
  oval(s, BRASS[0], [[0.985, 0.425], [1.02, 0.43], [1.032, 0.444], [1.032, 0.495], [1.018, 0.51], [0.955, 0.51], [0.945, 0.496]], BRASS[1])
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
  s.add('paintedWood', turned([[0.96, 0.47], [0.955, 0.499], [0, 0.499]], 40), {at: [CX, 0, CZ], size: [AX, 1, AZ], a: '#2a6370', c: '#1f4f62', b: '#b98f62', along: 'x', k: [0.16], wear: 0.5})
  lamps(s)
  swag(s, tAt(-2.76), tAt(-2.3), 0.245)
  swag(s, tAt(-2.12), tAt(-1.68), 0.19)
  // back: a bilge hatch and a drain spout
  const back = frame([CX + 0.15, 0.27, CZ - AZ - 0.012], 180)
  put(s, back, BRASS, block(0.3, 0.24, 0.02, 0.008))
  put(s, back, STEP, block(0.25, 0.19, 0.02, 0.006), {at: [0, 0, 0.012]})
  for (const y of [-0.06, 0.06]) put(s, back, BRASS, block(0.08, 0.03, 0.016, 0.005), {at: [-0.1, y, 0.028]})
  put(s, back, BRASS, ring(0.025, 0.007, {n: 10, m: 5}), {at: [0.07, 0, 0.032]})
  const spout = frame([...[on(2.2, 0)[0]], 0.19, on(2.2, 0)[1]], outYaw(2.2))
  put(s, spout, BRASS, tube([[0, 0, -0.02], [0, 0, 0.05], [0, -0.04, 0.075]], 0.025, {n: 8}))
  put(s, spout, BRASS, ring(0.033, 0.008, {n: 10, m: 5}), {at: [0, 0, 0.008]})
}

function lamps(s) {
  for (const [x, y, z] of [[-2.89, 0.31, -2.68], [-2.2, 0.32, -2.68], [-1.62, 0.31, -2.95]]) {
    const t = tAt(x),
      yaw = outYaw(t),
      M = frame([x, y, z], yaw)
    // how far the wall lies behind the bulb
    const [wx, wz] = on(t, 0.012),
      d = Math.max(0.02, (x - wx) * Math.sin((yaw * PI) / 180) + (z - wz) * Math.cos((yaw * PI) / 180))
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
