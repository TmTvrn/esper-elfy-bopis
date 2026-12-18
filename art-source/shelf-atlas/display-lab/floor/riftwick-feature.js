import {workbench} from './workshop-feature.js'

// The collision volume belongs to the passage. One set of prices and
// guide entries belongs to the actual workbench, inside the passage.
const {x,y,z,yaw}=workbench
export const apron={x,y,z,yaw,front:1.17,reach:2.5}
export const switches=[-.495,-.165,.165,.495]
export const lock={u:0,w:1.338,h:1.713,height:1.14}
export const stop={name:'Starstone • Riftwick',x,y,z:28.76,yaw,
  pitch:Math.atan2(lock.h-1.65,28.76-z-apron.front)}
const view={from:[x-.291,1.716,z+3.93],to:[x,1.549,z+.735]}
function build({label}){
  label('RIFTWICK     $32',x,y+.184,z+1.19,0,.783,.119,'#ffb954','#2a1632')
}
export default {build,stop,view,brief:'Aim at Riftwick and press E to open the mountain lock. Each turn moves the next dial back. Line up all four diamonds or take a boxed locksmith home.'}
