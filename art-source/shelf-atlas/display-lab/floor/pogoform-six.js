// The two arrangements use the very same six sewn pieces. A quarter
// turn of the cobalt seat sets the width of the fort and frees the arms
// to roll down the outside where they can support the arch.
import {
  BufferGeometry,Float32BufferAttribute,Group,LatheGeometry,MeshBasicMaterial,
  Shape,TorusGeometry,Vector2
} from 'three'
import {part} from './wonder.js'
import {box,group,put,rounded,smooth,tau} from './toy-workshop.js'
import {control,foam} from './firstcrack-parts.js'
import {stitch,welt} from './pogoform-cloth.js'
import {platform} from './pogoform-feature.js'

const {cos,sin,PI}=Math
const cobalt=0x1753b3,denim=0x143574,sky=0x498ede
const saffron=0xffbf1b,ochre=0xc4720c,corn=0xffea83
const tomato=0xff3521,claret=0xbf1524,peach=0xff7c57
const violet=0xad65cf,mulberry=0x71358a,lilac=0xe39bfa
const moss=0x7daa3e,fern=0x3c642f,leaf=0xbee45e
function hoop(g,c,r,x,y,z,rx=0){
  part(g,new TorusGeometry(r,3.5,5,32),c,x,y,z).rotation.x=rx
}
function turn(g,c,profile){
  const curve=profile.map(([x,y])=>new Vector2(x,y))
  return part(g,new LatheGeometry(curve,32),c,0,0,0)
}

// Project the narrow contact patches onto the mat or the top of the
// seat. As the pieces lift their soft silhouettes spread and fade.
function contacts(room){
  const g=new BufferGeometry(),data=[],color=[],index=[],outline=[]
  const sides=28
  for(let n=0;n<sides;n++){
    const a=n*tau/sides
    const bend=t=>Math.sign(t)*Math.abs(t)**.4
    outline.push([bend(cos(a)),bend(sin(a)),cos(a),sin(a)])
  }
  for(let j=0;j<8;j++){
    const start=data.length/3
    for(let row=0;row<3;row++)for(let i=0;i<sides;i++){
      data.push(0,0,0)
      color.push(.081,.031,.104,0)
      if(row===0&&i>0&&i<sides-1)index.push(start,start+i+1,start+i)
      if(row>0){
        const a=start+row*sides+i,b=start+row*sides+(i+1)%sides
        index.push(a,b-sides,b,a,a-sides,b-sides)
      }
    }
  }
  const p=new Float32BufferAttribute(data,3),tint=new Float32BufferAttribute(color,4)
  g.setAttribute('position',p)
  g.setAttribute('color',tint)
  g.setIndex(index)
  const mat=new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
  put(room,g,mat,'Pogoform • soft shadows').frustumCulled=false
  let k=0
  function patch(x,y,z,w,d,alpha,angle=0,round=false){
    const c=cos(angle),s=sin(angle)
    for(const [scale,a] of [[.55,1],[.81,.78],[1,0]]){
      for(const point of outline){
        const u=w*scale*point[round?2:0],v=d*scale*point[round?3:1]
        const depth=Math.max(-688,Math.min(688,z+c*v-s*u))
        p.setXYZ(k,x+c*u+s*v,y+1.3,depth)
        tint.setW(k++,a*alpha)
      }
    }
  }
  return (base,stool,ramp,arms,top,flight,roll)=>{
    k=0
    patch(0,0,base.position.z,661,465,.48,base.rotation.y)
    patch(1037,0,553,260,101,.42)
    const a=stool.position.y/530,b=ramp.position.y/226
    patch(stool.position.x,0,stool.position.z,185+a*117,185+a*41,.48-.36*a,0,true)
    patch(ramp.position.x,0,ramp.position.z,232+b*59,196,.43-.33*b)
    for(const [i,arm] of arms.entries()){
      const x=arm.position.x,side=i===0?-1:1
      patch(x,roll>.1?0:168,arm.position.z,86,199,.41*(1-flight))
      patch(side*450,168,top.position.z,90,158,.47*(1-flight)*(1-roll))
    }
    p.needsUpdate=tint.needsUpdate=true
  }
}

function seat(){
  const g=new Group(),s=rounded(0,0,1044,672,55)
  part(g,foam(s,102,33,5),cobalt,0,84,0).rotation.x=-PI/2
  for(const h of [33,135]){
    const outline=rounded(0,0,1109,737,88).getPoints(5)
    outline.pop()
    welt(g,h===33?denim:sky,outline.map(({x,y})=>[x,h,y]),3.6,80,true)
  }
  // Two rows meet at the open end after the floor turns.
  for(let j=-17;j<=17;j++)part(g,box,sky,j*29,111,369,15,3,3)
  for(let j=-10;j<=10;j++)part(g,box,sky,-555,111,j*29,3,3,15)
  return g
}

