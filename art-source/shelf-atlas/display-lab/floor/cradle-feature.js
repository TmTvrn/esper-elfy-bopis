// A jewelry tray on the front-right corner of the Calyx listening table.
// Keep shop positions in metres. Dimensions in the die and model use mm.
import {listeningSite} from './listening-table.js'

const {x,z}=listeningSite
const yaw=Math.PI
export const prisms=[
  ['dawn',.868,'Dawn',0xff703c,0xffeda1],
  ['tide',1.026,'Tide',0x00c8c6,0xc6ffea],
  ['dusk',1.184,'Dusk',0x8d55ef,0xffb0fc]
].map(([id,u,label,tint,glow])=>({
  id:'calyx-'+id,u,label,tint,glow,name:label+' Prism',capacity:3,price:18
}))
export const cradleBank={x,z,yaw,front:.591,reach:1.85,
  slots:prisms.map(({id,u})=>({id,u,w:.143,h:.971,height:.223}))}
export const sample={u:.689,h:.985,w:.16,height:.238,label:'Play the prism'}
const stop={name:'Calyx Orbit • Crystal Cradle',x:x-1.026,z:z-1.44,y:0,yaw,
  pitch:Math.atan2(.971-1.65,1.44-cradleBank.front)}
const view={from:[x-1.026,1.053,z-.948],to:[x-.981,.966,z-.48]}
export default {stop,view,
  brief:'Choose Explore store. Press E on the loose prism to play the orbit, or on a carton to pick one. Q visits Star Post.'}
