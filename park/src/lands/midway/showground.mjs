// The Midway's islands: a swing carousel of toy boats, two back-to-back throwing stalls, a sweet cart, a double row of
// games, curved benches before the band and high tables beside them. The cart street round them stays 2.6 m or wider.
import {every} from '../../core/clock.mjs'
import {setPower, powerAt} from '../../render/power.mjs'
import * as T from 'three'
import {mix, sunlit, shaded, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {
  gatherStillModel,
  gatherMovingModel,
  gatherMovingCopies,
  hourActStrength,
  hourActTurn,
  hourActSeconds,
  BR,
  BR2,
  setLandMetal,
} from '../../motion/merged-models.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {addInstancedModel, TOP} from '../../core/place-model.mjs'
import {facing, hangPrints} from '../../merchandise/studio-prints.mjs'
const PLUM = '#2a0f3d',
  VIO = '#6c1f7d',
  PINK = '#e8509a',
  PINK2 = '#8a2560',
  TEAL = '#5ff0e0',
  LIME = '#c9ff4a',
  WARM = '#ffd9a0',
  CREAM = '#ffeccb',
  ORANGE = '#ff9a3d',
  SKY = '#4aa8ff'
const PARTY = [PINK, ORANGE, '#ffd23f', '#3fd8a4', SKY, '#a46bff']
const star = (n, R, r) => Array.from({length: n * 2}, (_, i) => [sin((i * PI) / n) * (i % 2 ? r : R), cos((i * PI) / n) * (i % 2 ? r : R)])
const CAROUSEL = [22.6, 18.7]

// striped tent roof: n gores from a rim to a crown, with a scalloped skirt
function tent(b, r, y, h, n, c1, c2, skirt = 0.3) {
  const p = (i, R, Y) => [R * cos((i * tau) / n), Y, R * sin((i * tau) / n)]
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? c1 : c2,
      d = mix(c, PLUM, 0.35)
    for (const [R0, Y0, R1, Y1] of [[r, y, r * 0.55, y + h * 0.36], [r * 0.55, y + h * 0.36, 0.14, y + h]]) {
      const q = [p(i, R0, Y0), p(i + 1, R0, Y0), p(i + 1, R1, Y1), p(i, R1, Y1)]
      b.tri(q[0], q[1], q[2], {c})
      b.tri(q[0], q[2], q[3], {c})
      b.tri(q[2], q[1], q[0], {c: d})
      b.tri(q[3], q[2], q[0], {c: d})
    }
    const a = p(i, r + 0.01, y),
      e = p(i + 1, r + 0.01, y),
      m = p(i + 0.5, r + 0.03, y - skirt)
    b.tri(m, e, a, {c})
    b.tri(a, e, m, {c: d})
    b.ball(0.045, m[0], m[1] - 0.03, m[2], {c: i % 2 ? WARM : TEAL, glow: true, detail: 0})
  }
  b.ring(r + 0.01, 0.04, 0, y, 0, {c: BR, rx: PI / 2, n: n, m: 5})
  b.ball(0.12, 0, y + h + 0.06, 0, {c: BR, detail: 1})
  b.slab([[0, 0], [0.42, 0.1], [0, 0.22]], 0.02, 0.02, y + h + 0.16, 0, {c: PINK})
  b.cyl(0.015, 0.4, 0, y + h + 0.25, 0, {c: BR, n: 5})
}

