// Through-car lift at the front of the well. Enter from the wheel on 01,
// then walk straight out onto the front balcony on 02 or 03.
import { STEP, levelOf, levels, rampAt } from './levels.js'
import { shaft } from './lift-shaft.js'

export function liftTower({put,box,label}){
  const {x,z}=shaft
  const dark='#22183e',gold='#ffb747',cream='#fff2c8',plum='#713d9e',mint='#8df1cf'
  // Four uprights are outside the moving car. Alternating small diamonds
  // make the car's rise visible against the dark ceiling.
  for(const side of [-1,1]){
    const u=x+side*.976
    for(const v of [6.37,8.47]){
      put('rod',u,7.19,v,.143,14.38,.143,dark)
      put('rod',u+side*.062,7.19,v,.054,14.38,.054,gold)
      for(let i=0;i<3;i++){
        for(const y of [.1,2.65,3.06])put('rod',u,i*STEP+y,v,.183,.133,.183,gold)
        for(let j=1;j<6;j++)put('gem',u,i*STEP+.034+j*.411,v,.19,.215,.19,j%2?mint:cream)
      }
    }
    for(let i=0;i<3;i++){
      for(const y of [.073,2.79])box(u,i*STEP+y,z,.14,.12,2.146,plum)
      for(const k of [-1,1])box(u,i*STEP+2.489,z+.793*k,.085,.643,.062,gold,k*.79)
    }
  }
  for(const [i,level] of levels.entries()){
    const y=i*STEP, sign=i?-1:1, v=i?6.136:8.54, angle=i?Math.PI:0
    if(i){
      box(x,y-.076,6.193,2.081,.16,.411,dark)
      box(x,y+.011,6.193,1.62,.016,.411,level.main)
    }
    for(const k of [-1,1]){
      box(x+k*.918,y+1.302,v,.173,2.599,.138,level.dark)
      box(x+k*.851,y+1.264,v+sign*.066,.046,2.528,.036,gold)
      put('gem',x+k*.921,y+1.237,v+sign*.096,.13,.219,.091,mint)
      box(x+k*.899,y+.122,v,.195,.244,.145,gold)
    }
    box(x,y+2.696,v,2.058,.609,.15,dark)
    for(const k of [-1,1])box(x,y+2.696+k*.279,v,2.066,.043,.186,gold)
    label('LANTERN LIFT',x,y+2.746,v+sign*.081,angle,1.939,.314,dark,cream)
    label('01    •    02    •    03',x,y+2.528,v+sign*.081,angle,1.057,.138,dark,mint)
    // A split arch leaves a clear view down the shaft.
    for(const k of [-1,1]){
      box(x+k*.45,y+3.141,v,1.014,.094,.113,plum,0,0,-k*.32)
      put('gem',x+k*.743,y+3.28,v,.17,.347,.169,mint)
    }
    put('gem',x,y+3.342,v,.406,.534,.178,gold)
    put('gem',x,y+3.352,v+sign*.071,.279,.372,.104,cream)
  }
}

export const inCar=p=>Math.abs(p.x-shaft.x)<=.63 && Math.abs(p.z-shaft.z)<=.75
const ease=t=>t*t*(3-2*t)
const clamp=t=>Math.max(0,Math.min(1,t))
const gateTime=.49

// Runs after MovementSystem on the same fixed clock. Hold the rider's
// footprint while the car moves, leaving their normal look controls live.
// The two timed jobs continue using the existing ramps.
export function liftRide(player,reduced=false,car=shaft,aboard=inCar){
  let ride=null
  function begin(target){
    if(ride||!aboard(player)||!Number.isInteger(target)||target<0||target>2)return false
    const from=levelOf(player)
    if(from===target)return false
    player.stop()
    ride={from,target,x:player.x,z:player.z,elapsed:0,duration:2.75+1.55*Math.abs(target-from)}
    return true
  }
  function fixedUpdate(dt){
    if(!ride)return
    ride.elapsed+=dt
    const {x,z,elapsed,from,target,duration}=ride
    const t=clamp((elapsed-gateTime)/duration)
    const travel=reduced ? +(t>=.5) : ease(t)
    const y=STEP*(from+(target-from)*travel)
    // Movement may have sampled the closest floor during a turn.
    player.x=player.prevX=x
    player.z=player.prevZ=z
    player.y=y
    if(reduced)player.prevY=y
    player.sideSpeed=player.backSpeed=0
    if(elapsed>=duration+2*gateTime){
      player.y=player.prevY=target*STEP
      ride=null
    }
  }
  function pose(p,alpha=1){
    if(ride){
      const {elapsed,from,target,duration}=ride
      const closing=elapsed<gateTime
      const deck=closing?from:target
      const open=closing?1-ease(clamp(elapsed/gateTime)):ease(clamp((elapsed-gateTime-duration)/gateTime))
      return [alpha===1?player.y:player.prevY+(player.y-player.prevY)*alpha,deck?0:open,deck?open:0]
    }
    // The occupied ramp is also a continuous call signal. Keep the
    // gates closed and avoid popping from floor to floor at its midpoint.
    if(p===player&&rampAt(p))return [p.prevY+(p.y-p.prevY)*alpha,0,0]
    // In this single-player study the car is called to the occupied
    // floor automatically. Sliding panels retract before the threshold.
    const deck=levelOf(p)
    const near=Math.max(Math.abs(p.x-car.x)-.72,Math.abs(p.z-car.z)-1.2)
    const open=ease(clamp((1.92-near)/1.35))
    return [deck*STEP,deck?0:open,deck?open:0]
  }
  return {begin,fixedUpdate,pose,cancel(){ride=null},get target(){return ride?.target}}
}

