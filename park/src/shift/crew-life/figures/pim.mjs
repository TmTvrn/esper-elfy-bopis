// Pim, trainee: an upright wheel with two eye stalks, one long arm, and a chalk tally of races on the side.
import {figureMaker, INK, WHITE} from './rig.mjs'
import {face, emote} from './face.mjs'
import {breathe, ease, nowAndThen} from './motion.mjs'

const SKIN = '#b6e05a',
  SHADE = '#6da83a',
  TIRE = '#3b2560',
  RIM = '#ff8a32',
  VEST = '#ffc02e',
  R = 0.33

export function pim() {
  const F = figureMaker()
  F.bone('wheel', 'root', [0, R, 0])
  F.draw('wheel', b => {
    b.ring(R - 0.06, 0.068, 0, R, 0, {c: TIRE, ry: Math.PI / 2, m: 10, n: 36})
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      b.box(0.15, 0.035, 0.05, 0, R + Math.sin(a) * (R - 0.004), Math.cos(a) * (R - 0.004), {c: '#59409a', rx: a})
    }
    b.ring(R - 0.14, 0.022, 0, R, 0, {c: RIM, ry: Math.PI / 2, n: 28})
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5
      b.bar([[0, R, 0], [0, R + Math.sin(a) * 0.19, Math.cos(a) * 0.19]], 0.022, {c: i ? RIM : WHITE, n: 6, smooth: false})
    }
    b.cyl(0.07, 0.17, 0, R, 0, {c: VEST, rz: Math.PI / 2, n: 12})
  })
  F.bone('body', 'root', [0, R, 0])
  F.draw('body', b => {
    for (const s of [-1, 1]) {
      b.bar([[s * 0.1, R, 0], [s * 0.15, R + 0.22, 0.03], [s * 0.13, 0.78, 0]], 0.03, {c: SHADE, n: 7})
      b.ball(0.045, s * 0.1, R, 0, {c: INK})
    }
    b.ball(0.21, 0, 0.9, 0, {c: [SHADE, SKIN], detail: 2, s: [1, 1.02, 0.92]})
    b.lathe([[0.17, 0.74], [0.222, 0.83], [0.218, 0.9], [0.2, 0.93]], 0, 0, 0, {c: VEST, n: 16})
    b.ring(0.222, 0.016, 0, 0.84, 0, {c: WHITE, rx: Math.PI / 2, n: 28})
    b.ball(0.035, 0, 0.79, -0.2, {c: '#ff5f8a', glow: true})
    // the tally: chalk strokes in fives on a little slate
    b.box(0.022, 0.2, 0.26, -0.22, 0.9, 0.02, {c: '#2b3a55', bevel: 0.006})
    for (let g = 0; g < 2; g++) {
      for (let i = 0; i < 4; i++)
        b.box(0.006, 0.055, 0.008, -0.234, 0.945 - g * 0.085, -0.07 + g * 0.02 + i * 0.026, {c: WHITE, glow: true})
      if (!g) b.box(0.007, 0.008, 0.12, -0.236, 0.945, -0.03, {c: WHITE, glow: true, rx: 0.4})
    }
  })
  F.bone('head', 'body', [0, 1.04, 0])
  F.draw('head', b => {
    for (const s of [-1, 1]) {
      b.bar(
        [[s * 0.07, 1.04, 0], [s * 0.16, 1.2, 0.02], [s * 0.125, 1.36, 0.0]],
        t => 0.036 - t * 0.012,
        {c: SKIN, n: 8},
      )
    }
    b.bar([[0, 1.08, 0.02], [0.02, 1.2, 0.08], [0.09, 1.22, 0.1]], 0.012, {c: SHADE, n: 5})
    b.ball(0.032, 0.095, 1.22, 0.1, {c: VEST, glow: true})
  })
  face(F, 'head', [0, 1.43, -0.02], {r: 0.082, gap: 0.125, iris: '#ff7a3c', mouth: 0.13, drop: 0.49, brow: SHADE})
  F.bone('arm', 'body', [0.19, 0.95, 0])
  F.draw('arm', b => {
    b.ball(0.06, 0.19, 0.95, 0, {c: VEST})
    b.bar([[0.19, 0.95, 0], [0.34, 0.9, 0], [0.46, 0.72, -0.01]], 0.033, {c: SKIN, n: 8})
  })
  F.bone('fore', 'arm', [0.46, 0.72, -0.01])
  F.draw('fore', b => {
    b.ball(0.038, 0.46, 0.72, -0.01, {c: SKIN})
    b.bar([[0.46, 0.72, -0.01], [0.56, 0.54, -0.04], [0.57, 0.4, -0.07]], 0.028, {c: SKIN, n: 8})
    b.ball(0.065, 0.575, 0.37, -0.08, {c: SKIN})
    for (const k of [-1, 0, 1])
      b.bar([[0.575 + k * 0.025, 0.36, -0.1], [0.575 + k * 0.05, 0.28, -0.13]], 0.018, {c: SKIN, n: 5})
  })
  const fig = F.done(1.4),
    B = fig.bones,
    keep = {}
  return {
    ...fig,
    height: 1.65,
    face: 1.35,
    pose(dt, s) {
      B.wheel.rotation.x = s.dist / R
      const rock = s.still ? 0 : Math.sin(s.t * 3.3) * 0.05 * (1 - Math.min(1, s.speed))
      ease(B.body.rotation, 'x', Math.min(0.3, s.speed * 0.16) + rock, dt, 6)
      B.body.position.y = fig.rest.body.y + breathe(s, 1.5)
      const bounce = nowAndThen(s, 7, 1.1)
      B.head.position.y = fig.rest.head.y + bounce * 0.05
      ease(B.head.rotation, 'y', s.look * 0.8, dt, 7)
      B.head.rotation.z = Math.sin(s.t * 5.2) * (s.talk ? 0.09 : 0.03) * (s.still ? 0 : 1)
      let z = 0.05,
        x = 0,
        bend = 0
      if (s.talk) {
        z = 0.7 + Math.sin(s.t * 5) * 0.3
        x = -0.5
        bend = -0.7
      }
      if (s.act === 'wave') {
        z = 2.15 + Math.sin(s.t * 10) * 0.3
        bend = 0.4
      }
      if (s.act === 'work') {
        x = -1 + Math.sin(s.t * 6) * 0.2
        bend = -0.5
      }
      if (s.act === 'cheer') {
        z = 2.7
        B.head.position.y = fig.rest.head.y + Math.abs(Math.sin(s.t * 7)) * 0.09
      }
      ease(B.arm.rotation, 'z', z, dt)
      ease(B.arm.rotation, 'x', x, dt)
      ease(B.fore.rotation, 'z', bend, dt)
      emote(fig, keep, dt, {mood: s.mood, talk: s.talk, look: s.look, r: 0.082, seed: 1.1})
    },
  }
}