function carouselStill(b) {
  const [X, Z] = CAROUSEL
  b.at(X, TOP, Z, 0, () => {
    // floor disc: a twelve-point star in enamel, ringed by lamps that light the boats from below
    b.cyl(3.02, 0.05, 0, 0.025, 0, {c: '#35124a', n: 36})
    for (let i = 0; i < 12; i++)
      b.slab([[-0.36, 0.75], [0, 2.55], [0.36, 0.75]], 0.012, 0, 0.056, 0, {c: PARTY[i % 6], rx: -PI / 2, ry: (i * tau) / 12})
    b.ring(2.66, 0.03, 0, 0.055, 0, {c: BR, rx: PI / 2, n: 40, m: 4})
    b.lathe([[1.0, 0.05], [1.0, 0.2], [0.86, 0.3], [0.8, 0.5]], 0, 0, 0, {n: 12, c: [PINK2, PINK]})
    b.ring(1.0, 0.04, 0, 0.2, 0, {c: BR, rx: PI / 2, n: 24, m: 5})
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24
      b.ball(0.04, 0.94 * cos(a), 0.3, 0.94 * sin(a), {c: i % 2 ? WARM : TEAL, glow: true, detail: 0})
    }
    // fence with a gate to the west, hoops between posts
    const N = 22
    for (let i = 1; i < N; i++) {
      const a = PI + (i * tau) / N,
        x = 3.02 * cos(a),
        z = 3.02 * sin(a)
      b.lathe([[0.05, 0], [0.03, 0.1], [0.03, 0.78], [0.06, 0.86], [0.02, 0.95]], x, 0, z, {n: 6, c: BR})
      b.ball(0.05, x, 0.98, z, {c: PARTY[i % 6], detail: 0})
      if (i < N - 1) {
        const c = a + tau / N,
          m = a + PI / N
        for (const y of [0.82, 0.18])
          b.bar([[x, y, z], [3.02 * cos(c), y, 3.02 * sin(c)]], 0.02, {c: BR, n: 4})
        b.ring(0.2, 0.018, 3.0 * cos(m), 0.5, 3.0 * sin(m), {c: i % 2 ? PINK : TEAL, ry: m + PI / 2, n: 10, m: 3})
      }
    }
    for (const s of [-1, 1]) {
      const a = PI + (s * tau) / N
      b.lathe([[0.12, 0], [0.09, 0.3], [0.07, 1.7], [0.14, 1.9], [0.1, 2.0]], 3.02 * cos(a), 0, 3.02 * sin(a), {n: 7, c: [VIO, PINK]})
      b.ball(0.13, 3.02 * cos(a), 2.1, 3.02 * sin(a), {c: WARM, glow: true})
    }
    b.bar([[-2.9, 2.0, -0.85], [-2.95, 2.45, -0.4], [-2.95, 2.55, 0], [-2.95, 2.45, 0.4], [-2.9, 2.0, 0.85]], 0.05, {c: BR, n: 6})
    for (let i = 0; i < 9; i++) {
      const u = (i - 4) / 4
      b.ball(0.045, -3.02, 2.57 - 0.42 * u * u, u * 0.8, {c: PARTY[i % 6], glow: true, detail: 0})
    }
  })
}
const carouselTurn = b => {
  // mirrored core: tall panes, brass ribs, painted waves at the foot
  b.around(10, i => {
    b.slab(
      [[-0.2, 0.5], [0.2, 0.5], [0.2, 2.5], [0, 2.75], [-0.2, 2.5]],
      0.04,
      0,
      0,
      -0.62,
      {c: i % 2 ? ['#5a2a8e', '#b46bff'] : ['#1c6a8e', '#7fe8ff']},
    )
    b.bar([[0.2, 0.5, -0.62], [0.2, 2.62, -0.62]], 0.03, {c: BR, n: 5})
    b.slab([[-0.07, 1.35], [0, 1.6], [0.07, 1.35], [0, 1.1]], 0.03, 0, 0, -0.66, {c: i % 2 ? WARM : TEAL, glow: true})
    b.ball(0.05, 0.2, 2.7, -0.62, {c: WARM, glow: true, detail: 0})
  })
  b.cyl(0.55, 2.3, 0, 1.6, 0, {c: PLUM, n: 10})
  b.lathe([[0.62, 2.7], [1.1, 2.95], [1.95, 3.12], [2.32, 3.18]], 0, 0, 0, {n: 20, c: [VIO, PINK]})
  // rounding boards: ten oval medals between brass scrolls
  b.around(10, i => {
    b.box(1.4, 0.46, 0.07, 0, 3.4, -2.2, {c: [PINK2, PINK], bevel: 0.02})
    b.box(1.44, 0.05, 0.12, 0, 3.17, -2.22, {c: BR})
    b.box(1.44, 0.05, 0.12, 0, 3.64, -2.22, {c: BR})
    b.cyl(0.17, 0.04, 0, 3.4, -2.25, {c: PARTY[i % 6], n: 12, rx: PI / 2, s: [1.3, 1, 1]})
    b.slab(star(5, 0.12, 0.05), 0.03, 0, 3.4, -2.285, {c: WARM, glow: true})
    for (let k = 0; k < 5; k++) b.ball(0.034, -0.56 + k * 0.28, 3.64, -2.3, {c: k % 2 ? CREAM : TEAL, glow: true, detail: 0})
    b.bar(
      [[0.7, 3.2, -2.2], [0.8, 3.5, -2.32], [0.72, 3.75, -2.24]],
      t => 0.05 - 0.025 * t,
      {c: BR, n: 5},
    )
  })
  tent(b, 2.36, 3.66, 0.84, 20, PINK, CREAM, 0.0)
}
const toyboat = b => {
  // hangs from its own origin: two chains, a round-bellied boat, a striped sail, one small rider
  for (const [x, z] of [[0, -0.3], [0, 0.3]]) {
    b.bar([[x, 0, z * 0.5], [x, -1.75, z]], 0.012, {c: BR, n: 4})
    b.ball(0.03, x, -0.9, z * 0.75, {c: BR, detail: 0})
  }
  b.at(0, -2.2, 0, 0, () => {
    b.slab(
      [[-0.5, 0.3], [-0.42, 0.06], [-0.2, -0.08], [0.24, -0.08], [0.44, 0.06], [0.56, 0.36], [0.3, 0.26], [-0.3, 0.24]],
      0.44,
      0,
      0,
      0,
      {c: ['#1c6a8e', '#37b6d8'], ry: -PI / 2, bevel: 0.05},
    )
    b.bar(
      [[0, 0.36, -0.5], [0.25, 0.3, -0.26], [0.27, 0.28, 0.2], [0, 0.42, 0.56], [-0.27, 0.28, 0.2], [-0.25, 0.3, -0.26]],
      0.025,
      {c: BR, n: 5, closed: true},
    )
    b.box(0.3, 0.06, 0.2, 0, 0.2, 0.02, {c: PINK})
    b.ball(0.055, 0, 0.48, -0.56, {c: WARM, glow: true})
    b.ball(0.13, 0, 0.38, 0.02, {c: '#a46bff', s: [1, 1.15, 0.9]})
    b.ball(0.12, 0, 0.6, 0.0, {c: '#7fe08a'})
    for (const s of [-1, 1]) {
      b.ball(0.035, s * 0.05, 0.63, -0.1, {c: '#fff6dc', glow: true, detail: 0})
      b.bar([[s * 0.04, 0.7, 0], [s * 0.1, 0.82, 0]], 0.012, {c: '#7fe08a', n: 4})
      b.ball(0.024, s * 0.1, 0.83, 0, {c: PINK, detail: 0})
      b.bar([[s * 0.1, 0.44, 0], [s * 0.2, 0.5, -0.1], [s * 0.24, 0.62, -0.04]], 0.022, {c: '#7fe08a', n: 4})
    }
  })
}

