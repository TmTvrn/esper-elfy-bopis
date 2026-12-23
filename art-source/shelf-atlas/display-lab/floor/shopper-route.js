import {crossX,cartZ} from './counter-walk.js'
// A circuit from Luna Line, around Ink Parade, past the two Star Post
// counters and back to the airship. Both branches share the front walk.
// Distances run from the scanner in metres, not seconds or frame numbers.
import {lanes,till} from './checkout.js'
import {PLAYER} from '../../../../archive/gray-store/src/game/player-state.js'

const {hypot,abs,min,max,sin,cos,atan2,sqrt}=Math
const left=lanes[0].x, right=lanes[1].x
const gap=1.47
const customerRadius=hypot(.35,.60)
const sideBuffer=.10,frontBuffer=.16
// Use the actual cart axes. The visitor has a square collision footprint,
// so project it onto each cart axis before adding the walking margin.
function space(p,x,z){
  const dx=x-p.x,dz=z-p.z
  const half=PLAYER.halfWidth*(abs(p.fx)+abs(p.fz))
  return max(abs(dx*p.fz-dz*p.fx)-.35-half-sideBuffer,
             abs(dx*p.fx+dz*p.fz)-.60-half-frontBuffer)
}

// Inspect the swept corners as well as the nose. The maximum stopping
// distance at cruise speed is .75 m. Looking 1.1 m ahead allows the
// brakes to engage before a bend swings the side toward a visitor.
function walkingRoom(c,{x,z}){
  const d=hypot(c.pose.x-x,c.pose.z-z)
  if(d>customerRadius+1.1+Math.SQRT2*PLAYER.halfWidth+frontBuffer)return Infinity
  let previous=space(c.pose,x,z)
  for(let i=1;i<=22;i++){
    const travel=i*.05
    const ahead=space(c.path.at(c.s+travel),x,z)
    if(ahead<0 && ahead<previous){
      // A direct jump to a tour stop may place a visitor inside a cart.
      // Never close that gap further. A departing cart can roll away.
      if(previous<=0)return 0
      return travel-.05+.05*previous/(previous-ahead)
    }
    previous=ahead
  }
  return Infinity
}
const reader=till.z-.18
const north=[
  [-5.45,cartZ],[-1.13,cartZ,1.58],[-1.13,-33.5,1.12],
  [1.13,-33.5,1.12],[1.13,15.69,2.45],[-4.18,15.69]
]

// A quadratic fillet at each flagged point gives a tangent rolling turn.
// Record arc distance and exact tangent at each sample so the wheels turn
// through the same distance on a bend as on a straight.
function circuit(lane){
  const controls=[
    [lane.x,reader],
    ...lane.side<0?[[left,7.94,.33],[-12.16,6.98,.49],[-12.16,cartZ,1.95]]
      :[[right,cartZ,1.83]],
    ...north,
    ...lane.side<0?[[-12,15.69,1.83],[-12,12.02,.47],[left,11.02,.39]]
      :[[right,15.69,1.7]],
    [lane.x,reader]
  ]
  const points=[]
  let length=0,merge
  function add(x,z,u,v){
    const prev=points.at(-1),r=hypot(u,v)
    if(prev)length+=hypot(x-prev.x,z-prev.z)
    points.push({x,z,fx:u/r,fz:v/r,d:length})
  }
  add(lane.x,reader,0,-1)
  for(let i=1;i<controls.length-1;i++){
    const [a,b]=controls[i-1],[x,z,cut]=controls[i],[c,d]=controls[i+1]
    const prev=hypot(x-a,z-b), next=hypot(c-x,d-z)
    const u=(x-a)/prev,v=(z-b)/prev,w=(c-x)/next,h=(d-z)/next
    if(!cut){
      add(x,z,u,v)
      if(x===north[0][0]&&z===north[0][1])merge=length
      continue
    }
    for(let j=0;j<=32;j++){
      const t=j/32,s=1-t
      add(x+cut*(w*t*t-u*s*s),z+cut*(h*t*t-v*s*s),u*s+w*t,v*s+h*t)
    }
  }
  add(lane.x,reader,0,-1)
  function at(distance){
    const d=distance-Math.floor(distance/length)*length
    let low=0,high=points.length-1
    while(high-low>1){
      const m=(low+high)>>1
      if(points[m].d<=d)low=m
      else high=m
    }
    const p=points[low],q=points[high], f=(d-p.d)/(q.d-p.d)
    const x=p.x+(q.x-p.x)*f,z=p.z+(q.z-p.z)*f
    const yaw=atan2(p.fx+(q.fx-p.fx)*f,p.fz+(q.fz-p.fz)*f)
    return {x,z,yaw,fx:sin(yaw),fz:cos(yaw)}
  }
  return {at,length,lane,merge}
}
export const circuits=lanes.map(circuit)

