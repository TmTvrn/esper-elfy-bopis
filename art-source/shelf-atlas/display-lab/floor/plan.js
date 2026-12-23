import { rampPoint, half, stations, sideX } from './curve.js'
import { freightWalls } from './freight.js'
import { liftWalls, mouth } from './lift-shaft.js'
import { jawbox,hasStage } from './jawbox-site.js'
import { anchors, bayHalf } from './anchors.js'
import { exhibits } from './islands.js'
export { exhibits }
import { recordSite, stage } from './site.js'
import { FLOOR_HALF_X, FLOOR_DEPTH_Z, STAFF_WALL_X, ATRIUM, STAFF_OPENINGS } from './envelope.js'
import { dressFloor } from './stock.js'
import { shelfAddress } from './department-signs.js'
import { layout } from '../../../../archive/gray-store/data/layout/index.js'
import { pickSite } from '../../../../archive/gray-store/src/game/stations.js'
import { WorldModel } from '../../../../archive/gray-store/src/world/world-model.js'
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
export const SPAWN = { spawn: [0, 0, 1.6], facing_degrees: 180 }
// At the west edge of the compass, halfway between the rear tip of the
// wheel bar and Ink Parade. A cart can turn on either side of the bell.
export const ollo = { x: -3.2, z: 9.8 }
// Step beyond Brickworks, Noise Parade and the Starline gondola when
// framing the opposite bay. Explicit walking targets stay on the centerline.
const approach = { '03':3.37, '14':3.38, '19':3.06 }
export function viewPoint(bay, distance) {
  const d = distance ?? approach[bay.id] ?? 4.1
  const x = bay.id==='19' && distance==null ? .17 : 0
  return { x: bay.x + Math.sin(bay.ry)*d + x, y: bay.y, z: bay.z + Math.cos(bay.ry)*d }
}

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
  const [[frontLo,frontHi],[rearLo,rearHi]] = STAFF_OPENINGS
  solid('Front', -FLOOR_HALF_X,-2.15,-.5,.12)
  solid('Front', 2.15,FLOOR_HALF_X,-.5,.12)
  solid('Front', -2.15,2.15,-.5,.12,4.8,19)
  solid('Rear', -FLOOR_HALF_X,FLOOR_HALF_X,FLOOR_DEPTH_Z,FLOOR_DEPTH_Z+.5)
  solid('Wall',FLOOR_HALF_X,FLOOR_HALF_X+.4,0,FLOOR_DEPTH_Z)
  for(const [a,b] of [[0,frontLo],[frontHi,rearLo],[rearHi,FLOOR_DEPTH_Z]]) solid('Staff wall',STAFF_WALL_X-.15,STAFF_WALL_X+.15,a,b)
  // Keep the rear opening on all three levels. The front opening
  // into the locker hall serves the Station alone.
  solid('Wall',STAFF_WALL_X-.15,STAFF_WALL_X+.15,frontLo,frontHi,4.8,19)
  for(const base of [0,STEP,attic])solid('Gallery header',STAFF_WALL_X-.15,STAFF_WALL_X+.15,rearLo,rearHi,base+3.2,base+STEP)
  freightWalls(solid)
  solid('Wander Stage',stage.x-3.15,stage.x+3.15,stage.z-1.55,stage.z+1.55,0,4.63)
  const cases=[],art=[],accents=[],props=[]
  const siteDraw=recordSite({
    prop:(id,x,y,z,w,h,d,ry=0)=>props.push({id,x,y,z,w,h,d,ry}),
    logo:(logo,x,y,z,ry,w,h)=>accents.push({logo,x,y,z,ry,w,h}),
    figure:(model,x,y,z,size,ry,stop)=>accents.push({model,x,y,z,size,ry,stop}),
    art:(...item)=>art.push(item),face:(...item)=>cases.push(item),
    solid:(area,x,X,z,Z,y=0,Y=4.9)=>solid(area,x,X,z,Z,y,Y)
  })
  solid('Wonder Wheel',-5.65,5.65,17.5,22.5,0,12.5)
  solid('Speedway',19.05,20.95,.8,2.55,0,2.5)
  // The broad feet swing round to face visitors and rock when rung.
  // Their swept radius is .88 m at rest and up to 1.05 m in the bounce.
  const swing=1.05
  solid('Ollo',ollo.x-swing,ollo.x+swing,ollo.z-swing,ollo.z+swing,0,2.2)

  // The puppet and cartons are part of the stage. Only its physical
  // footprint belongs in the plan, with no second shelf of stock.
  if(hasStage){
    const wing=jawbox.width*jawbox.scale/2
    const stageBox=bounds(jawbox,-wing,wing,0,jawbox.depth*jawbox.scale)
    solid(jawbox.name,stageBox.x0,stageBox.x1,stageBox.z0,stageBox.z1,
      jawbox.y,jawbox.y+jawbox.height*jawbox.scale)
  }

  for (const x of [ATRIUM.minX,ATRIUM.maxX]) for (const z of [ATRIUM.minZ,12.6,19.4,ATRIUM.maxZ])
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
  // Continuous overlapping guard segments follow the inner and outer
  // radii. The high end is open underneath, beyond the low plinth.
  for(const i of [0,1])for(const side of [-1,1]){
    let prev
    for(const s of stations(i,.16)){
      const p=rampPoint(i,s,side*(half-.1))
      if(prev){
        const low=Math.min(prev.y,p.y)
        const bottom=!i&&p.z<18?0:low-.31
        solid('Ramp side',Math.min(p.x,prev.x)-.07,Math.max(p.x,prev.x)+.07,
          Math.min(p.z,prev.z)-.07,Math.max(p.z,prev.z)+.07,bottom,Math.max(p.y,prev.y)+1.12)
      }
      prev=p
    }
  }
  solid('Ramp plinth',sideX-half,sideX+half,17.77,17.94,0,2.53)
  rail(1,-2,23.15,2,23.15)
  for(const x of [-2,2])rail(1,x,25.75,x,ATRIUM.maxZ)
  liftWalls(solid,STEP)
  for(const level of [1,2]){
    if(level===2)rail(level,ATRIUM.minX,ATRIUM.minZ,-sideX-half+.1,ATRIUM.minZ)
    rail(level,level===1?ATRIUM.minX:-sideX+half-.1,ATRIUM.minZ,mouth.left-.1,ATRIUM.minZ)
    rail(level,mouth.right+.1,ATRIUM.minZ,ATRIUM.maxX,ATRIUM.minZ)
  }
  rail(1,ATRIUM.minX,ATRIUM.maxZ,-2,ATRIUM.maxZ)
  rail(1,2,ATRIUM.maxZ,ATRIUM.maxX,ATRIUM.maxZ)
  rail(2,ATRIUM.minX,ATRIUM.maxZ,ATRIUM.maxX,ATRIUM.maxZ)
  for (const x of [ATRIUM.maxX,ATRIUM.minX]) for (const level of [1,2]) rail(level,x,ATRIUM.minZ,x,ATRIUM.maxZ)
  for (const [level, floor] of anchors.entries()) {
    for (const [number,x,z,quarter,wall=false] of floor) {
      const id=String(number).padStart(2,'0')
      const {prims,opening}=sources.has(id)?{prims:sources.get(id)}:cabinet(stacks[number-25])
      const rear=Math.max(.5,...prims.filter(p=>p.kind!=='shadow').map(p=>-p.z+(p.d||0)*.5))
      const back=wall?(x<0?FLOOR_HALF_X-.15:FLOOR_HALF_X)-Math.abs(x):rear+.76
      const bay={ id,title:titles[number-1],x,y:level*STEP,z,level,ry:quarter*Math.PI/2,prims,back,rear,wall,opening }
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
  return {world,bays,rails,job,accents,props,siteDraw,...dressing}
}
