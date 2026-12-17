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

// Local life opposite the Loop stop. The long curled crest borrows
// Sporelight Drifter’s luminous rim (Gallery 79), the three independently
// aimed lenses come from Sowerby Drift (49) and the resonating chambers
// below them are inspired by Gourdmaestro (308).
function lanternColony({put,box}){
  const ink='#191534',teal='#087884',aqua='#36dbdb',mint='#99ffdf',violet='#7447bc'
  const brass='#bd5925',gold='#ffb330',ivory='#fff6ce',coral='#fa4366'
  const oval=(u,y,z,w,h,c,a=0)=>put('bead',shaft.x+u,STEP+y,z,w,h,.048,c,0,0,a)
  const gem=(u,y,z,w,h,c,a=0)=>put('gem',shaft.x+u,STEP+y,z,w,h,.056,c,0,0,a)
  const light=(u,y,z,d,c)=>put('bulb',shaft.x+u,STEP+y,z,d,d,.028,c)
  function line(u,h,v,k,z,d,c){
    box(shaft.x+(u+v)/2,STEP+(h+k)/2,z,Math.hypot(v-u,k-h)+d*.23,d,.031,c,0,0,Math.atan2(k-h,v-u))
  }
  // The floating hood grows one rolled edge and two trailing feelers.
  // The dots brighten as the rim uncoils into the hollow at the tip.
  function curl(path){
    for(let i=1;i<path.length;i++){
      const [x,y,w]=path[i-1],[u,v]=path[i]
      line(x,y,u,v,.035,w+.067,ink)
      line(x,y,u,v,.068,w,gold)
      line(x,y,u,v,.1,w*.69,teal)
      if(i%2)light(x,y,.129,w*.327,mint)
    }
  }
  curl([[-.71,3.517,.356],[-1.17,3.716,.312],[-1.428,4.017,.269],[-1.846,4.216,.235],
    [-2.253,4.234,.206],[-2.592,4.073,.187],[-2.745,3.781,.167],[-2.733,3.48,.144],
    [-2.556,3.248,.122],[-2.266,3.167,.107],[-2.035,3.266,.093],[-1.979,3.475,.073],[-2.112,3.623]])
  curl([[.414,3.476,.339],[1.016,3.199,.291],[1.44,3.138,.248],[1.802,3.244,.22],
    [2.147,3.576,.176],[2.412,3.667,.123],[2.658,3.614,.093],[2.741,3.392]])
  curl([[.714,3.497,.208],[1.102,3.548,.158],[1.517,3.886,.126],
    [1.79,4.226,.105],[2.137,4.322]])
  for(const [x,y,d,c] of [[-2.16,3.651,.342,coral],[2.725,3.364,.293,aqua],[2.179,4.34,.362,gold]]){
    gem(x,y,.114,d+.11,d*1.4+.108,ink,.249)
    gem(x,y,.153,d,d*1.4,c,.249)
    gem(x,y,.181,d*.48,d*.847,ivory,.249)
  }
  // A sloping row of loose light beads is gathering in the throat.
  for(let i=0;i<7;i++){
    const x=-2.826+.286*i,h=2.977-.182*Math.sin(i*.517),d=.186-.017*i
    oval(x,h,.043,d+.067,d+.067,ink)
    light(x,h,.084,d,i%2?gold:ivory)
  }
  const hub=-.136
  for(const [u,y,d,lean] of [[-.913,4.085,.432,-.029],[-.176,4.335,.583,.021],[.606,4.159,.476,.05]]){
    const stem=hub+.364*(u-hub)
    line(stem,3.622,u,y,.064,d*.451,ink)
    line(stem,3.622,u,y,.103,d*.259,coral)
    line(stem+.011,3.632,u+.011,y,.127,d*.074,gold)
    for(const [i,c] of [ink,gold,coral,ivory].entries()){
      const w=d*(1-i*.136)
      oval(u,y,.144+i*.029,w,w,c)
    }
    gem(u+lean,y-.014,.257,d*.343,d*.576,ink,-lean*3)
    light(u+lean-.027,y+.044,.291,d*.129,mint)
  }

  // Enamel hood, beaded fringe and an open row of warm sound chambers.
  oval(hub,3.265,.126,1.473,1.235,ink)
  oval(hub,3.13,.15,1.287,.918,violet)
  oval(hub,3.117,.166,1.199,.857,ink)
  for(let i=-2;i<=2;i++){
    const d=Math.abs(i),u=hub+i*.195,v=2.976+.037*d
    gem(u,v,.19,.231,.538-.088*d,brass)
    gem(u,v,.22,.174,.448-.076*d,gold)
    gem(u,v,.248,.079,.316-.047*d,ivory)
  }
  oval(hub,3.66,.155,1.427,.563,ink)
  oval(hub,3.637,.184,1.289,.496,aqua)
  oval(hub,3.423,.18,2.064,.49,ink)
  oval(hub,3.462,.205,1.972,.424,gold)
  oval(hub,3.443,.235,1.876,.35,teal)
  for(let i=-4;i<=4;i++){
    const a=i*.299
    light(hub+.881*Math.sin(a),3.482-.077*Math.cos(a),.268,i%2?.067:.092,mint)
  }
  gem(hub,3.628,.259,.286,.378,ink)
  gem(hub,3.627,.289,.205,.286,gold)
  light(hub,3.635,.32,.096,ivory)
  for(const [x,y,k] of [[-2.798,4.425,.126],[-1.458,3.153,.135],[.96,2.835,.116],
    [1.263,4.362,.116],[1.662,2.782,.159],[2.642,4.142,.141],[2.253,3.014,.096]]){
    gem(x,y,.044,k*.589,k*2.245,gold)
    gem(x,y,.046,k*1.7,k*.601,ivory)
  }
}

export function liftLandings({put,box,label}){
  const {x}=shaft,ink='#231638',cream='#ffefc4',gold='#ffb747',mint='#80efd5'
  lanternColony({put,box})
  // Keep just the arrows upstairs, preserving the view of the town.
  for(const s of [-1,1]){
    for(const [i,h,displacement,text] of [
      [1,1.51,.102,s<0?'CHIMEPUFF PICNIC':'35   HERO HALL'],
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
  box(x,STEP+2.244,.05,3.534,.607,.036,ink)
  label('02    /    THE LOOP',x,STEP+2.244,.074,0,3.385,.524,ink,cream)
}