function stalls(b) {
  // two counters back to back under one striped roof; prizes hang between them
  b.at(33.3, TOP, 21.35, 0, () => {
    const W = 5.2,
      D = 2.2
    for (const s of [-1, 1]) {
      b.at(0, 0, 0, s < 0 ? 0 : PI, () => {
        b.box(W, 0.82, 0.5, 0, 0.41, -0.85, {c: [PINK2, PINK], bevel: 0.03})
        b.box(W + 0.12, 0.08, 0.62, 0, 0.86, -0.86, {c: ['#7a4322', '#b0703a'], bevel: 0.03})
        for (let i = 0; i < 13; i++)
          b.box((W / 13) * 0.5, 0.66, 0.02, -W / 2 + (W / 13) * (i + 0.5), 0.42, -1.11, {c: i % 2 ? CREAM : PLUM})
        b.box(W, 0.05, 0.03, 0, 0.79, -1.12, {c: BR})
        b.box(W, 0.09, 0.06, 0, 0.045, -1.12, {c: '#1c0a2a'})
        b.box(W, 1.6, 0.05, 0, 1.7, 0.02, {c: [VIO, '#3a1766']})
        for (let i = 0; i < 9; i++) b.slab(star(5, 0.09, 0.04), 0.02, -2.3 + i * 0.575, 2.28 - (i % 2) * 0.18, -0.03, {c: WARM, glow: true})
        // plush prizes on a rail
        for (let i = 0; i < 8; i++) {
          const x = -2.2 + i * 0.63,
            c = PARTY[(i + (s > 0 ? 3 : 0)) % 6]
          b.ball(0.15, x, 2.42, -0.55, {c})
          for (const k of [-1, 1]) {
            b.ball(0.035, x + k * 0.05, 2.45, -0.68, {c: '#fff', detail: 0})
            b.bar([[x + k * 0.06, 2.54, -0.55], [x + k * 0.13, 2.68, -0.55]], 0.018, {c, n: 4})
            b.ball(0.03, x + k * 0.13, 2.69, -0.55, {c: BR, detail: 0})
          }
          b.bar([[x, 2.3, -0.55], [x, 2.16, -0.55]], 0.05, {c: mix(c, PLUM, 0.3), n: 5})
        }
      })
    }
    // south: bottles to ring
    for (let i = 0; i < 3; i++)
      for (let k = 0; k < 7; k++)
        b.lathe(
          [[0.06, 0], [0.065, 0.16], [0.025, 0.24], [0.025, 0.34], [0.035, 0.36]],
          -1.5 + k * 0.5,
          0.9 + i * 0.13,
          -0.5 + i * 0.17,
          {n: 7, c: [mix(PARTY[(i + k) % 6], PLUM, 0.25), PARTY[(i + k) % 6]]},
        )
    for (let i = 0; i < 3; i++) b.box(3.6, 0.13 * i + 0.02, 0.17, 0, 0.9 + 0.065 * i, -0.5 + i * 0.17, {c: '#3a1766'})
    for (const [x, y, z] of [[-0.5, 1.12, -0.5], [1.0, 1.38, -0.16], [-1.0, 1.2, -0.33]])
      b.ring(0.085, 0.014, x, y, z, {c: LIME, glow: true, rx: PI / 2 - 0.15, n: 12, m: 4})
    for (let i = 0; i < 5; i++) b.ring(0.1, 0.014, 2.05, 0.92 + i * 0.03, -0.78, {c: PARTY[i], rx: PI / 2, n: 12, m: 4})
    // north: three moons with open mouths, a basket of balls
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 1.35,
        c = ['#ffd23f', '#7fe8ff', '#ff8fb0'][i]
      b.cyl(0.42, 0.1, x, 1.62, 0.12, {c, n: 16, rx: PI / 2})
      b.ring(0.42, 0.04, x, 1.62, 0.18, {c: BR, n: 18, m: 5})
      b.cyl(0.19, 0.05, x, 1.5, 0.18, {c: '#1c0a2a', n: 12, rx: PI / 2})
      b.ring(0.19, 0.028, x, 1.5, 0.21, {c: LIME, glow: true, n: 14, m: 4})
      for (const s of [-1, 1]) b.ball(0.05, x + s * 0.16, 1.82, 0.2, {c: '#2a0f3d', detail: 0})
    }
    b.lathe([[0.18, 0.9], [0.26, 1.08], [0.24, 1.08], [0.15, 0.93]], 2.05, 0, 0.82, {n: 9, c: BR2})
    for (let i = 0; i < 9; i++)
      b.ball(0.07, 2.05 + (0.13 * cos(i * 2.4) * (i % 3)) / 2, 1.06 + 0.05 * (i % 2), 0.82 + (0.13 * sin(i * 2.4) * (i % 3)) / 2, {
        c: PARTY[i % 6],
        detail: 0,
      })
    // corner posts, ridge roof with a rolling edge
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        b.bar([[x * (W / 2 + 0.05), 0, z * 1.08], [x * (W / 2 + 0.05), 2.75, z * 1.08]], 0.055, {c: BR, n: 7})
        b.ball(0.1, x * (W / 2 + 0.05), 2.85, z * 1.08, {c: WARM, glow: true})
      }
    const n = 14,
      hw = W / 2 + 0.3
    for (let i = 0; i < n; i++) {
      const x = -hw + (2 * hw * (i + 0.5)) / n,
        w = (2 * hw) / n,
        c = i % 2 ? PINK : CREAM
      for (const s of [-1, 1]) {
        b.box(w, 0.05, 1.6, x, 3.14, s * 0.72, {c, rx: -s * 0.44})
        b.slab(
          [[-w / 2, 0.02], [w / 2, 0.02], [w / 2, -0.2], [w * 0.25, -0.3], [-w * 0.25, -0.3], [-w / 2, -0.2]],
          0.03,
          x,
          2.8,
          s * 1.44,
          {c: i % 2 ? PINK2 : '#f2c890'},
        )
      }
      b.ball(0.045, x, 2.46, -1.45, {c: i % 2 ? WARM : TEAL, glow: true, detail: 0})
      b.ball(0.045, x, 2.46, 1.45, {c: i % 2 ? WARM : TEAL, glow: true, detail: 0})
    }
    b.bar([[-hw, 3.48, 0], [hw, 3.48, 0]], 0.06, {c: BR, n: 6})
    for (const s of [-1, 1]) b.slab(star(6, 0.3, 0.13), 0.07, s * (hw - 0.02), 3.62, 0, {c: BR, ry: PI / 2})
  })
}

