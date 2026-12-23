// Ottaline, shift lead: tall, unhurried, four arms spaced one shelf apart, reading rings low on the face.
import {figureMaker, INK} from './rig.mjs'
import {face, emote} from './face.mjs'
import {swing, breathe, ease, nowAndThen} from './motion.mjs'

const SKIN = '#57c2b2',
  SHADE = '#2f8a86',
  COAT = '#5b3fa0',
  DEEP = '#33215e',
  AMBER = '#ffb43e',
  CREAM = '#fff1d2'
// the four arms: name, side, shoulder height, reach out from the middle
const ARMS = [['upL', -1, 1.38, 0.24], ['upR', 1, 1.38, 0.24], ['loL', -1, 1.02, 0.27], ['loR', 1, 1.02, 0.27]]

export function ottaline() {
  const F = figureMaker()
  F.bone('body', 'root', [0, 0.5, 0])
  for (const [n, x] of [['legL', -0.15], ['legR', 0.15]]) {
    F.bone(n, 'root', [x, 0.44, 0])
    F.draw(n, b => {
      b.bar([[x, 0.46, 0], [x, 0.1, 0]], 0.055, {c: DEEP, n: 8})
      b.ball(0.11, x, 0.065, -0.05, {c: [INK, '#4b2f72'], s: [1, 0.62, 1.5]})
      b.ring(0.062, 0.02, x, 0.15, 0, {c: AMBER, rx: Math.PI / 2})
    })
  }
  F.draw('body', b => {
    b.lathe(
      [[0.02, 0.3], [0.31, 0.32], [0.33, 0.4], [0.25, 0.68], [0.19, 0.92], [0.23, 1.18], [0.27, 1.34], [0.22, 1.46], [0.1, 1.52]],
      0,
      0,
      0,
      {c: [DEEP, COAT], n: 16},
    )
    b.ring(0.325, 0.022, 0, 0.4, 0, {c: AMBER, rx: Math.PI / 2, n: 32})
    b.ring(0.2, 0.028, 0, 0.93, 0, {c: AMBER, rx: Math.PI / 2, n: 24})
    // coat front: a pale placket, buttons, the lead's lantern badge
    b.bar([[0, 0.45, -0.33], [0, 0.68, -0.262], [0, 0.92, -0.2], [0, 1.18, -0.24], [0, 1.42, -0.2]], 0.022, {c: CREAM, n: 6})
    for (const y of [0.62, 0.78, 1.1]) b.ball(0.026, 0, y, y < 0.9 ? -0.3 + (y - 0.62) * 0.4 : -0.26, {c: AMBER})
    b.slab([[-0.055, 0], [0, -0.075], [0.055, 0], [0, 0.075]], 0.03, -0.13, 1.24, -0.235, {c: AMBER, glow: true, bevel: 0.008, ry: 0.45})
    // high collar, open at the front
    b.lathe([[0.13, 1.46], [0.19, 1.58]], 0, 0, 0, {c: AMBER, n: 16, arc: Math.PI * 1.5})
    b.bar([[0.2, 0.93, 0.02], [0.27, 0.8, -0.05], [0.25, 0.72, -0.1]], 0.012, {c: AMBER, n: 4})
    b.box(0.09, 0.12, 0.05, 0.26, 0.68, -0.12, {c: INK, bevel: 0.012, ry: -0.7})
  })
  F.bone('head', 'body', [0, 1.53, 0])
  F.draw('head', b => {
    b.cyl(0.07, 0.12, 0, 1.55, 0, {c: SHADE, n: 10})
    b.ball(0.235, 0, 1.76, 0, {c: [SHADE, SKIN], detail: 3, s: [1.16, 0.98, 0.98]})
    for (const s of [-1, 1]) {
      // long ears that droop, with a shelf-tag earring
      b.bar(
        [[s * 0.24, 1.8, 0.02], [s * 0.4, 1.84, 0.05], [s * 0.47, 1.68, 0.06]],
        t => 0.05 * (1 - t * 0.75),
        {c: SKIN, n: 7},
      )
      b.box(0.04, 0.06, 0.012, s * 0.45, 1.62, 0.055, {c: AMBER})
      b.ball(0.04, s * 0.16, 1.67, -0.185, {c: '#f28fa8', s: [1.2, 0.6, 0.35]})
    }
    // the crest: three coils of hair-like fronds, pinned with a pencil
    b.ball(0.14, 0, 1.99, 0.05, {c: [COAT, '#7c5cc9'], s: [1.25, 0.75, 1.1]})
    b.ball(0.11, 0.03, 2.09, 0.07, {c: [COAT, '#8c6bd8'], s: [1.15, 0.8, 1]})
    b.ball(0.075, 0.07, 2.17, 0.08, {c: '#9d7ee6'})
    b.bar([[-0.2, 2.04, 0.04], [0.24, 2.12, 0.08]], 0.011, {c: AMBER, n: 5, smooth: false})
    b.ball(0.022, 0.245, 2.121, 0.08, {c: '#ff7f8f'})
  })
  face(F, 'head', [0, 1.775, -0.228], {r: 0.052, gap: 0.085, iris: '#e0a12c', mouth: 0.11, drop: 0.125})
  F.draw('head', b => {
    for (const s of [-1, 1]) b.ring(0.062, 0.006, s * 0.085, 1.742, -0.262, {c: AMBER, arc: Math.PI, rz: Math.PI, n: 20, m: 4})
    b.bar([[-0.025, 1.742, -0.268], [0, 1.752, -0.274], [0.025, 1.742, -0.268]], 0.006, {c: AMBER, n: 4})
  })
  for (const [n, s, y, x] of ARMS) {
    const ex = s * (x + 0.14),
      hx = s * (x + 0.17)
    F.bone(n, 'body', [s * x, y, 0])
    F.draw(n, b => {
      b.ball(0.075, s * x, y, 0, {c: COAT})
      b.bar([[s * x, y, 0], [ex, y - 0.2, 0.01]], 0.047, {c: COAT, n: 8, smooth: false})
    })
    F.bone(n + '2', n, [ex, y - 0.2, 0.01])
    F.draw(n + '2', b => {
      b.ball(0.047, ex, y - 0.2, 0.01, {c: COAT})
      b.bar([[ex, y - 0.2, 0.01], [hx, y - 0.37, -0.06]], 0.038, {c: SKIN, n: 8, smooth: false})
      b.ring(0.042, 0.016, ex + s * 0.005, y - 0.215, 0.005, {c: AMBER, rx: Math.PI / 2, rz: s * 0.3})
      b.ball(0.06, hx, y - 0.39, -0.07, {c: SKIN, s: [0.9, 1.1, 1]})
      for (const k of [-1, 0, 1])
        b.bar([[hx + k * 0.022, y - 0.4, -0.08], [hx + k * 0.038, y - 0.47, -0.1]], 0.016, {c: SKIN, n: 5})
      if (n === 'loR') {
        b.box(0.2, 0.26, 0.025, hx - 0.03, y - 0.34, -0.14, {c: '#8a5a33', bevel: 0.006, rx: -0.3})
        b.box(0.17, 0.21, 0.012, hx - 0.03, y - 0.345, -0.158, {c: CREAM, rx: -0.3})
        for (let i = 0; i < 4; i++)
          b.box(0.12, 0.012, 0.006, hx - 0.03, y - 0.28 - i * 0.04, -0.175 + i * 0.012, {c: i === 2 ? '#e0607a' : '#8d7fb8', rx: -0.3})
      }
    })
  }
  const fig = F.done(1.7),
    B = fig.bones,
    keep = {}
  return {
    ...fig,
    height: 2.25,
    face: 1.76,
    pose(dt, s) {
      const w = swing(s, 0.5),
        talking = s.talk
      B.legL.rotation.x = w * 0.55
      B.legR.rotation.x = -w * 0.55
      B.body.position.y = fig.rest.body.y + breathe(s) + Math.abs(w) * 0.025
      B.body.rotation.z = w * 0.025
      ease(B.head.rotation, 'y', s.look * 0.7, dt, 5)
      ease(B.head.rotation, 'z', talking ? Math.sin(s.t * 1.7) * 0.07 : 0.03, dt, 4)
      const tidy = nowAndThen(s, 11, 2.2, 3),
        point = s.act === 'point' ? 1 : 0,
        wave = s.act === 'wave' ? 1 : 0,
        busy = s.act === 'work' ? 1 : 0
      for (const [n, side, ,] of ARMS) {
        const upper = n.startsWith('up'),
          a = B[n],
          e = B[n + '2']
        let z = side * (0.08 + (upper ? 0.14 : 0)),
          x = -w * 0.3 * side * (upper ? 1 : -1),
          bend = -0.25
        if (talking && upper) {
          z = side * (0.45 + Math.sin(s.t * 3.1 + side) * 0.22)
          bend = -1.1 + Math.sin(s.t * 4.3 + side) * 0.3
        }
        if (busy) {
          x = -0.7 - (upper ? 0.3 : 0) + Math.sin(s.t * 3 + side + (upper ? 0 : 2)) * 0.25
          bend = -0.8
        }
        if (n === 'loR') {
          // the clipboard stays level
          x = -0.35
          bend = -0.7
          z = 0.05
        }
        if (n === 'upL' && tidy && !talking) {
          z = -2.45 * tidy
          bend = -0.9 * tidy
        }
        if (n === 'upR' && point) {
          z = 1.35
          x = -0.5
          bend = -0.1
        }
        if (n === 'upR' && wave) {
          z = 2.5 + Math.sin(s.t * 9) * 0.25
          bend = -0.3
        }
        ease(a.rotation, 'z', z, dt)
        ease(a.rotation, 'x', x, dt)
        ease(e.rotation, 'x', bend, dt)
      }
      emote(fig, keep, dt, {mood: s.mood, talk: talking, look: s.look, r: 0.052, seed: 0.3})
    },
  }
}
