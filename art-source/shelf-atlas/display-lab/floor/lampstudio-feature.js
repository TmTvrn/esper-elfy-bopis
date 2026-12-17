// The east-facing half of the reading table, beside Lunar Vine.
import {STEP} from './curve.js'

const x=24.22,z=8.21,y=2*STEP,yaw=Math.PI/2,front=.725
export const booth=(u,h,v)=>[x+v,y+h,z-u]
export const lights=[
  ['clearspace-grove','Halo Stack • Color mobile',19,'clear space hanging wheel lilac'],
  ['glass-grove-grove','Glass Grove • Light tree',34,'gold leaves reading light snap crystal'],
  ['prana-pulse-grove','Pulse Garden • Rhythm lamp',29,'sound tap drum Echo Pulse Noise Parade keyboard']
].map(([id,name,price,keywords],i)=>({id,name,price,keywords,job:'retail/'+id,capacity:2,u:.448*(i-1)}))
export const demos=lights.map(({u})=>({u,w:.439,h:1.294,height:1.133}))
export const bank={x,z,y,yaw,front,reach:2.35,slots:lights.map(({u,id})=>({id,u,w:.439,h:.39,height:.625}))}
const stop={name:'Stillgrove • Lamp studio',x:x+front+1.638,y,z,yaw,pitch:Math.atan2(demos[1].h-1.65,1.638)}
const view={from:booth(-.221,1.39,2.861),to:booth(-.014,1.354,.217)}
const brief='Press E to turn the mobile, snap on the leaves or tap out the Echo Pulse rhythm. Try the drum beside the keyboard at Noise Parade. The boxed lights are below.'
function build({solid}){
  solid(stop.name,24.22,24.97,7.52,8.9,y,y+2.807)
}
export default {stop,view,brief,build}
