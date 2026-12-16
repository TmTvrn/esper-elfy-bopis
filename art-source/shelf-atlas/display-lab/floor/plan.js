import { exhibits } from './islands.js'
export { exhibits }
import { buildSite, stage } from './site.js'
import { dressFloor } from './stock.js'
import { shelfAddress } from './department-signs.js'
import { layout } from '../../../../game/data/layout/index.js'
import { pickSite } from '../../../../game/src/game/stations.js'
import { WorldModel } from '../../../../game/src/world/world-model.js'
import { runDisplay } from '../lab/api.js'
import { DISPLAYS } from '../lab/registry.js'
import { ORIGINALS } from './originals.js'
import { cabinet, stacks } from './stacks.js'
import { STEP, followSurface, floorPlanner } from './levels.js'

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
// Shelf anchors. The second coordinate runs from the entrance towards
// the stage. Headings are quarter-turns from +Z. Stars mark wall fixtures.
const islands = [
  [
    [25,20,5.6,-1],[22,19.6,16,-1],[26,17.78,25.8,2],[3,21,36,-1],
    [30,-20.4,6.5,1],[17,-19.56,14.55,1],[31,-20.5,25.6,2],[16,-20.5,36,2],
    [27,14.68,37,2],[14,7.46,36.83,2],[28,0,43.9,2],[15,-6.9,38.23,2],[29,-14,36.5,2],
    [13,27.25,11,-1,true],[21,-27.25,12.5,1,true],[32,28.6,29,-1,true],
  ],
  [
    [35,19.6,6.4,-1],[1,20.2,16.5,-1],[36,19.8,27.5,2],[2,21.2,37,2],
    [33,-20,6,1],[10,-20.1,15.5,1],[34,-20.7,25,2],[9,-21.1,35.1,1],
    [4,14,37,2],[38,7,38.48,2],[5,0,36,2],[39,-7,38.48,2],[20,-14,36,2],
    [37,28.7,10,-1,true],[11,-28.24,11.5,1,true],[12,28.3,31.8,-1,true],[24,-27.25,29.4,1,true],
  ],
  [
    [40,19.5,6,-1],[18,19.42,16,-1],[41,20,26,2],[42,21,36,-1],
    [46,-20.2,5.6,1],[6,-20.6,15.5,1],[47,-20,25.8,2],[8,-20.8,36,1],
    [44,14,37.5,2],[19,7,36.48,2],[23,0,36.5,2],[45,-7,38.48,2],
    [43,28.6,9.7,-1,true],[7,-27.25,10.8,1,true],
  ]
]
export const SPAWN = { spawn: [0, 0, 1.6], facing_degrees: 180 }
export const ollo = { x: -2.86, z: 8.42 }
// Step beyond Brickworks, Noise Parade and the Starline gondola when
// framing the opposite bay. Explicit walking targets stay on the centerline.
const approach = { '03':3.37, '14':3.38, '19':3.06 }
export function viewPoint(bay, distance) {
  const d = distance ?? approach[bay.id] ?? 4.1
  const x = bay.id==='19' && distance==null ? .17 : 0
  return { x: bay.x + Math.sin(bay.ry)*d + x, y: bay.y, z: bay.z + Math.cos(bay.ry)*d }
}

const bayHalf=3.08
function bounds({x,z,ry},a,b,back,front) {
  const c = Math.round(Math.cos(ry)), s = Math.round(Math.sin(ry))
  const x0 = x + a*c + back*s, x1 = x + b*c + front*s, z0 = z - a*s + back*c, z1 = z - b*s + front*c
  return { x0: Math.min(x0,x1), x1: Math.max(x0,x1), z0: Math.min(z0,z1), z1: Math.max(z0,z1) }
}

function addFootprint(world, bay) {
  const { y, title } = bay
  const half = bayHalf, steps = 12, size = 2 * half / steps
  const edge = Array(steps).fill(0.46)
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
  for (let i = 0; i < steps;) {
    const start = i, front = edge[i++]
    while (i < steps && edge[i] === front) i++
    const b = bounds(bay,start*size-half, i*size-half, -bay.back, front)
    world.solids.push({ area: title, minX: b.x0, maxX: b.x1, minY: y, maxY: y+3, minZ: b.z0, maxZ: b.z1 })
  }
  world.zones.push({ name: bay.id + ' · ' + title, kind: 'department', y, ...bounds(bay,-half,half,-bay.back,4.5) })
}

