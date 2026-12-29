// Beach props: 3 striped parasols, slatted loungers with towels, sand castle with bucket & spade, driftwood with alien pebble-crawler & bottle, tiny lifeguard chair, pictorial notice board.
import {Set3, T, V, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sheet} from '../../../style/pbr/parts.mjs'
import {BOARDWALK, BRASS, BRIGHT_GOLD, CORAL_CLOTH, CREAM_CLOTH, DRIFTWOOD, EYE_DARK, EYE_WHITE, LAMP_WARM, LEAF_GREEN, MINT_CLOTH, RED_WOOD, ROCK_PURPLE, ROPE_TAN, SAND_CASTLE, TEAL_WOOD} from './looks.mjs'
import {frameAt, spot} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('beachprops')
  parasol(s, 5.8, 0.35, 2.55, 2.08, CORAL_CLOTH, CREAM_CLOTH) // Hero front-center coral/cream parasol
  parasol(s, 8.2, -1.65, 2.45, 1.75, MINT_CLOTH, CREAM_CLOTH) // Mid-left mint/cream parasol
  parasol(s, 10.6, -3.1, 2.35, 1.55, CORAL_CLOTH, CREAM_CLOTH) // Far-left coral/cream parasol
  lounger(s, 5.55, 1.15, 0.35, RED_WOOD, true)   // Foreground-right red lounger (with striped towel)
  lounger(s, 7.2, 0.15, 0.25, RED_WOOD, true)    // Mid-center red lounger
  lounger(s, 8.85, -1.5, 0.35, TEAL_WOOD, false) // Mid-left teal lounger
  sandCastle(s)
  driftwoodAndCritter(s)
  sleepingTowel(s)
  lifeguardChair(s)
  noticeBoard(s)
  return {group: s.finish()}
}

function parasol(s, d, r, h, radius, colA, colB) {
  const p = spot(d, r, 0.05)
  // Heavy brass base & turned wood pole
  s.add('brass', turned([[0.36, 0], [0.34, 0.12], [0.16, 0.24], [0.09, 0.32]], 12), {at: p, smooth: 45, ...BRASS})
  s.add('wood', turned([[0.06, 0.2], [0.052, h + 0.15]], 10), {at: p, smooth: 45, ...BOARDWALK})
  // Brass top finial
  s.add('brass', turned([[0.12, 0], [0.08, 0.12], [0.04, 0.24], [0, 0.32]], 10), {at: [p[0], p[1] + h + 0.1, p[2]], smooth: 45, ...BRIGHT_GOLD})
  // 10 alternating striped canvas umbrella panels with scalloped rim & hanging tassels!
  const panels = 10
  for (let i = 0; i < panels; i++) {
    const a0 = (i / panels) * TAU, a1 = ((i + 1) / panels) * TAU
    const g = sheet((u, v) => {
      const a = a0 + (a1 - a0) * u
      const rr = 0.06 + v * radius
      const drop = 0.58 * (v ** 1.35) + 0.06 * sin(u * PI) * v
      return [p[0] + rr * cos(a), p[1] + h + 0.08 - drop, p[2] + rr * sin(a)]
    }, 3, 5)
    s.add('cloth', g, {side: 'both', smooth: 45, ...(i % 2 === 0 ? colA : colB)})
    // Hanging tassel at each rib tip
    const tx = p[0] + radius * cos(a0), tz = p[2] + radius * sin(a0)
    s.add('cloth', turned([[0.045, -0.18], [0.022, -0.04], [0, 0]], 6), {at: [tx, p[1] + h - 0.5, tz], smooth: 40, ...(i % 2 === 0 ? CREAM_CLOTH : colA)})
  }
}

