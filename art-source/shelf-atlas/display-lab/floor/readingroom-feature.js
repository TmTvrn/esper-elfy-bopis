// A two-sided bench runs across the north end of the trellis. This face
// looks toward Seed Games. The chair turns the corner clear of aisle 43.
import {STEP} from './curve.js'

const x=24.22,z=8.21,y=2*STEP,yaw=-Math.PI/2,front=.701
export const nook=(u,h,v)=>[x-v,y+h,z+u]
export const goods=[
  ['fern-spiral-grove','Glowcurl • Wall puzzle',18,2,-.32,'fern spiral wooden rings'],
  ['ember-glass-grove','Ember Glass • Lantern',26,2,.32,'flame reading light table lamp'],
  ['root-rising-grove','Root & Rising • Play rug',48,3,0,'path rug woven reversible roll']
].map(([id,name,price,capacity,u,keywords])=>({id,name,price,capacity,u,keywords,job:'retail/'+id}))
export const samples=[
  {u:-.32,w:.632,h:1.274,height:1.069},
  {u:.32,w:.632,h:1.268,height:1.057},
  {u:.32,w:.632,h:2.181,height:.752}
]
export const shelf={x,z,y,yaw,front,reach:2.33,
  slots:goods.map(({id,u},i)=>i===2?{id,u,w:1.31,h:.141,height:.262}:{id,u,w:.621,h:.502,height:.433})}
const stop={name:'Stillgrove • Reading room',x:22.03,y,z:z-.32,yaw,
  pitch:Math.atan2(samples[0].h-1.65,x-front-22.03)}
// Keep the title on the hanging rug clear of the projecting sign.
const view={from:nook(.602,1.313,3.124),to:nook(.409,1.166,.38)}
const brief='Press E three times to line up the Glowcurl leaves. Turn the lantern or trace a path from the hanging rug. Pick a box or a roll below the table.'
function build({solid}){
  solid(stop.name,23.51,24.22,7.52,8.9,y,y+2.807)
  solid(stop.name,23,23.74,8.917,9.737,y,y+1.286)
}
export default {stop,view,brief,build}