export function buildFloor() {
  const world = new WorldModel()
  world.spawn = SPAWN
  world.onMove = followSurface
  world.lights = layout.environment
  world.sky = 0.1
  // The four study bays bring their own address plates. Keep the shelf
  // headings and packages, replacing only that duplicated upper rail.
  const bays = [], rails = [], sources = new Map(ORIGINALS.map(o => [o.id,
    o.prims.filter(p=>!(p.kind==='label'&&p.y>=2.35) &&
      !(p.kind==='box'&&p.x===0&&p.y===2.35&&p.w===3.02)).map(p=>p.kind==='label'?{...p}:p)
  ]))
  for (const { id, mod } of DISPLAYS) {
    const { prims, errors } = runDisplay(mod, id)
    if (errors.length) throw Error(errors.join(', '))
    sources.set(id, prims)
  }
  function solid(area, minX, maxX, minZ, maxZ, minY = 0, maxY = 18) {
    world.solids.push({ area, minX, maxX, minZ, maxZ, minY, maxY })
  }
  solid('Front', -30,-2.15,-.5,.12)
  solid('Front', 2.15,30,-.5,.12)
  solid('Front', -2.15,2.15,-.5,.12,4.8,19)
  solid('Rear', -30,30,46,46.5)
  solid('Wall',30,30.4,0,46)
  for(const [a,b] of [[0,3],[6.4,39],[42.4,46]]) solid('Staff wall',-30.15,-29.85,a,b)
  solid('Wall',-30.15,-29.85,0,46,4.8,19)
  solid('Wander Stage',stage.x-3.15,stage.x+3.15,stage.z-1.55,stage.z+1.55,0,4.63)
  const cases=[],art=[],accents=[]
  buildSite({
    logo:(logo,x,y,z,ry,w,h)=>accents.push({logo,x,y,z,ry,w,h}),
    figure:(model,x,y,z,size,ry)=>accents.push({model,x,y,z,size,ry}),
    art:(...item)=>art.push(item),face:(...item)=>cases.push(item),
    solid:(area,x,X,z,Z,y=0,Y=4.9)=>solid(area,x,X,z,Z,y,Y)
  })
  solid('Wonder Wheel',-5.65,5.65,17.5,22.5,0,12.5)
  solid('Speedway',19.05,20.95,.8,2.55,0,2.5)
  solid('Ollo',ollo.x-.56,ollo.x+.56,ollo.z-.69,ollo.z+.69,0,2.2)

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
  for (const [level, floor] of islands.entries()) {
    for (const [number,x,z,quarter,wall=false] of floor) {
      const id=String(number).padStart(2,'0')
      const prims=sources.get(id) ?? cabinet(stacks[number-25])
      const rear=Math.max(.5,...prims.filter(p=>p.kind!=='shadow').map(p=>-p.z+(p.d||0)*.5))
      const back=wall?(x<0?29.85:30)-Math.abs(x):rear+.76
      const bay={ id,title:titles[number-1],x,y:level*STEP,z,level,ry:quarter*Math.PI/2,prims,back,rear,wall }
      shelfAddress(bay)
      bays.push(bay)
      addFootprint(world, bay)
    }
  }
  // Reserve space for a shopper and an opposing shelf before extending
  // either end. The same span drives both the model and collision.
  function fitEnd(bay,side,width,depth){
    const edge=bayHalf+depth
    const span=u=>bounds(bay,side*bayHalf,side*u,.33-width,.37)
    const aisle=span(edge+1.05+depth)
    if(world.solids.some(s=>s.area!==bay.title && s.minY<bay.y+1.8 && s.maxY>bay.y+.05 &&
      s.minX<aisle.x1 && s.maxX>aisle.x0 && s.minZ<aisle.z1 && s.maxZ>aisle.z0))return
    const b=span(edge)
    solid(bay.title,b.x0,b.x1,b.z0,b.z1,bay.y,bay.y+2.8)
    return edge
  }
  const dressing=dressFloor(bays,exhibits,solid,cases,art,accents,fitEnd)
  world.departments=bays.length
  return {world,bays,rails,job,accents,...dressing}
}
