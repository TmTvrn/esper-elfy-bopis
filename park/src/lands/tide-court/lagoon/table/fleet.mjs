// Which boats there are, where they float, their colors and the ripples around them. How one boat is made is in boats.mjs.
import {tube, TAU, PI} from '../../../../style/pbr/kit.mjs'
import {WATER, LOOK, put} from './shapes.mjs'
import {boat} from './boats.mjs'

/** An oval ripple lying on water or floor. */
export function ripple(s, x, y, z, rx, rz, turn = 0, thick = 0.006) {
  const pts = Array.from({length: 28}, (_, i) => [rx * Math.cos((i / 28) * TAU), 0, rz * Math.sin((i / 28) * TAU)])
  put(s, 'foam', tube(pts, thick, {n: 4, closed: true, steps: 40}), {at: [x, y, z], turn: [0, turn, 0], size: [1, 0.35, 1]})
}

/** A ripple broken into arcs. */
function arcs(s, x, y, z, rx, rz, turn, thick, list) {
  for (const [from, to] of list) {
    const pts = Array.from({length: 9}, (_, i) => {
      const a = (from + ((to - from) * i) / 8) * TAU
      return [rx * Math.cos(a), 0, rz * Math.sin(a)]
    })
    put(s, 'foam', tube(pts, t => thick * (0.35 + 0.65 * Math.sin(PI * t)), {n: 4}), {at: [x, y, z], turn: [0, turn, 0], size: [1, 0.35, 1]})
  }
}

export const BOATS = [
  // name, middle, yaw, how fast it bobs
  {name: 'blue', at: [-0.69, WATER - 0.022, -3.57], yaw: -0.14, beat: 1.7},
  {name: 'red', at: [-0.38, WATER - 0.03, -3.9], yaw: -0.2, beat: 1.25},
  {name: 'cream', at: [1.33, WATER - 0.026, -3.59], yaw: PI + 0.56, beat: 1.45},
]
const hullWood = (a, b) => ['wood', {a, b, c: a, along: 'x', wear: 0.3, rough: 0.34, coat: 0.6}]
const sailCloth = (a, b = a) => ['cloth', {a, b, c: '#fff3dc', k: [220, 0.3], wear: 0, side: 'both'}]

export function boats(s) {
  const cream = sailCloth('#f2ddb4', '#cbb082')
  const plans = {
    blue: {
      L: 0.33, tall: 0.385,
      cols: {wood: hullWood('#f0782a', '#c04e18'), pale: cream, blue: sailCloth('#3f78d4', '#264f98'), bead: LOOK.glaze},
      big: {reach: 0.42, high: 1, bands: ['blue', 'pale', 'blue', 'pale', 'blue']},
      small: {reach: -0.34, high: 0.86, color: 'pale'},
      mark: {name: 'wave', color: 'blue'},
      markOn: 'small',
    },
    red: {
      L: 0.54, tall: 0.68,
      cols: {wood: hullWood('#f2a628', '#c87a14'), pale: sailCloth('#efcfa4', '#c9a67a'), red: sailCloth('#d3262c', '#8e181e'), bead: LOOK.glaze},
      big: {reach: 0.46, high: 1, color: 'red'},
      small: {reach: -0.4, high: 0.92, color: 'pale'},
      mark: {name: 'drop', color: 'pale'},
    },
    cream: {
      L: 0.43, tall: 0.59,
      cols: {wood: hullWood('#ea7024', '#b84816'), pale: cream, bead: LOOK.glaze},
      big: {reach: -0.46, high: 1, color: 'pale'},
      small: {reach: 0.41, high: 0.9, color: 'pale'},
      mark: {name: 'spiral', color: 'wood'},
    },
  }
  // the cream boat is turned about, so its sails are planned mirrored
  plans.cream.big.reach *= -1
  plans.cream.small.reach *= -1
  for (const b of BOATS) {
    s.part(b.name, b.at)
    const p = plans[b.name]
    boat(s, {...p, into: b.name, yaw: b.yaw})
    arcs(s, b.at[0], WATER + 0.003, b.at[2], p.L * 0.6, p.L * 0.29, b.yaw, 0.019, [[0.03, 0.27], [0.32, 0.49], [0.55, 0.8], [0.85, 0.97]])
    ripple(s, b.at[0] + 0.01, WATER + 0.002, b.at[2], p.L * 0.82, p.L * 0.42, b.yaw, 0.012)
  }
  // the little one on the floor stays still — bright red enamel hull & bright cream petals to read cleanly in the shade
  boat(s, {
    L: 0.28, tall: 0.34, H: 0.072, at: [0.05, -0.012, -3.05], yaw: 0.12,
    cols: {
      wood: ['enamel', {a: '#ff4a32', c: '#e02c1c', wear: 0.1}],
      pale: ['cloth', {a: '#fffaf0', b: '#f0dcb8', k: [220, 0.3], wear: 0, side: 'both'}],
      mast: LOOK.bamboo,
      bead: LOOK.glaze,
      waterline: LOOK.rock,
    },
    big: {reach: 0.4, high: 1, color: 'pale'},
    small: {reach: -0.33, high: 0.82, color: 'pale'},
  })
  for (const [r, t] of [[0.18, 0.005], [0.25, 0.0035]]) ripple(s, 0.05, 0.003, -3.05, r, r * 0.45, 0.12, t)
  for (const [x, z, rx] of [[-0.81, -3.04, 0.19], [-0.45, -3.05, 0.17]]) ripple(s, x, 0.002, z, rx, rx * 0.6, 0, 0.0025)
}
