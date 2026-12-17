// Cabinet 13's collector counter. The rails at the sides of its glass top
// carry a removable shelf over the old archive cards, between the two fools.
import {anchors} from './anchors.js'
import {STEP} from './curve.js'

const [,x,z,q]=anchors[1].find(([id])=>id===20),y=STEP,yaw=q*Math.PI/2
export const deck=1208
export const files={id:'cryptid-department-evidence',name:'Cryptid Department',u:-.979,
  width:300,height:250,depth:150,price:28,capacity:3,base:14,accent:0x8ef6d7}
export const tub={id:'hazard-berry-charm-set',name:'Hazard Pulse',u:-.352,
  width:250,height:260,depth:250,price:16,capacity:2,base:14,accent:0xe691ff}
export const pouch={id:'parasite-picnic-pack-comparison',name:'Parasite Picnic pouch',u:.207,
  width:130,height:181,depth:25,price:9,capacity:6,base:72,accent:0xff8ebf}
// One character, two formats. A clear sample has the same header size
// as the blind bag but needs a deeper cavity for the three periscopes.
export const blister={...pouch,id:pouch.id+'-blister',name:'Parasite Picnic blister',u:.366,
  depth:44,price:12,capacity:4}
export const pixel={id:'rotten-cherry-arcade-mystery-pack',name:'Rotten Glitch Arcade',u:.976,
  width:300,height:330,depth:100,price:24,capacity:4,base:14,accent:0xd6ff27}
export const boxes=[files,tub,pouch,blister,pixel]
export const puzzles=[
  {u:-.663,w:.259,h:1.388,height:.504},
  {u:-.047,w:.269,h:1.394,height:.516},
  {u:.63,w:.286,h:1.375,height:.478}
]
const stock=boxes.map(({id,u,width,height,base})=>{
  const bottom=deck-72,top=deck+base+height+8
  return {id,u,w:(width+12)/1000,h:(bottom+top)/2000,height:(top-bottom)/1000}
})
export const curioBank={x,y,z,yaw,front:.94,reach:1.88,slots:stock}
const {u,h}=puzzles[1],d=2.19
const stop={name:'Cabinet 13 • The curio counter',x:x-u,y,z:z-d,yaw,
  pitch:Math.atan2(h-1.65,d-curioBank.front)}
const view={from:[x,y+1.285,z-2.105],to:[x,y+1.536,z-.828]}
export default {stop,view,
  brief:'Choose Explore store. Aim and press E to release the spring, align the clues or return a missing pixel. Take an edition from the shelf with E. Q visits Star Post.'}
