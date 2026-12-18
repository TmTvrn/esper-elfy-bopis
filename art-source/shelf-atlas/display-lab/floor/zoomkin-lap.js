// Metres along the centre line of a closed, banked oval. The same
// distance drives the model, the gates and the finish-line timing.
const {PI,abs,sin,cos,min,max}=Math
const straight=4.2,radius=4.9,bend=PI*radius
export const length=4*straight+2*bend
export const gates=[-1,1,0,-1,0,1,-1,1].map((lane,i,all)=>({
  lane,at:length*(i+1)/(all.length+1)
}))
export const gateWidth=.5
export const laneName=lane=>lane<0?'Inside':lane>0?'Outside':'Centre'
export const laneInk=lane=>lane<0?0x61ffc8:lane>0?0xff8842:0xffe68a

export function road(distance,offset=0){
  // Mirror the second half round the centre. An eased cross slope
  // joins the bank to the flats with no step under the hover pads.
  let d=((distance+straight)%length+length)%length
  const mirror=d>=length/2
  if(mirror)d-=length/2
  const angle=max(0,d-2*straight)/radius
  const x=d<=2*straight?d-straight:straight+radius*sin(angle)
  const z=radius*cos(angle)
  const heading=angle+(mirror?PI:0),bank=.34*sin(angle)**2
  return {x:(mirror?-x:x)+offset*sin(heading),z:(mirror?-z:z)+offset*cos(heading),
    y:.37+bank*(1.42+offset),bank,heading}
}

export function newLap(){
  return {phase:'ready',distance:0,time:0,speed:0,lane:0,lean:0,sideSpeed:0,
    hits:0,streak:0,points:0,results:[],flash:0}
}

// Advance in small steps so crossing a gate on a slow touch device
// gives the same judgement as crossing it between two fast frames.
export function advance(lap,controls,seconds){
  if(lap.phase!=='running'||!(seconds>0))return
  const steering=Number(!!controls.right)-Number(!!controls.left)
  const speed=controls.brake?1.12:controls.boost?4.9:2.36
  for(let left=seconds;left>0;){
    const dt=min(left,1/120)
    left-=dt
    lap.flash=max(0,lap.flash-dt)
    lap.speed+=(speed-lap.speed)*(1-Math.exp(-dt*4))
    const accel=(steering-lap.lane)*63-lap.sideSpeed*14
    lap.sideSpeed+=accel*dt
    lap.lane+=lap.sideSpeed*dt
    lap.lean+=(lap.sideSpeed*.13-lap.lean)*(1-Math.exp(-dt*9))
    const dx=lap.speed*dt
    lap.time+=min(dt,(length-lap.distance)/lap.speed)
    lap.distance+=dx
    const target=gates[lap.results.length]
    if(target&&lap.distance>=target.at){
      const error=abs(lap.lane-target.lane)
      const hit=error<=gateWidth
      lap.streak=hit?lap.streak+1:0
      const award=hit?100+10*lap.streak+(lap.speed>4?30:0)+(error<.18?15:0):0
      if(hit)lap.hits++
      lap.points+=award
      lap.results.push(award)
      lap.flash=.72
    }
    if(lap.distance>=length){
      lap.phase='finished'
      lap.speed=lap.lean=lap.lane=lap.sideSpeed=0
      lap.distance=length
      break
    }
  }
}
