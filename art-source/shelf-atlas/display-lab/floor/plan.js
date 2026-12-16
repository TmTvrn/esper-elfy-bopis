import { layout } from '../../../../game/data/layout/index.js'
import { pickSite } from '../../../../game/src/game/stations.js'
import { WorldModel } from '../../../../game/src/world/world-model.js'
import { runDisplay } from '../lab/api.js'
import { DISPLAYS } from '../lab/registry.js'
import { ORIGINALS } from './originals.js'
import { cabinet, stacks } from './stacks.js'
import { levels, STEP, followSurface, floorPlanner } from './levels.js'

const pick = pickSite(0, 31.4, '☾ Night', '☀ Day')
const attic = 2 * STEP
export const job = {
  ...pick, number: '4472', title: 'Cosmic Sprout', category: 'GREENHOUSE KITS',
  counterHeight: 1.204, pickupSignZ: 0.095,
  hint: '03 · Attic   /   23 Hatchwood   /   ☾ Night', raceSeconds: 44,
  routePlanner: floorPlanner,
  display: { ...pick.display, minY: attic, maxY: attic + 2.4 },
  stations: {
    shelf: { ...pick.stations.shelf, y: attic }, decoy: { ...pick.stations.decoy, y: attic },
    reserve: { x: 13, y: attic, z: 30.5, nx: 0, nz: -1, label: '☾ Reserve R1' },
    stage: { x: -15.5, z: 2.9, nx: 0, nz: 1, label: 'Stage 03' },
    bay: { x: -6.7, z: 1.1, nx: 0, nz: 1, label: 'Bay 03' },
    wrongBay: { x: -11, z: 1.1, nx: 0, nz: 1, label: 'Bay 06' },
  }
}
const titles = [
  'Action Figures', 'Figure Sets', 'Playsets', 'Soft Vinyl', 'Robots', 'Fashion Dolls',
  'Mini Worlds', 'Accessories', 'Consoles', 'Video Games', 'Handhelds', 'Electronics',
  'Model Kits', 'Building Sets', 'Crafts', 'Science', 'Try Me', 'Plush Theater',
  'Pocket Toys', 'Collectors', 'Discovery Lab', 'Build & Rescue', 'Hatchwood', 'Studio Arcade',
  ...stacks.map(s => s.title),
]
// Each floor has its own circuit of storefronts around an open atrium.
// In plan: west wall, east wall, rear wall, front wall. 0 reserves a doorway.
const shopfronts = [
  [[25,22,26,3,13],[30,17,31,16,21],[27,14,28,15,29],[32,0,0,0]],
  [[35,1,36,2,37],[33,10,34,9,11],[4,38,5,39,20],[12,24,0,0]],
  [[40,18,41,42,43],[46,6,47,8,7],[44,19,23,45,0],[0,0,0,0]]
]
export const SPAWN = { spawn: [0, 0, 1.6], facing_degrees: 180 }
export const ollo = { x: -2.86, z: 8.42 }
export const exhibits = [
  ['claw',0,12.45,12.9], ['drums',0,-12.45,12.9],
  ['skycity',0,12.45,21.2], ['gloop',0,-12.45,21.2],
  ['gamepad',1,-12.45,12.9], ['clawbox',1,12.45,12.9],
  ['fort',1,12.45,21.2], ['windup',1,-12.45,21.2],
  ['harp',2,-12.45,20.9], ['bookhouse',2,12.45,13.2],
].map(([name,level,x,z]) => ({name,level,x,z,y:level*STEP}))
export const viewPoint = (bay, d = 4.1) => ({
  x: bay.x + Math.sin(bay.ry) * d, y: bay.y, z: bay.z + Math.cos(bay.ry) * d,
})

