// What comes out of things when they go over, by family: leaves, capsules, crumpled paper. A line is
// [shape, how many, colors, size in meters, how high up it starts, and what is special about it].
import * as T from 'three'
import {solid} from '../../core/prop-kit.mjs'

const CANDY = ['#ff8f6b', '#ffd94a', '#7fe3d2', '#b78bff', '#ff9ec4'],
  LEAF = ['#5fae6a', '#8fce6d', '#3f8a63'],
  SOIL = ['#6b4a3a', '#7d5a45'],
  PAPER = ['#fff8e8', '#e8f3f1', '#ffe9b8'],
  SUGAR = ['#d8fbff', '#bdeff2'],
  SPARK = ['#ffd94a', '#fff3c4']

export const SPILLS = {
  tree: ['leaf', 22, LEAF, 0.11, 0.8, {drag: 2.6, lift: 0.28}],
  planter: ['clod', 14, [...SOIL, ...LEAF], 0.07, 0.6],
  shrub: ['leaf', 12, LEAF, 0.09, 0.6, {drag: 2.6, lift: 0.28}],
  seedling: ['clod', 7, SOIL, 0.05, 0.5],
  bin: ['wad', 14, PAPER, 0.08, 0.8],
  bin1: ['wad', 8, PAPER, 0.075, 0.8],
  binbag: ['wad', 7, PAPER, 0.08, 0.6],
  map: ['sheet', 12, [...PAPER, '#7fe3d2'], 0.16, 0.6, {drag: 2.2, lift: 0.3}],
  noticeboard: ['sheet', 12, PAPER, 0.15, 0.7, {drag: 2.2, lift: 0.3}],
  desk: ['sheet', 10, PAPER, 0.16, 0.8, {drag: 2.2, lift: 0.3}],
  ticket: ['sheet', 24, CANDY, 0.07, 0.7, {drag: 2, lift: 0.35}],
  stamp: ['sheet', 14, CANDY, 0.07, 0.8, {drag: 2, lift: 0.35}],
  machine: ['ball', 26, CANDY, 0.09, 0.6],
  games: ['ball', 26, CANDY, 0.09, 0.6],
  dome: ['ball', 14, CANDY, 0.07, 0.7],
  barrel: ['ball', 18, CANDY, 0.06, 0.8],
  cube: ['cube', 9, CANDY, 0.12, 0.6],
  dice: ['cube', 9, PAPER, 0.12, 0.8],
  case: ['pane', 10, SUGAR, 0.12, 0.7],
  vitrine: ['pane', 18, SUGAR, 0.14, 0.7],
  mirror: ['pane', 12, SUGAR, 0.12, 0.6],
  clock: ['cog', 10, ['#e8b44c', '#c98a4a', '#8fb3c4'], 0.09, 0.85],
  partsbins: ['cog', 18, ['#e8b44c', '#c98a4a', '#8fb3c4'], 0.06, 0.6],
  lamp: ['ball', 6, SPARK, 0.05, 0.9],
  worklight: ['ball', 5, SPARK, 0.05, 0.9],
  tray: ['cup', 9, ['#ff8f6b', '#7fe3d2', '#fff8e8'], 0.09, 0.8],
  kiosk: ['cup', 10, ['#ff8f6b', '#7fe3d2', '#fff8e8'], 0.09, 0.6],
  barrow: ['ball', 20, ['#ff8f6b', '#ffd94a', '#8fce6d'], 0.08, 0.7],
}

const SHAPES = {
  leaf: () => new T.OctahedronGeometry(0.5, 0).scale(1, 0.18, 0.55),
  clod: () => new T.IcosahedronGeometry(0.5, 0),
  wad: () => new T.IcosahedronGeometry(0.5, 0).scale(1, 0.85, 0.95),
  sheet: () => new T.BoxGeometry(1, 0.06, 0.72),
  ball: () => new T.IcosahedronGeometry(0.5, 1),
  cube: () => new T.BoxGeometry(1, 1, 1),
  pane: () => new T.CylinderGeometry(0.5, 0.42, 0.12, 5),
  cog: () => new T.CylinderGeometry(0.5, 0.5, 0.24, 8),
  cup: () => new T.CylinderGeometry(0.4, 0.28, 0.9, 7),
}
const made = new Map()
/** The park's paint takes its color from the corners, so these get white ones and the copy's own color tints them. */
function shape(name) {
  let g = made.get(name)
  if (!g) {
    g = SHAPES[name]().toNonIndexed()
    g.computeVertexNormals()
    g.computeBoundingBox()
    const n = g.attributes.position.count
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3))
    g.setAttribute('aPerson', new T.BufferAttribute(new Float32Array(n * 3), 3))
    made.set(name, g)
  }
  return g
}

/** The crumbs of one breakable: [{part, shape, mass, bounce, drag, lift, high}]. */
export function spillOf(b) {
  const row = SPILLS[b.kind]
  if (!row) return []
  const [name, n, colors, size, high, more = {}] = row,
    geometry = shape(name),
    box = geometry.boundingBox.getSize(new T.Vector3())
  return Array.from({length: n}, (_, i) => {
    const s = size * (0.8 + ((i * 7) % 5) * 0.1)
    return {
      part: {geometry, material: solid, color: new T.Color(colors[i % colors.length]), matrix: new T.Matrix4().makeScale(s, s, s)},
      shape: name === 'ball' ? {ball: s / 2} : {box: [box.x * s, Math.max(0.012, box.y * s), box.z * s]},
      mass: 0.15,
      bounce: name === 'ball' ? 0.72 : 0.3,
      drag: more.drag ?? 0.05,
      lift: more.lift ?? 1,
      high,
    }
  })
}
export function forgetSpills() {
  for (const g of made.values()) g.dispose()
  made.clear()
}
