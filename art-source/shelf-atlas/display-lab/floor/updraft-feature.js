// Six repeating rocket cartons above four repeating posters. Both runs
// share the same pitch over the middle half of Moon Buddies' launch wall.
import {STEP} from './curve.js'
import {skyWalls} from './sky-walls.js'

const wall=skyWalls.find(w=>w.key==='moonport')
const x=wall.x+3.26,y=STEP*wall.level,z=wall.z,yaw=Math.PI
export const span=5565/8,deck=1000,base=448
export const centers=[-1.5,-.5,.5,1.5].map(k=>k*span)
export const kits=[
  ['jireh-updraft','Updraft Sky Seeds',22,0x91ed41,'Spiral seeds'],
  ['junk-ops-rock-drop','Pop Ops Rock Drop',26,0xccfa15,'Meteor'],
  ['junk-ops-cloud-stack','Pop Ops Cloud Stack',24,0xff792c,'Bellows'],
  ['wingman-pilot-duo','Wingman Pilot Duo',18,0x53cef8,'Loop']
].map(([id,name,price,trim,keywords],i)=>({
  id,name,price,trim,keywords,u:centers[i]/1000,capacity:i===3?4:2
}))

// A pair of cards comes off the two pegs together. The thumb wheel and
// blower have distinct targets, both as wide as the control plates below.
export const controls=[
  ...[-1,1].map(s=>({u:(centers[0]+s*span/4)/1000,w:.345})),
  ...centers.slice(1).map(x=>({u:x/1000,w:.69}))
].map(slot=>({...slot,h:1.24,height:.70}))
export const updraftBank={x,y,z,yaw,front:1.59,reach:2.44,
  slots:kits.map(({id,u})=>({id,u,w:.68,h:.574,height:.569}))}
const d=3.197,run=d-updraftBank.front,{u,h}=controls[2]
const stop={name:'Moon Buddies • Flight toys',x,y,z:z-d,
  yaw:yaw-Math.atan2(u,run),pitch:Math.atan2(h-1.65,Math.hypot(u,run))}
const view={from:[x,y+1.075,z-2.924],to:[x,y+.959,z-1.495]}
const brief='Choose Explore store. Press E to roll a rock into the bellows, land a hoop or loop the pilots. Turn the seed wheel and try the lift. E takes a kit below. Q visits Star Post.'
export default {stop,view,brief}
