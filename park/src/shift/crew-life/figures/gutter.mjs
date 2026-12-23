// Gutter, custodian: five segments that walk one behind the other, a lamp that knows what rolled where, and a broom.
import {figureMaker, INK, WHITE} from './rig.mjs'
import {face, emote} from './face.mjs'
import {ease} from './motion.mjs'

const MOSS = '#4f9a63',
  DEEP = '#2b5c46',
  PALE = '#bfe6a8',
  BRASS = '#e6b44a',
  BOOT = '#33213f',
  GAP = 0.33
const SIZE = [0.3, 0.26, 0.245, 0.225, 0.2]

export function gutter() {
  const F = figureMaker()
  SIZE.forEach((r, i) => {
    const z = i * GAP,
      y = r * 0.82 + 0.1,
      n = 'seg' + i
    F.bone(n, 'root', [0, y, z])
    F.draw(n, b => {
      b.ball(r, 0, y, z, {c: [DEEP, MOSS], detail: 2, s: [1.05, 0.92, 0.92]})
      b.ball(r * 0.7, 0, y - r * 0.3, z - r * 0.28, {c: PALE, s: [1, 0.7, 1]})
      b.ring(r * 0.93, 0.022, 0, y, z + r * 0.42, {c: BRASS, n: 26})
      for (let k = -1; k <= 1; k += 2) b.ball(0.026, k * r * 0.38, y + r * 0.83, z - 0.02, {c: PALE})
      if (i === SIZE.length - 1)
        b.bar(
          [[0, y + 0.06, z + r * 0.8], [0, y + 0.22, z + r + 0.1], [0.05, y + 0.3, z + r + 0.06]],
          t => 0.035 - t * 0.022,
          {c: MOSS, n: 6},
        )
    })
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      F.bone(n + 'foot' + side, n, [s * r * 0.55, 0.13, z])
      F.draw(n + 'foot' + side, b => {
        b.bar([[s * r * 0.55, y - r * 0.55, z], [s * r * 0.62, 0.07, z - 0.02]], 0.035, {c: DEEP, n: 6})
        b.ball(0.07, s * r * 0.62, 0.045, z - 0.05, {c: BOOT, s: [1, 0.66, 1.35]})
      })
    }
  })
  const y0 = SIZE[0] * 0.82 + 0.1
  face(F, 'seg0', [0, y0 + 0.07, -0.272], {r: 0.068, gap: 0.1, iris: '#3fbf8a', mouth: 0.12, drop: 0.16})
  F.draw('seg0', b => {
    // the work collar and a badge that says more than "Custodial"
    b.ring(0.29, 0.026, 0, y0 - 0.02, 0.02, {c: '#ffc02e', rx: 0.25, n: 30, ry: 0})
    b.box(0.13, 0.055, 0.02, -0.13, y0 - 0.14, -0.262, {c: BRASS, bevel: 0.005, ry: -0.45})
  })
  F.bone('lamp', 'seg0', [0, y0 + 0.24, 0])
  F.draw('lamp', b => {
    b.bar([[0, y0 + 0.22, 0.02], [0, y0 + 0.52, 0.08], [0, y0 + 0.66, -0.08], [0, y0 + 0.57, -0.24]], 0.022, {c: BRASS, n: 7, seg: 18})
    b.lathe([[0.02, 0.1], [0.075, 0.07], [0.1, 0]], 0, y0 + 0.47, -0.25, {c: DEEP, n: 12})
    b.ball(0.07, 0, y0 + 0.455, -0.25, {c: '#fff2a8', glow: true, s: [1, 0.8, 1]})
    b.ring(0.098, 0.01, 0, y0 + 0.47, -0.25, {c: BRASS, rx: Math.PI / 2})
  })
  F.bone('broom', 'seg0', [0.26, y0, -0.05])
  F.draw('broom', b => {
    b.ball(0.06, 0.29, y0 - 0.01, -0.12, {c: MOSS})
    b.bar([[0.3, y0 + 0.5, 0.04], [0.34, 0.12, -0.42]], 0.02, {c: '#b9834e', n: 6, smooth: false})
    b.box(0.3, 0.07, 0.09, 0.345, 0.11, -0.43, {c: BRASS, bevel: 0.01})
    for (let k = -3; k <= 3; k++)
      b.bar([[0.345 + k * 0.038, 0.09, -0.43], [0.345 + k * 0.048, 0.0, -0.45]], 0.016, {c: '#ff9a3c', n: 4})
    b.ball(0.028, 0.3, y0 + 0.51, 0.045, {c: WHITE})
  })
  const fig = F.done(2),
    B = fig.bones,
    keep = {}
  return {
    ...fig,
    height: 1.35,
    face: 0.45,
    pose(dt, s) {
      const moving = Math.min(1, s.speed),
        phase = s.dist * 7 + (s.still ? 0 : s.t * 0.6)
      SIZE.forEach((r, i) => {
        const seg = B['seg' + i],
          rest = fig.rest['seg' + i]
        seg.position.x = Math.sin(phase * 0.8 - i * 1.1) * 0.05 * (0.25 + moving) * (i ? 1 : 0.4)
        seg.position.y =
          rest.y + Math.abs(Math.sin(phase - i * 0.9)) * 0.035 * moving + (s.still ? 0 : Math.sin(s.t * 2.4 - i * 0.8) * 0.008)
        B['seg' + i + 'footL'].position.y = fig.rest['seg' + i + 'footL'].y + Math.max(0, Math.sin(phase - i * 0.9)) * 0.06 * moving
        B['seg' + i + 'footR'].position.y = fig.rest['seg' + i + 'footR'].y + Math.max(0, -Math.sin(phase - i * 0.9)) * 0.06 * moving
      })
      ease(B.seg0.rotation, 'y', s.look * 0.55, dt, 4)
      ease(B.lamp.rotation, 'x', s.mood === 'sad' || s.mood === 'flat' ? 0.45 : s.mood === 'shock' ? -0.35 : 0, dt, 4)
      B.lamp.rotation.z = s.still ? 0 : Math.sin(s.t * 1.9) * 0.08 + (s.talk ? Math.sin(s.t * 7) * 0.08 : 0)
      const sweeping = s.act === 'work' || s.act === 'sweep'
      ease(B.broom.rotation, 'y', sweeping ? Math.sin(s.t * 4.4) * 0.75 : 0, dt, 12)
      ease(B.broom.rotation, 'x', s.act === 'wave' ? -1.2 : 0, dt)
      emote(fig, keep, dt, {mood: s.mood, talk: s.talk, look: s.look, r: 0.068, seed: 2.2})
    },
  }
}
