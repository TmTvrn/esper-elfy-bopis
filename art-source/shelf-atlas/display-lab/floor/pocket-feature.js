// Three of the six repeated handheld lanes under PLAY BIG. Leave an
// exposed original of each handheld on either side of this tester bar.
import {loopWalls} from './loop-walls.js'
import {STEP} from './curve.js'

const arcade=loopWalls.find(wall=>wall.key==='arcadewall')
export const bay=3.355-3.769/12
export const deck=1355
const x=-29.83,y=STEP*arcade.level,z=arcade.z-bay,yaw=Math.PI/2
// Millimetres from the centerline of the clip-on shelf. Front-to-back
// pitches include the air gap between Claude's square folding cartons.
export const crush={id:'crush-protocol-heart-lock',name:'Crush Protocol',price:22,
  u:-.771,capacity:4,side:200,depth:80,base:67,accent:0xff3792,ink:0x331040}
export const patrol={id:'ghoul-patrol-searchlight',name:'Ghoul Patrol',price:26,
  u:.747,capacity:3,side:300,depth:100,base:17,accent:0xbcff35,ink:0x341858}
export const games=[crush,patrol]
export const heart=-341,sweep=243
const gameSlots=games.map(({u,id,side,base})=>{
  const top=deck+base+side+8,bottom=deck-65
  return {id,u,w:Math.max(259,side+24)/1000,h:(top+bottom)/2000,height:(top-bottom)/1000}
})
export const controls=[
  ...[-1,1].map(side=>({u:(heart+side*137)/1000,w:.267,h:1.592,height:.327})),
  {u:sweep/1000,w:.527,h:1.58,height:.417}
]
export const pocketBank={x,z,y,yaw,front:1.577,reach:1.84,slots:gameSlots}

const {u,h}=controls[0],distance=2.69
const stop={name:'Pocket Arcade • Heart lock & Night Sweep',x:x+distance,y,z:z-u,yaw,
  pitch:Math.atan2(h-1.65,distance-pocketBank.front)}
const view={from:[x+2.474,y+1.303,z],to:[x+1.441,y+1.617,z]}
export default {stop,view,
  brief:'Choose Explore store. Follow the arrows with E on the two pink pads to unlock a charm. Turn the eye to catch a wisp. Aim at either box and press E to take it, then Q for Star Post.'}
