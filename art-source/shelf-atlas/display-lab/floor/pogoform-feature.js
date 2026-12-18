// The sofa turns on its own 2.50 × 1.45 m mat. Keep the fort's open
// end facing +Z. Even the moving wedge stays behind the front binding.
import {STEP} from './levels.js'

export const furniture={
  id:'pogoform-play-furniture',name:'Pogoform Play Furniture',capacity:3,
  keywords:'six piece sofa fort bolster wedge pouf furniture claim card',price:84
}
export const platform=202
export const mat={x:14.92,y:2*STEP,z:3.685,yaw:0,front:.654,reach:2.42}
export const ticket={id:furniture.id,u:.927,w:.521,h:.442,height:.621}
export const demo={u:-.238,w:1.777,h:.685,height:1.283}
const {x,y,z}=mat
const run=1.803
const stop={name:'Pogoform • Sofa and fort',x:x+demo.u,y,z:z+mat.front+run,
  yaw:0,pitch:Math.atan2(demo.h-1.65,run)}
// Look through the big arch to find the little stitched passage beyond.
const view={from:[x-.349,y+.97,z+2.12],to:[x-.036,y+.723,z+.016]}
const brief='Choose Explore store. Press E on the sofa to build a fort. Walk around the mat to see where all six pieces fit. Take a claim card on the right to buy the set.'
function build({solid}){
  solid(stop.name,x-1.25,x+1.25,z-.725,z+.725,y,y+1.74)
}
export default {stop,view,brief,build}
