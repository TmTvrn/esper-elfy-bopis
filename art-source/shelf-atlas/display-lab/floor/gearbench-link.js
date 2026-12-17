// Link Kit's red L is the socket for a steel K. A crank drives a conrod
// and rocker above the nameplate, and a sliding piston in the lower point.
import {Group} from 'three'
import {badges} from './gearbench-feature.js'
import {
  bead,beam,box,disc,hoop,merge,panel,rivet,rounded,step,
  ink,white,steel,iron,brass
} from './gearbench-parts.js'
const {PI,sin,cos,sqrt,acos,atan2}=Math
const red=0xd1242e,wine=0x600e1b,night=0x101c31,navy=0x233851
const bronze=0xb47739,peach=0xf7c78b,gold=0xf5ae52
const baseX=19,baseY=252,crankX=60,crankY=188,radius=22
const throwArm=68,rodLength=108,pistonRod=132

function shield(g){
  const outline=[[-181,339],[-171,354],[-33,418],[0,428],[33,418],[171,354],[181,339],
    [181,125],[171,102],[16,10],[0,5],[-16,10],[-171,102],[-181,125]]
  for(const [scale,z,depth,c] of [[1,-46,106,night],[1,5,14,bronze],[.98,12,5,peach],[.96,18,10,navy],
    [.924,22,6,bronze],[.91,26,6,night]]){
    panel(g,c,outline.map(([x,y])=>[x*scale,212+(y-212)*scale]),z,depth,1.85)
  }
  // Hinge knuckles at the side, raised ribs and three angular peaks.
  for(let j=0;j<4;j++)rounded(g,j%2?bronze:iron,-182,178+j*30,-39,19,26,32,3)
  for(let i=0;i<12;i++)box(g,navy,0,166+i*13,29,316,4,5)
  panel(g,steel,[[-151,302],[-72,362],[-45,346],[0,395],[34,360],[56,373],[152,304],
    [55,346],[67,325],[10,365],[21,331],[-2,354],[-26,324],[-42,333],[-71,336]],32,6,1.2)
  for(const s of [-1,1]){
    beam(g,bronze,s*50,62,s*132,111,36,7,9)
    beam(g,steel,s*58,78,s*116,111,36,5,9)
    for(const y of [185,217])beam(g,bronze,s*118,y,s*160,y+18,37,6,7)
    rivet(g,s*151,315,35,7,bronze)
  }
  // The foot underlaps the K. Its darker recess stays visible when the
  // upper silver piece leaves the lid.
  const L=[[-99,167],[-77,301],[-92,301],[-89,322],[-32,322],[-36,301],
    [-47,301],[-63,193],[-31,193],[-28,206],[0,206],[-7,167]]
  panel(g,wine,L,44,20,3)
  panel(g,red,L,57,12,2)
  beam(g,0xff6054,-81,199,-66,299,64,4,3)
  for(const [x,y] of [[-66,311],[-22,178],[-79,179],[-69,252]])rivet(g,x,y,64,5,red)
  panel(g,iron,[[-25,227],[0,302],[32,302],[12,237],[98,171],[60,171],[6,216],
    [-3,188],[-34,188]],55,29,3)
  panel(g,steel,[[-23,229],[1,301],[30,301],[10,236],[96,172],[61,172],[5,219],
    [-5,190],[-32,190]],72,8,2)
  beam(g,white,-11,225,7,290,77,3,2)
  beam(g,ink,baseX,baseY,126,296,47,34,24)
  beam(g,iron,baseX,baseY,126,296,58,21,6)
  rounded(g,iron,12,77,63,61,69,22,6)
  rounded(g,ink,12,77,76,49,66,11)
  for(const x of [-13,37])box(g,steel,x,77,82,4,57,6)
  rounded(g,bronze,0,133,109,364,54,21,6)
  rounded(g,navy,0,133,121,356,48,5)
}
function drive(g){
  rounded(g,night,58,11,-32,448,22,154,4)
  box(g,bronze,61,19,44,432,5,7)
  for(const s of [-1,1]){
    rounded(g,navy,s*108,58,-67,26,81,54,5)
    beam(g,iron,s*108,68,s*159,21,0,16,49)
  }
  rounded(g,navy,262,99,-55,35,172,47,5)
  for(const y of [132,244]){
    box(g,iron,211,y,-38,124,14,33)
    box(g,brass,210,y,-19,123,4,6)
  }
  disc(g,iron,262,188,-32,78,40)
  disc(g,navy,262,188,0,61,25)
}
function handle(){
  const g=new Group()
  hoop(g,bronze,0,0,0,68,11)
  hoop(g,gold,0,0,7,70,4)
  for(let j=0;j<6;j++){
    const a=PI*j/3
    beam(g,brass,0,0,64*cos(a),64*sin(a),0,12,14)
    disc(g,night,68*cos(a),68*sin(a),11,5,3)
  }
  disc(g,steel,0,0,0,21,24)
  rivet(g,0,0,13,13)
  disc(g,night,64,0,28,13,42)
  bead(g,red,64,0,56,19)
  bead(g,0xff9781,59,7,71,5)
  return merge('Brass handwheel',g)
}
function rod(name,length,r,c){
  const g=new Group()
  rounded(g,c,length/2,0,0,length,r*1.3,12,2.5)
  box(g,iron,length*.5,0,6,length*.659,4,2)
  for(const x of [0,length]){
    disc(g,c,x,0,0,r,15)
    rivet(g,x,0,9,r*.771,c)
  }
  return merge(name,g)
}
export function linkKit(badge){
  const root=new Group(),frame=new Group(),k=new Group(),cam=new Group(),p=new Group()
  root.name='LK Automotive'
  shield(frame)
  drive(frame)
  const print=badge('shield',badges.shield,336,50.86)
  print.position.set(0,133,124)
  const wheel=handle()
  wheel.position.set(262,188,23)
  panel(k,steel,[[0,-17],[104,-14],[104,-22],[126,-22],[126,21],[104,21],[104,15],[0,17]],0,23,2.8)
  box(k,white,64,10,13,99,3,3)
  disc(k,iron,0,0,0,23,29)
  rivet(k,0,0,16,16)
  rivet(k,112,0,13,7,iron)
  const rocker=merge('Upper K',k)
  rocker.position.set(baseX,baseY,91)
  disc(cam,bronze,0,0,0,31,13)
  hoop(cam,peach,0,0,6,27,3)
  rivet(cam,0,0,8,9)
  disc(cam,gold,radius,0,16,9,34)
  const crank=merge('Bronze crank',cam)
  crank.position.set(crankX,crankY,88)
  const link=rod('K linkage',rodLength,11,bronze),rodToPiston=rod('Piston rod',pistonRod,11,steel)
  rounded(p,steel,0,0,0,36,39,16,4)
  for(const y of [-14,7,13])box(p,iron,0,y,8,36,3,3)
  rivet(p,0,-4,9,10,ink)
  const piston=merge('Slide',p)
  root.add(merge('Ribbed shield',frame),print,wheel,rocker,crank,rodToPiston,link,piston)
  function pose(n,t){
    const travel=step(.037,1.394,t)
    const angle=-1.1+2.13*(n%2?travel:1-travel)
    const x=crankX+radius*cos(angle),y=crankY+radius*sin(angle)
    const d=Math.hypot(x-baseX,y-baseY)
    const a=atan2(y-baseY,x-baseX)+acos((d*d+throwArm**2-rodLength**2)/(2*d*throwArm))
    const ux=baseX+throwArm*cos(a),uy=baseY+throwArm*sin(a)
    const py=y-sqrt(pistonRod**2-(x-12)**2)
    wheel.rotation.z=angle
    crank.rotation.z=angle
    rocker.rotation.z=a
    link.position.set(x,y,120)
    link.rotation.z=atan2(uy-y,ux-x)
    rodToPiston.position.set(x,y,102)
    rodToPiston.rotation.z=atan2(py-y,12-x)
    piston.position.set(12,py,113)
  }
  pose(0,2)
  return {root,pose}
}
