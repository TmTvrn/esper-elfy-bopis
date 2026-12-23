// Static Bloom earbuds and the Glowclip power duo card, two small electronics displays.
import * as T from 'three'
import {V, cos, sin} from '../../core/scene-context.mjs'
import staticBloom from '../../../assets/logos/staticbloom-logo.png?inline'
import glowWord from '../../../assets/logos/glowclip-wordmark.png?inline'
import glowDuo from '../../../assets/logos/glowclip-powerduo.png?inline'

export function buildStaticBloomAndGlowclip(kit) {
  const {put, sign, tube, beam, frame, G1, FL, tau, tplate, iplate, PI, imgMat} = kit
  // Products #358 and #351): two small electronics displays in the sound garden, group sound1 (night lamps in night1).
  // STATIC BLOOM EARBUDS (Products #358, A+ preferred, keep the logo, colours, product and display language; the ear cuffs go to jewelry in A1):
  //   a navy velvet cushion drum with two shark-fin velvet horns behind it, two oversize alien earbuds (chrome teardrop pods, lime comet swoosh,
  //   red bead, crown knob, red-bolt cuff with a stability hook) on chrome cradles, a chrome charging case with an open bloom lid and lime slots,
  //   and the STATIC / Bloom logo plate on a mast (both sides). Drum centre (-11.0, 73.6), radius 0.85, top y 6.62. 2.3 m from the island L2/I,
  //   2.35 m from the Echo Pulse plinth, 1.5 m from the Chargepoint plinth.
  // GLOWCLIP POWER DUO (Products #351 Chargepoint, renamed because Chargepoint is a real company, keep the pack, both faces; #352 retired): a 1.0 x 1.3 m blister card with the front face (key-ring glow, latch)
  //   and the back face (clip rails, gold pins, latch) of the battery pack side by side, on a pale plinth at the east wall beside the Effects Dial.
  //   Plinth centre (-8.2, 71.7), x -8.6..-7.8, z 71.1..72.3, faces west. 0.83 m north of the Effects Dial plinth, 0.8 m from the east wall.
  // Details: coordination/art-room/applied/electro.md.
  // =====================================================================================================
  {
    const CX = -11.0,
      CZ = 73.6,
      TOP = 0.54
    const NAVY = '#2b3490',
      NAVY2 = '#4650c0',
      CHROME = '#d6dce4',
      CHR2 = '#98a2ae',
      RED = '#ff3a2a',
      BOLT = '#ff4f6e',
      LIM = '#c8ff2a',
      PUR = '#3d2370'
    const f = frame(CX, FL, CZ, -PI / 2)
    // velvet cushion drum with a lit lime ring at its foot
    put('post', CX, FL + TOP / 2, CZ, 0.85, TOP, 0.85, NAVY)
    put('post', CX, FL + TOP - 0.05, CZ, 0.9, 0.1, 0.9, NAVY2)
    put('band', CX, FL + 0.03, CZ, 0.93, 0.93, 0.3, LIM, PI / 2, 0, 0, true)
    put('post', CX, FL + 0.012, CZ, 1.15, 0.024, 1.15, '#e9e3d4')
    put('band', CX, FL + 0.03, CZ, 1.12, 1.12, 0.3, '#ff3a7a', PI / 2, 0, 0, true)
    sign('Static Bloom earbuds', ...f.at(0, 0.27, 0.87), 0.58, 0.12, '#14194f', f.ry, LIM)
    // two shark-fin velvet horns behind, curving outward
    for (const s of [-1, 1]) {
      const N = 10
      for (let i = 0; i < N; i++) {
        const t = (i + 0.5) / N,
          dxdt = s * 0.5 * 1.6 * Math.pow(t, 0.6),
          dydt = 0.85
        const x = s * (0.12 + 0.5 * Math.pow(t, 1.6)),
          y = TOP + 0.08 + 0.85 * t
        const wd = 0.46 * Math.pow(1 - t, 0.85) + 0.06,
          hh = (0.85 / N) * 1.5
        f.part('box', x, y, -0.3, wd, hh, 0.17 * (1 - 0.4 * t), i % 2 ? NAVY : '#323c9c', -Math.atan2(dxdt, dydt))
      }
      f.part('seed', s * 0.62, TOP + 0.93, -0.3, 0.05, 0.05, 0.07, NAVY2)
    }
    // one earbud: an oversize teardrop pod on a chrome cradle. d = +1 puts the red bead on the east (inner side for the west bud)
    function bud(u0, d) {
      const pl = f.plane(u0, TOP + 0.36, -0.04, -0.2)
      f.part('post', u0, TOP + 0.015, 0.0, 0.09, 0.03, 0.09, CHR2)
      f.part('post', u0, TOP + 0.16, -0.01, 0.022, 0.3, 0.022, CHR2)
      f.part('seed', u0, TOP + 0.012, 0.0, 0.12, 0.008, 0.08, LIM, 0, 0, true)
      pl.p('seed', 0, 0, 0, 0.21, 0.135, 0.045, CHROME)
      pl.p('spire', d * 0.3, -0.01, 0, 0.095, 0.2, 0.045, CHROME, (-d * PI) / 2)
      pl.p('seed', 0, 0, 0.022, 0.18, 0.105, 0.03, PUR)
      pl.p('spire', d * 0.27, -0.01, 0.022, 0.07, 0.15, 0.03, PUR, (-d * PI) / 2)
      for (const k of [-1, 0, 1]) {
        const P = [
          [-d * 0.15, k * 0.038],
          [-d * 0.06, k * 0.062 + 0.005],
          [d * 0.05, k * 0.05],
          [d * 0.22, -0.012 + k * 0.008],
        ].map(([a, b]) => pl.P(a, b, 0.055))
        tube(P, 0.011, LIM, true, true)
      }
      pl.p('seed', d * 0.32, -0.012, 0.04, 0.04, 0.04, 0.038, RED, 0, true)
      pl.p('post', -d * 0.04, 0.14, 0.005, 0.028, 0.035, 0.028, CHROME)
      for (const g of [-1, 0, 1]) pl.p('box', -d * 0.04 + g * 0.012, 0.145, 0.005, 0.004, 0.03, 0.032, CHR2)
      pl.p('box', -d * 0.27, 0, 0, 0.1, 0.15, 0.05, CHROME)
      pl.p('box', -d * 0.27, 0.03, 0.03, 0.012, 0.075, 0.01, BOLT, d * 0.55, true)
      pl.p('box', -d * 0.27, -0.03, 0.03, 0.012, 0.06, 0.01, BOLT, d * 0.55, true)
      const H = [[-d * 0.31, 0, 0], [-d * 0.37, 0, -0.05], [-d * 0.34, 0, -0.13], [-d * 0.22, 0, -0.17]].map(([a, b, c]) => pl.P(a, b, c))
      tube(H, 0.013, CHR2, false, true)
    }
    bud(-0.52, 1)
    bud(0.52, -1)
    // charging case: chrome pebble, two lime slots, open lid with a lime four-petal bloom and a red heart
    {
      const cv = 0.5
      f.part('seed', 0, TOP + 0.06, cv, 0.22, 0.06, 0.15, CHROME)
      f.part('seed', 0, TOP + 0.07, cv, 0.23, 0.02, 0.155, CHR2)
      for (const s of [-1, 1]) f.part('seed', s * 0.06, TOP + 0.12, cv, 0.045, 0.012, 0.08, LIM, 0, 0, true)
      const lid = f.plane(0, TOP + 0.08, cv - 0.13, -0.5)
      lid.p('seed', 0, 0.12, 0, 0.22, 0.12, 0.03, CHROME)
      lid.p('seed', 0, 0.12, 0.03, 0.17, 0.09, 0.012, '#1c2160')
      for (const [a, b] of [[-0.055, 0], [0.055, 0], [0, -0.055], [0, 0.055]])
        lid.p('seed', a, 0.12 + b, 0.04, 0.045, 0.045, 0.016, LIM, 0, true)
      lid.p('seed', 0, 0.12, 0.05, 0.025, 0.025, 0.016, RED, 0, true)
    }
    // logo plate on a two-post chrome mast, readable from the south and from the north
    const LZ = CZ + 0.6
    for (const s of [-1, 1]) beam([CX + s * 0.62, FL + TOP, LZ - 0.02], [CX + s * 0.62, FL + 1.8, LZ - 0.02], 0.022, CHR2)
    // imgB45 (N1, Products #358 master): the approved STATIC / Bloom emblem, centred on the 17:11 plate with even navy margins (27 px each side, 39 px top and bottom
    // of the 512 px copy), the same art on both faces so it reads from the south and the north. Backing is the master's own navy.
    const sbPlane = ang => {
      const m = new T.Mesh(new T.PlaneGeometry(1.7, 1.1), imgMat(staticBloom, T.FrontSide))
      m.position.copy(V(CX, FL + 2.3, ang ? LZ + 0.015 : LZ))
      m.rotation.y = ang
      G1.add(m)
    }
    sbPlane(0)
    sbPlane(PI)
    put('box', CX, FL + 2.3, LZ + 0.007, 1.72, 1.12, 0.012, '#0d103a')
  }
  {
    // CHARGEPOINT POWER DUO: the Chargepoint pack kept whole, front and back face, on its blister card. Faces west into the room.
    const f = frame(-8.2, FL, 71.7, PI)
    const GREEN = '#3cff2a',
      GUN = '#6a7279',
      GUN2 = '#8a9298',
      BLK = '#0b0d0e',
      GOLD = '#e0b040'
    f.part('box', 0, 0.27, 0, 1.2, 0.54, 0.8, '#dfe6e1')
    f.part('box', 0, 0.05, 0, 1.26, 0.1, 0.86, '#8ea199')
    f.part('box', 0, 0.555, 0, 1.22, 0.03, 0.82, '#f2f6f3')
    f.part('box', 0, 0.4, 0.401, 1.1, 0.035, 0.006, GREEN, 0, 0, true)
    sign('Power Duo', ...f.at(0, 0.2, 0.402), 0.9, 0.15, '#dfe6e1', f.ry, '#0f2a22')
    const TL = -0.12,
      pl = f.plane(0, 0.57, -0.12, TL)
    pl.p('box', 0, 0.65, 0, 1.0, 1.3, 0.04, '#14372e')
    tplate(f, pl, TL, 0, 0.65, 0.0215, 1.0, 1.3, 'cp-card', (a, cw, ch) => {
      a.fillStyle = '#14372e'
      a.fillRect(0, 0, cw, ch)
      a.fillStyle = '#2fe02a'
      a.beginPath()
      a.moveTo(0, ch * 0.62)
      a.lineTo(0, ch * 0.8)
      a.lineTo(cw, ch * 0.4)
      a.lineTo(cw, ch * 0.22)
      a.closePath()
      a.fill()
      a.fillStyle = '#0a1c17'
      a.beginPath()
      a.roundRect(cw * 0.4, ch * 0.02, cw * 0.2, ch * 0.028, 6)
      a.fill()
      // the GlowClip wordmark and POWER DUO are the N2 master's art (imgB45), laid over the card below
      a.fillStyle = '#1f7a1c'
      for (let i = 0; i < 16; i++) a.fillRect(cw * (0.08 + i * 0.056), ch * 0.975, 3, ch * 0.02)
    })
    // imgB45 (N2, Products #351 master): only the GlowClip wordmark (clip emblem and lettering) and the POWER DUO line, natural aspect, transparent. The devices
    // stay modelled below; the master's blister, devices and card are not printed again.
    iplate(f, pl, TL, 0, 1.144, 0.0232, 0.72, (0.72 * 86) / 351, glowWord)
    iplate(f, pl, TL, 0, 0.0845, 0.0232, 0.6, (0.6 * 41) / 237, glowDuo)
    // clear blister round both devices
    const GL = '#cfeee8'
    for (const [a, b, w, hh] of [
      [0, 0.2, 0.92, 0.02],
      [0, 1.03, 0.92, 0.02],
      [-0.46, 0.615, 0.02, 0.85],
      [0.46, 0.615, 0.02, 0.85],
      [0, 0.615, 0.02, 0.85],
    ])
      pl.p('box', a, b, 0.04, w, hh, 0.03, GL)
    function capsule(a0, b0, W, H, c, col, t) {
      pl.p('box', a0, b0, c, W, H - W, t, col)
      pl.p('post', a0, b0 + (H - W) / 2, c, W / 2, t, W / 2, col, 0, false, PI / 2)
      pl.p('post', a0, b0 - (H - W) / 2, c, W / 2, t, W / 2, col, 0, false, PI / 2)
    }
    const B = 0.62
    function latch(a0) {
      pl.p('box', a0, B - 0.325, 0.082, 0.16, 0.075, 0.05, '#1a1c1d')
      for (const k of [-1, 0, 1]) pl.p('box', a0, B - 0.34 + k * 0.018, 0.11, 0.13, 0.007, 0.012, '#3a3e40')
    }
    // front face: gunmetal body, black inlay, a lit ring on a stem running to the latch
    {
      const a0 = -0.23
      capsule(a0, B, 0.36, 0.74, 0.06, GUN, 0.05)
      capsule(a0, B + 0.02, 0.26, 0.62, 0.088, BLK, 0.012)
      const ring = []
      for (let i = 0; i <= 24; i++) {
        const an = (i * tau) / 24
        ring.push(pl.P(a0 + 0.085 * cos(an), B + 0.16 + 0.085 * sin(an), 0.098))
      }
      tube(ring, 0.006, GREEN, true, true)
      beam(pl.P(a0, B + 0.075, 0.098), pl.P(a0, B - 0.3, 0.098), 0.006, GREEN, true)
      latch(a0)
    }
    // back face: dark inlay, two tall clip rails, a bridge, five gold pins and the same latch
    {
      const a0 = 0.23
      capsule(a0, B, 0.36, 0.74, 0.06, GUN, 0.05)
      capsule(a0, B + 0.02, 0.26, 0.62, 0.088, '#23272a', 0.012)
      for (const s of [-1, 1]) pl.p('box', a0 + s * 0.07, B + 0.15, 0.1, 0.05, 0.34, 0.03, BLK)
      pl.p('box', a0, B - 0.03, 0.1, 0.19, 0.05, 0.03, BLK)
      for (let k = 0; k < 5; k++) pl.p('seed', a0 + (k - 2) * 0.03, B - 0.12, 0.1, 0.011, 0.017, 0.011, GOLD)
      latch(a0)
    }
  }
  // L2/I. The stock system places the top pitches at v=.45, with
  // their full depth extending to v=.15. Keep the miniature instruments
}
