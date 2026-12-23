import { PLAYER } from '../../../../archive/gray-store/src/game/player-state.js'
import { scanTarget } from '../../../../archive/gray-store/src/game/stations.js'
import { inspectionTarget } from './inspect.js'
import { cabinet, stacks } from './stacks.js'
import { stadiumSet } from './visitor-prints.js'
import { anchors } from './anchors.js'
import { job } from './plan.js'

// Use the same texture and UVs as the package under the reticle. The three
// prints come from the tiled atlas and a whole, illustrated package.
function crop(w,h,x,y,width,height){
  return [x/w,1-(y+height)/h,(x+width)/w,1-y/h]
}

// These three counters all face +X. Check reach at the aisle edge and aim
// at the actual print farther back, e.g. the upper step in Try Me.
function item(key,section,label,source,uv,z,edge,stand,front,height){
  const station={key,label,x:edge,y:0,z,nx:1,nz:0}
  const pose={x:stand,y:0,z,yaw:Math.PI/2,pitch:Math.atan2(height-PLAYER.eyeHeight,stand-front)}
  return {key,section:key+' · '+section,label,source,uv,station,pose,print:{x:front,y:height,z}}
}

// This shelf reflows around the moving stock window. Anchor the order
// to the same printed boat when the number of facings changes.
function bubbleBoat(){
  const stack=stacks.find(p=>p.id==='30')
  const [,x,z]=anchors[0].find(([id])=>id===30)
  const p=cabinet(stack).prims.find(p=>p.source==='035-03')
  return item(stack.id,stack.title,'Bubble Boat',p.img,p.uv,z-p.x,x+.51,x+2.3,x+p.z+p.d/2,p.y+p.h/2)
}

// The photo archive keeps its own ticket, crop and scanner card. On
// the live floor a Try Me carton uses the same print as Tumble Yard.
// Check the station as well as the UVs so the original bay cannot score.
function tryMe(){
  const site=[13.77,-19.07,-17.26,-20.805,1.2]
  if(archiveMode)return item('17','Try Me','Dinosaur Museum Set','08-touch/003.webp',
    crop(570,744,352,312,168,158),...site)
  const stack=stacks.find(s=>s.items.some(p=>p.id===stadiumSet))
  const p=cabinet(stack).prims.find(p=>p.source===stadiumSet)
  return item('17','Try Me','Stadium Set',p.img,p.uv,...site)
}

export const archiveMode=new URLSearchParams(globalThis.location?.search).get('archive')==='1'
export const items=[
  bubbleBoat(),
  item('21','Discovery Lab','Canal Lock Set','pack-study/study-02/08/027-03.png',
    [0,0,1,1],12.5,-25.81,-24.95,-27.278,1.759),
  tryMe()
]

export const stops={
  stage:{...job.stations.stage,y:0,key:'stage'},
  retrieve:{...job.stations.stage,x:-14.32,y:0,key:'retrieve',label:'Bag 1 at Stage 03'},
  bay:{...job.stations.bay,z:-3.19,y:0,key:'bay'},
  wrongBay:{...job.stations.wrongBay,z:-3.19,y:0,key:'wrongBay'}
}
const stations={...stops,...Object.fromEntries(items.map(i=>[i.key,i.station]))}

export function goal(key){
  const target=items.find(item=>item.key===key)
  if(target)return {...target.pose}
  const s=stops[key]
  const curb=key==='bay'||key==='wrongBay'
  return {x:s.x,y:0,z:s.z+(curb ? 2 : 1.45),yaw:0,pitch:curb ? .1 : Math.atan2(1.38-PLAYER.eyeHeight,1.45)}
}

export function scan(player,solids,displays,turning=true,eye=PLAYER.eyeHeight){
  const key=scanTarget(player,solids,stations)
  if(!key||stops[key])return key
  // The same ray as Explore handles turning packages and narrow gaps.
  // Multiple stock facings count, but the neighbouring print on the same
  // texture (or a replica on another shelf) must never fulfil the order.
  const hit=inspectionTarget(displays,player,eye,turning)
  if(!hit)return null
  const target=items.find(i=>i.key===key)
  return hit.bay.id===key && hit.p.img===target.source && target.uv.every((v,i)=>Math.abs(v-hit.p.uv[i])<1e-6)
    ? key : 'wrongItem'
}
