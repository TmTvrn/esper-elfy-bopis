// The Underway's data: colours, the six sectors, lane rectangles, niches and the floor footprint.
import {ctx} from '../../core/scene-context.mjs'

export const {D} = ctx
export const Y0 = D.levels.B,
  TOP = 4.1,
  PI = Math.PI
const hex = c => (c.length === 4 ? '#' + [1, 2, 3].map(i => c[i] + c[i]).join('') : c)
export const mix = (p, q, t) => {
  p = hex(p)
  q = hex(q)
  return (
    '#' +
    [1, 3, 5]
      .map(i =>
        Math.round(parseInt(p.slice(i, i + 2), 16) * (1 - t) + parseInt(q.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0'),
      )
      .join('')
  )
}
export const INK = '#1f2433',
  NAVY = '#2a3350',
  STEEL = '#c3ccd6',
  GRAPH = '#3e4757',
  YEL = '#ffd23a',
  CREAM = '#f4efe0',
  WARM = '#ffe2a6',
  COOL = '#e6f6ff'
export const PIPE = {
  water: '#3b8fe8',
  air: '#f0c928',
  steam: '#ee7b30',
  chill: '#2cc5b8',
  drain: '#8bd44a',
  fire: '#dd3b3b',
  power: '#4b5670',
}
export const JEWEL = ['#ff8063', '#39c6cb', '#ad73db', '#f9bd44', '#d84178', '#4da1d9', '#95dba3']
// ---- Sectors: colour, shape language and street name. Stripe colours come from the plan's palettes -----------------
const PAL = D.palette
export const CREW = {n: 1, name: 'CREW', street: 'Crew Row', c: PAL.SECW[2], shape: 'square'}
export const SPINE = {n: 2, name: 'SPINE', street: 'Spine Street', c: '#3b82e8', shape: 'square'}
export const TIDE = {n: 3, name: 'TIDE', street: 'Tide Way', c: PAL.SECS[2], shape: 'round'}
export const WORKS = {n: 4, name: 'WORKS', street: 'Works Walk', c: PAL.SECN[2], shape: 'square'}
export const DOCK = {n: 5, name: 'DOCK', street: 'Dock Lobby', c: '#43c25a', shape: 'pointed'}
export const SEED = {n: 6, name: 'SEED', street: 'Seed Spur', c: '#9a67e6', shape: 'pointed'}
export const SECS = [CREW, SPINE, TIDE, WORKS, DOCK, SEED]

export function sec(x, z) {
  if (x >= 8 && x <= 14 && z >= 57) return SEED
  if ((x < -38 && z >= 55) || (x < -48 && z >= 50)) return DOCK
  if (x < -48) return CREW
  if (x < -38) return SPINE
  if (z <= 28) return TIDE
  if (z < 40) return SPINE
  return WORKS
}
export const tint = s => mix('#ebe5d6', s.c, 0.2)
// ---- Lane rectangles [x0,x1,z0,z1]: south, north and west come from layout.json; the spine jogs are ours --
export const rects = (k, p) =>
  D.items.filter(i => i.l === 'B' && i.k === k && (!p || i.p === p)).map(i => [i.b[0], i.b[0] + i.b[2], i.b[1], i.b[1] + i.b[3]])
const SPINE_TUG = [
  [-44.6, -40, 11, 14],
  [-40, -38, 9, 14],
  [-44.6, -41.6, 14, 37],
  [-48, -44.6, 24, 27],
  [-47.9, -41.6, 37, 40],
  [-47.9, -44.95, 40, 54.8],
  [-52, -47.9, 51.8, 54.8],
  [-47.9, -35.5, 52.05, 54.8],
]
const SPINE_PED = [[-41.4, -38, 16.2, 18], [-41.4, -39.6, 16.2, 36.2], [-44.78, -44.15, 40.3, 52]]
const SPUR_TUG = [[11.85, 13.85, 54.8, 70.4]]
const SPUR_PED = [[8.15, 9.9, 57, 62], [8.15, 11.4, 66.2, 70.4]]
export const TUG = [...rects('lane', 'TUG'), ...SPINE_TUG, ...SPUR_TUG]
export const PED = [...rects('lane', 'WALK'), ...SPINE_PED, ...SPUR_PED]
export const SOUTH_ISLAND = [-31.8, 31.8, 12.35, 16]
export const L0 = 0.115
// ---- Niches: recesses beyond the boundary wall (the shell leaves matching openings) ------------------------
export const NICHES = [
  {n: 'S', fx: 9, a: -31, b: -26, t: 'cart', id: 'T-1'},
  {n: 'S', fx: 9, a: -21, b: -14, t: 'break', id: 'T-2'},
  {n: 'S', fx: 9, a: -9, b: -4, t: 'cart', id: 'T-3'},
  {n: 'S', fx: 9, a: 7, b: 14, t: 'break', id: 'T-4'},
  {n: 'S', fx: 9, a: 20, b: 25, t: 'cart', id: 'T-5'},
  {n: 'N', fx: 18, a: 12, b: 17, t: 'cart', id: 'T-6'},
  {n: 'N', fx: 18, a: 26, b: 33, t: 'break', id: 'T-7'},
  {n: 'S', fx: 47, a: -30, b: -23, t: 'break', id: 'W-1'},
  {n: 'S', fx: 47, a: -4, b: 1, t: 'cart', id: 'W-2'},
  {n: 'S', fx: 47, a: 26.5, b: 33, t: 'break', id: 'W-3'},
  {n: 'N', fx: 57, a: -33, b: -27, t: 'cart', id: 'W-4'},
  {n: 'N', fx: 57, a: -23, b: -16, t: 'break', id: 'W-5'},
  {n: 'N', fx: 57, a: -5, b: 2, t: 'break', id: 'W-6'},
  {n: 'N', fx: 57, a: 16, b: 21, t: 'cart', id: 'W-7'},
  {n: 'N', fx: 57, a: 32.5, b: 39, t: 'break', id: 'W-8'},
  {n: 'W', fx: -48, a: 12, b: 16, t: 'cart', id: 'S-1'},
  {n: 'W', fx: -48, a: 42.5, b: 48.5, t: 'break', id: 'S-2'},
  {n: 'E', fx: -28, a: 30, b: 37, t: 'break', id: 'S-3'},
  {n: 'E', fx: 14, a: 57.8, b: 62.2, t: 'cart', id: 'D-1'},
]
export const FACE = {S: 'N', N: 'S', W: 'E', E: 'W'}
// ---- Boundary of the Underway floors -----------------------------------------------------------------------------
export const FL = ctx.P.streets ? ctx.P.floors.B : D.floors.B
export const inFl = (x, z) => FL.some(([a, b, w, d]) => x >= a - 1e-6 && x <= a + w + 1e-6 && z >= b - 1e-6 && z <= b + d + 1e-6)
