// Attic. Look west through the open side of the crescent toward Seed Games.
// All the weight lands on one pier so the cross-aisle stays open.
import {STEP} from './curve.js'

const x=24.68,z=6,y=2*STEP,yaw=Math.PI/2
export const gate=(u,h,v)=>[x+v,y+h,z-u]
export const trellis={
  id:'lunar-vine-grove',job:'retail/lunar-vine-grove',name:'Lunar Vine • Trellis kit',
  price:28,capacity:3,keywords:'nursery garden trellis crescent lamp fold moon vine hanging pod'
}
const u=-1.23,front=.451
export const sale={id:trellis.id,u,w:.537,h:.397,height:.585}
export const action={u,w:.537,h:1.126,height:.809}
export const bank={x,y,z,yaw,front,reach:2.35}
const stop={name:'Stillgrove • Lunar Vine',x:x+2.29,y,z:z-u,yaw,
  pitch:Math.atan2(action.h-1.65,2.29-front)}
const view={from:gate(-.11,1.482,3.37),to:gate(-.11,2.169,0)}
const brief='Press E at the gold wheel to unfurl the trailing vine. Aim lower for a trellis kit. Walk under the crescent to Seed Games.'
function build({solid}){
  solid(stop.name,24.22,25.14,6.94,7.52,y,y+2.52)
}
export default {stop,view,brief,build}
