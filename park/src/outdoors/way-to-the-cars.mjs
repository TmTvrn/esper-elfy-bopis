// Outside the south front: the paved way from the pay doors to the cars, its crossing over the fire lane, and real water in the
// channel that runs in through the entrance arches. Everything on the fire lane is flush: nothing to drive round.
import * as T from 'three'
import {mix, PI} from '../core/prop-kit.mjs'
import {starPlate} from '../core/star-plate.mjs'
import {ribbon} from '../render/water.mjs'
import {addStillModel} from '../core/place-model.mjs'
const X = -17.25,
  W = 3

function way(b) {
  // Crossing, z -9 to -.4: cream steps between brass lines, a star in every third.
  for (const s of [-1, 1]) b.box(0.1, 0.012, 8.6, X + s * (W / 2 + 0.1), 0.03, -4.7, {c: '#f0bd55'})
  for (let i = 0; i < 8; i++) {
    const z = -8.45 + i * 1.07
    b.box(W - 0.2, 0.012, 0.56, X, 0.028, z, {c: i % 2 ? '#fff2d4' : '#8ff5d8'})
    if (i % 3 === 1) starPlate(b, 0.24, X, 0.036, z, {c: '#157a80', rx: -PI / 2, d: 0.006})
  }
  // Path, z -21 to -9: large slabs in two purples with a kerb each side.
  b.box(W, 0.05, 12, X, 0.03, -15, {c: '#3d2f5c'})
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 2; j++) {
      const w = (j + i) % 2 ? 1.72 : 1.16,
        u = (j + i) % 2 === (j ? 0 : 1) ? 0 : 0
      const left = i % 2 ? 1.72 : 1.16,
        x = j ? X - W / 2 + left + (W - left) / 2 : X - W / 2 + left / 2
      b.box((j ? W - left : left) - 0.05, 0.03, 1.14, x, 0.062, -20.4 + i * 1.2, {
        c: mix('#6d5597', '#8a6fb5', ((i * 7 + j * 3) % 5) / 5),
        bevel: 0.008,
      })
    }
  for (const s of [-1, 1]) {
    b.box(0.16, 0.14, 12, X + s * (W / 2 + 0.08), 0.07, -15, {c: ['#94642a', '#f0bd55'], bevel: 0.02})
    for (let i = 0; i < 8; i++) b.ball(0.05, X + s * (W / 2 + 0.08), 0.15, -20.4 + i * 1.55, {c: '#ffe39a', glow: true, s: [1, 0.5, 1]})
  }
  // Bed for the cart shelter.
  b.box(2.86, 0.05, 5.4, -20.5, 0.03, -18.2, {c: '#2f2350'})
}

export function buildWayToCars() {
  addStillModel('Road front · way to the cars', 'props0', way)
  // The channel keeps its carved kerbs; the painted band under it is covered by moving water.
  const route = new T.CatmullRomCurve3(
    [[0, 28], [-3, 19], [-3, 12], [-3, 1], [-3, -14], [-2, -26], [10, -34], [21, -40]].map(([x, z]) => new T.Vector3(x, 0, z)),
  )
  const path = [],
    y = []
  for (let i = 0; i <= 56; i++) {
    const p = route.getPoint((3 + (4 * i) / 56) / 7)
    path.push([p.x, p.z])
    y.push(0.026 + Math.min(0.044, Math.max(0, (p.x - 7.5) * 0.022)))
  }
  ribbon({level: '0', path: path.reverse(), y: y.reverse(), w: 0.88, speed: 0.9, tone: 'tide', foam: 0.2})
}
