// The Rock Drop ramp and Cloud Stack share one throw arm. Either the
// star axle or the hoop can release the same compressed foam crown.
import {
  Color,CylinderGeometry,Float32BufferAttribute,Group,IcosahedronGeometry,
  MeshBasicMaterial,SphereGeometry,TorusGeometry
} from 'three'
import {part} from './wonder.js'
import {badge} from './updraft-art.js'
import {centers} from './updraft-feature.js'
import {
  ball,box,chrome,coal,cyl,gold,group,ink,lime,mold,orange,pin,
  pipe,put,red,relief,smooth,star,steel
} from './updraft-parts.js'

const radius=70,cx=centers[2],cz=1414
const arc=u=>[-590+482*u,115+276*(1-u)**2]
const [end,floor]=arc(1)
const catchY=floor+radius
const glow=new MeshBasicMaterial({vertexColors:true})
const hoopColor=0xff911a,lemon=0xffff5d,scarlet=0xb80f13

// Offset the axle along the normal to the rail. The sample table integrates
// a rolling ball's speed from its loss in height, keeping the start slow
// and seating the star upright on the final tooth without slipping.
function run(){
  const points=[]
  for(let i=0;i<=96;i++){
    const u=i/96,[x,y]=arc(u)
    const a=Math.atan2(552*(1-u),482)
    const p={x:x+radius*Math.sin(a),y:y+radius*Math.cos(a),d:0,t:0}
    if(i){
      const last=points[i-1]
      const d=Math.hypot(p.x-last.x,p.y-last.y)
      const v=h=>Math.sqrt(90**2+10/7*3380*(points[0].y-h))
      p.d=last.d+d
      p.t=last.t+2*d/(v(p.y)+v(last.y))
    }
    points.push(p)
  }
  const finish=points.at(-1)
  return (m,f)=>{
    const t=f*finish.t
    const n=points.findIndex(p=>p.t>=t)
    const a=points[Math.max(0,n-1)],b=points[n]
    const r=n?(t-a.t)/(b.t-a.t):0
    m.position.set(a.x+(b.x-a.x)*r,a.y+(b.y-a.y)*r,1463)
    m.rotation.z=(finish.d-a.d-(b.d-a.d)*r)/radius
  }
}

function meteor(root,mat){
  const g=new Group()
  part(g,new IcosahedronGeometry(67,1),0x130f1b,0,0,0)
  const facets=new IcosahedronGeometry(radius,1)
  const pos=facets.attributes.position,paint=[]
  const tones=[coal,0x473741,0x59505a,0x38313a,0x3e3742]
  for(let i=0;i<pos.count;i+=3){
    const c=new Color(tones[i%tones.length])
    for(let j=0;j<3;j++)paint.push(c.r,c.g,c.b)
    for(const k of [0,1,2]){
      const a=3*i+k,mean=(pos.array[a]+pos.array[a+3]+pos.array[a+6])/3
      for(const j of [a,a+3,a+6])pos.array[j]=mean+(pos.array[j]-mean)*.89
    }
  }
  facets.setAttribute('color',new Float32BufferAttribute(paint,3))
  facets.computeVertexNormals()
  part(g,facets,null,0,0,0)
  part(g,pin,ink,0,0,0,33,33,150)
  part(g,relief(star(48),9,2),ink,0,0,69)
  part(g,relief(star(41),11,2),lime,0,0,77)
  return mold(root,g,mat,'Rock Drop • star axle')
}