function sweetcart(b) {
  // the cart looks along its own -z, which a quarter turn sends east or west
  const on = (x, y, z, back) => {
    const a = -PI / 2,
      n = back ? [-sin(a), cos(a)] : [sin(a), -cos(a)]
    return facing([28.3 + x * cos(a) - z * sin(a), TOP + y, 31.5 + x * sin(a) + z * cos(a)], n)
  }
  const list = [{key: 'sweet-jar-label', w: 0.52, h: 0.52, on: on(0, 0.68, -0.455), round: true}]
  for (let i = 0; i < 6; i++) list.push({key: 'sweet-jar-label', w: 0.12, h: 0.12, on: on(-0.68 + i * 0.27, 1.2, -0.312), round: true})
  for (let i = 0; i < 5; i++)
    for (const back of [false, true])
      list.push({key: 'sweet-lolly', w: 0.25, h: 0.25, on: on(-0.6 + i * 0.3, 1.48, back ? 0.243 : 0.197, back), round: true})
  hangPrints('props1', 'Sugar Tide', list, {plan: true})
  b.at(28.3, TOP, 31.5, -PI / 2, () => {
    b.box(1.9, 0.72, 0.86, 0, 0.66, 0, {c: [TEAL, '#1f8f86'].reverse(), bevel: 0.06})
    b.box(2.02, 0.07, 1, 0, 1.05, 0, {c: CREAM, bevel: 0.025})
    for (let i = 0; i < 9; i++) b.box(0.1, 0.56, 0.02, -0.8 + i * 0.2, 0.66, -0.44, {c: i % 2 ? CREAM : PINK})
    for (const s of [-1, 1]) {
      b.ring(0.34, 0.045, s * 0.62, 0.36, -0.5, {c: BR, n: 16, m: 5})
      b.cyl(0.08, 0.08, s * 0.62, 0.36, -0.5, {c: PINK, n: 8, rx: PI / 2})
      for (let i = 0; i < 6; i++)
        b.bar([[s * 0.62, 0.36, -0.5], [s * 0.62 + 0.32 * cos((i * PI) / 3), 0.36 + 0.32 * sin((i * PI) / 3), -0.5]], 0.014, {c: BR, n: 4})
      b.bar([[s * 0.9, 1.05, 0], [s * 0.9, 2.2, 0]], 0.035, {c: BR, n: 6})
    }
    // jars of sweets
    for (let i = 0; i < 6; i++) {
      const x = -0.68 + i * 0.27,
        c = PARTY[i]
      b.lathe([[0.09, 0], [0.105, 0.04], [0.1, 0.2], [0.07, 0.24]], x, 1.09, -0.2, {n: 8, c: [c, sunlit(c, 0.4)]})
      b.cyl(0.075, 0.04, x, 1.35, -0.2, {c: BR, n: 8})
      b.ball(0.03, x, 1.39, -0.2, {c: PINK, detail: 0})
    }
    for (let i = 0; i < 5; i++) {
      const x = -0.6 + i * 0.3
      b.cyl(0.012, 0.34, x, 1.24, 0.22, {c: CREAM, n: 4})
      b.cyl(0.13, 0.04, x, 1.48, 0.22, {c: PARTY[(i * 2) % 6], n: 14, rx: PI / 2})
    }
    for (let i = 0; i < 8; i++) {
      const x = -1.05 + i * 0.3
      b.box(0.3, 0.04, 1.3, x, 2.27, 0, {c: i % 2 ? PINK : CREAM, rx: 0.12})
      b.slab([[-0.15, 0], [0.15, 0], [0.1, -0.18], [-0.1, -0.18]], 0.02, x, 2.18, -0.65, {c: i % 2 ? PINK2 : '#f2c890'})
      b.ball(0.035, x, 2.0, -0.62, {c: WARM, glow: true, detail: 0})
    }
    // balloons: round ones with horns, all tied to the push bar
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4,
        r = 0.18 + 0.2 * Math.sqrt(i),
        x = 1.05 + r * cos(a) * 0.75,
        z = 0.1 + r * sin(a) * 0.75,
        y = 3.15 + 0.34 * cos(i * 1.3) - 0.16 * Math.sqrt(i),
        c = PARTY[i % 6]
      b.ball(0.21, x, y, z, {c, s: [1, 1.15, 1]})
      b.bar([[x, y - 0.24, z], [1.02, 1.12, 0.05]], 0.006, {c: CREAM, n: 3, smooth: false})
      if (i % 2)
        for (const s of [-1, 1])
          b.bar([[x + s * 0.07, y + 0.2, z], [x + s * 0.15, y + 0.34, z]], 0.03, {c, n: 4})
    }
  })
}
// ---- games ------------------------------------------------------------------------------------------------------------
const MARQUEES = ['moon-moth', 'goo-rush', 'star-skiff', 'gear-loop', 'tide-hop', 'comet-toss']
const GAMES = [
  ['MOON MOTH', '#7a5cff'],
  ['GOO RUSH', '#49e06a'],
  ['STAR SKIFF', '#ff9a3d'],
  ['GEAR LOOP', '#ffd23f'],
  ['TIDE HOP', '#37c8ff'],
  ['COMET TOSS', '#ff5fa0'],
]
const ROW = {x0: 28.75, z: 26.65, n: 6, pitch: 1.13}

