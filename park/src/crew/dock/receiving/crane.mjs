// The overhead gantry crane of the receiving bay, its light bars and the mezzanine above.
import {cos, sin} from '../../../core/scene-context.mjs'
import {tau} from '../../../core/math.mjs'

export function buildGantryCrane({
  block,
  ink,
  plum,
  steel,
  ocean,
  aqua,
  both,
  orange,
  drum,
  navy,
  sun,
  gold,
  cream,
  glowDisc,
  bar,
  rose,
  overlay,
  pipe,
  lightCone,
  orb,
  chain,
  mint,
  sign,
  badge,
  cap,
  join,
  tri,
  quad,
  badgeZ,
}) {
  // ======================================================================================================
  // 1. HERO OVERHEAD GANTRY CRANE, CEILING LIGHT BARS & UPPER-LEFT MEZZANINE
  //    Bridge crane parks outside the rectangular roof opening (east limit x -60.5).
  //    Both tackle points and the light cans stay well above the open berth lintels.
  // ======================================================================================================
  const X = -62.04,
    Z = 74.85
  block(-63.55, 10.75, 73.6, 0.7, 0.56, 19.6, ink, '#485088')
  block(-63.28, 10.46, 73.6, 0.3, 0.09, 19.65, plum, steel)
  block(-62.95, 10.3, Z, 1.46, 1.15, 3.4, ocean, aqua, 0.22)
  for (const s of both) {
    block(-63.05, 11.05, Z + s * 1.25, 0.54, 0.72, 0.58, plum, orange)
    drum(-62.71, 11.06, Z + s * 1.25, 0.32, 0.22, navy, 0)
    drum(-62.58, 11.06, Z + s * 1.25, 0.17, 0.07, sun, 0)
  }
  // Warm industrial ceiling light bars: continuous west hatch-edge bar & runway soffit bars + portal rib strips.
  block(-60.62, 12.02, 73.5, 0.34, 0.18, 19.4, navy, '#4c5690')
  block(-60.62, 11.89, 73.5, 0.2, 0.08, 19.1, gold, cream)
  for (let z = 65.2; z <= 81.8; z += 4.15) glowDisc(-60.56, 11.83, z, 0.65, 1.8, 1, '#ffe98c', 0.22)
  for (const z of [67.8, 73.6, 79.4]) {
    block(-62.52, 11.34, z, 0.24, 0.14, 4.4, ink, navy)
    block(-62.52, 11.24, z, 0.14, 0.06, 4.15, gold, cream)
  }
  // Runway supports: wall-braced balcony stanchions carry the runway girder, roof hanger rods tie it up, and trolley pylons join the crane to its carriage.
  for (const z of [64.4, 67.6, 70.8, 74.0, 77.2, 80.4, 83.0]) {
    block(-63.55, 10.25, z, 0.3, 0.44, 0.34, navy, steel, 0.04) // stanchion from the balcony deck to the girder soffit
    block(-63.55, 10.07, z, 0.62, 0.08, 0.5, plum, orange, 0.03) // base plate
    bar([-64.7, 9.55, z], [-63.7, 10.2, z], 0.07, navy) // knee brace back to the wall
    for (const s of both) drum(-63.2, 10.1, z + s * 0.17, 0.045, 0.04, gold, 1, 6) // anchor bolts
  }
  for (const z of [64.5, 73.6, 82.5]) {
    for (const s of both) bar([-63.55 + s * 0.2, 12.1, z], [-63.55 + s * 0.2, 11.06, z], 0.045, steel)
    block(-63.55, 11.06, z, 0.62, 0.07, 0.26, plum, orange)
  }
  for (const s of both) {
    block(X - 0.5, 9.24, Z + s * 1.22, 0.5, 1.02, 0.5, plum, orange, 0.08) // trolley pylon between crane housing and carriage
    block(X - 0.5, 9.74, Z + s * 1.22, 0.62, 0.1, 0.62, navy, gold, 0.04)
    block(X - 0.5, 8.76, Z + s * 1.22, 0.62, 0.1, 0.62, navy, gold, 0.04)
    bar([X - 0.1, 8.8, Z + s * 0.7], [X - 0.45, 9.7, Z + s * 1.1], 0.06, gold)
  }
  for (const z of [63.8, 83.4]) {
    // runway end stops with bumpers
    block(-63.55, 10.9, z, 0.5, 0.8, 0.22, orange, gold, 0.05)
    drum(-63.55, 10.9, z + (z < 70 ? 0.17 : -0.17), 0.14, 0.14, rose, 2, 8)
  }
  for (const [z, xa, xb] of [[64.5, -64.4, -51.2], [82.5, -64.4, -54.6]]) {
    const xm = (xa + xb) / 2,
      w = xb - xa
    block(xm, 12.14, z, w, 0.16, 0.28, ink, navy)
    block(xm, 12.02, z, w - 0.4, 0.06, 0.16, gold, cream)
  }
  // Upper-left stepped indigo mezzanine girder, warm under-beam light bars, amber-railed catwalk & skylight struts.
  block(-55.2, 5.42, 63.76, 18.6, 0.68, 0.56, ink, '#434b86')
  block(-55.2, 5.82, 63.78, 18.6, 0.12, 0.68, '#3a3e78', steel)
  block(-55.2, 5.04, 63.78, 18.6, 0.1, 0.62, '#282252', '#575c96')
  for (const x of [-46.3, -51.4, -58.0, -64.2]) {
    block(x, 4.45, 63.58, 0.32, 2.45, 0.34, ink, '#484f86')
    bar([x, 4.18, 63.65], [x + 0.55, 5.02, 63.82], 0.06, navy)
    bar([x, 5.78, 63.65], [x, 7.78, 63.58], 0.11, '#3b427a')
  }
  for (const x of [-48.5, -55.1, -61.7]) {
    block(x, 4.93, 63.94, 3.5, 0.11, 0.24, ink, navy)
    block(x, 4.85, 63.95, 3.26, 0.055, 0.15, gold, cream)
    glowDisc(x, 4.8, 63.98, 1.5, 0.45, 1, '#ffe480', 0.24)
  }
  block(-56.8, 6.12, 63.36, 14.8, 0.16, 1.12, ink, '#473c7a')
  for (let x = -64.0; x <= -49.6; x += 1.44) block(x, 6.65, 63.88, 0.055, 1.02, 0.055, orange, gold)
  for (const y of [6.65, 7.14]) block(-56.8, y, 63.88, 14.6, 0.055, 0.065, gold, sun)
  block(-56.8, 7.78, 63.58, 15.0, 0.46, 0.42, ink, '#4c5492')
  for (let x = -63.5; x <= -50.5; x += 2.6) {
    bar([x, 7.95, 63.52], [x + 1.3, 9.65, 63.48], 0.075, '#355078')
    bar([x + 1.3, 9.65, 63.48], [x + 2.6, 7.95, 63.52], 0.075, '#4776a8')
  }
  // Soft honey-gold diagonal daylight shafts slanting from the upper-left clerestory across the hall.
  for (const [x0, z0, w] of [[-58.6, 64.2, 1.9], [-53.6, 64.2, 2.2]]) {
    overlay([[x0, 10.2, z0], [x0 + w, 10.2, z0], [x0 + w + 3.2, 0.18, z0 + 5.8], [x0 + 3.2, 0.18, z0 + 5.8]], '#ffe685', [0.11, 0.08, 0, 0])
  }
  // Gradient west-wall panels, high service balcony, three supply risers and clerestory lights.
  for (let i = 0; i < 9; i++) {
    const z = 64.75 + 2.25 * i
    block(-64.96, 9.16, z, 0.06, 6.73, 2.235, i % 2 ? '#135160' : '#104355', '#21204c')
    block(-64.83, 9.2, z - 1.09, 0.23, 6.72, 0.1, '#284b69', navy)
    block(-64.8, 11.54, z, 0.15, 0.67, 1.95, '#4a83cd', '#93f4ff')
    bar([-64.67, 11.92, z - 0.96], [-64.67, 11.16, z - 0.46], 0.055, navy)
    if (i < 8) bar([-64.72, 9.2, z], [-63.76, 9.94, z], 0.08, navy)
  }
  block(-64.32, 9.98, 73.6, 1.25, 0.19, 19.78, ink, plum)
  for (let i = 0; i <= 16; i++) block(-63.76, 10.45, 63.8 + 1.22 * i, 0.055, 1, 0.055, orange, gold)
  for (const y of [10.49, 10.94]) block(-63.76, y, 73.56, 0.07, 0.055, 19.57, gold)
  for (let i = 0; i < 3; i++) {
    const z = 69.1 + i * 0.46
    pipe([[-64.55, 2.7, z], [-64.55, 7.4, z], [-64.55, 8.15, z + 0.48], [-64.55, 9.96, z + 0.48]], 0.15, [plum, '#9d3883', '#5b4c92'][i])
    for (const y of [4.34, 5.12, 7.21]) drum(-64.55, y, z, 0.235, 0.14, y === 5.12 ? gold : plum)
  }
  // Two parallel tapered yellow steel trusses, bolted gussets, twin winches, chains & spotlight cones.
  for (const s of both) {
    const end = s < 0 ? 65.46 : 81.69,
      H = s < 0 ? 8.88 : 9.25
    const point = (t, top, dx) => [
      X + dx,
      (top ? 8.42 : 7.18) * (1 - t) + (H + (top ? 0.2 : -0.26)) * t,
      Z + s * 1.93 + (end - Z - s * 1.93) * t,
    ]
    for (const dx of [-0.38, 0.38]) {
      for (const top of [0, 1]) {
        bar(point(0, top, dx), point(1, top, dx), 0.12, top ? gold : orange, 0.135)
        if (dx > 0) bar(point(0, top, dx + 0.136), point(1, top, dx + 0.136), 0.062, top ? sun : gold, 0.016)
      }
      for (let i = 0; i < 7; i++) bar(point(i / 7, i % 2, dx), point((i + 1) / 7, 1 - (i % 2), dx), 0.108, dx > 0 ? gold : plum, 0.092)
    }
    for (let i = 0; i < 7; i++) {
      const a = point(i / 7, i % 2, -0.45),
        b = point(i / 7, i % 2, 0.45),
        m = point(i / 7, i % 2, 0.48)
      bar(a, b, 0.055, navy)
      // Bolted steel gusset plate + sun-gold rivet head at every outer truss node.
      block(m[0] + 0.02, m[1], m[2], 0.055, 0.26, 0.28, navy, plum, 0.04)
      drum(m[0] + 0.075, m[1], m[2], 0.07, 0.065, gold, 0, 6)
      if (i === 3 || i === 5) {
        const [, h, z] = point(i / 7, 0, 0)
        drum(X, h - 0.27, z, 0.38, 0.3, navy)
        drum(X, h - 0.45, z, 0.33, 0.075, sun)
        glowDisc(X + 0.04, h - 0.49, z, 0.52, 0.52, 1, sun, 0.36)
        lightCone(X, h - 0.49, z, 0.32, 1.15, 2.45, '#ffe894', 0.13)
      }
    }
    // Hydraulic pivot knuckle & angled rose-gold damper bracing boom shoulder to armor collar.
    const z = Z + 2.03 * s
    drum(X, 7.94, z, 0.71, 1.38, plum, 0)
    drum(X + 0.72, 7.94, z, 0.5, 0.17, rose, 0)
    drum(X + 0.85, 7.94, z, 0.26, 0.15, gold, 0)
    drum(X + 0.94, 7.94, z, 0.115, 0.065, sun, 0, 6)
    bar([X + 0.56, 8.56, Z + s * 1.82], [X + 0.48, 8.12, Z + s * 2.95], 0.075, rose)
    bar([X + 0.58, 8.58, Z + s * 1.76], [X + 0.52, 8.32, Z + s * 2.42], 0.095, gold)
    // End capstan winch drum with layered crimson-rose webbing coils & warm warning lamp.
    drum(X, H, end, 0.57, 1.98, ink, 2)
    for (let i = -5; i <= 5; i++) drum(X, H, end + i * 0.14, 0.66, 0.118, i % 2 ? rose : plum, 2)
    for (const side of both) {
      drum(X, H, end + 0.84 * side, 0.81, 0.26, navy, 2)
      drum(X, H, end + 1.05 * side, 0.73, 0.2, gold, 2)
      drum(X, H, end + 1.16 * side, 0.42, 0.095, orange, 2)
      drum(X, H, end + 1.25 * side, 0.19, 0.11, ink, 2, 6)
    }
    orb(X + 0.56, H + 0.58, end, 0.11, 0.13, 0.11, gold, cream, 6)
    glowDisc(X + 0.62, H + 0.58, end, 0.24, 0.24, 0, sun, 0.4)
    block(X, H - 0.72, end, 1.02, 0.46, 1.18, orange, gold, 0.1)
    drum(X, H - 0.93, end, 0.25, 1.1, plum, 0)
    drum(X + 0.6, H - 0.93, end, 0.14, 0.14, sun, 0)
    // Left hoist: twin-sheave hook block, twin cables + segmented steel chain lifting 5 ribbed brass counterweight discs.
    if (s < 0) {
      block(X, 8.02, end, 0.66, 0.44, 0.74, navy, gold, 0.08)
      for (const dz of [-0.2, 0.2]) {
        bar([X, H - 0.85, end + dz], [X, 7.95, end + dz], 0.034, steel)
        drum(X, 8.0, end + dz, 0.21, 0.12, gold, 0, 8)
      }
      chain([X, 7.8, end], [X, 7.1, end], 5, 0.062, steel, cream)
      drum(X, 7.06, end, 0.3, 0.22, navy, 0, 8)
      for (const y of [7.62, 7.14, 6.74, 6.12, 5.5]) {
        drum(X, y, end, y > 7 ? 0.26 : 0.88, 0.36, '#b45422')
        drum(X, y + 0.12, end, y > 7 ? 0.28 : 0.91, 0.16, gold)
        if (y < 7) drum(X, y - 0.15, end, 0.82, 0.06, sun)
      }
      drum(X, 6.05, end, 0.44, 1.62, orange)
    }
  }
  // Central enamel housing, scalloped teal shoulder pauldrons, armored backlit RECEIVING nameplate & winged crest.
  block(X, 7.82, Z, 1.44, 1.62, 3.95, orange, gold, 0.24)
  block(X, 8.49, Z, 1.6, 0.54, 4.96, ocean, aqua, 0.26)
  for (const s of both) {
    block(X + 0.22, 8.62, Z + s * 1.86, 1.2, 0.44, 1.06, ocean, mint, 0.16)
    drum(X + 0.84, 8.62, Z + s * 1.82, 0.14, 0.1, gold, 0, 6)
  }
  block(X, 7.04, Z, 1.6, 0.94, 4.66, '#c24a24', gold, 0.26)
  // Armored gold frame + corner hex bolts + glowing cyan backlit rim around RECEIVING nameplate.
  block(X + 0.78, 7.05, Z, 0.16, 0.84, 4.34, orange, gold, 0.06)
  block(X + 0.835, 7.05, Z, 0.06, 0.78, 4.2, '#46f4f0', mint)
  block(X + 0.845, 7.05, Z, 0.06, 0.73, 4.12, navy, ocean)
  for (const sy of both) for (const sz of both) drum(X + 0.895, 7.05 + sy * 0.35, Z + sz * 2.08, 0.065, 0.07, gold, 0, 6)
  sign('Receiving', X + 0.892, 7.05, Z, 4.04, 0.68, '#09546c', Math.PI / 2, cream)
  glowDisc(X + 0.908, 7.05, Z, 2.25, 0.55, 0, '#54f4ff', 0.16)
  for (const s of [-1, 0, 1]) {
    drum(X, 6.5, Z + s * 1.81, 0.32, 0.32, navy)
    drum(X, 6.32, Z + s * 1.81, 0.28, 0.07, sun)
    glowDisc(X + 0.05, 6.28, Z + s * 1.81, 0.52, 0.52, 1, sun, 0.4)
    lightCone(X, 6.28, Z + s * 1.81, 0.3, 1.25, 2.7, '#ffe892', 0.15)
  }
  block(X + 0.82, 7.97, Z, 0.22, 0.92, 2.45, orange, gold, 0.1)
  badge(X + 0.955, 7.97, Z, 0.57)
  // Charming smiling navy-and-gold robot trolley face with rotary ear-pods, gold crown crest & glowing expression.
  const head = (u, v, t = 0) => [X + 0.87 + 0.32 * v + 0.09 * u + t, 9.19 + v, Z + u]
  const bezel = (w, h, t) => Array.from({length: 16}, (_, i) => head(w * cos((i * tau) / 16), h * sin((i * tau) / 16), t))
  const a = bezel(1.58, 0.89, -1.43),
    b = bezel(1.82, 1.01, -0.16),
    d = bezel(1.66, 0.88, 0.04),
    g = bezel(1.49, 0.76, 0.085)
  cap(a, navy)
  join(a, b, plum, orange)
  join(b, d, gold, sun)
  join(d, g, orange, gold)
  for (let i = 0; i < 16; i++) tri(head(0, 0, 0.087), g[i], g[(i + 1) % 16], '#0b122a', '#1e1c4e', '#1d2666')
  // Crown fin & glowing mint brow jewel on top of robot head.
  block(X + 0.98, 10.24, Z, 0.44, 0.22, 0.94, orange, gold, 0.06)
  orb(X + 1.22, 10.28, Z, 0.08, 0.11, 0.14, mint, cream, 6)
  // Rotary temple ear-pods, glowing oval eyes + halos, rosy cheek pips & luminous curved mint smile.
  for (const s of both) {
    drum(...head(s * 1.85, 0, -0.45), 0.38, 0.28, plum, 2, 8)
    drum(...head(s * 1.99, 0, -0.45), 0.26, 0.14, gold, 2, 8)
    drum(...head(s * 2.07, 0, -0.45), 0.13, 0.08, aqua, 2, 6)
    const ep = head(s * 0.68, 0.04, 0.12)
    orb(...ep, 0.12, 0.26, 0.23, cream, '#ffffff', 9)
    glowDisc(ep[0] + 0.04, ep[1], ep[2], 0.38, 0.36, 0, '#fff8c4', 0.35)
    orb(...head(s * 1.02, -0.2, 0.105), 0.04, 0.08, 0.11, rose, '#ff9ec2', 6)
    for (const t of [-1, 1]) drum(...head(s * 1.32, t * 0.57, 0.02), 0.065, 0.07, plum, 0, 6)
  }
  for (let i = -4; i < 4; i++)
    bar(head(i * 0.12, -0.42 + i * i * 0.012, 0.145), head((i + 1) * 0.12, -0.42 + (i + 1) ** 2 * 0.012, 0.145), 0.058, mint, 0.058)
  glowDisc(...head(0, -0.34, 0.15), 0.62, 0.24, 0, mint, 0.28)
  quad(head(0, 0.68, 0.115), head(0.24, 0.44, 0.115), head(0, 0.19, 0.115), head(-0.24, 0.44, 0.115), cream, mint, aqua, mint)

  // Right hoist: twin-sheave pulley block, twin cables + segmented center chain, spreader bar & banded teal freight crate.
  const Q = 81.69
  block(X, 8.32, Q, 0.68, 0.46, 0.92, navy, gold, 0.09)
  for (const dz of [-0.28, 0.28]) {
    bar([X, 9.25 - 0.85, Q + dz], [X, 8.35, Q + dz], 0.034, steel)
    drum(X, 8.32, Q + dz, 0.21, 0.12, gold, 0, 8)
  }
  chain([X, 8.12, Q], [X, 7.52, Q], 5, 0.06, steel, cream)
  block(X, 7.48, Q, 0.34, 0.18, 1.94, orange, gold, 0.04)
  for (const s of both) drum(X, 7.48, Q + s * 0.88, 0.14, 0.22, navy, 0, 6)
  for (let i = -3; i <= 3; i++) block(X, 5.09, Q + 0.429 * i, 1.98, 0.13, 0.35, navy, steel)
  for (const side of both) {
    block(X + 0.96 * side, 5.11, Q, 0.13, 0.28, 3.18, orange, gold)
    block(X, 5.11, Q + 1.49 * side, 2, 0.28, 0.16, orange, sun)
    for (const s of both) {
      const stud = [X + 0.91 * side, 5.25, Q + 1.38 * s],
        corner = [X + 0.76 * side, 6.44, Q + 1.22 * s],
        sp = [X + side * 0.14, 7.45, Q + s * 0.86]
      bar(stud, corner, 0.056, rose)
      bar(corner, sp, 0.054, rose)
      orb(...corner, 0.125, 0.12, 0.12, rose, cream)
      // Chamfered gold corner bumper on the hoisted freight crate.
      block(X + 0.84 * side, 6.32, Q + 1.32 * s, 0.22, 0.26, 0.22, orange, sun, 0.04)
      drum(X + 0.6 * side, 4.97, Q + 0.91 * s, 0.21, 0.06, sun)
      glowDisc(X + 0.6 * side, 4.92, Q + 0.91 * s, 0.38, 0.38, 1, sun, 0.28)
    }
  }
  block(X, 5.8, Q, 1.78, 1.1, 2.8, ocean, '#20e4cf', 0.25)
  block(X, 6.4, Q, 1.59, 0.21, 2.62, aqua, mint, 0.24)
  block(X, 6.55, Q, 1.14, 0.16, 2.23, orange, gold, 0.18)
  for (const s of both) {
    block(X + s * 0.91, 5.56, Q, 0.07, 0.09, 2.7, rose)
    block(X + s * 0.91, 6.08, Q, 0.06, 0.075, 2.7, gold)
    for (const z of [-0.96, -0.51, 0.51, 0.96]) bar([X + s * 0.935, 5.22, Q + z * 1.15], [X + s * 0.935, 6.42, Q + z], 0.046, rose)
    bar([X + s * 0.935, 5.28, Q - 0.98], [X + s * 0.935, 6.34, Q - 0.05], 0.032, rose)
    bar([X + s * 0.935, 5.28, Q + 0.98], [X + s * 0.935, 6.34, Q + 0.05], 0.032, rose)
    block(X, 5.56, Q + 1.41 * s, 1.46, 0.09, 0.05, rose)
  }
  badge(X + 0.962, 5.96, Q, 0.38)
  badgeZ(X, 5.96, Q - 1.425, 0.32, -1)
  return {X, Q}
}
