// One alternate sales floor. Preserve checkout, back stock, building and curbside.
import { layout } from '../../../../game/data/layout/index.js'
import { pickSite } from '../../../../game/src/game/stations.js'
import { buildWorld } from '../../../../game/src/world/build-world.js'
import { runDisplay } from '../lab/api.js'
import { DISPLAYS } from '../lab/registry.js'
import { ORIGINALS } from './originals.js'

export const job = {
  ...pickSite(28.1, 28.8, '☾ Night', '☀ Day'),
  number: '4472', title: 'Cosmic Sprout', category: 'GREENHOUSE KITS',
  hint: 'Find ☾ Night at 23 · Hatchwood', raceSeconds: 18,
}

// Looking into the shop from the street. The two open passages through the
// west blocks line up with each other, with the court crossing left to right.
const columns = [13.5, 19.6, 28.1, 34.2, 46.1, 55.7]
const rows = [
  [18.5, -1, ['01', '02', '22', '03', '09', '11']],
  [18.5,  1, ['04', '05', '14', '13', '10', '12']],
  [35.5, -1, ['06', '07', '23', '18', '24', '17']],
  [35.5,  1, ['08', '19', '21', '16', '15', '20']],
]
const signs = [
  'Action Figures', 'Figure Sets', 'Playsets', 'Soft Vinyl', 'Robots', 'Fashion Dolls',
  'Mini Worlds', 'Accessories', 'Consoles', 'Video Games', 'Handhelds', 'Electronics',
  'Model Kits', 'Building Sets', 'Crafts', 'Science', 'Try Me', 'Plush Theater',
  'Pocket Toys', 'Collectors', 'Discovery Lab', 'Build & Rescue', 'Hatchwood', 'Studio Arcade',
]
const half = 3.05
const depth = 2.7

// Fit the walkable edge to the changing depth of the fixture. A single full-depth
// rectangle would keep the player almost two meters away from some peg walls.
function addFootprint(world, bay, center) {
  const steps = 12, size = 2 * half / steps
  const edge = Array(steps).fill(-depth + 0.08)
  for (const p of bay.prims) {
    if (!['box', 'pack', 'card'].includes(p.kind) || p.y >= 1.8 || p.y + p.h <= 0.05) continue
    const c = Math.abs(Math.cos(p.ry)), s = Math.abs(Math.sin(p.ry))
    const thick = Math.abs(Math.cos(p.rx)) * (p.d || 0.004) + Math.abs(Math.sin(p.rx)) * p.h
    const width = Math.abs(Math.cos(p.rz)) * p.w + Math.abs(Math.sin(p.rz)) * p.h
    const ex = (width * c + thick * s) / 2
    const z = p.z + (thick * c + width * s) / 2
    for (let i = 0; i < steps; i++) {
      const left = i * size - half
      if (p.x + ex > left && p.x - ex < left + size) edge[i] = Math.max(edge[i], z)
    }
  }
  const { x, z, side, title } = bay
  for (let i = 0; i < steps;) {
    const start = i, front = z + side * edge[i++]
    while (i < steps && edge[i] === edge[start]) i++
    const a = x + side * (start * size - half), b = x + side * (i * size - half)
    world.solids.push({ area: title, minX: Math.min(a, b), maxX: Math.max(a, b), minY: 0, maxY: 3,
      minZ: Math.min(center, front), maxZ: Math.max(center, front) })
  }
  const end = z + side * 4.5
  world.zones.push({ name: bay.id + ' · ' + title, kind: 'department', x0: x - half, x1: x + half,
    z0: Math.min(center, end), z1: Math.max(center, end) })
}

export function buildFloor() {
  const areas = layout.areas.filter(area => !area.fixtures?.some(f => f.type === 'gondola_row'))
  const world = buildWorld({ ...layout, areas })
  const sources = new Map(ORIGINALS.map(o => [o.id, o.prims]))
  for (const { id, mod } of DISPLAYS) {
    const { prims, errors } = runDisplay(mod, id)
    if (errors.length) throw Error(errors.join(', '))
    sources.set(id, prims)
  }
  const bays = []
  for (const [center, side, ids] of rows) {
    ids.forEach((id, col) => {
      const bay = { id, title: signs[+id - 1], x: columns[col], z: center + side * depth, side,
        ry: side < 0 ? Math.PI : 0, prims: sources.get(id) }
      bays.push(bay)
      addFootprint(world, bay, center)
    })
  }
  world.departments += bays.length
  return { world, bays, job }
}