function ramp(root,mat,art){
  const g=new Group(),lit=new Group()
  for(const [r,c] of [[244,0x0948aa],[233,lime]]){
    part(g,new TorusGeometry(r,5,6,56),c,-337,294,1325,1.16,1,1)
  }
  for(const x of [-603,-514]){
    const h=arc((x+590)/482)[1]
    part(g,box,0xc44310,x,h/2,1434,27,h,56)
    part(g,box,orange,x-5,h/2,1464,8,h,4)
  }
  part(g,box,orange,-562,405,1420,127,23,40)
  part(g,box,orange,-617,433,1465,19,101,108)
  for(const z of [1414,1512]){
    const curve=Array.from({length:19},(_,j)=>{
      const [x,y]=arc(j/18)
      return [x,y-26,z]
    })
    part(g,pipe(curve,21,36),0xe3490b,0,0,0)
    part(lit,pipe(curve,6,36),hoopColor,0,0,20)
  }
  const bed=Array.from({length:22},(_,j)=>{
    const [x,y]=arc(j/21)
    return [x,y-13,1463]
  })
  part(g,pipe(bed,13,40),orange,0,0,0)
  part(g,box,0x57840a,-339,35,1451,624,70,233)
  part(g,box,lime,-338,63,1451,629,15,239)
  part(g,box,ink,-459,77,1561,367,148,24)
  put(root,badge(1,-459,77,1575,342),art,'Rock Drop • badge')
  const seat=new Group()
  const jaw=star(71)
  jaw.holes.push(star(46))
  part(seat,pin,0x869803,0,0,-19,83,83,25)
  part(seat,pin,ink,0,0,-4,65,65,9)
  part(seat,relief(jaw,12,2),lime,0,0,7)
  part(seat,box,0xa8be12,0,-80,-13,91,91,29)
  const socket=mold(root,seat,mat,'Rock Drop • star socket',end,catchY,1363)
  part(g,box,0xa6bf12,-25,150,1453,24,144,62)
  part(g,box,coal,-23,212,1453,29,30,70)
  part(g,box,ink,64,51,1552,186,102,37)
  part(g,pin,steel,64,86,1574,23,23,19)
  mold(root,g,mat,'Rock Drop • ramp')
  mold(root,lit,glow,'Rock Drop • hot rails')
  const beam=new Group()
  part(beam,box,steel,0,0,0,302,24,18)
  part(beam,pin,steel,-151,4,-38,12,12,76)
  part(beam,pin,chrome,151,1,-34,12,12,68)
  for(const x of [-151,0,151]){
    part(beam,pin,chrome,x,0,0,19,19,25)
    part(beam,pin,coal,x,0,14,10,10,6)
    part(beam,pin,steel,x,0,18,5,5,5)
  }
  return {socket,link:mold(root,beam,mat,'Pop Ops • throw arm',64,86,1593)}
}

// Press shallow craters into the foam. A baked ember tint around the
// lower rim picks up the orange glow of the translucent plastic below.
function ash(){
  const geo=new SphereGeometry(1,13,9)
  const pos=geo.attributes.position,color=new Color(),paint=[]
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const r=1+.029*Math.sin(13*x+24*y+11*z)
    pos.setXYZ(i,r*x,r*y,r*z)
    color.set(y<-.8?0xd9391f:y<-.5?0x542434:y<0?0x332e36:0x494049)
    paint.push(color.r,color.g,color.b)
  }
  geo.setAttribute('color',new Float32BufferAttribute(paint,3))
  geo.computeVertexNormals()
  return geo
}

function cloud(root,mat,art){
  const room=group(root,cx,0,cz)
  const base=new Group(),folds=new Group(),puff=new Group(),ember=new Group()
  for(const [y,x,z,h,c] of [[13,243,112,26,ink],[37,227,107,44,coal],[61,215,96,13,steel]]){
    part(base,cyl,c,0,y,0,x,h,z)
  }
  for(const s of [-1,1])part(base,box,coal,112*s,38,111,146,72,54)
  part(base,box,ink,0,41,136,311,77,67)
  put(room,badge(2,0,41,171,231),art,'Cloud Stack • enamel')
  part(base,cyl,ink,0,72,0,106,26,106)
  part(base,cyl,steel,0,82,0,91,13,91)
  // A separate side grip holds the loose hoop until the throw.
  part(base,box,steel,222,83,56,21,146,25).rotation.z=-.36
  part(base,ball,ink,250,152,56,25,19,21)
  part(base,pin,steel,250,152,82,9,9,43)
  mold(room,base,mat,'Cloud Stack • plinth')
  const pleat=new CylinderGeometry(84,62,.5,24)
  for(let j=0;j<9;j++){
    part(folds,pleat,red,0,j+.25,0)
    part(folds,pleat,scarlet,0,j+.75,0).rotation.z=Math.PI
  }
  const bellows=mold(room,folds,mat,'Cloud Stack • bellows',0,87)
  const lobe=ash(),pit=new TorusGeometry(1,.29,4,10)
  for(const [r,x,y,z] of [[55,-136,72,12],[62,-86,105,-7],[71,0,84,29],
    [58,79,106,1],[49,137,73,11],[62,-13,128,-14]]){
    const lump=group(puff,x,y,z)
    lump.rotation.y=x*.0029
    lump.rotation.z=Math.sin(x)*.78
    part(lump,lobe,null,0,0,0,r)
    for(const [a,b,k] of [[-.28,.31,.192],[.38,.13,.117]]){
      const pitR=k*r
      const dent=group(lump,r*a,r*b,r*Math.sqrt(1-a*a-b*b))
      dent.rotation.set(-b,a,.17)
      part(dent,pit,0x5e5256,0,0,0,pitR,pitR*.83,pitR)
      part(dent,pin,0x150f1b,0,0,1,pitR,pitR*.83,2)
    }
  }
  part(puff,cyl,steel,0,7,0,83,17,83)
  part(puff,cyl,ink,0,15,0,86,9,86)
  part(ember,new CylinderGeometry(135,67,61,18),0xff5511,0,47,-3,1,1,.56)
  part(ember,ball,0xff6524,0,79,0,148,63,78)
  part(ember,ball,0xffbb22,0,78,8,131,55,75)
  const crown=mold(room,puff,mat,'Cloud Stack • foam crown')
  mold(crown,ember,glow,'Cloud Stack • core')
  const lamps=[.27,.71].map((f,i)=>{
    const g=new Group()
    part(g,new TorusGeometry(108,7,5,30),hoopColor,0,0,0).rotation.x=Math.PI/2
    part(g,new TorusGeometry(109,2,4,30),0xffde69,0,5,0).rotation.x=Math.PI/2
    return {f,ring:mold(room,g,glow,'Cloud Stack • hoop '+i)}
  })
  const hoop=new Group()
  part(hoop,new TorusGeometry(49,6.5,5,28),hoopColor,0,0,0)
  part(hoop,new TorusGeometry(50,2,4,28),lemon,0,0,5)
  const ring=mold(room,hoop,glow,'Cloud Stack • throw hoop')
  const button=new Group()
  part(button,cyl,ink,0,-15,0,41,17,41)
  part(button,cyl,red,0,-6,0,36,18,36)
  part(button,relief(star(28),5,1),gold,0,4,0).rotation.x=-Math.PI/2
  const key=mold(room,button,mat,'Cloud Stack • star key')
  key.rotation.x=.32
  function pose(h,press,throwing){
    const height=68+205*h
    bellows.scale.y=height/9
    crown.position.y=87+height
    for(const {ring,f} of lamps)ring.position.y=87+f*height
    key.position.set(0,115-23*press,159)
    ring.position.set(250*(1-throwing),152-48*throwing+690*throwing*(1-throwing)-23*press*throwing,
      94+65*Math.min(1,throwing*2))
    ring.rotation.x=throwing*(.32-Math.PI/2)
  }
  return {pose}
}

