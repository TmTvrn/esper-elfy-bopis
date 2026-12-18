// Break / Form. A tracked excavator presses the orange join to unlatch
// the upper B block. The two arm lengths are fixed even during the reach.
import {Group,Path,Shape} from 'three'
import {
  bead,beam,box,disc,merge,panel,post,rivet,rounded,step,
  ink,rubber,white,steel,iron,honey,ember
} from './gearbench-parts.js'
const {sin,cos,PI}=Math
const graphite=0x3d404b,slate=0x252a33,clay=0xd2c6af,pale=0xeadcca,fire=0xe44904
const zinc=0x596674
const seam=[[0,-111],[53,-111],[117,-143],[179,-108],[237,-132],[301,-132]]
function edge(y){
  const i=seam.findIndex(([h])=>h>=y)
  if(i<=0)return seam[0][1]
  const [a,l]=seam[i-1],[b,r]=seam[i]
  return l+(r-l)*(y-a)/(b-a)
}
function speckle(g,x0,y0,x1,y1,z){
  const n=Math.floor((x1-x0)*(y1-y0)*.00152)
  for(let i=0;i<n;i++){
    const x=x0+(x1-x0)*(.5+.5*sin(i*31.99+y0))
    const y=y0+(y1-y0)*(.5+.5*cos(i*71.71+x1))
    const r=i%3?1.4:2.61
    box(g,i%3?0x9f9584:0xffeddb,x,y,z,r,r*.74,.6).rotation.z=i
  }
}
function monogram(g){
  panel(g,ember,[...seam.map(([h,x])=>[x,h+1]),...seam.toReversed().map(([h,x])=>[x+16,h+1])],-72,141,1.2)
  for(const [i,[a,b,opening,end]] of [
    [2,53,false,-47],[57,117,true,-47],[121,175,false,24],[179,235,true,-47],[239,300,false,53]
  ].entries()){
    const l=opening?-276:-227,r=opening?-201:-219
    if(i<4){
      const shade=i%2?pale:clay
      rounded(g,shade,(-329+l)/2,(a+b)/2,-72,329+l,b-a,138,2.1)
      panel(g,i%2?clay:pale,[[r,a+2],[edge(a)-4,a+2],[edge(b)-4,b-2],[r,b-2]],-72,138,2.1)
      // The recessed inner walls stay darker than the front, even at
      // cart height when one opening frames the side of the next brick.
      if(opening){
        for(const x of [l+.25,r-2.4])box(g,0x827260,x,(a+b)/2,-72,1,b-a-3,129)
        box(g,0x978677,(l+r)/2,a-3.5,-72,r-l+5,1.6,129)
      }
      speckle(g,-324,a+5,l-4,b-5,-2.8)
      speckle(g,r+4,a+5,-155,b-5,-2.8)
    }
    panel(g,i%2?slate:graphite,[[edge(a)+20,a+2],[end,a+2],[end,i===4?280:b-2],[edge(b)+20,b-2]],-72,138,1.8)
    for(let j=0;j<3;j++)box(g,j%2?zinc:iron,edge(a)+43,(a+b)*.5+j*4,-2.65,25,.83,.66)
  }
  // Two asymmetric pins in each landing, and the orange ejector at
  // the fold. In the assembled position the cap hides its sockets.
  for(const x of [-293,-177])for(const z of [-113,-37]){
    post(g,zinc,x,241,z,15,16)
    post(g,steel,x,249,z,12,4)
  }
  disc(g,slate,-319,237,-4,18,24)
  rivet(g,-319,237,9,14,ember)
  box(g,fire,-116,226,7,38,26,20).rotation.z=.385
}
function excavator(g){
  for(const z of [-61,54]){
    rounded(g,rubber,216,36,z,172,72,51,5)
    for(const x of [131,301])disc(g,rubber,x,36,z,36,51)
    for(let k=0;k<10;k++)for(const y of [3,69])
      box(g,ink,129+k*19.3,y,z,12,6,55)
    for(const s of [-1,1])for(let k=-2;k<=2;k++){
      const a=k*.613
      box(g,ink,216+s*(85+33*cos(a)),36+33*sin(a),z,6,12,56).rotation.z=s*a
    }
    for(let j=0;j<5;j++){
      const x=131+42.5*j
      disc(g,iron,x,36,z+26,19,4)
      disc(g,j%4?zinc:ember,x,36,z+29,14.67,4)
      disc(g,ink,x,36,z+32,6,4)
    }
  }
  box(g,zinc,216,66,-4,141,17,138)
  post(g,ink,221,77,-6,66,21)
  rounded(g,fire,231,106,-4,205,44,149,7)
  rounded(g,ember,267,135,-16,139,32,116,5)
  for(let j=0;j<4;j++)box(g,graphite,278+j*12,130,45,6,28,4).rotation.z=-.41
  panel(g,graphite,[[197,141],[276,141],[276,229],[223,229]],-13,108,3)
  panel(g,0x237b95,[[205,156],[267,156],[267,220],[226,220]],42,5)
  beam(g,0x96f2eb,226,213,250,201,46,5,3)
  box(g,slate,248,189,46,5,64,6)
  box(g,ember,243,233,-13,86,10,121)
  post(g,ink,264,240,-12,11,6)
  bead(g,honey,264,245,-12,10,11,10)
  bead(g,white,260,250,-6,3)
  rounded(g,iron,159,131,11,53,54,82,6)
  for(let i=0;i<4;i++)box(g,i%2?ink:honey,280+i*11,103,72,9,19,2).rotation.z=-.47
}
function arm(name,length,width){
  const g=new Group()
  const t=width/2
  panel(g,ember,[[0,-t],[length*.58,-t],[length,-t*.65],[length,t*.65],[length*.43,t*1.14],[0,t]],0,34,2.31)
  for(const x of [0,length]){
    disc(g,fire,x,0,0,t+3,38)
    rivet(g,x,0,21,t*.87,honey)
  }
  box(g,slate,length*.373,1,21,length*.407,13,7)
  box(g,steel,length*.669,1,21,length*.185,6.1,6)
  box(g,iron,length*.767,0,21,7,13,8)
  return merge(name,g)
}
export function dropWall(){
  const root=new Group(),base=new Group(),p=new Group(),q=new Group(),scoop=new Group()
  root.name='Break / Form'
  monogram(base)
  excavator(base)
  const block=merge('BF and tracked loader',base,18)
  // The underside has four bored sockets aligned to the registration
  // pegs. The upper casting closes their ends 18 mm above the base.
  const underside=new Shape()
  underside.moveTo(-8,5);underside.lineTo(180,5)
  underside.lineTo(180,139);underside.lineTo(-8,139)
  underside.closePath()
  for(const x of [26,142])for(const z of [37,113]){
    const socket=new Path()
    socket.absarc(x,z,19.5,0,PI*2,true)
    underside.holes.push(socket)
  }
  const skirt=panel(p,clay,underside,0,21,2)
  skirt.rotation.x=-PI/2
  skirt.position.set(0,4,0)
  rounded(p,clay,86,42,-72,192,42,138,3)
  speckle(p,-5,8,176,58,-2.8)
  const cap=merge('Tip block',p,18)
  cap.position.set(-319,237,0)
  panel(q,ember,[[-15,-12],[14,-10],[15,10],[-14,12]],0,36)
  disc(q,honey,0,0,19,6,3)
  const tab=merge('Orange release',q)
  const upper=arm('Boom',201,36),lower=arm('Stick',161,28)
  upper.position.set(159,143,59)
  panel(scoop,graphite,[[-7,8],[22,1],[19,-22],[-9,-33],[-28,-30],[-17,-17],[-6,-15]],0,57,2.6)
  beam(scoop,zinc,-24,-28,14,-21,30,5,4)
  rivet(scoop,0,0,31,9)
  const bucket=merge('Bucket',scoop)
  root.add(block,cap,tab,upper,lower,bucket)
  function pose(n,t){
    const tip=n%2
    const reach=step(0,.591,t)-step(1.074,1.623,t)
    const action=step(.583,.845,t)-step(.958,1.201,t)
    const fall=step(.671,1.117,t)
    const kick=step(1.039,1.163,t)-step(1.164,1.401,t)
    const open=tip?fall:1-fall
    cap.rotation.z=open*.324+.033*kick
    cap.rotation.x=open*.112
    tab.position.set(-108-action*14,226,30)
    const x=61-128*reach-14*action,y=189+70*reach-4*action
    const dx=x-159,dy=y-143,d=Math.hypot(dx,dy)
    const a=Math.atan2(dy,dx)-Math.acos((d*d+201**2-161**2)/(402*d))
    upper.rotation.z=a
    const u=159+201*cos(a),v=143+201*sin(a)
    lower.position.set(u,v,81)
    lower.rotation.z=Math.atan2(y-v,x-u)
    bucket.position.set(x,y,60)
    bucket.rotation.z=.651*(1-reach)+.128*action
  }
  pose(0,2)
  return {root,pose}
}