function cabinet(b, i) {
  const c = GAMES[i % 6][1],
    d = mix(c, PLUM, 0.62)
  const side = [
    [-0.42, 0],
    [0.42, 0],
    [0.42, 1.98],
    [-0.3, 2.06],
    [-0.36, 1.72],
    [-0.02, 1.62],
    [0.06, 1.16],
    [-0.34, 0.98],
    [-0.36, 0.72],
    [-0.42, 0.62],
  ]
  for (const s of [-1, 1]) {
    b.slab(side, 0.05, s * 0.4, 0, 0, {c: [d, c], ry: PI / 2})
    b.bar(
      [
        [s * 0.43, 0.72, -0.36],
        [s * 0.43, 0.98, -0.34],
        [s * 0.43, 1.16, 0.06],
        [s * 0.43, 1.62, -0.02],
        [s * 0.43, 1.72, -0.36],
        [s * 0.43, 2.06, -0.3],
      ],
      0.016,
      {c: sunlit(c, 0.55), glow: true, n: 4, smooth: false},
    )
  }
  b.box(0.76, 0.62, 0.74, 0, 0.31, 0.02, {c: ['#170a26', PLUM]})
  b.box(0.76, 1.3, 0.3, 0, 1.33, 0.24, {c: PLUM})
  b.box(0.7, 0.05, 0.42, 0, 1.0, -0.14, {c: '#241238', rx: 0.42})
  b.box(0.2, 0.2, 0.03, 0, 0.42, -0.36, {c: '#3b2a55'})
  for (const s of [-1, 1]) b.box(0.035, 0.06, 0.02, s * 0.05, 0.46, -0.385, {c: ORANGE, glow: true})
  b.bar([[-0.18, 1.02, -0.2], [-0.19, 1.14, -0.23]], 0.014, {c: '#c9c2dd', n: 5})
  b.ball(0.036, -0.19, 1.16, -0.235, {c: PINK})
  for (let k = 0; k < 4; k++)
    b.cyl(0.024, 0.02, 0.06 + (k % 2) * 0.08, 1.03 - (k > 1 ? 0.022 : 0), -0.18 - (k > 1 ? 0.07 : 0), {
      c: PARTY[k + 1],
      glow: true,
      n: 8,
      rx: 0.42,
    })
  b.box(0.72, 0.02, 0.7, 0, 0.012, -0.02, {c: shaded(c, 0.4)})
}

