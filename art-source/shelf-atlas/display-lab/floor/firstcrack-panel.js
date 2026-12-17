// The seven molded letters use the coordinates of the production front,
// with the baseline of the word as y=0. Four different grips lift four
// little residents above the panel. Each one has its own silhouette.
import {Group,Path,Shape,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ball,box,group,mold,pin,pip,pipe,put,tau} from './toy-workshop.js'
import {emblem} from './firstcrack-art.js'
import {kits} from './firstcrack-feature.js'
import {berry,blue,chalk,control,cream,foam,ink,ivory,navy,
  ocean,orange,plum,purple,rose,sky,sun,teal,tile} from './firstcrack-parts.js'

function ellipse(path,x,y,w,h){
  const a=w*.552,b=h*.552
  path.moveTo(x-w,y)
  path.bezierCurveTo(x-w,y+b,x-a,y+h,x,y+h)
  path.bezierCurveTo(x+a,y+h,x+w,y+b,x+w,y)
  path.bezierCurveTo(x+w,y-b,x+a,y-h,x,y-h)
  path.bezierCurveTo(x-a,y-h,x-w,y-b,x-w,y)
  return path
}

function letters(g){
  const o=ellipse(new Shape(),67,53,44,51)
  o.holes.push(ellipse(new Path(),67,52,24,26))
  part(g,foam(o,17,4),purple,0,0,5)
  part(g,pin,plum,67,52,-3,34,36,2)
  for(let j=-2;j<=2;j++)tile(g,sun,24,50+j*6,14,16,5,6,2.4)
  part(g,pipe([[88,26,13],[95,43,13],[96,61,13]],4,12),ocean,0,0,0)
  for(const [i,c] of [sun,berry].entries())part(g,ball,c,87+i*9,85-i*13,14,5)
  // Both d's share the bowl and round hole. Only the teal ascender
  // carries the stippled plunger. The orange one carries two buttons.
  const d=new Shape()
  d.moveTo(8,70)
  d.lineTo(8,101)
  d.bezierCurveTo(8,124,31,119,31,102)
  d.lineTo(31,8)
  d.quadraticCurveTo(31,-4,17,6)
  d.bezierCurveTo(-10,-9,-34,8,-34,38)
  d.bezierCurveTo(-34,64,-15,80,8,70)
  d.closePath()
  d.holes.push(ellipse(new Path(),-4,35,15,16))
  const bowl=foam(d,20,3)
  for(const [i,x] of [148,217].entries()){
    part(g,bowl,i?orange:ocean,x,0,6)
    part(g,pin,i?0x943009:teal,x-4,35,-4,23,24,3)
  }
  part(g,ball,sun,170,25,20,8,10,6)
  part(g,ball,blue,232,116,4,16,14,16)
  for(const [j,c] of [ocean,sun].entries()){
    part(g,pin,ink,230,75+j*20,19,7,7,3)
    part(g,pin,c,230,75+j*20,22,5,5,5)
  }
  // The yellow slider stays within the cobalt b's long vertical slot.
  part(g,bowl,blue,279,0,6).rotation.y=Math.PI
  part(g,pin,navy,283,35,-4,23,24,3)
  part(g,ball,berry,281,35,12,13,14,11)
  tile(g,navy,260,79,19,12,60,4,5)
  const e=new Shape()
  e.moveTo(16,9)
  e.bezierCurveTo(-5,-6,-43,7,-37,42)
  e.bezierCurveTo(-33,75,-8,83,14,71)
  e.quadraticCurveTo(32,58,10,58)
  e.bezierCurveTo(-15,68,-18,44,-1,44)
  e.lineTo(17,44)
  e.quadraticCurveTo(26,44,22,32)
  e.lineTo(-2,32)
  e.bezierCurveTo(-13,32,-12,9,11,18)
  e.quadraticCurveTo(32,20,16,9)
  part(g,foam(e,19,3),sun,348,0,5)
  for(const [x,y] of [[319,43],[327,60],[320,30]])part(g,pin,0xa25b1c,x,y,17,3,3,2)
  part(g,ball,orange,354,52,0,9)
  part(g,bowl,berry,398,0,6,.84,.71,1)
  part(g,pin,0x90254d,395,24,-3,20,17,6)
  part(g,ball,ocean,401,96,9,18)
  part(g,ball,sun,410,61,19,8)
  const n=new Shape()
  n.moveTo(4,6)
  n.lineTo(4,69)
  n.quadraticCurveTo(5,83,22,72)
  n.bezierCurveTo(41,88,66,82,67,53)
  n.lineTo(67,6)
  n.quadraticCurveTo(52,-3,47,6)
  n.lineTo(47,41)
  n.bezierCurveTo(46,63,24,59,23,37)
  n.lineTo(23,6)
  n.quadraticCurveTo(13,-3,4,6)
  part(g,foam(n,17,3),ocean,422,0,6)
  for(let j=0;j<3;j++)part(g,ball,sun,435,26+j*15,17,5)
  for(let j=0;j<5;j++)tile(g,j?orange:plum,480,8+8*j,17,24,8,11,4)
}

