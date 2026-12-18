// The last recessed panel between Ready for Pickup and the freight gate.
// Positive u runs toward the dock. Positive depth faces the cart lane.
export const station={x:-30.17,y:0,z:21.445,yaw:-Math.PI/2}
const {x,z,yaw}=station
const lane=-33.65,front=1.179,focus=-.658
const dx=x-lane-front
const stop={name:'Crew • SweepVolt SV-42',x:lane,y:0,z,
  yaw:yaw+Math.atan2(-focus,dx),pitch:Math.atan2(.713-1.65,Math.hypot(dx,focus))}
const view={from:[-33.668,1.12,z+.241],to:[-30.939,1.031,z+.013]}
const brief='Choose Explore store. Point at the SV-42 and press E to scrub or park. Use the tap, wringer and mop clips beside the sink. The cart lane stays open.'
export const equipment=[
  {front,u:focus,h:.713,w:1.817,height:1.366,actions:['Run the SweepVolt','Squeegee and park']},
  {front:.652,u:.613,h:.957,w:.829,height:1.312,actions:['Fill the rinse basin','Drain the basin']},
  {front:.717,u:1.202,h:.447,w:.469,height:.844,actions:['Press the wringer','Lift the wringer']},
  {front:.255,u:1.596,h:1.315,w:.454,height:1.593,actions:['Release the mop clips','Hang up the mop']}
]
function build({box,solid}){
  solid(stop.name,x-1.492,x-.005,z-1.897,z+1.897,0,2.495)
  const block=(u,h,v,w,H,d,c)=>box(x-v,h,z+u,d,H,w,c)
  const base='#555651',floor='#8e8a7e',trim='#b8ac98',line='#df9b2d'
  block(0,.009,.749,3.777,.018,1.476,floor)
  block(0,1.218,.039,3.79,2.436,.064,base)
  for(let i=0;i<6;i++)block((i-2.5)*.63,1.246,.077,.621,2.335,.036,trim)
  block(0,.083,.112,3.79,.132,.051,base)
  for(const u of [-1.758,.325])block(u,.021,.814,.027,.006,1.172,line)
  for(const v of [.229,1.401])block(-.716,.021,v,2.107,.006,.026,line)
  for(const [u,w] of [[-1.526,.102],[-1.163,.05],[-.349,.075],[-.219,.11],[.094,.047]]){
    block(u,.025,1.4,w,.003,.029,floor)
  }
}
export default {stop,view,brief,build}