function atlas() {
  const cv = document.createElement('canvas')
  cv.width = 1536
  cv.height = 1024
  const g = cv.getContext('2d')
  GAMES.forEach(([, c], i) => {
    const x = (i % 3) * 512,
      y = (i > 2 ? 1 : 0) * 512
    g.save()
    g.translate(x, y)
    // screen, 512 x 384: a small picture of play, drawn in blocks
    g.translate(0, 128)
    g.fillStyle = '#0d0820'
    g.fillRect(0, 0, 512, 384)
    const B = 16,
      px = (a, b2, w, h, k) => {
        g.fillStyle = k
        g.fillRect(a * B, b2 * B, w * B, h * B)
      }
    for (let k = 0; k < 26; k++) px((k * 13 + i * 5) % 32, (k * 7 + i * 3) % 22, 0.4, 0.4, k % 3 ? '#6a5aa8' : '#ffe9b0')
    if (i === 0) {
      for (let k = 0; k < 5; k++) {
        px(4 + k * 5, 5 + (k % 2) * 3, 1, 2, '#c9b6ff')
        px(3 + k * 5, 4 + (k % 2) * 3, 1, 3, c)
        px(5 + k * 5, 4 + (k % 2) * 3, 1, 3, c)
      }
      px(14, 17, 4, 1.5, '#ffd23f')
      px(15.5, 15.5, 1, 2, '#ffd23f')
      px(15.8, 11, 0.5, 3, '#ff5fa0')
    }
    if (i === 1) {
      px(0, 19, 32, 5, c)
      px(0, 14, 9, 2, '#a4633a')
      px(13, 11, 8, 2, '#a4633a')
      px(24, 8, 8, 2, '#a4633a')
      px(4, 11, 3, 3, '#ff5fa0')
      px(4.5, 11.6, 0.7, 0.7, '#fff')
      px(16, 5, 2, 3, c)
      px(26, 3, 2, 5, c)
      px(16.5, 8, 1, 3, sunlit(c, 0.4))
    }
    if (i === 2) {
      for (let k = 0; k < 8; k++) px(k * 4.3, 20 - ((k * 5) % 7) * 0.8, 4.2, 6, '#5a3a8e')
      px(6, 9, 6, 2, c)
      px(9, 7.5, 2, 1.5, '#fff')
      px(4, 9.5, 2, 1, '#ffd23f')
      for (let k = 0; k < 3; k++) px(20 + k * 4, 5 + k * 4, 2.5, 2.5, '#7fe8ff')
      px(13, 9.8, 5, 0.5, '#ff5fa0')
    }
    if (i === 3) {
      for (let k = 0; k < 12; k++) {
        const a = (k * PI) / 6
        px(16 + 9 * cos(a) - 1, 12 + 9 * sin(a) - 1, 2, 2, k % 3 ? c : '#ff5fa0')
      }
      px(14.5, 10.5, 3, 3, '#fff6dc')
      px(15.6, 4, 0.8, 7, '#7fe8ff')
    }
    if (i === 4) {
      for (let k = 0; k < 5; k++) {
        px(0, 4 + k * 4, 32, 3, k % 2 ? '#1d5a9e' : '#174a86')
        px((k * 9) % 24, 4.6 + k * 4, 5, 1.8, c)
        px((k * 9 + 14) % 26, 4.6 + k * 4, 4, 1.8, '#ffd23f')
      }
      px(15, 20.4, 2, 2, '#49e06a')
    }
    if (i === 5) {
      for (let k = 0; k < 7; k++) px(3 + k * 3.4, 19 - Math.abs(k - 3) * -1.2 - 10 * Math.sin(k * 0.5), 1.4, 1.4, k === 6 ? '#fff' : c)
      px(24, 6, 5, 5, '#3a2a78')
      px(25, 7, 3, 3, '#ffd23f')
      px(2, 19, 3, 3, '#7fe8ff')
    }
    g.fillStyle = '#fff6dc'
    g.font = '700 26px monospace'
    g.textAlign = 'left'
    g.fillText('1UP ' + (4200 + i * 870), 14, 22)
    g.restore()
  })
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
const spots = () => {
  const out = []
  for (const s of [-1, 1])
    for (let i = 0; i < ROW.n; i++) out.push([ROW.x0 + i * ROW.pitch, ROW.z + s * 0.47, s < 0 ? 0 : PI, (i + (s > 0 ? 3 : 0)) % 6])
  return out
}

function games() {
  gatherStillModel('Pulse Arcade · cabinets', 'props1', b => {
    for (const [x, z, a, i] of spots()) b.at(x, TOP, z, a, () => cabinet(b, i))
    // a comet arch over the row: two hoops at the ends, five neon lines swept between them
    const x0 = ROW.x0 - 1.05,
      x1 = ROW.x0 + (ROW.n - 1) * ROW.pitch + 1.05,
      y = TOP
    for (const x of [x0, x1]) {
      b.chamfer(0.5, 0.4, 1.5, x, y + 0.2, ROW.z, {c: [PLUM, VIO], r: 0.05})
      b.bar(
        [
          [x, y + 0.4, ROW.z - 0.62],
          [x, y + 1.7, ROW.z - 0.78],
          [x, y + 2.6, ROW.z - 0.5],
          [x, y + 2.9, ROW.z],
          [x, y + 2.6, ROW.z + 0.5],
          [x, y + 1.7, ROW.z + 0.78],
          [x, y + 0.4, ROW.z + 0.62],
        ],
        0.085,
        {c: BR, n: 7, seg: 20},
      )
      b.slab(star(8, 0.42, 0.2), 0.1, x, y + 3.15, ROW.z, {c: BR, ry: PI / 2})
      b.ball(0.17, x, y + 3.15, ROW.z, {c: TEAL, glow: true, gem: true})
    }
    ;[
      [PINK, -0.62, 2.45],
      [ORANGE, -0.34, 2.76],
      ['#ffd23f', 0, 2.86],
      ['#3fd8a4', 0.34, 2.76],
      [SKY, 0.62, 2.45],
    ].forEach(([c, z, h], k) =>
      b.bar(
        [0, 0.2, 0.4, 0.6, 0.8, 1].map(u => [x0 + (x1 - x0) * u, y + h - 0.16 * sin(u * PI * 2 + k * 0.5), ROW.z + z]),
        0.028,
        {c, glow: true, n: 5, seg: 22},
      ),
    )
    b.box(x1 - x0, 0.03, 0.05, (x0 + x1) / 2, y + 2.14, ROW.z, {c: BR})
  })
  const signs = [],
    P = [],
    U = [],
    face = (x, z, a, w, h, y, v, tilt, i, v0, v1) => {
      const c = cos(tilt),
        s = sin(tilt),
        q = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([p, r]) => {
          const lx = p,
            ly = y + r * c,
            lz = v + r * s
          return [x + lx * cos(a) - lz * sin(a) * 1, ly, z + lx * sin(a) + lz * cos(a)]
        })
      const u0 = (i % 3) / 3,
        uu = [[1, v0], [0, v0], [0, v1], [1, v1]].map(([p, r]) => [u0 + (1 - p) * (1 / 3), 1 - ((i > 2 ? 0.5 : 0) + r * 0.5)])
      for (const k of [0, 1, 2, 0, 2, 3]) {
        const [X, Y, Z] = q[k]
        P.push(X, TOP + Y, -Z)
        U.push(...uu[k])
      }
    }
  for (const [x, z, a, i] of spots()) {
    const n = [sin(a), -cos(a)]
    signs.push({key: 'game-' + MARQUEES[i], w: 0.74, h: 0.244, on: facing([x + 0.35 * n[0], TOP + 1.9, z + 0.35 * n[1]], n, 0.1)})
    face(x, z, a, 0.68, 0.46, 1.4, 0.0, 0.17, i, 0.995, 0.255)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2))
  const m = new T.Mesh(g, new T.MeshBasicMaterial({map: atlas(), side: T.DoubleSide}))
  m.name = 'Pulse Arcade · screens'
  hangPrints('props1', 'Pulse Arcade', signs, {plan: true, lit: true})
  m.userData.plan = true
  ctx.group('props1').add(m)
}
const HOUSE = {x: 31.4, z: 39.1, rows: [[3.75, 0.35, 1.14], [5.0, 0.3, 1.12]]}

