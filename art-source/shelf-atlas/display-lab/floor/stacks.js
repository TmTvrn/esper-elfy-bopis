import { STOCK } from '../catalog/catalog.js'
import { createApi } from '../lab/api.js'

// Each shelf gets one tiled texture. Preserve the source key on every carton.
// Order here also defines the immutable index into the generated spine sheets.
const collections = [
  ['wheels', 'Motor Pool', 'Cloud Racers'],
  ['construction', 'Brickworks', 'Marble Falls', 'Little Inventors'],
  ['touch', 'Tumble Yard', 'Bubbleworks'],
  ['archives', 'Wind-up Wonders'],
  ['digital', 'Bit Parade', 'Pocket Pixels'],
  ['figures', 'Hero Hall', 'Tiny Titans', 'Adventure Club'],
  ['sofubi', 'Vinyl Vault', 'Odd Squad'],
  ['plush', 'Cuddle Corner', 'Fluff Parade', 'Soft Friends', 'Pocket Pals'],
  ['tabletop', 'Game Night', 'Puzzle Palace'],
  ['dolls', 'Dress Circle', 'Little Homes'],
]
export const stacks = []
for (const [family, ...titles] of collections) {
  const stock = STOCK.filter(p => p.department === family)
  titles.forEach((title, i) => {
    const items = stock.slice(Math.floor(i * stock.length / titles.length), Math.floor((i + 1) * stock.length / titles.length))
    if (items.length > 64 || !items.length) throw Error('Invalid texture count for ' + title)
    const id = String(25 + stacks.length)
    stacks.push({id, title, items, img: 'display-lab/prints/' + id + '.webp'})
  })
}

export function cabinet({ items, id, img }, color, accent) {
  const size = 1536, side = size / 8
  const { api, prims } = createApi(id, { [img]: { w: size, h: size } })
  const box = (x, y, z, w, h, d, color) => api.box({ x, y, z, w, h, d, color })
  const rows = Math.ceil(items.length / 11)
  const dy = 2.49 / rows
  box(0, 0, -0.36, 6.04, 2.83, 0.3, color)
  box(0, 0, 0.02, 6.06, 0.22, 0.86, color)
  box(0, 2.76, 0.02, 6.08, 0.09, 0.97, accent)
  for (const x of [-2.975, 2.975]) box(x, 0, 0, 0.13, 2.79, 0.89, color)
  for (let row = 0; row < rows; row++) {
    const y = 0.21 + row * dy
    const start = Math.floor(row * items.length / rows), end = Math.floor((row + 1) * items.length / rows)
    const dx = 5.79 / (end - start)
    box(0, y, 0.02, 5.9, 0.054, 0.8, '#fff1be')
    box(0, y, 0.422, 5.9, 0.045, 0.035, accent)
    for (let i = start; i < end; i++) {
      const item = items[i], ratio = item.crop[2] / item.crop[3]
      const x = (i - start + 0.5) * dx - 2.895
      const w = Math.min(dx * 0.94, (dy - 0.08) * ratio)
      const h = w / ratio
      const crop = [side * (i % 8) + 4, side * Math.floor(i / 8) + 4, side - 8, side - 8]
      // Shallow box behind the front, with a colored back rim on irregular pieces.
      const bottom = y + 0.055
      box(x, bottom, -0.075, dx * 0.95, dy - 0.076, 0.24, i % 3 ? color : accent)
      api.pack({ img, crop, x, y: bottom, z: 0.25, w, h, d: 0.22, side: color })
      Object.assign(prims.at(-1), { source: item.id, title: item.title })
      api.label({ x, y, z: 0.443, w: dx * 0.83, h: 0.044, text: item.title.slice(0, 26), bg: '#fff2dc', fg: '#241a4a' })
    }
  }
  return prims
}
