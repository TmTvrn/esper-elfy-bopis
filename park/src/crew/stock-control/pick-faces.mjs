// The pick face of stock control. Online orders are picked here, so every lane has an open bin with the real packs in it,
// its number and name on the edge, and a big bank number over both ends of the row.
import {ctx} from '../../core/scene-context.mjs'
import {define, place, PI} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'
import {shelfPacks} from '../../merchandise/shelf-fill.mjs'
import {FACE, banks, laneCells} from '../../merchandise/stock-control-bins.mjs'
import products from '../../../data/shift-products.json'
const NAVY = '#223a56',
  BLUE = '#4b7391',
  INK = '#141e36',
  ORANGE = '#ff9a52',
  STEEL = '#b7c6cf',
  PALE = '#e8f0ea',
  GLOW = '#fff0c8',
  TINT = ['#2fa39b', '#e2b13c', '#d97a5e']
const {deep: D, pitch: W, cells: N, decks, clear, top} = FACE,
  L = W * N
// Front towards -z. The whole length of a bank.
define('pick_face', b => {
  b.box(L, top - 0.1, 0.02, 0, top / 2 + 0.03, D / 2 - 0.012, {c: ['#1c3350', '#33597a']})
  for (let i = 0; i <= 2; i++) b.box(0.07, top + 0.06, D, (i - 1) * (L / 2 + 0.02), (top + 0.06) / 2, 0, {c: [NAVY, BLUE]})
  b.chamfer(L + 0.12, 0.1, D + 0.02, 0, 0.08, 0, {c: [INK, NAVY], r: 0.02})
  decks.forEach((y, j) => {
    b.box(L, 0.03, D - 0.02, 0, y - 0.015, 0, {c: STEEL})
    b.box(L, 0.1, 0.022, 0, y - 0.05, -D / 2 + 0.004, {c: TINT[j]})
    b.box(L, 0.02, 0.03, 0, y + 0.008, -D / 2 + 0.004, {c: PALE})
    b.box(L - 0.1, 0.016, 0.03, 0, y + clear + 0.055, -D / 2 + 0.05, {c: GLOW, glow: true})
    for (let i = 0; i <= N; i++) if (i % 4) b.box(0.012, clear * 0.62, D - 0.05, -L / 2 + i * W, y + clear * 0.31, 0.01, {c: BLUE})
  })
  b.chamfer(L + 0.14, 0.09, D + 0.04, 0, top + 0.03, 0, {c: [ORANGE, '#ffc07a'], r: 0.02})
})
// A lane that holds nothing yet keeps a closed drawer.
define('pick_drawer', b => {
  b.chamfer(W - 0.05, clear * 0.8, D - 0.06, 0, clear * 0.4, 0.01, {c: ['#35506b', '#5d7f9a'], r: 0.02})
  b.box(0.16, 0.03, 0.03, 0, clear * 0.5, -D / 2 + 0.02, {c: ORANGE})
})
define('pick_number', b => {
  for (const s of [-0.2, 0.2]) b.box(0.04, 0.42, 0.04, s, 0.2, 0, {c: NAVY})
  b.chamfer(0.66, 0.62, 0.06, 0, 0.68, 0, {c: [ORANGE, '#ffc07a'], r: 0.03})
})

export function buildStockPickFaces() {
  const P = ctx.P,
    floor = P.levels['0'] + FACE.floor,
    cells = [...laneCells(P.items, products).values()],
    packs = []
  for (const b of banks(P.items)) {
    const mine = cells.filter(c => c.tag === b.tag)
    if (!mine.length) continue
    const x = b.x + (b.nx * D) / 2,
      mid = (b.z0 + b.z1) / 2,
      ang = b.nx > 0 ? PI / 2 : -PI / 2
    place('pick_face', '0', x, floor, mid, ang)
    for (const [z, a] of [[b.z0 + 0.06, 0], [b.z1 - 0.06, PI]]) {
      place('pick_number', '0', x, floor + top + 0.07, z, a)
      for (const back of [0, PI])
        board({
          key: 'bank' + b.tag,
          level: '0',
          x,
          y: floor + top + 0.07,
          z,
          ang: a + back,
          p: {x: 0, y: 0.68, w: 0.56, h: 0.52, z: -0.036},
          bg: INK,
          px: 300,
          draw: (g, w, h, T) => T(g, b.tag, w / 2, h / 2, h * 0.82, w * 0.86, '#ffe063', INK, INK),
        })
    }
    for (let t = 1; t <= 3; t++)
      for (let i = 0; i < N; i++) {
        const c = mine.find(c => c.tier === t && c.cell === i),
          z = b.z0 + W * (i + 0.5),
          y = floor + decks[t - 1]
        if (!c) {
          place('pick_drawer', '0', x, y, z, ang)
          continue
        }
        board({
          key: 'lane' + c.key,
          level: '0',
          x,
          y,
          z,
          ang,
          p: {x: 0, y: -0.05, w: W - 0.05, h: 0.082, z: -D / 2 - 0.012},
          bg: '#fff8e4',
          px: 620,
          draw: (g, w, h, T) => {
            g.fillStyle = INK
            g.fillRect(0, 0, w * 0.25, h)
            T(g, c.label, w * 0.125, h / 2, h * 0.78, w * 0.22, '#ffe063', INK, INK)
            T(g, c.name, w * 0.62, h / 2, h * 0.56, w * 0.7, INK, '#fff8e4', '#fff8e4')
          },
        })
        c.spots.forEach(([px, pz], n) =>
          packs.push({
            level: '0',
            x: px,
            z: pz,
            y,
            ang,
            w: c.w,
            h: c.h,
            d: c.d,
            product: c.key,
            run: 'lane',
            id: 'lane:' + c.key + ':' + n,
            facing: 'lane:' + c.key,
            row: Math.round(Math.abs(px - c.spots[0][0]) * 100),
          }),
        )
      }
  }
  shelfPacks(packs)
}