export function popOps(ctx){
  const {root,mat,art,bus,reduced,posed}=ctx
  const room=group(root),roll=run(),rock=meteor(room,mat)
  const {socket,link}=ramp(room,mat,art)
  const spring=cloud(room,mat,art)
  let mode=posed?2:0,clock=0,start=-3
  const p=[0,0,0,0],before=p.slice()
  function tick(t){
    clock=t
    const age=posed||reduced?3:t-start
    const carry=(before[0]&&mode===2)||(before[1]&&mode===1)
    const elapsed=age-(carry?.49:0)
    const impact=mode===1?1.04:.84
    p[0]=mode===1?before[0]+(1-before[0])*Math.max(0,Math.min(1,elapsed/impact)):before[0]*(1-smooth(age/.49))
    p[1]=mode===2?before[1]+(1-before[1])*Math.max(0,Math.min(1,elapsed/impact)):before[1]*(1-smooth(age/.49))
    p[2]=before[2]*(1-smooth(age/.39))+(mode?smooth((elapsed-impact+.085)/.145):0)
    const lift=elapsed-impact
    const bounce=lift>0&&lift<.68?.11*Math.sin(lift*18)*Math.sin(Math.PI*lift/.68):0
    p[3]=before[3]*(1-smooth(age/.43))+(mode?smooth(lift/.24)+bounce:0)
    // The catalogue has the hoop on the button and the rock partway
    // down its ramp, with the star-shaped destination still visible.
    roll(rock,posed?.66:p[0])
    link.rotation.z=-.435+.12*p[2]
    socket.position.y=catchY-17*p[2]
    spring.pose(p[3],p[2],p[1])
  }
  function tap(hoop){
    const next=hoop?2:1
    mode=mode===next?0:next
    before.splice(0,4,...p)
    start=clock
    tick(clock)
    const release=(hoop?.84:1.04)+(before[hoop?0:1]?.49:0)
    bus.emit('sound',mode?[[5,0,.43,.13,690],[0,release,.17,.23,820],[16,release+.1,.35,.21,1720],
      [21,release+.22,.41,.16,2580]]:[[8,0,.16,.13,1190],[1,.19,.21,.14,690]])
  }
  const label=hoop=>hoop?(mode===2?'Return the hoop':'Toss a hoop onto the star'):
    mode===1?'Reset Rock Drop':'Roll the rock into Cloud Stack'
  tick(0)
  return {tick,tap,label}
}
