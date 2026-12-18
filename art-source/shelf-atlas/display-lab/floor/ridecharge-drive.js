// Keep the steering column behind the padded jaws until they open. The
// board lifts clear of the low centre bumper before it crosses the bays.
import {step} from './gearbench-parts.js'
import {laneX} from './ridecharge-feature.js'

const withdraw=.688,cross=1.02,charge=.879
const ready=()=>({lane:0,docked:true,level:.434})
function trip(from,goal,start){
  const change=from.lane!==goal.lane
  const out=from.docked&&(change||!goal.docked)?withdraw:0
  const transfer=change?cross:0
  const park=goal.docked&&(!from.docked||change)?withdraw:0
  const seated=out+transfer+park
  const duration=seated+(goal.docked?charge:0)
  function frame(t){
    const dt=t-start,arrive=dt-out-transfer
    const clamps=[0,0],levels=[0,0]
    let back=from.docked?0:1
    if(out){
      back=step(.2,out,dt)
      clamps[from.lane]=1-step(0,.179,dt)
      levels[from.lane]=from.level*clamps[from.lane]
    }
    if(park&&arrive>=0){
      back=1-step(0,.489,arrive)
      clamps[goal.lane]=step(.498,park,arrive)
    }else if(!park&&goal.docked)clamps[goal.lane]=1
    if(goal.docked&&dt>=seated){
      const v=dt-seated,a=step(.083,charge,v)
      const trough=park?0:from.level*(1-step(0,.129,v))
      levels[goal.lane]=Math.max(trough,.182+.818*a+.33*Math.sin(a*Math.PI*3)**2)
    }
    const u=change?step(out,out+transfer,dt):0
    const x=laneX[from.lane]+(laneX[goal.lane]-laneX[from.lane])*u
    return {x,back,clamps,levels}
  }
  return {frame,end:start+duration}
}
function rest({lane,docked,level}){
  const clamps=[0,0],levels=[0,0]
  clamps[lane]=Number(docked)
  levels[lane]=level
  return {x:laneX[lane],back:docked?0:1,clamps,levels}
}
function goal(state,request){
  const lane=request.lane??state.lane
  const docked=request.charge||lane!==state.lane||!state.docked
  return {lane,docked,level:Number(docked)}
}
export function drive(reduced){
  let state=ready(),motion=null,next=null
  function reset(){state=ready();motion=next=null}
  function begin(request,t){
    if(motion){
      next=request
      return
    }
    const target=goal(state,request)
    if(!reduced)motion=trip(state,target,t)
    state=target
  }
  function at(t){
    while(motion&&t>=motion.end){
      const {end}=motion
      motion=null
      if(next){
        const request=next
        next=null
        begin(request,end)
      }
    }
    return motion?motion.frame(t):rest(state)
  }
  function label(i){
    const target=next?goal(state,next):state
    return target.docked&&target.lane===i?'Release Zoomkin':'Dock Zoomkin on the '+(i?'right':'left')
  }
  return {reset,begin,at,label,moving:()=>!!motion}
}