// Yield at the merge to the cart with less travel remaining. On shared
// stretches a projection onto the cart's heading identifies the leader.
function roomFor(cart,carts,player){
  const {x,z,fx,fz}=cart.pose
  let free=Infinity
  for(const other of carts){
    if(other===cart)continue
    const dx=other.pose.x-x,dz=other.pose.z-z
    const merge=cart.path.merge-cart.s, ahead=other.path.merge-other.s
    if(cart.path!==other.path && abs(merge)<6 && abs(ahead)<6){
      // At the turn, allow space along both approaches before entering the
      // same strip. A centre-to-centre check alone can pinch the inside corner.
      if(merge<ahead || (merge===ahead&&cart.id<other.id))continue
      free=min(free,merge-ahead-(merge>1?2.5:gap))
    }
    const r2=dx*dx+dz*dz
    if(r2>16||dx*fx+dz*fz<=0)continue
    free=min(free,sqrt(r2)-gap)
  }
  if(player && player.y<1.66)free=min(free,walkingRoom(cart,player))
  return max(0,free)
}

// The centre walk between the two streams is just wide enough for a
// pedestrian. At the inner corner of a waiting cart, slide the blocked
// part of a forward step along the bumper into this clear strip. Never
// steer a stationary visitor, a sideways step or a head-on encounter.
// The whole strip, including the side step, is checked against the shell.
const walkEdge=.75
function passCorner(p,carts){
  const stride=abs(p.z-p.prevZ)
  if(!stride||abs(p.x-p.prevX)>1e-6||abs(p.x)>walkEdge||p.z< -28||p.z>11)return false
  const x=p.prevX-Math.sign(p.prevX)*min(stride,abs(p.prevX))
  const clears=carts.every(({pose})=>space(pose,x,p.prevZ)>=min(-.045,space(pose,p.prevX,p.prevZ)))
  if(!clears||x===p.prevX)return false
  p.x=x
  p.z=p.prevZ
  return true
}

// Cancel only the blocked component of a stride. A player placed by a
// tour shortcut inside a cart can always walk away from it.
export function avoidShoppers(p,carts,deck=0){
  if(p.y>=deck+1.66||p.y+PLAYER.height<=deck)return
  for(const {pose} of carts){
    if(abs(pose.x-p.x)>1.5||abs(pose.z-p.z)>1.5)continue
    const gap=space(pose,p.x,p.z)
    // Across the front walk, leave the full side buffer to a cart
    // already on the crossing. Stepping into its braking margin by even
    // a few centimetres can make a cart stop across both walking lanes.
    const margin=abs(p.x-crossX)<1.12&&abs(pose.z-cartZ)<.04&&pose.fx>.999?0:-.045
    if(gap>=margin)continue
    const threshold=min(margin,space(pose,p.prevX,p.prevZ))
    if(gap>=threshold)continue
    if(passCorner(p,carts))return
    // Stay inside this frame's swept rectangle, even beside the counter.
    const allowX=space(pose,p.x,p.prevZ)>=threshold
    const allowZ=space(pose,p.prevX,p.z)>=threshold
    if(allowX&&(!allowZ||abs(p.x-p.prevX)>abs(p.z-p.prevZ)))p.z=p.prevZ
    else if(allowZ)p.x=p.prevX
    else{p.x=p.prevX;p.z=p.prevZ}
  }
}

export function shopperFlow(){
  // Begin during a transaction on each lane. The next two families wait
  // behind the gold lines, with other parties already on their way in.
  const carts=[]
  function place(branch,kind,d,service=0){
    const path=circuits[branch],s=d<0?path.length+d:d
    const pose=path.at(s)
    carts.push({id:carts.length,path,kind,pose,prev:pose,s,distance:s,velocity:0,
      service,total:branch?6.8:4.6,served:0})
  }
  place(0,0,0,3.84)
  place(1,2,0,2.95)
  place(0,1,-1.54)
  place(1,0,-1.59)
  place(1,1,-9.5)
  place(0,2,-22)
  place(1,2,-29)
  place(0,0,-39)
  place(1,1,-54)
  place(0,1,21)
  place(1,0,10)
  let time=0
  function step(dt,player){
    time+=dt
    for(const c of carts){
      c.prev=c.pose
      if(c.service>0){
        c.service=max(0,c.service-dt)
        if(!c.service)c.served++
        continue
      }
      const finish=c.path.length-c.s
      const room=min(finish,roomFor(c,carts,player))
      const turn=c.path.at(c.s+.77)
      const bend=1-c.pose.fx*turn.fx-c.pose.fz*turn.fz
      const speed=min(1.52-.073*c.kind,1.57/(1+1.96*bend),sqrt(2*1.56*room))
      c.velocity=min(speed,c.velocity+dt*1.19)
      const ds=min(room,c.velocity*dt)
      c.s+=ds
      c.distance+=ds
      if(c.s>=c.path.length-1e-8){
        c.s=0
        c.service=c.total
        c.velocity=0
      }
      c.pose=c.path.at(c.s)
    }
  }
  return {carts,step,get time(){return time}}
}
