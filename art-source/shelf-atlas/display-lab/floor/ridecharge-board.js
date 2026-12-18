// A 16 cm fingerboard on the short end of Flick Court. Solve for the
// two axle heights on the curved plywood. The centre jump starts and
// ends in the flat stretch so all four wheels land at the same time.
import {Group,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three'
import {box,disc,merge,panel,rounded,step} from './gearbench-parts.js'
import {tube} from './pocketjam-parts.js'

const {PI,sin,cos,abs,atan2,hypot,max,asinh}=Math
const lime=0xc5ff0e,mint=0x11eff0,pink=0xff1684,ink=0x16142a,steel=0xa7a6c6
const plum=0x361950,wood=0xbd7744,black=0x0e0b1c
const start=420,flat=195,launch=140,axle=46,wheel=10
const wait=.234,ramp=.58,speed=(start-launch)*PI/(2*ramp)
const hang=launch*2/speed
export const takeoff=wait+ramp,landing=takeoff+hang,rideTime=landing+ramp
export function plywood(x){
  const a=max(0,abs(x)-flat)
  return 26+.001*a*a
}
function distance(x){
  const u=max(0,abs(x)-flat)*.002
  return Math.sign(x)*(Math.min(flat,abs(x))+250*(u*hypot(1,u)+asinh(u)))
}
function rolling(x){
  let angle=0,back,front
  for(let i=0;i<4;i++){
    const delta=axle*cos(angle)
    back=plywood(x-delta)
    front=plywood(x+delta)
    angle=atan2(front-back,delta*2)
  }
  return {x,y:(front+back)*.5+wheel/cos(angle),angle}
}
export function ride(t,side,flip){
  const point=(low,high,u)=>low+(high-low)*cos(u*PI*.5)
  let x
  if(t<wait)x=start
  else if(t<takeoff)x=point(launch,start,(t-wait)/ramp)
  else if(t<landing)x=launch-(t-takeoff)*speed
  else if(t<rideTime)x=-point(launch,start,(rideTime-t)/ramp)
  else x=-start
  const pose=rolling(side*x),a=Math.min(hang,max(0,t-takeoff)),u=a/hang
  pose.y+=4905*a*(hang-a)
  pose.angle-=side*.34*sin(2*PI*u)
  pose.spin=flip?2*PI*step(.039,.961,u):0
  pose.roll=(distance(side*start)-distance(pose.x))/wheel
  return pose
}
function course(g){
  const points=Array.from({length:59},(_,i)=>[(i-29)*20,plywood((i-29)*20)])
  panel(g,wood,[[-580,0],...points,[580,0]],0,172,1)
  for(const s of [-1,1]){
    tube(g,s===1?mint:pink,points.map(([x,y])=>[x,y,s*73]),4,42)
    rounded(g,ink,0,-23,86*s,1159,64,16,7)
    for(let i=0;i<6;i++)box(g,i%2?lime:pink,s*(304+41*i),-20,96,18,47,6).rotation.z=-.399
    rounded(g,plum,s*544,66,89,61,126,11,5)
    disc(g,mint,s*544,66,95,18,11)
    rounded(g,ink,s*410,-27,14,81,58,156,11)
  }
  for(const x of [-launch,launch])box(g,pink,x,27.4,0,9,2,137)
  for(let i=0;i<9;i++)box(g,i%2?lime:black,0,27.6,(i-4)*16,24,2,16)
  rounded(g,plum,0,-24,94,244,104,38,18)
  rounded(g,black,0,-24,110,229,97,11,5)
}
function skate(badge){
  const board=new Group(),g=new Group(),axles=[]
  board.name='Turbo Shift fingerboard'
  panel(g,ink,[[-80,30],[-78,35],[-54,26],[54,26],[78,35],[80,30],[55,19],[-55,19]],0,66,1)
  for(const s of [-1,1]){
    box(g,mint,0,22,s*33,107,3,2)
    rounded(g,lime,66*s,31,0,22,5,58,2).rotation.z=.354*s
    for(const k of [-1,1]){
      const stud=disc(g,steel,48*s,27,19*k,2,3)
      stud.rotation.x=PI/2
    }
    const wheels=new Group()
    rounded(g,pink,s*axle,15,0,15,12,29,5)
    disc(wheels,steel,0,0,0,4,72)
    for(const k of [-1,1]){
      disc(wheels,pink,0,0,k*30,wheel,13)
      disc(wheels,lime,0,0,k*37,7,2)
      disc(wheels,ink,0,0,k*39,3,3)
      disc(wheels,ink,0,5,k*38,1.7,3)
    }
    const hub=merge('Turbo axle '+(s<0?1:2),wheels,54)
    hub.position.x=s*axle
    board.add(hub)
    axles.push(hub)
    const logo=badge('turbo',86,39.34)
    logo.name=s>0?'Turbo Shift grip':'Turbo Shift underside'
    logo.position.y=s>0?27.55:17.44
    logo.rotation.x=-s*PI/2
    board.add(logo)
  }
  board.add(merge('Kicktail deck',g,49))
  return {board,axles}
}
// Project the contact patch onto the actual curve, softening its weight
// as the four wheels leave the flat take-off strip.
function contact(){
  const surface=new PlaneGeometry(2,2,12,1).rotateX(-PI/2)
  const shadow=new Mesh(surface,new MeshBasicMaterial({
    color:0x220829,transparent:true,depthWrite:false
  }))
  shadow.frustumCulled=false
  shadow.name='Board shadow'
  const p=surface.attributes.position
  function pose(x,y,angle){
    const lift=step(16,169,y-plywood(x))
    for(let i=0;i<p.count;i++){
      const u=(i%13-6)/6,side=i<13?-1:1
      const a=x+u*83*cos(angle)
      p.setXYZ(i,a,plywood(a)+3.1,side*(1-.13*u**4)*(35+lift*10))
    }
    p.needsUpdate=true
    shadow.material.opacity=.356-.275*lift
  }
  return {shadow,pose}
}
export function fingerboard(badge){
  const root=new Group(),g=new Group(),bulbs=new Group()
  course(g)
  const {board,axles}=skate(badge),patch=contact()
  const mark=badge('turbo',191,87.4)
  mark.name='Turbo Shift badge'
  mark.position.set(0,-24,118)
  for(const s of [-1,1])for(let i=0;i<3;i++)
    disc(bulbs,lime,s*(154+47*i),-21,99,11,11)
  const lights=merge('Trick lamps',bulbs)
  root.add(merge('Fingerboard halfpipe',g),mark,board,lights,patch.shadow)
  function pose(t,side,flip){
    const {x,y,angle,spin,roll}=ride(t,side,flip)
    patch.pose(x,y,angle)
    board.position.set(x,y,0)
    board.rotation.set(spin,0,angle,'ZXY')
    for(const hub of axles)hub.rotation.z=roll
    lights.material.color.setScalar(flip?1:.316)
    lights.material.emissive.setHex(lime).multiplyScalar(flip?.517:0)
  }
  return {root,pose}
}
