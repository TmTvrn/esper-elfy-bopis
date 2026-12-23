// Freight Basin: buoys, the pod skiffs and their pilots.
import {
  WY,
  put,
  CREAM,
  beam,
  CORAL,
  AMB,
  MINT,
  SUN,
  fire,
  polar,
  BLUE,
  GOLD,
  turn,
  INK,
  BRONZE,
  PLUM,
  mesh,
  TIM,
  tint,
  box,
  jewel,
  TEAL,
  band,
  sculptTube,
  cleat,
} from './freight-basin-kit.mjs'
import {cos, sin} from '../core/scene-context.mjs'
import * as T from 'three'
import {wake} from './freight-basin-water.mjs'
import {tau} from '../core/math.mjs'

// ---------------------------------------------------------------- buoys, skiffs, office
export function buoy(x, z, col, y = WY) {
  put('round', x, y + 0.1, z, 0.72, 0.55, 0.72, col)
  put('band', x, y + 0.15, z, 0.76, 0.76, 1.3, CREAM, Math.PI / 2)
  beam([x, y + 0.4, z], [x, y + 2.1, z], 0.06, '#3b3358')
  put('seed', x, y + 2.28, z, 0.22, 0.28, 0.22, col === CORAL ? AMB : MINT, 0, 0, 0, true)
  put('dome', x, y + 2.45, z, 0.34, 0.16, 0.34, col)
  beam([x, y - 0.2, z], [x, y - 1.3, z], 0.025, '#2b3550')
  put('band', x, y + 0.01, z, 1.4, 1.4, 0.5, '#f4fff9', Math.PI / 2)
}

// Three drops flanked by short swept wings, in the local plane of the fitting.
export function badge(at, u, h, v, s, colour = SUN) {
  const p = (a, b) => at(u, h + b * s, v + a * s)
  for (const i of [-1, 1]) {
    fire([p(i * 0.15, 0.21), p(i, 0.35), p(i * 0.78, 0.09), p(i * 0.26, 0.04)], colour)
    fire([p(i * 0.24, 0), p(i * 0.69, 0.01), p(i * 0.46, -0.17), p(i * 0.18, -0.13)], colour)
  }
  for (const [x, y] of [[0, 0.11], [-0.13, -0.29], [0.13, -0.29]])
    fire([p(x, y + 0.21), p(x + 0.105, y), p(x, y - 0.17), p(x - 0.11, y)], colour)
}

function pilot(x, z) {
  const y = 0.24
  // Quib's six stubby arms/legs, riveted brass dome collar, ballast bottles & lavender diamond head.
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6
    const reach = i === 0 || i === 5 ? 0.52 : 0.47,
      lift = i === 0 || i === 5 ? 0.11 : 0.045
    const next = polar(x, y + lift, z, a, reach)
    beam(polar(x, y + 0.2, z, a, 0.2), next, 0.072, '#e396ee')
    put('round', ...next, 0.068, 0.062, 0.068, '#f2b5fa')
  }
  for (const v of [-0.15, 0.15]) {
    put('stone', x - 0.35, y + 0.34, z + v, 0.13, 0.24, 0.12, BLUE)
    put('post', x - 0.35, y + 0.54, z + v, 0.055, 0.07, 0.055, GOLD)
  }
  turn(x, y, z, [[0.09, 0, INK], [0.13, 0.43, BRONZE], [0.22, 0.48, GOLD], [0.28, 0.41, SUN], [0.29, 0, BRONZE]], 12)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    put('round', ...polar(x, y + 0.245, z, a, 0.455), 0.032, 0.032, 0.032, SUN)
  }
  put('post', x, y + 0.35, z, 0.068, 0.2, 0.068, PLUM)
  turn(
    x,
    y,
    z,
    [
      [0.36, 0, PLUM],
      [0.45, 0.19, '#9e63d4'],
      [0.7, 0.32, '#cf84e3'],
      [0.92, 0.28, '#ef9ef8'],
      [1.19, 0.11, '#ffc6fc'],
      [1.23, 0, '#ffe5fb'],
    ],
    10,
  )
  for (const s of [-1, 1]) {
    put('stone', x - 0.04, y + 1.12, z + s * 0.17, 0.098, 0.108, 0.088, '#e29cff')
    const a = 0.16 + s * 0.74
    put('round', ...polar(x, y + 0.734, z, a, 0.304), 0.084, 0.118, 0.096, '#110c26', 0, a)
    put('stone', ...polar(x, y + 0.782, z, a, 0.38), 0.038, 0.044, 0.04, '#ffffff', 0, 0, 0, true)
    put('stone', ...polar(x, y + 0.695, z, a + 0.08 * s, 0.37), 0.019, 0.02, 0.019, '#d4f7ff', 0, 0, 0, true)
    put('stone', ...polar(x, y + 0.61, z, a + 0.12 * s, 0.31), 0.042, 0.024, 0.03, '#ff9ac2')
  }
  const glass = new T.MeshBasicMaterial({color: '#a4e2ff', transparent: true, opacity: 0.18, depthWrite: false})
  const r = 0.67,
    cy = y + 0.78
  mesh(new T.SphereGeometry(r, 18, 11, 0, tau, 0, 2.49), glass, x, cy, z)
  // Crisp curved specular highlights along the glossy bubble helmet, clear of Quib's eyes.
  for (const [a, b, w, t] of [
    [-1.54, -0.56, 0.065, 0.74],
    [-1.2, -0.71, 0.032, 0.88],
    [0.54, 1.45, 0.028, 1.38],
    [-1.68, -1.52, 0.19, 1.83],
  ]) {
    const f = (az, el) => polar(x, cy + (r + 0.006) * cos(el), z, az, (r + 0.006) * sin(el))
    for (let i = 0; i < 6; i++) {
      const lo = a + ((b - a) * i) / 6,
        hi = a + ((b - a) * (i + 1)) / 6
      fire([f(lo, t - w), f(hi, t - w), f(hi, t + w), f(lo, t + w)], i < 3 ? '#ffffff' : '#b8f0ff')
    }
  }
}

