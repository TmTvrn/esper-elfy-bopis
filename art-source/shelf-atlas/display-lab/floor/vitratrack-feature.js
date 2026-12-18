// The two west seams meet the return cradles at z 41.98 and 42.76.
// This is a level floor finish, so the original walking surface remains.
const x=5.82,z=42.76,y=0,yaw=Math.PI
export const corner={x,y,z,yaw,front:0,reach:2.058}
export const action={u:0,w:.662,h:.008,height:.619}
const dx=.28,dz=-1.506
const stop={name:'Orbit League • Vitra track',x:x+dx,y,z:z+dz,yaw:Math.atan2(dx,dz),
  pitch:Math.atan2(action.h-1.65,Math.hypot(dx,dz))}
const view={from:[6.567,1.479,41.148],to:[5.206,.045,42.406]}
const brief='Look down and press E to turn the corner tile. Match the copper line at both seams. Watch a pulse run from one charging bay to the other.'
export default {stop,view,brief}