function addFootprint(world, bay) {
  const { x, y, z, title, ry } = bay
  const c = Math.round(Math.cos(ry)), s = Math.round(Math.sin(ry))
  const half = 3.05, steps = 12, size = 2 * half / steps
  const edge = Array(steps).fill(-0.45)
  for (const p of bay.prims) {
    if (!['box', 'pack', 'card'].includes(p.kind) || p.y >= 1.8 || p.y + p.h <= 0.05) continue
    const cos = Math.abs(Math.cos(p.ry)), sin = Math.abs(Math.sin(p.ry))
    const thick = Math.abs(Math.cos(p.rx)) * (p.d || 0.004) + Math.abs(Math.sin(p.rx)) * p.h
    const width = Math.abs(Math.cos(p.rz)) * p.w + Math.abs(Math.sin(p.rz)) * p.h
    const ex = (width * cos + thick * sin) / 2
    const front = p.z + (thick * cos + width * sin) / 2
    for (let i = 0; i < steps; i++) {
      const left = i * size - half
      if (p.x + ex > left && p.x - ex < left + size) edge[i] = Math.max(edge[i], front)
    }
  }
  const bounds = (a,b,back,front) => {
    const x0 = x + a*c + back*s, x1 = x + b*c + front*s, z0 = z - a*s + back*c, z1 = z - b*s + front*c
    return { x0: Math.min(x0,x1), x1: Math.max(x0,x1), z0: Math.min(z0,z1), z1: Math.max(z0,z1) }
  }
  for (let i = 0; i < steps;) {
    const start = i, front = edge[i++]
    while (i < steps && edge[i] === front) i++
    const b = bounds(start*size-half, i*size-half, -2.95, front)
    world.solids.push({ area: title, minX: b.x0, maxX: b.x1, minY: y, maxY: y+3, minZ: b.z0, maxZ: b.z1 })
  }
  world.zones.push({ name: bay.id + ' · ' + title, kind: 'department', y, ...bounds(-half,half,-2.95,5.25) })
}

export function buildFloor() {
  const world = new WorldModel()
  world.spawn = SPAWN
  world.onMove = followSurface
  world.lights = layout.environment
  world.sky = 0.1
  const bays = [], rails = [], sources = new Map(ORIGINALS.map(o => [o.id, o.prims]))
  for (const { id, mod } of DISPLAYS) {
    const { prims, errors } = runDisplay(mod, id)
    if (errors.length) throw Error(errors.join(', '))
    sources.set(id, prims)
  }
  function solid(area, minX, maxX, minZ, maxZ, minY = 0, maxY = 18) {
    world.solids.push({ area, minX, maxX, minZ, maxZ, minY, maxY })
  }
  solid('Front', -24,24,-1,0)
  solid('Rear', -24,24,39.5,40.5)
  for (const x of [-22.8,22.8]) solid('Wall',x-0.2,x+0.2,0,39.5)
  solid('Wonder Wheel',-5.65,5.65,17.5,22.5,0,12.5)
  solid('Ollo',ollo.x-.56,ollo.x+.56,ollo.z-.69,ollo.z+.69,0,2.2)
  for (const {name,x,y,z} of exhibits) solid(name,x-1.03,x+1.03,z-1.03,z+1.03,y,y+2.8)
  for (const x of [-10.8,10.8]) for (const z of [6,12.6,19.4,26])
    solid('Column',x-.33,x+.33,z-.33,z+.33)
  solid('Pick up',-12.8,-4.9,0,1.09,0,2.5)
  solid('Stage',-17.35,-13.65,0,2.89,0,2.45)
  solid('Reserve',11.55,14.45,30.51,32.01,attic,attic+2.6)
  // Side parapets separate the ramps from the balconies. Each ramp opens
  // only onto its two landings. There is no invisible floor over the hole.
  function rail(level,x,z,X,Z) {
    rails.push({level,x,z,X,Z})
    solid('Rail',Math.min(x,X)-0.07,Math.max(x,X)+0.07,Math.min(z,Z)-0.07,Math.max(z,Z)+0.07,level*STEP,level*STEP+1.1)
  }
  for (const x of [7.5,10.8,-7.5,-10.8]) {
    const y = x>0 ? 0 : STEP
    solid('Ramp side', x-0.06,x+0.06,6,26,y,y+STEP+1.12)
  }
  rail(0,7.5,26,10.8,26)
  rail(1,-10.8,6,10.8,6)
  rail(1,-7.5,26,7.5,26)
  rail(2,-7.5,6,10.8,6)
  rail(2,-10.8,26,10.8,26)
  for (const x of [10.8,-10.8]) for (const level of [1,2]) rail(level,x,6,x,26)
  for (const [level, walls] of shopfronts.entries()) {
    const theme = levels[level], y = level*STEP
    for (const [wall, ids] of walls.entries()) {
      ids.forEach((number, i) => {
        if (!number) return
        const id = String(number).padStart(2,'0')
        const [x,z,ry] = [
          [19.65,6.45 + i*6.48,-Math.PI/2],[-19.65,6.45 + i*6.48,Math.PI/2],
          [13.2 - i*6.6,36.5,Math.PI], [[13.2,6.6,-6.6,-13.2][i],3,0],
        ][wall]
        const prims = sources.get(id) ?? cabinet(stacks[number-25],theme.dark,theme.trim)
        const bay = { id, title: titles[number-1], x, y, z, level, ry, prims }
        bays.push(bay)
        addFootprint(world,bay)
      })
    }
  }
  world.departments = bays.length
  return { world, bays, rails, job }
}