function arch(){
  const g=new Group(),s=new Shape()
  s.moveTo(527,26)
  s.absellipse(0,26,527,625,0,PI)
  s.lineTo(-389,26)
  s.absellipse(0,26,389,487,PI,0,true)
  s.closePath()
  part(g,foam(s,248,26,22),saffron,0,0,0)
  const arc=(x,y,z)=>Array.from({length:29},(_,i)=>
    [x*cos(PI*i/28),26+y*sin(PI*i/28),z])
  for(const side of [-1,1]){
    welt(g,ochre,arc(389,487,150*side),4,40)
    welt(g,corn,arc(527,625,150*side),4,40)
    for(let j=0;j<44;j++){
      const a=PI*(j+.5)/44
      part(g,box,corn,505*cos(a),26+603*sin(a),side*150,20,5,4)
        .rotation.z=Math.atan2(603*cos(a),-505*sin(a))
    }
  }
  return g
}

function bolster(){
  const g=new Group()
  turn(g,tomato,[[0,-204],[58,-204],[75,-201],[88,-195],[93,-182],
    [94,-144],[94,144],[93,182],[88,195],[75,201],[58,204],[0,204]]).rotation.x=PI/2
  for(const s of [-1,1]){
    hoop(g,s>0?peach:claret,81,0,0,s*198)
    for(let j=0;j<17;j++){
      const a=tau*j/17
      part(g,box,s>0?peach:claret,67*cos(a),67*sin(a),s*203,4,13,3).rotation.z=a
    }
  }
  welt(g,claret,[[0,-92,-180],[0,-94,0],[0,-92,180]],3,8)
  return g
}

function pouf(){
  const g=new Group()
  turn(g,violet,[[0,0],[98,0],[124,4],[136,14],[142,31],[145,65],[145,115],
    [142,153],[137,166],[126,178],[101,184],[66,186],[0,186]])
  hoop(g,mulberry,137,0,15,0,PI/2)
  hoop(g,lilac,132,0,174,0,PI/2)
  for(let j=0;j<24;j++){
    const a=tau*j/24
    part(g,box,lilac,116*cos(a),181,116*sin(a),5,5,17).rotation.y=-a
  }
  return g
}

function wedge(){
  const g=new Group(),s=new Shape()
  s.moveTo(-126,14)
  s.lineTo(126,14)
  s.lineTo(126,23)
  s.lineTo(-110,154)
  s.lineTo(-126,154)
  s.closePath()
  part(g,foam(s,344,14),moss,0,0,0).rotation.y=-PI/2
  for(const side of [-1,1]){
    const x=186*side
    welt(g,fern,[[x,14,-124],[x,14,0],[x,14,124]],3,5)
    welt(g,leaf,[[x,150,-106],[x,90,5],[x,24,124]],3,6)
  }
  welt(g,fern,[[-163,13,140],[0,13,140],[163,13,140]],3,5)
  return g
}

export function six(ctx){
  const {root,cloth}=ctx,room=group(root,-110,platform)
  const piece=(parts,name,pitch,across)=>stitch(room,parts,cloth,'Pogoform • '+name,pitch,across)
  const base=piece(seat(),'seat',14),top=piece(arch(),'arch',11)
  const arms=['left arm','right arm'].map(name=>piece(bolster(),name,7,true))
  const stool=piece(pouf(),'pouf',12),ramp=piece(wedge(),'wedge',7)
  const shadows=contacts(room)
  let last
  const sound=[0,5,7,12,16,19].map((note,i)=>[note,i*.32,.22,.15,990+i*148])
  return control(ctx,['Build a Pogoform fort','Make a reading sofa'],sound,1.95,f=>{
    if(f===last)return
    last=f
    const step=(a,b)=>smooth((f-a)/(b-a))
    const fly=(a,b,c,d)=>step(a,b)-step(c,d)
    // Lift the back first. Centre the seat to keep even the widest
    // diagonal within the binding before it slides under the arch.
    const roll=step(.2,.8),turn=step(.27,.73)
    top.position.set(0,168+16*roll+480*fly(0,.22,.78,1),-374+198*roll)
    base.rotation.y=PI/2*turn
    base.position.z=-168*(1-step(.2,.39))-131*step(.61,.8)
    for(const [i,arm] of arms.entries()){
      const s=i?1:-1
      arm.position.set(s*(449+15*roll+98*sin(roll*PI)),
        261+112*fly(.09,.22,.69,.84)-169*step(.79,.94),-11-165*roll)
      arm.rotation.z=-s*PI*roll
      arm.scale.y=.98+.02*fly(.11,.21,.83,.93)
    }
    const slide=step(.27,.74)
    ramp.position.set(249-378*slide,226*fly(.04,.19,.78,.98),342+223*slide)
    // The pouf hops over the ramp to the other side of the entrance.
    const hop=step(.17,.86)
    stool.position.set(-705+1253*hop,530*fly(.11,.37,.64,.98),428+91*hop)
    shadows(base,stool,ramp,arms,top,fly(.09,.21,.83,.94),roll)
  },1)
}
