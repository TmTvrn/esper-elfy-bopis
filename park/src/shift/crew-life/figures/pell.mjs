// Pell-Pell, replenishment: stilt legs, two ribbon arms, a small head a long way up, and always one trip's worth too many:
// a frame of parcels on their back that stands over the head and follows a beat late.
import {figureMaker, INK, WHITE} from './rig.mjs'
import {face, emote} from './face.mjs'
import {swing, breathe, ease, nowAndThen} from './motion.mjs'

const SKIN = '#ff8fb4',
  SHADE = '#c74f86',
  APRON = '#35c3cf',
  DEEP = '#1f6d8a',
  GOLD = '#ffd24a',
  LINKS = 6

export function pell() {
  const F = figureMaker()
  for (const [n, s] of [['legL', -1], ['legR', 1]]) {
    const x = s * 0.14
    F.bone(n, 'root', [x, 1.3, 0])
    F.draw(n, b => {
      b.ball(0.07, x, 1.3, 0, {c: DEEP})
      b.bar(
        [[x, 1.3, 0], [x + s * 0.06, 0.72, 0.07]],
        t => 0.04 - t * 0.008,
        {c: DEEP, n: 8, smooth: false},
      )
    })
    F.bone(n + '2', n, [x + s * 0.06, 0.72, 0.07])
    F.draw(n + '2', b => {
      b.ball(0.055, x + s * 0.06, 0.72, 0.07, {c: GOLD})
      b.bar([[x + s * 0.06, 0.72, 0.07], [x + s * 0.08, 0.07, 0]], 0.028, {c: SHADE, n: 8, smooth: false})
      for (const y of [0.54, 0.34]) b.ring(0.033, 0.012, x + s * 0.072, y, 0.035, {c: WHITE, rx: Math.PI / 2})
      b.lathe([[0.1, 0], [0.09, 0.03], [0.04, 0.09], [0.028, 0.12]], x + s * 0.08, 0, -0.02, {c: GOLD, n: 12, s: [1, 1, 1.35]})
    })
  }
  F.bone('body', 'root', [0, 1.3, 0])
  F.draw('body', b => {
    b.ball(0.2, 0, 1.47, 0, {c: [SHADE, SKIN], detail: 2, s: [1, 1.22, 0.85]})
    b.lathe([[0.04, 1.22], [0.19, 1.27], [0.212, 1.42], [0.175, 1.58], [0.14, 1.63]], 0, 0, 0, {c: [DEEP, APRON], n: 16})
    b.ring(0.205, 0.022, 0, 1.36, 0, {c: GOLD, rx: Math.PI / 2, n: 28})
    b.box(0.13, 0.1, 0.03, 0, 1.45, -0.205, {c: WHITE, bevel: 0.006})
    for (let i = 0; i < 4; i++) b.box(0.012, 0.07, 0.008, -0.042 + i * 0.028, 1.45, -0.224, {c: ['#ff5f8a', GOLD, '#3fbf8a', '#7b5cd6'][i]})
    // a tag gun on the hip
    b.box(0.06, 0.12, 0.09, 0.21, 1.27, -0.05, {c: GOLD, bevel: 0.012, rz: 0.2})
    b.cyl(0.03, 0.06, 0.225, 1.34, -0.09, {c: INK, rx: Math.PI / 2})
  })
  F.bone('stack', 'body', [0, 1.4, 0.2])
  F.draw('stack', b => {
    for (const s of [-1, 1])
      b.bar([[s * 0.13, 1.34, 0.19], [s * 0.15, 2.5, 0.3]], 0.02, {c: GOLD, n: 6})
    b.chamfer(0.36, 0.05, 0.24, 0, 1.36, 0.28, {c: GOLD, r: 0.015})
    let y = 1.39
    for (const [w, h, d, turn, paint, band] of [
      [0.46, 0.34, 0.3, 0.06, '#7b5cd6', GOLD],
      [0.56, 0.3, 0.32, -0.12, '#ffb02e', WHITE],
      [0.4, 0.3, 0.28, 0.2, '#3fbf8a', '#ff5f8a'],
      [0.28, 0.22, 0.22, -0.3, '#ff5f8a', GOLD],
    ]) {
      b.chamfer(w, h, d, 0, y + h / 2, 0.36, {c: paint, r: 0.03, ry: turn})
      b.box(0.06, h + 0.012, d + 0.012, 0, y + h / 2, 0.36, {c: band, ry: turn})
      y += h
    }
    b.ring(0.06, 0.018, -0.03, y + 0.04, 0.36, {c: GOLD, n: 14})
    b.ring(0.06, 0.018, 0.05, y + 0.04, 0.36, {c: GOLD, ry: 0.8, n: 14})
  })
  F.bone('head', 'body', [0, 1.68, 0])
  F.draw('head', b => {
    b.bar([[0, 1.62, 0], [0.03, 1.73, 0.02], [0, 1.84, 0]], 0.04, {c: SKIN, n: 8})
    b.ball(0.175, 0, 1.98, 0, {c: [SHADE, SKIN], detail: 3, s: [1.08, 1, 0.95]})
    for (const [dx, h, tip] of [[-0.09, 0.2, -0.2], [0, 0.29, 0.02], [0.09, 0.22, 0.22]]) {
      b.bar([[dx * 0.6, 2.1, 0], [dx, 2.14 + h * 0.6, 0.01], [tip, 2.12 + h, 0.02]], 0.016, {c: SHADE, n: 5})
      b.ball(0.035, tip, 2.12 + h, 0.02, {c: GOLD, glow: true})
    }
    for (const s of [-1, 1]) b.ball(0.033, s * 0.125, 1.92, -0.13, {c: '#ff5f8a', s: [1.2, 0.7, 0.4]})
  })
  face(F, 'head', [0, 2.0, -0.165], {r: 0.055, gap: 0.072, iris: '#35c3cf', mouth: 0.085, drop: 0.11})
  for (const [n, s] of [['armL', -1], ['armR', 1]]) {
    let parent = 'body',
      x = s * 0.15,
      y = 1.57
    for (let i = 0; i < LINKS; i++) {
      const name = n + i,
        nx = x + s * 0.055,
        ny = y - 0.145,
        from = [x, y],
        to = [nx, ny]
      F.bone(name, parent, [x, y, 0])
      F.draw(name, b => {
        const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2],
          wide = 0.085 - i * 0.008
        b.box(wide, 0.175, 0.022, mid[0], mid[1], 0, {c: i % 2 ? SKIN : APRON, rz: s * 0.36, bevel: 0.008})
        if (i === LINKS - 1) {
          b.ball(0.05, nx, ny - 0.02, 0, {c: SKIN, s: [1, 1, 0.6]})
          for (const k of [-1, 1])
            b.bar([[nx, ny - 0.04, 0], [nx + k * 0.05, ny - 0.11, -0.01], [nx + k * 0.035, ny - 0.15, -0.03]], 0.012, {c: SKIN, n: 5})
        }
      })
      parent = name
      x = nx
      y = ny
    }
  }
  const fig = F.done(2),
    B = fig.bones,
    keep = {}
  return {
    ...fig,
    height: 2.75,
    face: 1.98,
    pose(dt, s) {
      const w = swing(s, 0.8)
      B.legL.rotation.x = w * 0.45
      B.legR.rotation.x = -w * 0.45
      B.legL2.rotation.x = Math.max(0, -w) * 0.7
      B.legR2.rotation.x = Math.max(0, w) * 0.7
      B.body.position.y = fig.rest.body.y - Math.abs(w) * 0.06 + breathe(s, 1.6)
      B.body.rotation.z = s.still ? 0 : Math.sin(s.t * 1.3) * 0.035
      // the load leans out of each step, late
      ease(
        B.stack.rotation,
        'z',
        s.still ? 0 : -Math.sin(s.dist * 3.4 - 1.1) * Math.min(1, s.speed) * 0.09 + Math.sin(s.t * 1.3 - 0.8) * 0.02,
        dt,
        6,
      )
      ease(B.stack.rotation, 'x', s.still ? 0 : Math.min(1, s.speed) * 0.07, dt, 4)
      ease(B.head.rotation, 'y', s.look * 0.9, dt, 8)
      B.head.rotation.z = s.still ? 0 : Math.sin(s.t * (s.talk ? 4.5 : 1.1)) * 0.09
      const reach = s.act === 'work' ? 1 : 0,
        flourish = Math.max(nowAndThen(s, 9, 1.8, 5), s.act === 'wave' || s.act === 'cheer' ? 1 : 0)
      for (const [n, side] of [['armL', -1], ['armR', 1]]) {
        for (let i = 0; i < LINKS; i++) {
          const q = B[n + i],
            ripple = s.still ? 0 : Math.sin(s.t * (s.talk ? 6 : 2.6) - i * 0.85 + side) * (s.talk ? 0.22 : 0.1)
          let z = side * ripple,
            x = -w * 0.08 * side
          if (reach) x = -0.34 + Math.sin(s.t * 5 - i * 0.6 + side * 2) * 0.12
          if (flourish && side > 0) z = flourish * (i < 2 ? 0.95 : 0.2) + ripple * 2
          ease(q.rotation, 'z', z, dt, 10)
          ease(q.rotation, 'x', x, dt, 10)
        }
      }
      emote(fig, keep, dt, {mood: s.mood, talk: s.talk, look: s.look, r: 0.055, seed: 0.7})
    },
  }
}
