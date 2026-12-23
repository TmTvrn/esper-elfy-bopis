// Design check only. Node 24, installed game dependencies. No renderer or writes.
import assert from 'node:assert/strict'
import {buildFloor} from '../../../../art-source/shelf-atlas/display-lab/floor/plan.js'
import {PLAYER} from '../../../../archive/gray-store/src/game/player-state.js'
import {sketch,solid,intersects} from '../sketch.mjs'
const {abs,sin,cos,sqrt,hypot,min,max,PI}=Math
const R=6, W=2.6, depth=2.9, cap=12, arcCap=5.4, accel=6.5, gate=.49, stroke=1.50
const cartRadius=hypot(.45,.76)
const stops=[[-15.8,10],[-15.8,58],[15.8,58],[15.8,10]]
const {world,job}=buildFloor()
const draft=sketch(world.solids)
const pad=(x,z)=>solid(['Boarding table',x-W/2,x+W/2,z-W/2,z+W/2,-depth,depth+2.3])
const current=stops.slice(0,2).map((_,i)=>draft.filter(s=>intersects(pad(...stops[i*3]),s)))
console.log('Front conflicts:',current.map(g=>[...new Set(g.map(s=>s.area))]))
const proposed=draft.filter(s=>s.area!=='Ladder Track').map(s=>s.area==='Cozy Construct'?
  {...s,minZ:s.minZ-5.8,maxZ:s.maxZ-5.8}:s)
for(const s of proposed.filter(s=>s.area==='Cozy Construct')){
 const clash=proposed.find(t=>t.area!==s.area && intersects(s,t))
 assert.ok(!clash,'Cozy conflicts with '+clash?.area)
}
for(const [x,z] of stops){
 const u=Math.sign(x)
 const lane=(a,b)=>solid(['Clear',min(u*a,u*b),max(u*a,u*b),z-1.6,z+2.4,0,2.3])
 for(const section of [pad(x,z),lane(11.3,14.5),lane(17.1,18.9)]){
  const clash=proposed.find(o=>intersects(section,o))
  assert.ok(!clash,'Landing conflicts with '+clash?.area)
 }
 proposed.push(pad(x,z))
}
const walk=job.routePlanner({solids:proposed})
for(const x of [-18,-12.9,12.9,18]){
 const p=walk({x:0,z:1.6,y:0},{x,y:0,z:10}).at(-1)
 assert.ok(p && hypot(p.x-x,p.z-10)<.001,'Front access '+x)
}
console.log('Revised front access 4/4. Rear footprints are reservations only.')
// Two long straights joined by two rounded ends. Enter every straight heading north,
// east, south or west. Angular coordinate increases from +z toward +x.
const end=[1,'turn',19.6,'turn',1]
const links=[[48],end,[48],end],starts=[],track=[]
let length=0,yaw=0,x=-15.8,z=10
for(const [i,link] of links.entries()){
 assert.ok(hypot(x-stops[i][0],z-stops[i][1])<1e-7)
 starts.push(length)
 for(const piece of link){
  const bend=piece==='turn',d=bend?PI*R/2:piece
  const [a,b,h]=[x,z,yaw]
  function sample(u){
   const turn=h+u/R
   return bend?[a+R*(cos(h)-cos(turn)), b+R*(sin(turn)-sin(h))]:[a+u*sin(h),b+u*cos(h)]
  }
  track.push({length,d,sample,bend})
  ;[x,z]=sample(d)
  if(bend)yaw+=PI/2
  length+=d
 }
}
assert.ok(hypot(x+15.8,z-10)<1e-7)
function point(s){
 s=(s%length+length)%length
 const section=track.findLast(t=>t.length<=s)
 return section.sample(s-section.length)
}
const under=proposed.filter(s=>s.area!=='Boarding table'&&s.maxY>-depth&&s.minY<-.5)
const clearance=W/2-cartRadius-.005
assert.ok(clearance>.41)
for(let s=0;s<length;s+=.01){
 const [x,z]=point(s)
 assert.ok(30-abs(x)>W/2+.005&&z>W/2+.005&&70-z>W/2+.005)
 for(const o of under){
  const d=hypot(max(0,o.minX-x,x-o.maxX),max(0,o.minZ-z,z-o.maxZ))
  assert.ok(d>W/2+.005,'Lower-level solid '+o.area)
 }
}
console.log('Track',length.toFixed(3),'m. Buffered lateral spare',clearance.toFixed(3),'m. Existing buried solids in depth band:',under.length)
// Limit both ends of each cell touching a curve. Forward propulsion and backward
// braking passes produce symmetric constant-acceleration segments in arc length.
function ride(from,to){
 const start=starts[from], delta=(starts[to]-start+length)%length
 const sign=delta<=length/2?1:-1, dist=min(delta,length-delta)
 const n=Math.ceil(dist/.02),ds=dist/n
 const v=Array(n+1).fill(cap)
 for(let i=0;i<=n;i++){
  const s=(start+sign*i*ds+length)%length
  if(track.some(t=>t.bend&&s>=t.length-ds&&s<=t.length+t.d+ds))v[i]=arcCap
 }
 v[0]=v[n]=0
 for(let i=1;i<=n;i++)v[i]=min(v[i],sqrt(v[i-1]**2+2*accel*ds))
 for(let i=n;i>0;i--)v[i-1]=min(v[i-1],sqrt(v[i]**2+2*accel*ds))
 const t=[0]
 for(let i=1;i<=n;i++){
  assert.ok(abs(v[i]**2-v[i-1]**2)<=2*accel*ds+1e-7)
  t[i]=t[i-1]+2*ds/(v[i-1]+v[i])
 }
 const duration=2*(stroke+gate)+t[n]
 function pose(at){
  const f=min(1,max(0,(min(at,duration-at)-gate)/stroke))
  const u=min(t[n],max(0,at-gate-stroke))
  let low=0, high=n
  while(low+1<high){
   const mid=(low+high)>>1
   if(t[mid]<=u)low=mid
   else high=mid
  }
  const dt=u-t[low],a=(v[high]-v[low])/(t[high]-t[low])
  const [x,z]=point(start+sign*(low*ds+v[low]*dt+.5*a*dt**2))
  return [x,-depth*f*f*(3-2*f),z]
 }
 let last=pose(0)
 for(let k=1;k<=Math.ceil(duration*120);k++){
  const p=pose(min(duration,k/120))
  assert.ok(hypot(...p.map((value,j)=>value-last[j]))<=cap/120+1e-6,'Position discontinuity')
  last=p
 }
 assert.ok(hypot(last[0]-stops[to][0],last[1],last[2]-stops[to][1])<1e-6)
 const direct=hypot(stops[from][0]-stops[to][0],stops[from][1]-stops[to][1])
 return [dist,duration,direct/PLAYER.walkSpeed,direct/PLAYER.runSpeed]
}
for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
 const result=ride(i,j), reversed=ride(j,i)
 assert.ok(abs(result[1]-reversed[1])<.001)
 console.log('ABCD'[i]+' ↔ '+'ABCD'[j],...result.map(v=>v.toFixed(2)))
}