function house(b) {
  // two rows of curved benches with an aisle down the middle, places for wheelchairs at the inner ends, inlaid footlight arc
  for (const [r, a0, a1] of HOUSE.rows)
    for (const s of [-1, 1]) {
      const n = 5,
        at = i => -PI / 2 + s * (a0 * 0.62 + ((a1 - a0 * 0.62) * i) / n)
      for (let i = 0; i < n; i++) {
        const a = (at(i) + at(i + 1)) / 2,
          L = r * Math.abs(at(1) - at(0)) * 0.985,
          x = HOUSE.x + r * cos(a),
          z = HOUSE.z + r * sin(a)
        b.at(x, TOP, z, PI / 2 + a, () => {
          // back of the bench is away from the stage
          b.chamfer(L, 0.1, 0.46, 0, 0.43, 0, {c: ['#8a2560', PINK], r: 0.035})
          b.box(L * 0.9, 0.36, 0.3, 0, 0.2, 0.02, {c: [PLUM, VIO]})
          b.box(L * 0.96, 0.05, 0.34, 0, 0.03, 0.02, {c: BR})
          b.chamfer(L, 0.36, 0.09, 0, 0.72, 0.0 - 0.24, {c: ['#a03078', PINK], r: 0.03})
          b.box(L, 0.04, 0.12, 0, 0.92, -0.24, {c: BR, bevel: 0.015})
          for (let k = 0; k < 3; k++) b.ball(0.03, (k - 1) * L * 0.3, 0.74, -0.295, {c: BR, detail: 0})
        })
      }
      for (const i of [0, n]) {
        const a = at(i)
        b.lathe([[0.09, 0], [0.06, 0.1], [0.05, 0.8], [0.1, 0.9]], HOUSE.x + r * cos(a), TOP, HOUSE.z + r * sin(a), {n: 7, c: [BR2, BR]})
        b.ball(0.1, HOUSE.x + r * cos(a), TOP + 1.0, HOUSE.z + r * sin(a), {c: WARM, glow: true})
      }
    }
  for (let i = 0; i <= 26; i++) {
    const a = -PI / 2 + (i / 26 - 0.5) * 2.2
    b.box(0.16, 0.012, 0.05, HOUSE.x + 2.55 * cos(a), TOP + 0.008, HOUSE.z + 2.55 * sin(a), {
      c: i % 2 ? TEAL : WARM,
      glow: true,
      ry: a + PI / 2,
    })
  }
}

