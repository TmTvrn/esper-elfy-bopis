// The Desk, customer service: one square body on four short legs, four faces, four opinions.
import {figureMaker, INK, WHITE} from './rig.mjs'
import {face, emote} from './face.mjs'
import {swing, breathe, ease} from './motion.mjs'
import {wrapAngle} from '../../../core/math.mjs'

const TOP = '#ffefcf',
  WOOD = '#c98a4b',
  DARK = '#6b3f2e',
  BRASS = '#e6b44a',
  Y = 0.86,
  H = 0.37
export const DESK_FACES = [
  {name: 'Dorl', panel: '#8fb7ff', iris: '#3a5fd0', mood: 'flat'},
  {name: 'Mim', panel: '#ffb0c4', iris: '#c22a5c', mood: 'happy'},
  {name: 'Ostin', panel: '#a9f3d2', iris: '#16767d', mood: 'calm'},
  {name: 'Vell', panel: '#d5b8ff', iris: '#8b4fd0', mood: 'glad'},
]

export function desk() {
  const F = figureMaker()
  for (const [i, sx, sz] of [[0, -1, -1], [1, 1, -1], [2, -1, 1], [3, 1, 1]]) {
    F.bone('leg' + i, 'root', [sx * 0.24, 0.42, sz * 0.22])
    F.draw('leg' + i, b => {
      b.bar([[sx * 0.24, 0.5, sz * 0.22], [sx * 0.28, 0.08, sz * 0.25]], 0.05, {c: DARK, n: 8, smooth: false})
      b.ball(0.085, sx * 0.285, 0.055, sz * 0.26, {c: INK, s: [1, 0.66, 1.15]})
      b.ring(0.055, 0.018, sx * 0.27, 0.19, sz * 0.245, {c: BRASS, rx: Math.PI / 2})
    })
  }
  F.bone('body', 'root', [0, 0.5, 0])
  F.draw('body', b => {
    b.chamfer(0.76, H * 2, 0.72, 0, Y, 0, {c: [DARK, WOOD], r: 0.09})
    // the counter top, wider than the body, with a bell and two forms
    b.chamfer(0.9, 0.07, 0.86, 0, Y + H + 0.02, 0, {c: TOP, r: 0.025})
    b.ring(0.4, 0.016, 0, Y - H + 0.05, 0, {c: BRASS, rx: Math.PI / 2, n: 4, rz: 0})
    b.lathe([[0.085, 0], [0.075, 0.035], [0.04, 0.075], [0, 0.085]], 0.22, Y + H + 0.055, -0.18, {c: BRASS, n: 14})
    b.ball(0.018, 0.22, Y + H + 0.15, -0.18, {c: WHITE})
    b.box(0.2, 0.012, 0.26, -0.2, Y + H + 0.062, -0.1, {c: WHITE, ry: 0.25})
    b.box(0.2, 0.012, 0.26, -0.17, Y + H + 0.076, -0.08, {c: '#ffe08a', ry: -0.12})
    b.cyl(0.055, 0.13, -0.02, Y + H + 0.12, 0.22, {c: '#35c3cf', n: 12})
    for (const [x, c] of [[-0.04, '#ff5f8a'], [0.0, '#ffd24a'], [0.02, '#7b5cd6']])
      b.bar([[x, Y + H + 0.15, 0.22], [x * 2.4, Y + H + 0.3, 0.22]], 0.011, {c, n: 5})
  })
  DESK_FACES.forEach((f, k) => {
    const side = 'side' + k
    F.bone(side, 'body', [0, Y, 0])
    F.draw(side, b => {
      b.chamfer(0.54, 0.52, 0.05, 0, Y, -0.365 + (k % 2 ? -0.02 : 0), {c: f.panel, r: 0.02})
      b.box(0.3, 0.05, 0.015, 0, Y - 0.31, -0.375 + (k % 2 ? -0.02 : 0), {c: BRASS, bevel: 0.004})
    })
    face(F, side, [0, Y + 0.06, -0.398 - (k % 2 ? 0.02 : 0)], {prefix: 'f' + k, r: 0.072, gap: 0.11, iris: f.iris, mouth: 0.16, drop: 0.17})
  })
  const fig = F.done(1.5),
    B = fig.bones,
    keep = {},
    turn = {a: 0}
  return {
    ...fig,
    height: 1.55,
    face: 0.95,
    faces: DESK_FACES.length,
    pose(dt, s) {
      const w = swing(s, 0.3)
      for (let i = 0; i < 4; i++) {
        const k = i === 0 || i === 3 ? 1 : -1
        B['leg' + i].rotation.x = w * 0.5 * k
        B['leg' + i].position.y = fig.rest['leg' + i].y + Math.max(0, w * k) * 0.05
      }
      B.body.position.y = fig.rest.body.y + breathe(s) + Math.abs(w) * 0.02
      // the whole desk turns to bring the face that is speaking round to you
      const who = s.who ?? 0,
        want = (-who * Math.PI) / 2
      turn.a += wrapAngle(want - turn.a) * Math.min(1, dt * 6)
      B.body.rotation.y = turn.a + (s.still ? 0 : Math.sin(s.t * 0.7) * 0.05)
      ease(B.body.rotation, 'z', w * 0.04, dt, 12)
      DESK_FACES.forEach((f, k) => {
        B['side' + k].rotation.y = (k * Math.PI) / 2
        emote(fig, keep, dt, {
          prefix: 'f' + k,
          mood: k === who && s.mood !== 'calm' ? s.mood : f.mood,
          talk: s.talk && k === who,
          look: k === who ? s.look : Math.sin(s.t * 0.6 + k * 2),
          r: 0.072,
          seed: k * 1.3,
        })
      })
    },
  }
}
