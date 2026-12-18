// A camera stop also has to be a walkable place. The same views power the
// screenshot links, Explore's G shortcut and the collision test.
import { windowTour } from './show-windows.js'
import { endTour } from './endcaps.js'
import { rearDisplays } from './rear-shelves.js'
import { STEP } from './levels.js'
import { jawbox,hasStage } from './jawbox-site.js'
import { walls } from './walls.js'
import { exhibits, returns } from './islands.js'

const wallTour=walls.map(w=>{
  if(w.gallery)return [w.key,w.name,w.ref,w.level,w.x,44.24,w.x,w.z+.45,w.level===2?3.25:2.36]
  if(!w.side){
    const z=({choir:39.61,forge:40.7,afterlight:39.52,metal:40.52,cabinet:40.5,patchwork:37.92,moonport:39.41,printshop:39.74,slime:39.58,clockshop:39.22,bullies:39.15,
      vinyl:40.16,odd:40.18,invent:40.94,puzzle:40.14,circus:40.1,frost:40.54,sports:40.67})[w.key]
    const x=({forge:24.9,vinyl:3.33,odd:-3.31,puzzle:-4.3,circus:4.43})[w.key]??w.x
    return [w.key,w.name,w.ref,w.level,x,z,w.x,45.19,w.level===2?3.02:2.23]
  }
  const [x,z,target=w.z,h=w.level===2?3.25:2.36]=({village:[22.19,31.79,32.17],thimble:[23.7,41.42],relay:[24.16,25.75],geode:[-22.58,29.8],summit:[22.72,40.4],tide:[-25.28,23.33,21.78,2.10],
    oddle:[23.31,19.88,19.47],theater:[-22.78,31.7],
    kitchen:[-22.93,4.35],garden:[22.87,4.02],splash:[23.28,20.23],prism:[24.16,4.25],
    bit:[-24.21,4.05],motor:[24.21,4.06],titans:[23.47,40.19]})[w.key]
    ||[w.side*(w.level===2?21.96:22.7),w.z]
  return [w.key,w.name,w.ref,w.level,x,z,w.side*29.34,target,h]
})
const islandTour=exhibits.map(e=>{
  const [x,z,h=2.07]=({claw:[13.90,5.12,2.17],rail:[2.46,7.58,2.16],crayons:[-5.97,7.81],hatch:[12.65,14.17,2.68],
    drums:[-16.38,5.16,2.23],bookhouse:[13.08,4.88,2.83],compact:[-13.3,4.18,2.46],
    skycity:[13.62,14.42,2.39]})[e.name]||[e.x*.94,e.z-5.3]
  return ['island-'+e.name,e.title,e.ref,e.level,x,z,e.x,e.z,h]
})

export const tour=[
  ['wheel','Bolt Crew • Wheel bar',23,0,-1.46,2.4,-4.58,5.88,2.38],
  ['crane','Bolt Crew • Crane kits',23,0,1.46,2.4,4.58,5.88,2.38],
  ['speedway','Motor Pool',46,0,14,2.1,20,5,2.75],
  ['marbles','Loopworks',7,0,16.45,22.48,21.44,22.12,2.18],
  ['bubbles','Bubbleform',35,0,-18.71,20.48,-24.04,20.15,2.32],
  ['synth','Noise Parade • Mini synths',3,0,3.42,27.42,5.3,32.29,2.1],
  ['orchestra','Noise Parade • Mechanical orchestra',3,0,-3.42,27.42,-5.3,32.29,2.1],
  ['kiosk','Pixel Play',45,1,3.85,26.66,4.75,30.2,1.77],
  ['handheld','Pocket arcade',30,1,-3.85,26.66,-4.75,30.12,1.98],
  [jawbox.key,jawbox.name,jawbox.ref,jawbox.level,jawbox.x,jawbox.z+5.15,jawbox.x,jawbox.z,2.54],
  ['plush','Moon Buddies',124,2,-1.71,26.54,-4.88,31.45,2.99],
  ['starline','Starline',134,2,1.51,26.61,3.32,30.87,2.34],
  ['games','Game Night',47,2,9.47,28.57,9.26,32.66,1.81],
  ['minerals','Deep Glow • Mineral Case',2,0,-25.86,37.15,-29.35,37.29,1.94],
  ['studio','Soft Studio',25,2,17.42,21.54,22.68,21.98,3.05],
  ['splashAisle','Splashworks · Canal races',27,0,25.55,13.73,27.71,19.816,1.52],
  ['orbitAisle','Orbit League · Flick court',31,0,13.14,42.61,7.41,43.14,1.31],
  ...returns.map(([id,key,name,x,z,h])=>{
    const e=exhibits.find(o=>o.name===id)
    return [key,name,e.ref,e.level,x,z,e.x,e.z,h]
  }),
  ...rearDisplays.map(([,key,name,ref,l,x,z,X,Z])=>[key,name,ref,l,x,z,X,Z,1.43]),
  ...endTour, ...windowTour, ...wallTour, ...islandTour,
].filter(([key])=>hasStage||key!==jawbox.key).map(([key,name,ref,level,x,z,X,Z,h])=>({
  key,name,ref,level,x,z,y:level*STEP,yaw:Math.atan2(x-X,z-Z),
  pitch:Math.atan2(h-1.62,Math.hypot(x-X,z-Z))
}))

export const wallStart=tour.length-islandTour.length-wallTour.length
export const islandStart=tour.length-islandTour.length

// Short collector walks share the stops, reference art and cameras above.
export const walks={
  grins:['Teeth after dark', 'cabinet jawbox front20 witching dollhouse marionettes market story-end'.split(' ').filter(key=>hasStage||key!==jawbox.key)],
  rocks:['Crystal hunters', 'geode front2 minerals quarry relay charms'.split(' ')],
  duels:['Heroes & rivals', 'heroes front35 front1 rampart relay island-fort ring island-gamepad titans'.split(' ')],
  craft:['Tools & machines', 'crane lift forge robotShop metal front27 front29 pit'.split(' ')],
  prizes:['Arcade & prizes', 'kiosk handheld glitch island-clawbox prize-acts caps replay front11 games'.split(' ')],
  water:['Bubble trails', 'tide bubbles bubble-tricks front31 splashAisle divers abyss'.split(' ')],
  court:['Dress-up & dolls', 'runway front6 island-compact vanity front7 front47 island-harp front46'.split(' ')],
  stage:['Music & magic', 'synth orchestra orchestraKits organ front17 choir front18 circus'.split(' ')],
}

// The fixed-camera links to Little Wild and Goo Crew use the name of
// the activity on the shelf. Both links should also work as tour stops.
export function tourKey(key){
  return key==='canopy'?'garden':key==='mix'?'goo':key
}
