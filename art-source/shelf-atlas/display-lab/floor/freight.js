// The gallery ends at the outer sill (z 42.60). Reserve the next 20 cm
// for two independent sets of telescoping shutters, then 2.8 m of car.
import { PLAYER } from '../../../../archive/gray-store/src/game/player-state.js'
import { STEP } from './curve.js'

export const freightShaft={x:-31.9,z:44.2,name:'Freight Lift'}
const {x,name}=freightShaft
const left=x-1.55,right=x+1.55,front=42.8,back=45.6
// Compare the player's faces directly with the collision planes. Subtracting
// the shaft centre first can round exact right-wall contact out of the car.
export const inFreightCar=p=>p.x-PLAYER.halfWidth>=left && p.x+PLAYER.halfWidth<=right &&
  p.z-PLAYER.halfWidth>=front && p.z+PLAYER.halfWidth<=back
const height=15.6
const ink='#211a40', iron='#413365', brass='#f3ac39', cream='#fff3c5'
const green='#096275', mint='#76efd4', red='#d6414b'
const sides=[-1,1]

export function freightWalls(solid){
  const wall=(a,b,z,Z)=>solid(name,a,b,z,Z,0,height)
  wall(x-1.75,left,front,back)
  wall(x-1.75,x-1.2,42.6,front)
  wall(right,x+1.75,front,back)
  wall(x+1.2,x+1.75,42.6,front)
  wall(x-1.75,x+1.75,back,45.8)
  for(let i=0;i<3;i++)solid(name,x-1.2,x+1.2,42.6,front,i*STEP+2.6,i===2?height:(i+1)*STEP-.04)
}

export function freightTower({put,box,label}){
  const block=(u,...args)=>box(x+u,...args)
  const sign=(text,u,y,w,h,bg=ink,fg=cream)=>label(text,x+u,y,42.596,Math.PI,w,h,bg,fg)
  block(0,height/2,45.766,3.5,height,.068,iron)
  block(0,height-.06,44.2,3.5,.12,3.2,ink)
  for(const s of sides){
    block(s*1.709,height/2,44.178,.082,height,3.156,iron)
    block(s*1.44,height/2,42.692,.458,height,.156,green)
    block(s*1.242,height/2,42.618,.084,height,.035,brass)
  }
  for(let i=0;i<3;i++){
    const base=STEP*i, cap=i===2?height:base+STEP
    const tint=[green,red,iron][i]
    // The lintel hides the three leaves when the gate is raised.
    block(0,(cap+base+2.6)/2,42.61,2.42,cap-base-2.6,.018,ink)
    block(0,base+2.985,42.608,2.41,.632,.016,iron)
    // Keep the top edge inside the cart-height view from receiving.
    sign('FREIGHT LIFT',0,base+3.002,2.24,.264,iron)
    sign('LOCKSTEP   •   CARGO',0,base+2.777,1.94,.152,iron,mint)
    for(const s of sides){
      const u=s*1.474
      block(u,base+1.283,42.616,.355,2.566,.018,ink)
      sign('0'+(i+1),u,base+2.275,.339,.336,tint)
      for(let j=0;j<6;j++)
        block(u,base+.16+j*.168,42.604,.312,.086,.008,brass,0,0,-s*.416)
      for(const y of [1.256,1.535,1.814]){
        put('gem',x+u,y+base,42.604,.116,.179,.008,mint)
      }
      for(let j=0;j<3;j++)
        block(s*(.485+j*.205),base+3.723-j*.084,42.606,.518,.086,.012,brass,0,0,s*.31)
      block(s*1.7,base+1.892,44.2,.10,.143,3.18,brass)
    }
    put('gem',x,base+3.67,42.607,.517,.657,.013,brass)
    put('gem',x,base+3.67,42.605,.356,.486,.009,mint)
    block(0,base+.003,42.697,2.4,.016,.194,brass)
    for(let j=-6;j<=6;j++)block(j*.179,base+.012,42.697,.081,.006,.156,ink,0,.46)
  }
}