function tables(b) {
  // each table is a drum on a brass leg with its own shaded lamp; stools are small drums
  for (const [x, z, k] of [[38.2, 33.2, 1], [36.6, 31.0, 2]]) {
    b.lathe([[0.32, 0], [0.3, 0.05], [0.07, 0.14], [0.06, 0.86], [0.16, 0.95]], x, TOP, z, {n: 9, c: [BR2, BR]})
    b.cyl(0.44, 0.2, x, TOP + 1.0, z, {c: [PINK2, PARTY[k * 2]], n: 14})
    b.ring(0.445, 0.03, x, TOP + 1.1, z, {c: BR, rx: PI / 2, n: 18, m: 5})
    b.cyl(0.43, 0.02, x, TOP + 1.11, z, {c: CREAM, n: 14})
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10
      b.bar(
        [[x + 0.45 * cos(a), TOP + 0.92, z + 0.45 * sin(a)], [x + 0.45 * cos(a + 0.31), TOP + 1.08, z + 0.45 * sin(a + 0.31)]],
        0.01,
        {c: CREAM, n: 3},
      )
    }
    b.cyl(0.015, 0.34, x, TOP + 1.28, z, {c: BR, n: 5})
    b.lathe([[0.17, 0], [0.1, 0.15], [0.03, 0.19]], x, TOP + 1.4, z, {n: 8, c: [PARTY[k * 2 + 1], CREAM]})
    b.ball(0.07, x, TOP + 1.4, z, {c: WARM, glow: true})
    b.lathe([[0.045, 0], [0.055, 0.13], [0.04, 0.13]], x + 0.24, TOP + 1.12, z - 0.12, {n: 7, c: TEAL})
    b.lathe([[0.045, 0], [0.055, 0.13], [0.04, 0.13]], x - 0.2, TOP + 1.12, z + 0.16, {n: 7, c: ORANGE})
    for (let i = 0; i < 3; i++) {
      const a = 0.5 + (i * tau) / 3 + k,
        X = x + 0.86 * cos(a),
        Z = z + 0.86 * sin(a)
      b.lathe([[0.2, 0], [0.18, 0.04], [0.05, 0.1], [0.05, 0.6]], X, TOP, Z, {n: 8, c: [BR2, BR]})
      b.cyl(0.19, 0.12, X, TOP + 0.68, Z, {c: PARTY[(i + k) % 6], n: 10})
    }
  }
}

// House lights: they go down from the back of the land towards the stage when a show starts, and come up again after it.
// Everything within reach of the stage stays lit. If the crew has the land's lights off, nothing here touches them.
function houseLights() {
  const {x, z} = HOUSE,
    stage = (a, c) => Math.hypot(a - x, c - (z + 2.8)) < 4.4 || (a > 26 && a < 35.4 && c > 43),
    house = (a, c) => !stage(a, c)
  let down = false
  every(() => {
    const h = hourActSeconds(x, z, 17),
      on = h >= 0 && h < 15.5
    if (on && !down && powerAt('1', x, z - 7) > 0.97) {
      down = true
      setPower('midway1', 0.2, {from: [x, z - 14], speed: 9, only: house})
    } else if (!on && down) {
      down = false
      if (powerAt('1', x, z - 7) > 0.12) setPower('midway1', 1, {from: [x, z], speed: 7})
    }
  })
}

export function buildShowground() {
  setLandMetal('midway')
  houseLights()
  gatherStillModel('Showground · islands', 'props1', b => {
    carouselStill(b)
    stalls(b)
    sweetcart(b)
    house(b)
    tables(b)
  })
  const [X, Z] = CAROUSEL,
    w = t => t * 0.42
  gatherMovingModel('Carousel · crown', 'props1', [X, TOP, Z], carouselTurn, (o, t) => (o.rotation.y = w(t) + hourActTurn(X, Z, 1, 14)))
  addInstancedModel('Carousel · boats', 'props1', 10, toyboat, (i, t) => {
    const a = w(t) + (i * tau) / 10 + hourActTurn(X, Z, 1, 14),
      k = 0.2 + 0.025 * sin(t * 1.3 + i) + 0.3 * hourActStrength(X, Z, 14)
    return [X + 1.98 * cos(a), TOP + 3.12, Z + 1.98 * sin(a), a, k]
  })
  // thirty lamps under the tent: steady most of the time, chasing each other on the hour
  gatherMovingCopies(
    'Carousel · lamp chase',
    'props1',
    30,
    b => b.ball(0.055, 0, 0, 0, {c: CREAM, glow: true, detail: 0}),
    (o, t, i) => {
      const a = (i * tau) / 30,
        k = hourActStrength(X, Z, 14)
      o.position.set(X + 2.37 * cos(a), TOP + 3.12, -Z - 2.37 * sin(a))
      o.scale.setScalar(1 + k * 2.2 * Math.max(0, sin(t * 9 - (i * tau) / 5)) - k * 0.4)
    },
  )
  games()
  // twice a minute a comet runs the length of the arcade and back
  const x0 = ROW.x0 - 1,
    x1 = ROW.x0 + (ROW.n - 1) * ROW.pitch + 1
  gatherMovingModel(
    'Pulse Arcade · comet',
    'props1',
    [x0, TOP + 3.05, ROW.z],
    b => {
      b.slab(star(5, 0.2, 0.09), 0.07, 0, 0, 0, {c: '#fff6c0', glow: true})
      for (let k = 0; k < 4; k++)
        b.ball(0.07 - 0.014 * k, -0.24 - 0.17 * k, 0, 0, {c: [WARM, ORANGE, PINK, '#a46bff'][k], glow: true, detail: 0})
    },
    (o, t) => {
      const h = hourActSeconds(32, 26.6, 12),
        u = h >= 0 ? h % 4 : (t + 20) % 30,
        k = u < 4 ? u / 4 : 0,
        q = k < 0.5 ? k * 2 : 2 - k * 2
      o.position.set(x0 + (x1 - x0) * q, TOP + 3.05 + 0.5 * sin(q * PI), -ROW.z)
      o.rotation.y = k < 0.5 ? 0 : PI
      o.visible = u < 4
    },
  )
}