function lounger(s, d, r, yawOff, woodLook, withTowel) {
  const m = frameAt(d, r, 0.06, yawOff, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  // 4 chunky wooden legs & side rails
  for (const sx of [-0.68, 0.68]) {
    for (const sz of [-0.34, 0.34]) {
      put('paintedWood', block(0.09, 0.36, 0.09, 0.015).translate(sx, 0.18, sz), {...woodLook})
    }
  }
  put('paintedWood', block(1.62, 0.1, 0.82, 0.02).translate(0, 0.36, 0), {...woodLook})
  // Reclined slatted backrest on the left (-x local)
  put('paintedWood', block(0.68, 0.09, 0.8, 0.02).rotateZ(-0.55).translate(-0.78, 0.62, 0), {...woodLook})
  if (withTowel) {
    // Striped coral-and-cream beach towel draped over the lounger
    put('cloth', block(0.62, 0.05, 0.86, 0.015).translate(0.18, 0.43, 0), {smooth: 45, ...CREAM_CLOTH})
    for (const sx of [-0.04, 0.18, 0.4]) {
      put('cloth', block(0.1, 0.058, 0.87, 0.01).translate(sx, 0.432, 0), {smooth: 45, ...CORAL_CLOTH})
    }
  }
}

function sandCastle(s) {
  // Chunky sculpted wet-sand castle on the left beach with 3 crenellated towers, glowing windows, flag, bucket & spade!
  const m = frameAt(6.1, -2.15, 0.04, -0.15, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  // Sand base mound & curtain walls
  put('stone', block(1.48, 0.56, 0.86, 0.08).translate(0, 0.28, 0), {smooth: 35, ...SAND_CASTLE})
  // 3 crenellated castle towers (center tallest)
  for (const [tx, h, r] of [[-0.58, 0.85, 0.26], [0, 1.18, 0.32], [0.56, 0.92, 0.25]]) {
    put('stone', turned([[r * 1.12, 0], [r, h], [r * 1.1, h + 0.08], [0, h + 0.1]], 10).translate(tx, 0, 0), {smooth: 35, ...SAND_CASTLE})
    put('stone', turned([[r * 1.12, 0], [0, 0.45]], 10).translate(tx, h + 0.06, 0), {smooth: 35, ...SAND_CASTLE})
  }
  // Warm glowing tiny arched doorway/window in castle center
  put('lamp', block(0.16, 0.24, 0.08, 0.03).translate(0, 0.34, 0.42), {...LAMP_WARM})
  // Little red-and-gold pennant flag atop the tall tower
  put('brass', tube([[0, 1.6, 0], [0, 2.02, 0]], 0.016, {n: 5, straight: true}), {...BRIGHT_GOLD})
  put('cloth', block(0.32, 0.14, 0.02, 0.005).translate(0.16, 1.92, 0), {...CORAL_CLOTH})
  // Turquoise beach bucket & red spade beside the sand castle
  put('enamel', turned([[0.15, 0], [0.21, 0.3], [0.18, 0.31]], 12).translate(-0.18, 0, 0.68), {smooth: 45, ...TEAL_WOOD})
  put('enamel', block(0.16, 0.22, 0.03, 0.01).translate(0.28, 0.12, 0.72), {...CORAL_CLOTH})
  put('enamel', tube([[0.28, 0.22, 0.72], [0.28, 0.56, 0.72]], 0.02, {n: 6, straight: true}), {...CORAL_CLOTH})
}

function driftwoodAndCritter(s) {
  // Smooth sun-bleached silver-gray gnarled driftwood log arching across the foreground with 3-eyed alien pebble-crawler & bottle!
  const pts = [
    spot(3.9, -0.84, 0.08),
    spot(3.98, -0.64, 0.34),
    spot(3.96, -0.36, 0.44),
    spot(3.76, -0.02, 0.34),
    spot(3.42, 0.34, 0.2),
    spot(3.02, 0.72, 0.08),
  ]
  s.add('wood', tube(pts, t => 0.24 * (1 - 0.35 * t), {n: 10, steps: 24}), {smooth: 45, ...DRIFTWOOD, along: 'uv'})
  s.add('moss', ball(0.18, 2).scale(1.6, 0.38, 0.8), {at: spot(3.96, -0.42, 0.62), smooth: 50, a: '#568c32', b: '#244214', c: '#a4d458', k: [0.4, 0, 0, 0]})

  // Cute 3-eyed alien pebble-crawler sheltering beneath the driftwood arch
  const cm = frameAt(3.85, -0.48, 0.14, 0.12, 1)
  s.add('ceramic', ball(0.17, 2).scale(1.3, 0.72, 1.05).applyMatrix4(cm), {smooth: 45, a: '#d84838', b: '#5a1438', c: '#ffa080'})
  for (const ex of [-0.085, 0, 0.085]) {
    s.add('ceramic', tube([[ex, 0.09, 0.1], [ex * 1.1, 0.21, 0.15]], 0.017, {n: 5}).applyMatrix4(cm), {a: '#d84838', b: '#5a1438', c: '#ffa080'})
    s.add('eye', ball(0.034, 1).translate(ex * 1.1, 0.23, 0.16).applyMatrix4(cm), {...EYE_DARK})
  }
  const bm = frameAt(3.32, -0.56, 0.11, 0.85, 1)
  s.add('glass', turned([[0.065, -0.14], [0.065, 0.08], [0.028, 0.18], [0.032, 0.22]], 10).rotateZ(PI / 2).applyMatrix4(bm), {
    smooth: 50, a: '#88d8a8', b: '#2a7852', c: '#ffffff', k: [0.35, 0, 0, 0],
  })
  s.add('paper', turned([[0.03, -0.09], [0.03, 0.06]], 8).rotateZ(PI / 2).applyMatrix4(bm), {...CREAM_CLOTH})
}

function sleepingTowel(s) {
  // Striped coral-and-cream beach towel laid on the bottom-left sand with a cozy sleeping alien tucked under it!
  const m = frameAt(4.35, -1.65, 0.08, -0.42, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('cloth', block(1.25, 0.04, 0.82, 0.01).translate(0, 0.02, 0), {smooth: 45, ...CREAM_CLOTH})
  for (const sx of [-0.36, 0, 0.36]) put('cloth', block(0.18, 0.048, 0.83, 0.01).translate(sx, 0.024, 0), {smooth: 45, ...CORAL_CLOTH})
  put('cloth', ball(0.28, 2).scale(1.45, 0.72, 0.92).translate(0.12, 0.16, 0), {smooth: 55, ...CREAM_CLOTH})
  put('skin', ball(0.14, 2).translate(0.45, 0.16, 0.02), {smooth: 55, a: '#f09438', b: '#94440c', c: '#ffe098'})
}

function lifeguardChair(s) {
  // Tall white slatted lifeguard chair for a very small lifeguard in mid-center (d=10.6, r=-0.65)!
  const m = frameAt(10.6, -0.65, 0.05, 0.18, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  for (const sx of [-0.32, 0.32]) {
    for (const sz of [-0.32, 0.32]) {
      put('paintedWood', tube([[sx * 1.25, 0, sz * 1.25], [sx, 1.35, sz]], 0.04, {n: 6, straight: true}), {...CREAM_CLOTH})
    }
  }
  put('paintedWood', block(0.76, 0.1, 0.74, 0.02).translate(0, 1.35, 0), {...CREAM_CLOTH})
  put('paintedWood', block(0.76, 0.56, 0.1, 0.02).translate(0, 1.64, -0.34), {...CREAM_CLOTH})
  put('cloth', ring(0.24, 0.065, {n: 16, m: 8}).rotateY(PI / 2).translate(-0.42, 0.85, 0.1), {smooth: 50, ...CORAL_CLOTH})
  put('brass', tube([[0.3, 1.35, -0.25], [0.3, 2.32, -0.25]], 0.022, {n: 6, straight: true}), {...BRASS})
  put('cloth', turned([[0.62, 0], [0.35, 0.16], [0, 0.26]], 10).translate(0.3, 2.18, -0.25), {smooth: 40, ...CORAL_CLOTH})
}

function noticeBoard(s) {
  // Carved wood pictorial notice board with shingled teal roof on the right boardwalk (zero readable words!)
  const m = frameAt(5.85, 3.38, 0.1, -0.28, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  // Twin sturdy posts & carved wooden board frame
  for (const sx of [-0.55, 0.55]) put('wood', block(0.14, 1.95, 0.14, 0.02).translate(sx, 0.98, 0), {...BOARDWALK})
  put('wood', block(1.38, 1.06, 0.14, 0.03).translate(0, 1.48, 0), {...BOARDWALK})
  put('wood', block(1.18, 0.86, 0.16, 0.015).translate(0, 1.48, 0.01), {a: '#b4865a', b: '#5e3c22', c: '#e4be92', rough: 0.72})
  // Pitched shingled teal wood roof
  for (const side of [-1, 1]) {
    put('paintedWood', block(0.88, 0.09, 0.62, 0.02).rotateZ(side * -0.45).translate(side * 0.36, 2.18, 0), {...TEAL_WOOD})
  }
  // Pictorial tide clock dial on right half (sun/moon pictorial, zero text!)
  put('brass', ring(0.28, 0.035, {n: 20, m: 6}).translate(0.28, 1.56, 0.1), {smooth: 45, ...BRIGHT_GOLD})
  put('paper', turned([[0.25, 0], [0.25, 0.02], [0, 0.022]], 20).rotateX(PI / 2).translate(0.28, 1.56, 0.09), {...CREAM_CLOTH})
  put('enamel', turned([[0.24, 0], [0.24, 0.025], [0, 0.026]], 14, {arc: PI, start: PI}).rotateX(PI / 2).translate(0.28, 1.56, 0.095), {a: '#1e3c68', b: '#0c1c38', c: '#4874b4'})
  put('brass', block(0.025, 0.2, 0.02, 0.004).rotateZ(-0.55).translate(0.32, 1.62, 0.12), {...CORAL_CLOTH})
  // Two pinned pictorial parchment cards on left half (stylized alien aquatic glyphs, zero words)
  put('paper', block(0.42, 0.34, 0.02, 0.004).rotateZ(0.05).translate(-0.28, 1.64, 0.095), {...CREAM_CLOTH})
  put('paper', block(0.4, 0.32, 0.02, 0.004).rotateZ(-0.06).translate(-0.26, 1.24, 0.095), {...CREAM_CLOTH})
  put('enamel', ball(0.08, 1).scale(1.5, 0.8, 0.2).translate(-0.28, 1.64, 0.11), {a: '#2878b8', b: '#103868', c: '#88d4ff'})
  put('enamel', ball(0.07, 1).scale(1.6, 0.65, 0.2).translate(-0.26, 1.24, 0.11), {a: '#b83884', b: '#581242', c: '#ff90cc'})

  // Clearly alien violet & teal faceted crested tide-critter perched atop the notice board roof (twin antennae + 3 eyes, zero bird beak!)
  put('brass', ring(0.22, 0.05, {n: 12, m: 6}).rotateX(PI / 2).translate(0.02, 2.38, 0.05), {...BRASS})
  put('enamel', ball(0.2, 0).scale(1.25, 0.88, 0.92).translate(0.02, 2.58, 0.05), {a: '#8458c4', b: '#3c1e74', c: '#d8b4ff'})
  put('enamel', ball(0.14, 0).scale(1.15, 0.9, 0.95).translate(-0.08, 2.82, 0.08), {a: '#2ea8a0', b: '#0e4c4c', c: '#8cf4ec'})
  // Faceted dorsal crest & twin glowing gold-tipped antennae
  put('enamel', block(0.16, 0.14, 0.06, 0.015).rotateZ(0.4).translate(0.1, 2.74, 0.05), {a: '#2ea8a0', b: '#0e4c4c', c: '#8cf4ec'})
  for (const dz of [-0.06, 0.06]) {
    put('brass', tube([[-0.08, 2.92, 0.08 + dz], [-0.16, 3.12, 0.08 + dz * 1.9]], 0.018, {n: 5, straight: true}), {...BRIGHT_GOLD})
    put('lamp', ball(0.036, 0).translate(-0.16, 3.13, 0.08 + dz * 1.9), {...LAMP_WARM})
  }
  // Three bright alien eyes across the front of the head
  for (const [ex, ey, ez] of [[-0.2, 2.84, 0.02], [-0.21, 2.86, 0.08], [-0.2, 2.84, 0.14]]) {
    put('ceramic', ball(0.032, 0).translate(ex, ey, ez), {...EYE_WHITE})
    put('enamel', ball(0.016, 0).translate(ex - 0.022, ey, ez), {...EYE_DARK})
  }
}
