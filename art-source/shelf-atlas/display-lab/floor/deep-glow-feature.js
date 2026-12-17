// Station scene 002, the four sorting bins under Cave Creatures.
// All five products share one price rail, including the cloak pin.
import {stationWalls} from './station-walls.js'

const geode=stationWalls.find(wall=>wall.key==='geode')
const x=-29.83,z=geode.z-4.186,yaw=Math.PI/2
export const deck=1310
export const minerals=[
  ['gazestone','Gazestone','Jade',-1.101,12,0x09393e,0x15aa85,0x8dfcd1],
  ['quakebelly','Quakebelly','Lava rock',-.723,-10,0x511932,0xdb3e28,0xffb267],
  ['corona','Corona','Calcite',.723,-6,0x533052,0xe79227,0xffec82],
  ['sulkstone','Sulkstone','Slate',1.101,-8,0x28205c,0x7765e2,0xc7c2ff]
].map(([model,name,mineral,u,angle,ink,core,edge])=>({
  id:'geode-'+model,name,model,mineral,u,angle,ink,core,edge,capacity:3,price:28
}))
export const clasp={id:'plume-shard',name:'Plume Shard',mineral:'Cloak clasp',
  ink:0x102234,core:0x21857c,edge:0x84f4ec,u:.395,capacity:3,price:18}
export const products=[...minerals,clasp]
// One sealed case and one spine at each bay of the upper shelf.
export const reserve=minerals.map((p,i)=>{
  const u=(i-1.5)*636,side=Math.sign(u)
  return {p,face:u+side*106,spine:u-side*170,bottom:1832-deck,z:1191}
})
export const stage={u:-.134,w:.72,h:1.541,height:.596,label:'Crack the geode'}
export const deepBank={x,z,yaw,front:1.514,reach:1.94,
  slots:products.map(({id,u,model})=>({id,u,w:model ? .344 : .252,h:1.477,height:.462}))}

const {u,h}=stage,distance=2.703
const stop={name:'Deep Glow • Crack the geode',x:x+distance,z:z-u,y:0,yaw,
  pitch:Math.atan2(h-1.65,distance-deepBank.front)}
const view={from:[x+2.804,1.511,z],to:[x+1.414,1.68,z]}
export default {stop,view,
  brief:'Choose Explore store. Press E to crack the geode and unfold the clasp. Aim at a box or pin and press E to take it. Q visits Star Post.'}