// A moth atlas fills the blank wall opposite the Loop stop. Its lower
// wings point to the picnic terrace and Hero Hall. Hang just the smaller
// arrows at the Attic to keep its view of the town.
export function liftLandings({put,box,label}){
  const {x}=shaft, y=STEP, ink='#231638', iris='#713d9e', purple='#432453'
  const cream='#ffefc4',gold='#ffb747',teal='#107375',mint='#80efd5',rose='#ff738b'
  const oval=(u,h,z,w,d,c,a=0)=>put('bead',x+u,y+h,z,w,d,.052,c,0,0,a)
  const bar=(u,h,z,w,d,c,a=0)=>box(x+u,y+h,z,w,d,.036,c,0,0,a)
  // Echo the rosette in the elevator floor in the eyes of the wings.
  for(const s of [-1,1]){
    for(const [dx,dy,angle,r] of [[1.04,3.6,.467,1],[.809,2.88,-.369,.8]]){
      for(const [depth,scale,color] of [[.032,1.05,ink],[.064,.98,gold],[.094,.91,iris],[.122,.81,teal]]){
        oval(s*dx,dy,depth,2.23*r*scale,.899*r*scale,color,s*angle)
      }
      for(const [i,c] of [ink,cream,rose,ink].entries()){
        const d=(.596-i*.133)*r
        oval(s*dx*1.345,dy+angle*.36,.161+i*.024,d,d,c)
      }
      oval(s*(dx*1.345+.038),dy+angle*.36+.047,.26,.074,.074,cream)
      for(let j=0;j<3;j++){
        const a=angle+.282*(j-1)
        oval(s*dx*.704,dy+a*.19-angle*.93,.169,.413*r,.065,mint,s*a)
      }
    }
    bar(.223*s,4.019,.114,.659,.046,gold,s*.854)
    oval(.451*s,4.266,.134,.162,.162,cream)
    for(let i=0;i<4;i++){
      const u=s*(2.23+.439*(i%2)),h=2.44+i*.67
      bar(u,h,.055,.21,.044,gold)
      bar(u,h,.055,.044,.292,cream)
    }
    for(const [i,h,displacement,text] of [
      [1,1.51,.102,s<0?'LILY PAD PICNIC':'35   HERO HALL'],
      [2,3.44,.265,s<0?'46   DRESS CIRCLE':'40   CUDDLE CORNER']]){
      const z=displacement, v=STEP*i+h, u=x+s*1.56
      if(i===2)for(const k of [-1,1])box(u+k*1.06,v+.917,z,.047,1.57,.039,gold)
      box(u,v,z,2.978,.61,.109,ink)
      for(const k of [-1,1]){
        box(u,v+.28*k,z+.054,2.914,.04,.031,gold)
        box(u+1.203*s,v+.069*k,z+.077,.246,.075,.043,mint,0,0,-s*k*.748)
      }
      label(text,u-.186*s,v,z+.058,0,2.324,.324,ink,cream)
    }
  }
  oval(0,3.339,.202,.422,1.454,ink)
  for(let i=0;i<4;i++)oval(0,2.903+i*.182,.235,.196+i*.039,.149,i%2?mint:gold)
  oval(0,3.769,.256,.573,.514,purple)
  for(const s of [-1,1]){
    oval(s*.116,3.801,.288,.192,.238,cream)
    oval(s*.116,3.776,.313,.09,.157,ink)
  }
  bar(0,2.244,.05,3.534,.607,ink)
  label('02    /    THE LOOP',x,y+2.244,.074,0,3.385,.524,ink,cream)
}
