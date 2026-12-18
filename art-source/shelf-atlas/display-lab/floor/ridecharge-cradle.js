// A ribbed return wall, two padded sliding forks and four induction
// plates. The central medallion and both indicators use the same split
// cobalt and yellow ring as the approved Power Pro’s art.
import {CircleGeometry,Group,Mesh,MeshBasicMaterial,PlaneGeometry,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ridePrint} from './rideprints.js'
import {box,disc,merge,rounded} from './gearbench-parts.js'
import {corner} from './vitratrack-feature.js'
import {dock,laneX} from './ridecharge-feature.js'
import {forkY,forkZ,oval,pads,trace} from './ridecharge-scooter.js'

const {PI}=Math
const ink=0x121622,graphite=0x363d4b,steel=0x778494,cushion=0x242a33
const silver=0xc3cfe0,blue=0x067eff,amber=0xffb700,ochre=0xff7b0d
function ring(g,x,y,z,r,t){
  const half=new TorusGeometry(r,t,6,r>100?32:16,PI-.128)
  part(g,half,blue,x,y,z).rotation.z=PI/2+.064
  part(g,half,amber,x,y,z).rotation.z=-PI/2+.064
}
function wall(g){
  rounded(g,ink,0,866,48,1652,1732,94,34)
  rounded(g,graphite,0,866,87,1604,1674,27,13)
  for(let j=-18;j<=18;j++){
    box(g,cushion,j*42,876,103,21,1595,9)
    box(g,0x474f5d,j*42-11,876,107,3,1594,5)
  }
  for(const s of [-1,1]){
    rounded(g,steel,s*797,869,96,35,1648,32,15)
    for(let j=0;j<5;j++)disc(g,ink,s*797,176+j*336,113,7,5)
    // Rubber bump stops with inset reflective strips on their end caps.
    rounded(g,ink,s*781,48,588,86,96,1043,23)
    rounded(g,graphite,s*781,90,589,65,23,1004,10)
    rounded(g,amber,s*781,49,1107,62,19,8,3)
    for(let j=0;j<8;j++)box(g,cushion,s*781,104,790+j*33,55,6,12)
  }
  rounded(g,ink,0,42,589,74,84,1017,21)
  rounded(g,graphite,0,76,590,64,21,998,9)
  rounded(g,silver,0,46,1098,52,16,7,3)
  // Back of the same cabinet, visible coming from Marble Falls.
  for(const s of [-1,1]){
    rounded(g,graphite,389*s,861,10,731,1512,19,8)
    for(const y of [263,1284])for(let i=0;i<7;i++)
      box(g,ink,389*s,y+25*i,2.5,511,11,5)
    for(const x of [146,633])for(const y of [211,1513])
      disc(g,steel,x*s,y,2.5,8,5)
  }
}
function plate(g,x,z){
  oval(g,ink,x,4,z,131,157,5)
  oval(g,steel,x,6,z,123,149,4)
  oval(g,graphite,x,8,z,107,132,3)
  oval(g,cushion,x,10,z,94,119,3)
  for(const a of [42,65,91])trace(g,steel,x,10,z,a,1.23*a,2.7)
  for(const s of [-1,1])for(const k of [-1,1])
    oval(g,ink,x+81*s,9,z+98*k,4,4,4)
}
// The cabinet sits west of the cart camera at Fold City. Only these
// flush inlays run out into the aisle to meet Vitra's western tile edge.
const end=Math.round((corner.x-dock.x)*1000)-1170
const traces=[[467,683],[1001,end]]
function floor(g){
  box(g,graphite,0,1.5,(end+54)/2,1642,3,end-54)
  for(const [i,x] of laneX.entries()){
    const c=i?amber:blue
    box(g,0x53586a,x,3.25,(end+78)/2,692,1,end-78)
    for(const s of [-1,1]){
      box(g,ink,x+s*310,3.9,(end+92)/2,54,1,end-92)
      box(g,c,x+s*310,4.6,(end+92)/2,43,1.2,end-92)
      box(g,ochre,x+s*268,4.6,(end+92)/2,12,1.2,end-92)
    }
    for(const z of pads)plate(g,x,z)
    // Continue the 22 mm copper and 4 mm core right up to Vitra's seam.
    for(const [w,y,c] of [[34,5.6,0x0b1320],[22,6.1,0xe58742],[4,6.6,0xd28b48]])
      for(const [a,b] of traces)box(g,c,x,y-.25,(a+b)/2,w,.5,b-a)
    for(const k of [-1,1])for(let n=0;n<3;n++){
      const arrow=box(g,silver,x+k*80,5.21,1103+n*74,116,1.7,18)
      arrow.rotation.y=k*(i?1:-1)*.614
    }
  }
}
function liveCopper(){
  // Carry the solved Vitra line across the cabinet seam to each oval.
  const g=new Group()
  for(const x of laneX)for(const [a,b] of traces)
    box(g,0xffedb0,x,7.1,(a+b)/2,5,.2,b-a)
  const lamp=merge('Dock current',g)
  lamp.material=new MeshBasicMaterial({color:0xffedb0})
  return lamp
}
function panel(g,badge){
  const lamps=new Group(),y=1341
  const disc=(r,z,c)=>oval(g,c,0,y,z,r,r,28).rotation.x=PI/2
  disc(315,128,ink)
  disc(298,148,steel)
  disc(288,164,cushion)
  ring(lamps,0,y,182,281,8)
  for(const x of [-14,14])box(lamps,silver,x,y+296,193,8,42,9)
  const mark=badge('power',499,560)
  mark.position.set(0,y-2,198)
  mark.name='Power Pro’s medallion'
  const halo=merge('Split plug halo',lamps,62)
  const shade=new Mesh(new CircleGeometry(294,48),
    new MeshBasicMaterial({color:0x070d1c,transparent:true,depthWrite:false}))
  shade.name='Smoked plug lens'
  shade.position.set(0,y,204)
  return {halo,mark,shade}
}
function holder(g,x,i){
  rounded(g,ink,x,290,132,102,580,45,16)
  rounded(g,steel,x,306,148,66,492,17,8)
  rounded(g,graphite,x,forkY,207,73,87,189,15)
  rounded(g,ink,x,forkY,forkZ-75,238,94,68,21)
  rounded(g,steel,x,forkY,forkZ-53,226,54,21,9)
  rounded(g,cushion,x,forkY,forkZ-43,93,80,18,8)
  const arms=[-1,1].map(s=>{
    const a=new Group()
    rounded(a,steel,0,0,-4,36,85,135,15)
    rounded(a,cushion,-s*10,0,6,38,76,116,15)
    for(let n=-2;n<=2;n++)box(a,graphite,-s*29,0,n*19,4,58,8)
    rounded(a,i?amber:blue,0,0,61,28,59,9,4)
    return merge('Grip '+(i+1)+(s<0?' left':' right'),a,31)
  })
  const tx=x-Math.sign(x)*173,ty=359,tz=144
  disc(g,ink,tx,ty,tz-19,89,28)
  disc(g,graphite,tx,ty,tz-8,77,21)
  disc(g,ink,tx,ty,tz,59,12)
  const power=new Group()
  ring(power,tx,ty,tz+13,64,9)
  for(const s of [-1,1])box(power,silver,tx+5*s,ty+66,tz+14,5,25,9)
  for(const k of [-1,0,1])box(power,k<0?blue:amber,tx+23*k,ty,tz+12,13,28+10*k,9)
  const indicator=merge('Charge indicator '+(i+1),power,76)
  function pose(clamp,level){
    for(const [j,s] of [-1,1].entries())
      arms[j].position.set(x+s*(112-clamp*47),forkY,forkZ)
    indicator.material.color.setScalar(.036+level)
    indicator.material.emissive.setHex(0xfffceb).multiplyScalar(level*level*.277)
  }
  return {arms,indicator,pose}
}
// Keep the central 2:1 artwork at full height. Extend the straight
// edge lines with reflected returns, maintaining the original dash pitch.
function inductionStrip(){
  const film=new PlaneGeometry(676,184,5,1)
  const {position,uv}=film.attributes
  const x=[-338,-261,-184,184,261,338],d=77/368,u=[0,d,0,1,1-d,1]
  for(let i=0;i<position.count;i++){
    position.setX(i,x[i%6])
    uv.setX(i,u[i%6])
  }
  const rail=new Mesh(film,ridePrint('dock-run',film))
  rail.name='dock-run'
  return rail
}
export function cradle(badge){
  const root=new Group(),g=new Group()
  wall(g)
  floor(g)
  const {mark,halo,shade}=panel(g,badge)
  // Matched enamel rails stay below the medallion and above both
  // padded forks. Sliding the stem across reveals the hidden socket.
  const rail=inductionStrip()
  for(const x of laneX){
    const strip=rail.clone()
    strip.position.set(x,886,133)
    root.add(strip)
    rounded(g,ink,x,886,119,697,202,24,9)
    for(const y of [-1,1])box(g,steel,x,886+y*95,131,676,4,4)
  }
  const current=liveCopper()
  const bays=laneX.map((x,i)=>holder(g,x,i))
  for(const bay of bays)root.add(...bay.arms,bay.indicator)
  root.add(merge('Power Pro’s return wall',g,36),halo,mark,shade,current)
  function pose(clamps,levels){
    for(const [i,b] of bays.entries())b.pose(clamps[i],levels[i])
    const power=Math.max(...levels)
    shade.material.opacity=Math.max(0,.841-1.923*power)
    shade.visible=shade.material.opacity>.013
    halo.material.color.setScalar(.047+power)
    halo.material.emissive.setHex(0xfffbed).multiplyScalar(.158*power)
  }
  return {root,pose,current}
}
