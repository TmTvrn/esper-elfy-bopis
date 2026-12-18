import {BoxGeometry,CylinderGeometry,Shape,ExtrudeGeometry,SphereGeometry} from 'three'
import {chimepuff} from './chimepuff.js'
import {
  PI,cos,sin,brass,custard,ink,green,gold,mango,aqua,light,group,bean,block,rod,loop,turn,wrap,label,line,scale
} from './treats-parts.js'

const circle=new CylinderGeometry(.5,.5,1,9)
const ball=new SphereGeometry(.5,8,5)
const box=new BoxGeometry()
const popcorn=0xffedbd,peach=0xed9140,pink=0xfc2680
export function corn(g){
  const p=group(g)
  p.rotation.y=PI/4
  turn(p,0xffbc57,[[0,0],[90,0],[112,184],[117,188],[117,205],[0,206]],4)
  label(g,0,0,95,73,145,168).rotation.x=.087
  block(g,0xbc1140,0,188,80,159,17,5)
  for(let i=0;i<3;i++)
    block(g,light,-26,184+i*5,84,61-i*9,5,6).rotation.z=.33
  for(let i=0;i<4;i++)bean(g,custard,15,193,89,9,29,7).rotation.z=i*PI/4
  for(let i=0;i<19;i++){
    const t=i*2.4,r=67*Math.sqrt(i/19)
    const k=group(g,r*cos(t),i>9?204:217+8*cos(t),r*sin(t))
    bean(k,popcorn,0,0,0,16,18,17)
    if(i%2)bean(k,light,8,8,-6,12)
  }
}
export function dropBottle(g){
  // A plug under the flat foot leaves the drop tip smooth.
  turn(g,gold,[[0,0],[35,0],[43,3],[53,15],[63,40],[65,71],[62,92],
    [51,124],[31,164],[16,201],[8,230],[5,234],[0,235]],28)
  rod(g,peach,0,2,0,27,4)
  const seal=group(g,0,79,66)
  bean(seal,0xfff5c5,0,0,-7,48,53,8)
  label(seal,1,0,0,2,65,68)
  line(g,0xffed80,2,[[-41,82,51],[-38,111,42],[-24,147,32],[-14,177,19]],8)
}
export function crisp(g,x,y,z,yaw=0,s=1){
  const chip=group(g,x,y,z)
  chip.rotation.y=yaw
  chip.scale.setScalar(s)
  const points=[]
  for(let i=0;i<=36;i++){
    const a=i/36*PI*4.3,r=5+i*.54
    points.push([cos(a)*r,sin(a)*r,i*.41])
  }
  line(chip,peach,5.7,points,21)
  line(chip,light,3.6,points.map(([x,y,z])=>[x,y,z+4]),18)
}
export function jar(g,panel=2,spark=false){
  const tint=spark?0xb84119:0x995425
  turn(g,0xf7c05b,[[0,0],[83,0],[96,11],[96,19],[82,23],[0,24]])
  rod(g,tint,0,115,0,77,189)
  if(!spark){
    for(let i=0;i<5;i++)crisp(g,(i-2)*33,i%2?188:201,80-10*Math.abs(i-2),.18*(i-2),.69)
    for(let i=-1;i<=1;i++)crisp(g,i*52,37,80-9*Math.abs(i),.3*i,.72)
  }else{
    for(let i=-1;i<=1;i++)
      twist(g,i*51,198+11*cos(i*4),74-14*Math.abs(i),.34-i*.4,.9)
    twist(g,0,33,75,-.05,.74)
  }
  turn(g,light,[[95,19],[99,23],[99,30],[95,33]],28)
  turn(g,brass,[[0,222],[85,222],[96,213],[98,206],[98,209],[89,225],[0,231]])
  turn(g,spark?0xf98526:green,[[79,53],[101,56],[101,166],[79,169]],32)
  wrap(g,panel,102,111,109,2.15)
  // Index ticks along the open band give the glass its outside silhouette.
  for(const i of [-1,1]){
    line(g,light,2.7,[[95*i,28,24],[96*i,177,24],[95*i,200,23],[85*i,220,23]],6)
    line(g,0xfff1c2,1.6,[[85*i,173,50],[84*i,187,51],[82*i,201,51]],3)
  }
}
export function lid(g,c=brass){
  turn(g,c,[[0,0],[93,0],[98,6],[98,23],[97,28],[90,33],[0,33]],32)
  for(let i=0;i<29;i++){
    const a=i*2*PI/29
    block(g,light,98*sin(a),16,98*cos(a),3,17,3).rotation.y=a
  }
  loop(g,light,0,33,0,84,2).rotation.x=PI/2
}
export function seal(g,top){
  // The two halves use opposite crops of a single spiral.
  const part=label(g,11,0,top?11:-11,100,43,22)
  part.geometry=part.geometry.clone()
  const uv=part.geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*.5+(top?.5:0))
}
function cookie(g){
  const plate=group(g,0,0,0)
  block(plate,0x096076,0,39,0,232,64,149)
  block(plate,light,0,70,0,232,6,151)
  label(g,3,0,40,76,117,56)
  for(const k of [-1,1]){
    rod(plate,ink,k*86,29,73,29,16).rotation.x=PI/2
    rod(plate,light,k*86,29,82,22,6).rotation.x=PI/2
    rod(plate,aqua,k*86,29,87,13,7).rotation.x=PI/2
  }
  chimepuff((kind,x,y,z,w,h,d,c,rx,ry,rz)=>{
    const geo=kind==='rod'?circle:kind==='box'?box:ball
    const obj=group(g,x,y,z)
    obj.scale.set(w,h,d)
    obj.geometry=geo
    obj.tint=c
    obj.rotation.set(rx,ry,rz)
  },0,73,0,217,'cookie')
}
export function roll(g,cut=false){
  const belt=group(g)
  belt.rotation.x=PI/2
  turn(belt,0x8f32a9,[[0,-58],[51,-58],[60,-48],[60,47],[54,58],[0,58]],20)
  for(const j of [-1,1]){
    rod(belt,pink,0,j*49,0,62,9)
    rod(belt,custard,0,j*40,0,61,3)
  }
  rod(g,pink,0,0,58,48,7).rotation.x=PI/2
  if(!cut){
    label(g,13,0,0,62,82,82)
    return
  }
  const path=[]
  for(let i=0;i<=42;i++){
    const a=i*PI*5.66/42
    path.push([i*cos(a),i*sin(a),63])
  }
  line(g,0xfff8bb,3.8,path,42)
  loop(g,0xbafb38,0,0,61,49,3.5)
}
function tube(g){
  block(g,0x601c7c,0,22,0,127,44,126)
  label(g,4,0,22,64,125,41)
  for(let i=0;i<2;i++)roll(group(g,0,102+i*126,0))
}
// A pair of continuous braided cords pass through holes in the header.
function braid(g){
  const paper=0xe99660
  block(g,paper,0,128,-23,218,256,82)
  for(const side of [-1,1]){
    block(g,0xb55636,side*108,126,4,7,245,110)
    block(g,0xfcb778,side*101,125,51,18,246,19)
    line(g,0xffda8e,1.8,[[side*109,5,62],[side*109,118,61],[side*109,249,58]])
  }
  block(g,0xf5ac69,0,16,39,212,32,42)
  block(g,0xf5b778,0,192,39,212,123,42)
  label(g,5,0,192,61,212,123)
  // The letterpress design stops at a scalloped, die-cut pastry window.
  const path=new Shape()
  path.moveTo(-96,132)
  path.lineTo(-96,25)
  path.lineTo(96,25)
  path.lineTo(96,132)
  path.lineTo(81,132)
  path.bezierCurveTo(72,22,-72,22,-81,132)
  path.closePath()
  const cut=group(g)
  cut.geometry=new ExtrudeGeometry(path,{depth:3,bevelEnabled:false,curveSegments:14})
  cut.tint=0xffbf81
  cut.position.z=61
  for(const y of [79,119])for(const k of [-1,1]){
    const strand=[]
    for(let i=0;i<=25;i++){
      const a=i*.55
      strand.push([-81+6.5*i,y+k*9*cos(a),38+k*9*sin(a)])
    }
    line(g,k===1?light:peach,10,strand,24)
  }
  for(const k of [-1,1]){
    const rope=[]
    for(let i=0;i<=38;i++){
      const a=PI*i/38
      rope.push([-66*cos(a)+k*3*sin(i*1.42),235+103*sin(a)+k*3*cos(i*1.42),64+k*3*sin(i*1.42)])
    }
    line(g,k<0?0xaa401e:0xdf7c38,4.1,rope,43)
    rod(g,brass,k*66,235,63,10,5).rotation.x=PI/2
  }
}
export function twist(g,x,y,z,a,s=1){
  const candy=group(g,x,y,z)
  candy.rotation.z=a
  candy.scale.setScalar(s)
  bean(candy,0xfe8621,0,0,0,22,20,19)
  bean(candy,0xd51b28,0,0,14,12,12,7)
  for(const j of [-1,1]){
    const end=group(candy,19*j)
    end.rotation.z=-PI/2*j
    turn(end,0xffad18,[[0,0],[4,0],[15,17],[0,17]],6)
  }
  return candy
}
export function takeaway(p){
  const body=scale(group())
  switch(p.key){
    case 'corn':corn(body); break
    case 'sun':dropBottle(body);break
    case 'curl':
      jar(body)
      lid(group(body,0,225,0))
      seal(group(body,0,225,0),true)
      seal(group(body,0,225,0),false)
      break
    case 'puff':cookie(body);break
    case 'zoom':tube(body);break
    case 'braid':braid(body);break
    case 'truffle':
      block(body,0x49122f,0,179,0,348,358,53)
      block(body,gold,0,180.5,8,351,361,4)
      label(body,6,0,179,27,343,354)
      break
    case 'spark':jar(body,7,true);lid(group(body,0,225,0),0xe15a24);break
  }
  return {body,positions:p.positions}
}