function resident(g,i){
  const color=[orange,ocean,blue,purple][i]
  function eye(x,y,r){
    part(g,ball,ivory,x,y,28,r,r,r*.39)
    part(g,ball,ink,x-1,y+2,29+r*.34,r*.61,r*.72,r*.26)
    part(g,pip,chalk,x+3,y+r*.35,30+r*.56,r*.21)
  }
  if(i===0){
    // A soft wheel with a pupil suspended within its orbit.
    part(g,new TorusGeometry(40,11,6,19),color,0,7,24)
    for(const s of [-1,1])part(g,ball,sun,s*37,28,28,9)
    part(g,box,sun,0,4,18,69,5,8)
    eye(0,7,23)
  }else if(i===1){
    // Three swellings grow out of a single fluted neck.
    for(let j=-1;j<=1;j++){
      const y=29-j*j*21
      part(g,ball,color,j*25,y-15,13,19,37,16).rotation.z=-j*.31
      eye(j*31,y,10)
    }
    for(let j=0;j<3;j++)part(g,ball,j===1?ocean:teal,0,-32+10*j,14,36-j*6,11,16)
  }else if(i===2){
    for(const s of [-1,1]){
      part(g,ball,sky,28*s,18,12,28,44,19).rotation.z=-s*.53
      part(g,ball,color,37*s,16,26,13,25,12).rotation.z=-s*.74
    }
    part(g,ball,color,0,-6,10,41,36,21)
    for(const s of [-1,1])eye(13*s,-4,12)
    part(g,pip,sun,0,32,19,9,18,7)
  }else{
    part(g,ball,berry,0,5,9,42,42,21)
    for(let j=-1;j<=1;j++)part(g,ball,color,0,j*18,13,61-j*j*17,11,19)
    for(const s of [-1,1])part(g,pip,rose,s*27,37,16,8,14,7)
    eye(0,11,21)
  }
}

export function panel(ctx){
  const {root,mat,art}=ctx
  const room=group(root,kits[3].x,0,1461),tray=new Group()
  const perches=[-376,-185,10,234]
  tile(tray,navy,0,309,-92,991,577,59,43)
  tile(tray,cream,0,234,9,982,419,12,47)
  for(const s of [-1,1]){
    part(tray,box,navy,393*s,18,-30,103,36,169)
    part(tray,box,cream,459*s,231,-31,36,343,70)
  }
  const arch=new TorusGeometry(66,3,4,25,Math.PI)
  for(const [i,x] of perches.entries()){
    const c=[orange,ocean,blue,rose][i]
    part(tray,arch,c,x,509,-59)
    for(const s of [-1,1])part(tray,box,c,x+66*s,476,-59,6,66,5)
  }
  tile(tray,ivory,0,103,64,911,128,43,59)
  part(tray,box,cream,0,97,24,813,113,62)
  const back=mold(room,tray,mat,'Oddbean • nursery panel')
  put(back,emblem(3,882),art,'Oddbean • name',0,103,87)
  const word=group(room,-256*1.93,175,33)
  word.scale.setScalar(1.93)
  const g=new Group()
  letters(g)
  mold(word,g,mat,'Oddbean • letters')
  const orb=new Group()
  part(orb,ball,orange,0,0,0,16,17,16)
  for(const k of [-1,1])part(orb,pip,sun,k*6,5,14,2)
  const roller=mold(word,orb,mat,'Oddbean • orange pearl',67,52,11)
  const dots=new Group()
  part(dots,ball,orange,0,14,-9,14,13,13)
  tile(dots,ocean,0,0,0,26,34,9,5)
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)part(dots,pip,sky,k*6,8*j,5,2)
  const piston=mold(word,dots,mat,'Oddbean • d plunger',166,99,21)
  const thumb=new Group()
  part(thumb,ball,sun,0,0,0,9,10,9)
  const slider=mold(word,thumb,mat,'Oddbean • b slider',260,60,24)
  const ribs=new Group()
  tile(ribs,plum,0,0,0,25,16,9,5)
  for(let j=-1;j<=1;j++)tile(ribs,purple,0,j*5,5,23,3,4,1.4)
  const pull=mold(word,ribs,mat,'Oddbean • e grip',332,10,20)
  const poses=[f=>{
    roller.position.x=67+4*Math.cos(Math.PI*f)
    roller.rotation.z=tau*f
  },f=>{piston.position.y=99-17*f},f=>{slider.position.y=60+37*f},f=>{pull.position.x=332+21*f}]
  return [
    ['Roll the orange pearl','Roll the pearl back'],
    ['Push the dotted plunger','Lift the dotted plunger'],
    ['Raise the yellow slider','Lower the yellow slider'],
    ['Pull the ribbed tab','Push the ribbed tab in']
  ].map((labels,i)=>{
    const g=new Group()
    resident(g,i)
    const pop=mold(room,g,mat,'Oddbean • visitor '+(i+1),perches[i],0,-46)
    return control(ctx,labels,[[7+i*3,0,.24,.11,830+i*120],[14+i*3,.24,.21,.1,1060]],.84,(f,t)=>{
      poses[i](f)
      pop.position.y=418+89*f+9*Math.sin(t*tau*2)*Math.sin(t*Math.PI)
    },[1,.91,.91,1][i])
  })
}
