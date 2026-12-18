// Two lit accessory trays share the Orbit Loom approach in the Attic.
import {STEP} from './curve.js'
const x=-16.105,z=31.76,y=2*STEP,yaw=Math.PI,front=.607
export const table=(u,h,v)=>[x-u,y+h,z-v]
export const goods=[
  {id:'windveil-makers',name:'Windveil • Folding fan',price:22,u:-.49,w:1.293,capacity:6,
    keywords:'handheld charcoal pleats wrapped grip turquoise vortex'},
  {id:'virelight-grove',name:'Virelight • Brooch',price:27,u:.667,w:.942,capacity:4,
    keywords:'gold turn rim cyan light traces luminous pin clasp'}
].map(item=>({...item,job:'retail/'+item.id}))
export const samples=goods.map(({u,w})=>({u,w,h:1.247,height:1.108}))
export const bank={x,y,z,yaw,front,reach:2.386,slots:goods.map(({id,u,w})=>({id,u,w,h:.361,height:.591}))}
const stop={name:'Orbit Loom • Fans and pins',x:x+.19,y,z:z-2.213,
  yaw:Math.atan2(.3,-2.213+front),pitch:Math.atan2(1.254-1.65,Math.hypot(.3,2.213-front))}
const view={from:table(-.081,1.318,2.671),to:table(-.007,1.286,.114)}
const brief='Press E to open the fan all the way and reveal its blue spiral. Turn the brooch rim three times to light the matching sign. Choose a sleeve or a velvet box below.'
function build({solid}){
  solid(stop.name,x-1.185,x+1.185,z-.62,z+.62,y,y+2.524)
}
export default {stop,view,brief,build}
