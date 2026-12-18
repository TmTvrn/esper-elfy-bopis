// Two repeated gift-set bays below CRACK THE CODE. The original third
// facing is exposed, with all three lower rows and all keepers undisturbed.
import {puzzleWall} from './puzzle-wall.js'
import {STEP} from './curve.js'

const ledge=.015+(2.74-.054)/6
export const deck=1203
export const latch={id:'matts-latch-hideout',name:'Latch Pocket Hideout',u:-.713,
  height:300,depth:150,price:26,capacity:2,trim:0xdb282c}
export const sector={id:'sector-13-puzzle-vault',name:'Sector 13',u:-.139,
  height:300,depth:120,price:24,capacity:2,trim:0xff8b12}
// The two Renewal studies are successive horizons of a single boxed toy.
export const renewal={id:'renewal-portal',name:'Renewal Turn Gate',u:.722,
  height:330,depth:200,price:32,capacity:2,trim:0x31defe}
export const kits=[latch,sector,renewal]
export const rooms={latch:-425,sector:147,renewal:435}
export const controls=[
  {u:rooms.latch/1000,w:.244,h:1.5,height:.72},
  ...[-1,1].map(s=>({u:(rooms.sector+s*61)/1000,w:.121,h:1.5,height:.72})),
  {u:rooms.renewal/1000,w:.245,h:1.5,height:.72}
]
const x=puzzleWall.x-ledge,z=puzzleWall.z,y=STEP*puzzleWall.level,yaw=Math.PI
export const lockBank={x,y,z,yaw,front:1.605,reach:1.88,
  slots:kits.map(({id,u,height})=>({id,u,w:.307,h:(deck+height-25)/1000,height:(height+43)/500}))}
const {u,h}=controls[1],d=2.624
const stop={name:'Puzzle Palace • Three little locks',x:x-u,y,z:z-d,yaw,pitch:Math.atan2(h-1.65,d-lockBank.front)}
const view={from:[x,y+1.334,z-2.497],to:[x,y+1.654,z-1.403]}
export default {stop,view,
  brief:'Choose Explore store. Use E on each wheel to dial 13, then try the red shutter and the turning portal. Aim at a box and press E to take one. Q visits Star Post.'}
