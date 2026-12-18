// Bolt Crew Loop Hauler. A folding tail gate becomes the slope for the
// slotted pallet. Its two rollers follow the ground and ramp separately.
import {Group} from 'three'
import {beam,box,disc,merge,panel,rivet,rounded,step,
  ink,rubber,white,steel,iron,honey,head} from './gearbench-parts.js'

const {PI,sin,cos,atan2,asin}=Math
const cobalt=0x1857b7,blue=0x103875,amber=0xf38d06,sun=0xffce24,red=0xf83218
const black=0x111522,grey=0x747f91,bright=0xe8f3f4
const hinge=-155,lip=98,floor=8,length=193,tilt=asin((lip-floor)/length)
const foot=hinge-length*cos(tilt)

function tyres(g,x,y,r,z){
  for(const s of [-1,1]){
    disc(g,rubber,x,y,s*z,r,r*.956)
    if(s<0)continue
    disc(g,ink,x,y,s*(z+.465*r),r*.742,r*.14)
    disc(g,steel,x,y,s*(z+.544*r),r*.594,r*.062)
    disc(g,grey,x,y,s*(z+.593*r),r*.431,r*.071)
    disc(g,bright,x,y,s*(z+.651*r),r*.222,r*.089)
    for(let i=0;i<16;i++){
      const a=i*PI/8
      box(g,black,x+r*.987*sin(a),y+r*.987*cos(a),z*s,r*.218,r*.075,r).rotation.z=-a
      if(i%2===0)box(g,ink,x+r*.43*sin(a),y+r*.43*cos(a),z+.65*r,r*.151,r*.151,2).rotation.z=-a
    }
  }
}
function pickup(g){
  for(const x of [-72,80])tyres(g,x,298,32,51)
  rounded(g,black,3,312,0,242,32,103,6)
  panel(g,sun,[[-120,315],[-112,343],[-55,352],[-26,388],[28,385],[37,341],
    [119,339],[116,308],[109,308],[107,321],[80,336],[46,323],[42,308],
    [-36,308],[-41,324],[-71,335],[-104,318],[-109,310]],0,119,4)
  rounded(g,ink,76,343,0,74,6,91)
  for(const k of [-1,1]){
    const z=k*62
    beam(g,amber,41,342,117,342,z,9,9)
    panel(g,ink,[[-47,350],[-22,382],[20,382],[26,351]],z,4)
    panel(g,0x266177,[[-40,354],[-20,378],[15,378],[21,354]],z+2*k,3,1)
    box(g,black,4,364,z+4*k,5,26,2)
    box(g,black,16,342,z+4*k,13,5,4)
    box(g,red,113,327,z,7,15,3)
    rounded(g,head,-109,336,z,18,8,7)
    rounded(g,black,-32,351,z+k*8,14,12,17)
    for(const x of [-72,80]){
      for(let i=0;i<6;i++){
        const a=PI*i/6,b=a+PI/6
        beam(g,black,x+37*cos(a),298+37*sin(a),x+37*cos(b),298+37*sin(b),z,7,29)
      }
    }
  }
  box(g,ink,-119,328,0,10,18,80)
  box(g,grey,-122,312,0,16,12,134)
  box(g,black,-40,366,0,7,41,103).rotation.z=-.666
  box(g,amber,1,389,0,59,5,112)
}
function cab(g){
  rounded(g,black,224,76,0,184,43,138,6)
  panel(g,sun,[[172,98],[172,211],[189,247],[258,247],[311,151],[313,94]],0,159,6)
  for(const s of [-1,1]){
    const z=s*81
    panel(g,ink,[[186,146],[186,228],[253,228],[298,146]],z,6)
    panel(g,0x1b6576,[[194,154],[194,217],[247,217],[284,154]],z+s*4,4)
    beam(g,0x8cdeed,217,203,262,164,z+s*7,7,2)
    box(g,ink,220,184,z+s*7,6,69,3)
    rounded(g,blue,245,115,z,134,37,14)
    box(g,ink,204,134,z+s*8,22,6,3)
    rounded(g,head,302,122,z+s*8,23,12,6)
    box(g,red,239,236,z,73,9,5)
    beam(g,grey,288,163,285,190,z+s*13,8,21)
  }
  box(g,blue,284,193,0,11,93,134).rotation.z=.501
  box(g,steel,310,77,0,26,28,193)
  for(let i=0;i<3;i++)box(g,ink,319,103+12*i,0,5,7,69)
  tyres(g,257,51,42,80)
}
function carrier(g){
  cab(g)
  for(const x of [-80,16,117])tyres(g,x,51,42,76)
  rounded(g,blue,-2,80,0,304,32,145)
  box(g,grey,-2,95,0,306,6,192)
  box(g,steel,1,257,0,310,16,203)
  for(const s of [-1,1]){
    const z=s*95
    rounded(g,blue,0,273,z,311,28,15)
    rounded(g,cobalt,0,279,z+9*s,310,12,6)
    box(g,steel,0,267,z+11*s,304,5,5)
    for(const x of [-147,149]){
      box(g,grey,x,172,z,18,165,19)
      box(g,bright,x,179,z+9*s,5,149,3)
      rivet(g,x,256,z+12,11,grey)
      rivet(g,x,101,z+12,11,grey)
    }
    beam(g,grey,-148,172,-104,249,z,11,14)
    beam(g,bright,-148,172,-104,249,z+8*s,6,4)
    box(g,amber,-2,91,z,287,7,9)
    for(let i=0;i<14;i++)box(g,ink,-132+20*i,91,z+5*s,8,8,3).rotation.z=.412
  }
  rounded(g,cobalt,61,179,95,175,130,14,5)
  for(const k of [-1,1])box(g,steel,61,180+k*57,105,168,5,5)
  pickup(g)
}
function route(g){
  // Single red return line ends at the ochre loading cradle.
  box(g,0x323c4c,-71,4,0,802,8,316)
  for(let j=0;j<16;j++)box(g,white,-443+j*48,8.3,139,24,.7,4)
  rounded(g,0xb75b18,-400,5,0,141,7,202)
  for(const k of [-1,1])box(g,honey,-401,18,k*96,131,24,16)
  box(g,honey,-465,18,0,13,24,206)
  for(let j=0;j<8;j++)box(g,amber,-450+j*14,8.8,0,4,1,128)
  const arrow=new Group()
  panel(arrow,red,[[85,3],[-384,3],[-384,-12],[-424,11],[-384,33],[-384,19],[85,19]],0,2,0)
  arrow.position.set(0,10,139)
  arrow.rotation.x=-PI/2
  g.add(arrow)
  let x=-16,y=138
  for(let i=1;i<=8;i++){
    const u=-16+99*sin(i*PI/16),v=39+99*cos(i*PI/16)
    beam(g,red,x,y,u,v,126,16,3)
    x=u;y=v
  }
  box(g,red,x,25,126,16,32,3)
}
function ramp(){
  const g=new Group()
  box(g,grey,-length/2,-4,0,length,8,167)
  for(let i=0;i<12;i++)box(g,steel,-9-i*16,-1,0,6,3,164)
  for(const s of [-1,1]){
    box(g,iron,-length/2,1,87*s,length,13,12)
    for(let i=0;i<6;i++)box(g,red,-12-i*32,6,s*88,18,7,15)
    box(g,bright,-length/2,.2,s*46,length,1,4)
  }
  disc(g,steel,0,-4,0,7,187)
  rivet(g,0,-4,100,12,red)
  return merge('Folding ramp',g)
}
function load(){
  const g=new Group()
  for(const s of [-1,1]){
    disc(g,iron,36*s,0,0,8,124)
    for(const k of [-1,1])disc(g,steel,36*s,0,k*63,4,3)
  }
  for(const z of [-54,0,54])box(g,0xb06324,0,12,z,105,11,13)
  for(let j=0;j<5;j++)box(g,0xf9b842,-46+j*23,20,0,19,6,123)
  rounded(g,steel,0,66,0,84,86,87,4)
  rounded(g,0xdde9f2,0,67,42,79,80,4,1.5)
  box(g,0x8e44e1,30,96,30,27,27,28)
  panel(g,0xbb88ff,[[17,82],[43,82],[43,108]],45,1,0)
  return merge('Slotted pallet',g)
}
function drive(pallet,x){
  const height=u=>Math.max(floor,Math.min(lip,floor+(u-foot)*Math.tan(tilt)))
  // Solve the axle pitch from both contacts while preserving wheelbase.
  let a=0,y=0
  for(let i=0;i<7;i++){
    const d=36*cos(a),l=height(x-d),r=height(x+d)
    a=atan2(r-l,d*2)
    y=(r+l)*.5
  }
  pallet.rotation.z=a
  pallet.position.set(x,y+8/cos(a),0)
}
export function hauler(badge){
  const root=new Group(),g=new Group(),gate=ramp(),pallet=load()
  root.name='Loop Hauler'
  carrier(g)
  route(g)
  const mark=badge('bolt',167,95)
  mark.position.set(61,180,104)
  gate.position.set(hinge,lip,0)
  root.add(merge('Transporter and pickup',g),gate,pallet,mark)
  function pose(amount){
    gate.rotation.z=-PI/2+(PI/2+tilt)*step(0,.339,amount)
    drive(pallet,-401+323*step(.365,1,amount))
  }
  pose(0)
  return {root,pose}
}