export function skiff(x, z, rot, col = MINT) {
  const c = cos(rot),
    s = sin(rot),
    quib = col === '#9a8bd0'
  const at = (u, h, v = 0) => [x + c * u - s * v, WY + h, z + s * u + c * v]
  // Raked transom, planing chine with aqua water-bounce, turned-up stem, ivory fender & planked timber deck.
  const hull = [[-1.98, 0.19, 0.23], [-1.63, 0.63, 0.13], [-0.95, 0.83, 0.06], [0.8, 0.79, 0.025], [1.55, 0.54, 0.105], [2.1, 0, 0.26]]
  const course = [
    [-0.35, 0.51, '#1e4268'],
    [0.08, 0.97, quib ? '#583d96' : BLUE],
    [0.49, 1, quib ? '#9474d1' : col],
    [0.535, 1.06, GOLD],
    [0.68, 1.03, '#fff6d8'],
    [0.71, 0.82, '#fffbe6'],
    [0.64, 0.79, TIM[0]],
  ]
  for (let i = 1; i < hull.length; i++) {
    const pt = (k, j, dir) => {
      const [u, w, h] = hull[k],
        [v, f] = course[j]
      return at(u, v + h, dir * f * w)
    }
    for (let j = 1; j < course.length; j++)
      for (const dir of [-1, 1]) {
        const a = course[j - 1][2],
          b = course[j][2]
        tint([pt(i - 1, j - 1, dir), pt(i, j - 1, dir), pt(i, j, dir), pt(i - 1, j, dir)], [a, a, b, b])
      }
    const deck = [pt(i - 1, 6, -1), pt(i, 6, -1), pt(i - 1, 6, 1)]
    if (i < hull.length - 1) deck.splice(2, 0, pt(i, 6, 1))
    tint(deck, i % 2 ? TIM[2] : TIM[1])
    if (i === 1) for (let j = 1; j < course.length; j++) tint([pt(0, j - 1, -1), pt(0, j - 1, 1), pt(0, j, 1), pt(0, j, -1)], course[j][2])
  }
  for (const u of [-0.95, -0.44, 0.04, 0.52]) box(...at(u, 0.723), 0.45, 0.05, 1.17, TIM[2], 0, rot)
  for (const u of [-1.14, 0.73]) box(...at(u, 0.791), 0.22, 0.09, 1.14, TIM[3], 0, rot)
  wake(x, z, 2.19, 0.89, rot, quib)
  const mast = quib ? 1.39 : 0.84
  beam(at(mast, 0.67), at(mast, 2.54), 0.038, BRONZE)
  turn(...at(mast, 0.74), [[0, 0.1, INK], [0.05, 0.09, GOLD], [0.09, 0.055, BRONZE]], 7)
  // Two-panel fluttering triangular pennant with crisp cream winged-droplet emblem.
  const fColA = quib ? '#ef3545' : PLUM,
    fColB = quib ? '#c42138' : '#3d2458'
  const flag = (u, h) => at(u, h, 0.045 * sin((mast - u) * 4.2))
  tint([flag(mast, 2.42), flag(mast - 0.52, 2.24), flag(mast - 0.52, 1.92), flag(mast, 1.76)], [fColA, fColB, fColB, fColA])
  tint([flag(mast - 0.52, 2.24), flag(mast - 1.08, 2.08), flag(mast - 0.52, 1.92)], [fColB, fColA, fColB])
  const flagPlane = (d, h, u) => at(u, h, 0.045 * sin((mast - u) * 4.2) + d)
  badge(flagPlane, -0.034, 2.085, mast - 0.34, 0.235, CREAM)
  badge(flagPlane, 0.034, 2.085, mast - 0.34, 0.235, CREAM)
  jewel(...at(mast, 2.6), 0.108, 0.135, GOLD)
  beam(at(1.65, 0.64), at(1.9, 1.02), 0.048, BRONZE)
  jewel(...at(1.9, 1.08), 0.118, 0.13, SUN)
  if (quib) {
    const [px, , pz] = at(-0.51, 0)
    pilot(px, pz)
    // Miniature brass helm wheel & compass binnacle right in front of Quib.
    beam(at(0.02, 0.74, 0), at(-0.08, 1.12, 0), 0.042, BRONZE)
    turn(...at(-0.08, 1.1, 0), [[0, 0.1, BRONZE], [0.04, 0.12, GOLD], [0.08, 0.07, TEAL]], 8)
    band(...at(-0.14, 1.14, 0), 0.18, 0.024, GOLD, true, rot + Math.PI / 2)
    // Chunky brass-and-plum bow capstan with wound golden mooring rope turns.
    turn(
      ...at(0.68, 0.8, -0.2),
      [[0, 0.195, INK], [0.09, 0.215, GOLD], [0.12, 0.165, PLUM], [0.35, 0.165, INK], [0.39, 0.225, GOLD], [0.43, 0, SUN]],
      9,
    )
    for (let w = 0; w < 3; w++) {
      const cp = []
      for (let j = 0; j <= 10; j++) {
        const a = (j * tau) / 10
        cp.push(at(0.68 + 0.185 * cos(a), 0.94 + w * 0.055, -0.2 + 0.185 * sin(a)))
      }
      sculptTube(cp, 0.024, '#ffcf59', 4, true)
    }
    // Fore & aft brass horn cleats on the gunwale.
    cleat(...at(1.18, 0.72, -0.5), rot)
    cleat(...at(-1.12, 0.72, 0.56), rot)
    // Stern teal stowage crate, stowed luminous aqua float & brass stern lantern.
    box(...at(-1.48, 0.935), 0.46, 0.29, 0.53, TEAL, 0, rot)
    box(...at(-1.48, 0.945), 0.13, 0.31, 0.55, GOLD, 0, rot)
    put('round', ...at(-1.42, 0.88, -0.42), 0.16, 0.15, 0.16, MINT)
    band(...at(-1.42, 0.88, -0.42), 0.17, 0.022, CORAL, true, rot)
    beam(at(0.17, 0.73, 0.07), at(0.11, 1.17, 0.06), 0.045, BRONZE)
    put('round', ...at(0.11, 1.2, 0.06), 0.09, 0.09, 0.09, CORAL)
    const side = (d, h, u) => at(u, h, -d)
    badge(side, 0.848, 0.354, -0.08, 0.305)
    // Braided golden mooring line arcing smoothly from Quib's bow cleat to the quay bollard at 84.5.
    sculptTube(
      [at(1.2, 0.82, -0.52), [-117.1, -0.3, 84.6], [-115.45, -0.16, 84.55], [-114.32, 0.34, 84.5]],
      0.04,
      (t, k, ny) => ((Math.floor(t * 22) + k) % 2 ? (ny > 0 ? '#ffdd78' : '#be742c') : ny > 0 ? '#ffb842' : '#9a5820'),
      5,
      true,
    )
  } else {
    box(...at(-0.41, 0.95), 0.73, 0.4, 0.89, PLUM, 0, rot)
    box(...at(-0.41, 1.18), 0.76, 0.13, 0.94, GOLD, 0, rot)
    for (const t of [-0.42, -0.23, -0.04, 0.15]) box(...at(t, 1.27), 0.07, 0.06, 0.72, INK, 0, rot)
  }
}
