// Mr. Brightly, shift manager: all smile. The smile never leaves; the eyes and brows do the rest.
import {figureMaker, INK, WHITE} from './rig.mjs'
import {face, emote} from './face.mjs'
import {swing, breathe, ease, nowAndThen} from './motion.mjs'

const SKIN = '#ff9d76',
  SHADE = '#d9665e',
  VEST = '#ffd83a',
  SHIRT = '#fff6dc',
  TIE = '#17a2a8',
  SLACKS = '#3b2f72'

export function brightly() {
  const F = figureMaker()
  for (const [n, s] of [['legL', -1], ['legR', 1]]) {
    F.bone(n, 'root', [s * 0.17, 0.42, 0])
    F.draw(n, b => {
      b.bar([[s * 0.17, 0.46, 0], [s * 0.18, 0.1, 0]], 0.075, {c: SLACKS, n: 8, smooth: false})
      b.ball(0.12, s * 0.19, 0.065, -0.07, {c: [INK, '#6b2f6a'], s: [1, 0.6, 1.55]})
      b.ball(0.028, s * 0.2, 0.12, -0.17, {c: WHITE, glow: true, s: [1.6, 0.5, 1]})
    })
  }
  F.bone('body', 'root', [0, 0.45, 0])
  F.draw('body', b => {
    b.lathe(
      [[0.02, 0.34], [0.34, 0.4], [0.43, 0.58], [0.42, 0.76], [0.33, 0.98], [0.23, 1.14], [0.15, 1.22]],
      0,
      0,
      0,
      {c: [SLACKS, SHIRT], n: 20},
    )
    b.lathe(
      [[0.365, 0.45], [0.44, 0.58], [0.43, 0.76], [0.34, 0.985], [0.245, 1.13]],
      0,
      0,
      0,
      {c: ['#ffb02e', VEST], n: 20, arc: Math.PI * 1.72, ry: -Math.PI * 0.14 + Math.PI},
    )
    b.ring(0.37, 0.028, 0, 0.46, 0, {c: SLACKS, rx: Math.PI / 2, n: 32})
    b.box(0.09, 0.07, 0.03, 0, 0.46, -0.39, {c: '#e6b44a', bevel: 0.008})
    b.slab([[-0.04, 0], [0.04, 0], [0.085, -0.3], [0, -0.4], [-0.085, -0.3]], 0.02, 0, 1.07, -0.34, {c: TIE, rx: 0.42, bevel: 0.008})
    b.ball(0.05, 0, 1.09, -0.262, {c: TIE, s: [1.2, 0.8, 0.8]})
    for (let i = 0; i < 3; i++) b.ball(0.014, 0, 0.99 - i * 0.09, -0.355 - i * 0.02, {c: WHITE, glow: true})
    // a rosette he awarded himself
    for (let i = 0; i < 8; i++)
      b.ball(0.026, -0.21 + Math.cos(i * 0.785) * 0.045, 0.9 + Math.sin(i * 0.785) * 0.045, -0.335, {c: '#ff5f8a'})
    b.ball(0.035, -0.21, 0.9, -0.352, {c: WHITE, glow: true, s: [1, 1, 0.5]})
    for (const s of [-1, 1])
      b.bar([[-0.21 + s * 0.02, 0.86, -0.345], [-0.21 + s * 0.05, 0.76, -0.385]], 0.018, {c: '#ff5f8a', n: 4})
  })
  F.bone('head', 'body', [0, 1.2, 0])
  F.draw('head', b => {
    b.ball(0.32, 0, 1.49, 0, {c: [SHADE, SKIN], detail: 3, s: [1.2, 1, 0.98]})
    for (const s of [-1, 1]) {
      b.ball(0.075, s * 0.27, 1.46, -0.225, {c: '#ff7a7a', s: [1.1, 0.75, 0.35]})
      b.ball(0.1, s * 0.38, 1.55, 0.02, {c: SKIN, s: [0.45, 1, 0.8]})
    }
    // three feelers, combed carefully over
    for (const [x, h, k] of [[-0.14, 0.13, 0], [-0.08, 0.17, 1], [-0.01, 0.15, 2]]) {
      b.bar(
        [[x, 1.77, k * 0.05], [x + 0.08, 1.77 + h, k * 0.05], [x + 0.27, 1.73 + h, k * 0.05], [x + 0.34, 1.66 + h * 0.6, k * 0.05]],
        0.015,
        {c: SHADE, n: 5, seg: 14},
      )
      b.ball(0.032, x + 0.34, 1.66 + h * 0.6, k * 0.05, {c: VEST, glow: true})
    }
  })
  face(F, 'head', [0, 1.615, -0.3], {r: 0.052, gap: 0.095, iris: '#6b3fd0', mouth: 0.4, drop: 0.2, teeth: true, brow: SHADE})
  for (const [n, s] of [['armL', -1], ['armR', 1]]) {
    F.bone(n, 'body', [s * 0.3, 1.05, 0])
    F.draw(n, b => {
      b.ball(0.085, s * 0.3, 1.05, 0, {c: SHIRT})
      b.bar([[s * 0.3, 1.05, 0], [s * 0.47, 0.85, 0]], 0.055, {c: SHIRT, n: 8, smooth: false})
    })
    F.bone(n + '2', n, [s * 0.47, 0.85, 0])
    F.draw(n + '2', b => {
      b.ball(0.055, s * 0.47, 0.85, 0, {c: SHIRT})
      b.bar([[s * 0.47, 0.85, 0], [s * 0.53, 0.66, -0.06]], 0.042, {c: SKIN, n: 8, smooth: false})
      b.ball(0.072, s * 0.54, 0.63, -0.07, {c: SKIN})
      b.bar([[s * 0.54, 0.65, -0.11], [s * 0.52, 0.72, -0.14]], 0.024, {c: SKIN, n: 6})
      if (s > 0) {
        b.cyl(0.075, 0.15, 0.53, 0.66, -0.15, {c: TIE, n: 14})
        b.ring(0.045, 0.014, 0.62, 0.66, -0.15, {c: TIE})
        b.cyl(0.065, 0.01, 0.53, 0.736, -0.15, {c: '#5b2f22', n: 14})
        b.ball(0.028, 0.53, 0.66, -0.226, {c: VEST, glow: true, s: [1, 1, 0.3]})
      }
    })
  }
  const fig = F.done(1.8),
    B = fig.bones,
    keep = {}
  return {
    ...fig,
    height: 2.15,
    face: 1.5,
    pose(dt, s) {
      const w = swing(s, 0.42)
      B.legL.rotation.x = w * 0.6
      B.legR.rotation.x = -w * 0.6
      // he bounces on his toes when pleased, which is always
      const bob = s.still || s.mood === 'cross' ? 0 : Math.abs(Math.sin(s.t * (s.talk ? 5 : 1.6))) * (s.talk ? 0.035 : 0.015)
      B.body.position.y = fig.rest.body.y + bob + breathe(s) + Math.abs(w) * 0.03
      B.body.rotation.z = w * 0.06
      ease(B.head.rotation, 'y', s.look * 0.6, dt, 5)
      ease(B.head.rotation, 'x', s.mood === 'cross' ? 0.2 : s.mood === 'glad' ? -0.14 : 0, dt, 4)
      ease(B.head.rotation, 'z', s.talk ? Math.sin(s.t * 2.2) * 0.1 : 0, dt, 5)
      const sip = nowAndThen(s, 13, 2.4, 8)
      let lz = -0.06,
        lx = w * 0.3,
        lb = -0.3,
        rz = 0.1,
        rx = -0.35,
        rb = -0.6
      if (s.talk) {
        lz = -1.0 - Math.sin(s.t * 3.4) * 0.3
        lb = -1.2 + Math.sin(s.t * 5.1) * 0.4
      }
      if (s.act === 'point') {
        lz = -0.4
        lx = -1.35
        lb = -0.1
      }
      if (s.act === 'cheer') {
        lz = -2.6 + Math.sin(s.t * 12) * 0.2
        lb = -0.3
      }
      if (s.act === 'wave') {
        lz = -2.4 + Math.sin(s.t * 8) * 0.35
        lb = -0.4
      }
      if (sip && !s.talk) {
        rx = -0.35 - sip * 0.9
        rz = 0.1 - sip * 0.45
        rb = -0.6 - sip * 0.9
      }
      for (const [bone, key, to] of [
        [B.armL, 'z', lz],
        [B.armL, 'x', lx],
        [B.armL2, 'x', lb],
        [B.armR, 'z', rz],
        [B.armR, 'x', rx],
        [B.armR2, 'x', rb],
      ])
        ease(bone.rotation, key, to, dt)
      emote(fig, keep, dt, {mood: s.mood, talk: s.talk, look: s.look, r: 0.052, keepSmile: true, seed: 1.9})
    },
  }
}
