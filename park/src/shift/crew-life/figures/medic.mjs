// The two who ride the tiny ambulance: round, brisk, very serious about a mild bump.
import {figureMaker, INK, WHITE} from './rig.mjs'
import {face, emote} from './face.mjs'
import {swing, breathe, ease} from './motion.mjs'

const MINT = '#8ff0c8',
  DEEP = '#2f8f86',
  TABARD = '#ffd83a'

export function medic(seed = 0) {
  const skin = seed % 2 ? '#a7b8ff' : MINT,
    F = figureMaker()
  for (const [n, s] of [['legL', -1], ['legR', 1]]) {
    F.bone(n, 'root', [s * 0.11, 0.3, 0])
    F.draw(n, b => {
      b.bar([[s * 0.11, 0.32, 0], [s * 0.12, 0.08, 0]], 0.05, {c: DEEP, n: 7, smooth: false})
      b.ball(0.085, s * 0.125, 0.05, -0.04, {c: INK, s: [1, 0.66, 1.4]})
    })
  }
  F.bone('body', 'root', [0, 0.3, 0])
  F.draw('body', b => {
    b.ball(0.27, 0, 0.52, 0, {c: [DEEP, skin], detail: 2, s: [1, 1.05, 0.9]})
    b.lathe([[0.2, 0.32], [0.29, 0.45], [0.283, 0.58]], 0, 0, 0, {c: TABARD, n: 18})
    // the badge is a coil of bandage
    for (let i = 0; i < 22; i++) {
      const a = i * 0.55,
        r = 0.008 + i * 0.0032
      b.ball(0.014, Math.cos(a) * r, 0.47 + Math.sin(a) * r, -0.268, {c: WHITE, glow: true, detail: 0})
    }
    b.ball(0.3, 0, 0.77, 0.02, {c: WHITE, s: [0.92, 0.42, 0.9]})
    b.ring(0.268, 0.022, 0, 0.75, 0.01, {c: DEEP, rx: Math.PI / 2, n: 28})
    b.cyl(0.02, 0.1, 0, 0.93, 0.02, {c: DEEP})
    b.ball(0.055, 0, 1.0, 0.02, {c: '#ff5f8a', glow: true})
  })
  face(F, 'body', [0, 0.66, -0.243], {r: 0.052, gap: 0.078, iris: '#35c3cf', mouth: 0.09, drop: 0.1})
  for (const [n, s] of [['armL', -1], ['armR', 1]]) {
    F.bone(n, 'body', [s * 0.24, 0.55, 0])
    F.draw(n, b => {
      b.bar([[s * 0.24, 0.55, 0], [s * 0.34, 0.4, -0.04]], 0.04, {c: skin, n: 7})
      b.ball(0.06, s * 0.345, 0.38, -0.05, {c: WHITE})
    })
  }
  const fig = F.done(1.2),
    B = fig.bones,
    keep = {}
  return {
    ...fig,
    height: 1.1,
    face: 0.62,
    pose(dt, s) {
      const w = swing(s, 0.24)
      B.legL.rotation.x = w * 0.8
      B.legR.rotation.x = -w * 0.8
      B.body.position.y = fig.rest.body.y + Math.abs(w) * 0.04 + breathe(s)
      B.body.rotation.x = Math.min(0.2, s.speed * 0.1)
      for (const [n, side] of [['armL', -1], ['armR', 1]]) {
        const carry = s.act === 'carry'
        ease(B[n].rotation, 'x', carry ? -1.15 : s.act === 'work' ? -0.9 + Math.sin(s.t * 9 + side) * 0.5 : w * 0.6 * side, dt, 12)
        ease(B[n].rotation, 'z', carry ? -side * 0.15 : side * 0.1, dt)
      }
      emote(fig, keep, dt, {mood: s.mood, talk: s.talk, look: s.look, r: 0.052, seed})
    },
  }
}
