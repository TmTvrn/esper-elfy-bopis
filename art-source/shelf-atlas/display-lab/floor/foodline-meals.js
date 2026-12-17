// The paper boot on each tray keeps the front pattern facing the diner.
// The same food molds at two scales make the demonstrations and orders.
import {Shape,ExtrudeGeometry,Mesh,MeshPhongMaterial,SphereGeometry} from 'three'
import {part} from './wonder.js'
import {PI,sin,cos,group,scale,brass,custard,ink,aqua,gold,light,mango,bean,block,rod,
  turn,line,label} from './treats-parts.js'

const plum=0x471829,lime=0xb7ec24,red=0xe41e45,sun=0xffde46,toast=0xca5622
const pink=0xf45291,cream=0xffecd4,peach=0xffaf66,mint=0x80e9d0,ruby=0xca0931
const cherry=0xa62243,sky=0x579de1
const names=['HOUSE','DOUBLE','TWISTS','LOADED','CLOUD','POP','JELLY','PUDDING']
const flags=['Sprout Riot','Sprout Riot','FRIES','FRIES','FIZZ','BLUE','milk','Jelly']
const colors=['#165538','#752135','#d73548','#511533','#135388','#14174d','#9b1351','#6f2352']
export function paintMeal(c,m,i){
  c.fillStyle=colors[i]
  c.fillRect(0,0,384,300)
  c.fillStyle=c.strokeStyle=['#fffc6c','#ffb4bf','#fff575','#ffba69','#84f2f1','#53c8ef','#ffb5d5','#ffe7a3'][i]
  c.textAlign='center'
  const twins=[-1,1]
  c.lineWidth=5
  c.strokeRect(9,9,366,282)
  for(const k of twins){
    c.save()
    c.translate(192+k*143,73)
    c.rotate(.5*k)
    c.fillRect(-22,-6,44,12)
    c.fillRect(-6,-22,12,44)
    c.restore()
  }
  c.font='italic 900 66px serif'
  c.fillText(flags[i],104,226)
  c.fillStyle='#ffefcc'
  c.font='900 85px sans-serif'
  c.fillText(names[i],201,345)
  c.font='600 42px sans-serif'
  c.fillText('✦   0'+(i+1)+'   ✦',262,261)
}

// The crimp in the patty and the little vents in the buns stay visible
// under the projecting edge of the leaf. The upper roll has a crown.
function layer(g,index){
  if(index===0){
    turn(g,peach,[[0,0],[64,0],[82,6],[88,18],[85,28],[0,29]],20)
    turn(g,toast,[[86,20],[88,23],[83,28],[0,28]],20)
  }else if(index===1){
    turn(g,0x87391b,[[0,0],[86,0],[93,5],[91,25],[85,30],[0,30]],16)
    for(let j=0;j<13;j++){
      const a=j*.44-2.7
      bean(g,j%2?0x5b201e:toast,88*sin(a),13+5*cos(a*8),88*cos(a),6,5,6)
    }
    block(g,gold,0,31,0,155,7,155).rotation.y=.58
    for(let i=-1;i<=1;i++)
      bean(g,light,i*49,27,69+i*8,14,11,7)
  }else if(index===2){
    rod(g,red,0,11,0,87,20)
    for(let i=0;i<16;i++){
      const a=i*PI/8
      bean(g,i%2?lime:0x47a938,73*cos(a),20+4*sin(a*3),73*sin(a),36,10,34).rotation.z=.2*sin(a*3)
    }
    rod(g,0xf790bc,0,33,0,84,9)
  }else{
    turn(g,0xf5913d,[[0,0],[83,0],[93,6],[86,25],[64,43],[36,52],[0,55]],22)
    for(let i=0;i<15;i++){
      const a=2.37*i,r=74*Math.sqrt((i+1)/16)
      const seed=bean(g,custard,r*sin(a),53-.0064*r*r,r*cos(a),4,2.8,8)
      seed.rotation.set(.35*cos(a),a+.48,-.3*sin(a))
    }
    for(const k of [-1,1]){
      const stem=group(g,0,51,0)
      stem.rotation.z=k*.776
      bean(stem,k===1?lime:0x2eb881,0,20,0,12,23,6)
    }
  }
}
const stackY=[0,29,64,102]
function burger(g,double){
  for(const i of [0,1,2,3])layer(group(g,0,stackY[i]+(double&&i>1?35:0)),i)
  if(double)layer(group(g,0,64),1)
}
export function bigStack(add,base){
  rod(base,0x511533,0,22,0,286,44)
  rod(base,light,0,47,0,282,7)
  rod(base,aqua,0,54,0,248,7)
  const parts=stackY.map((h,i)=>{
    const g=group()
    layer(g,i)
    const pack=add(g,'Stack • '+['base','cutlet','leaf','crown'][i],0,58+h*2.4,0)
    pack.scale.setScalar(2.4)
    return pack
  })
  const sizes=[0,49,118,194]
  return t=>{
    for(const [i,item] of parts.entries()){
      const f=Math.max(0,Math.min(1,(t-.093*(3-i))/.659))
      const rise=(1-cos(f*PI))*.5
      item.position.y=58+stackY[i]*2.4+sizes[i]*rise
      item.rotation.y=rise*.19*i
    }
  }
}
function twists(g,loaded){
  turn(g,loaded?0xef6431:0xd72842,[[0,0],[60,0],[87,131],[80,131],[61,32],[0,32]],14)
  turn(g,light,[[82,106],[89,128],[88,137],[81,137]],14)
  for(let i=0;i<8;i++){
    const a=i*2.4,r=i===0?0:55
    const f=group(g,r*cos(a),93,r*sin(a))
    f.rotation.z=.19*cos(a)
    const points=[]
    for(let k=0;k<=24;k++){
      const v=k/24
      points.push([17*sin(17*v),v*(125+27*sin(i*8)),17*cos(17*v)])
    }
    line(f,i%2?light:mango,10,points,26)
    if(loaded)bean(f,ruby,10,107+12*cos(i*7),10,12,17,15)
  }
}
function soda(g,pop){
  turn(g,pop?0x2c70ed:0x42e6ef,[[0,0],[59,0],[80,181],[0,181]])
  for(let j=0;j<9;j++){
    const a=(j-4)*.34
    const y=91+55*cos(4*j)
    const r=59+.117*y
    bean(g,j%3?cream:gold,r*sin(a),y,r*cos(a),5,5,5)
  }
  rod(g,cream,0,189,0,84,16)
  rod(g,pop?red:ink,7,230,0,7,81).rotation.z=-.217
}
function shake(g){
  turn(g,pink,[[0,0],[54,0],[68,15],[77,159],[79,176],[0,176]],24)
  for(let i=0;i<18;i++){
    const a=-1.28+(i%6)*.46,y=44+Math.floor(i/6)*43+6*sin(i*3)
    const jewel=block(g,[0xffbba9,red,0xff9372][i%3],(69+y*.045)*sin(a),y,(69+y*.045)*cos(a),23,23,8)
    jewel.rotation.set(-.1,a,i*.54)
  }
  rod(g,cream,0,180,0,86,13)
  bean(g,0xff91bc,0,184,0,78,51,78)
  rod(g,0x8548d1,20,234,0,9,139).rotation.z=-.26
  rod(g,0x45245d,38,300,0,7,4).rotation.z=-.26
}
function pudding(g){
  rod(g,plum,0,12,0,91,24)
  rod(g,peach,0,26,0,94,7)
  turn(g,0xffd346,[[0,30],[75,30],[89,43],[91,120],[71,135],[0,135]],18)
  rod(g,cream,0,134,0,85,11)
  const heart=new Shape()
  heart.moveTo(0,0)
  heart.bezierCurveTo(-100,74,-24,106,0,70)
  heart.bezierCurveTo(24,106,100,74,0,0)
  part(g,new ExtrudeGeometry(heart,{depth:25,bevelEnabled:false,curveSegments:8}),ruby,0,128,-12)
}
function card(g,i){
  block(g,plum,0,22,0,319,44,280)
  block(g,gold,0,43,0,324,6,282)
  block(g,0xffe1a7,0,46,0,313,6,273)
  for(const k of [-1,1]){
    block(g,colors[i],k*148,58,0,9,103,277)
    block(g,colors[i],k*71,114,136,103,15,8).rotation.z=k*.129
    block(g,colors[i],k*122,77,134,9,62,9)
  }
  block(g,colors[i],0,57,137,301,112,15)
  label(g,i,0,59,146,293,106)
}
export function packedDish(p,i){
  const body=scale(group())
  card(body,i)
  const g=group(body,0,49,-4)
  if(i<2)burger(g,i===1)
  else if(i<4)twists(g,i===3)
  else if(i<6)soda(g,i===5)
  else if(i===6)shake(g)
  else pudding(g)
  return {body,positions:p.positions}
}
export function tumbler(add,base){
  rod(base,plum,0,19,0,192,38)
  rod(base,gold,0,42,0,185,13)
  const cup=group()
  shake(cup)
  const glass=add(cup,'Jelly Milk • ruby tumbler',0,49,0)
  glass.scale.setScalar(1.87)
  const pane=new Mesh(new SphereGeometry(82,22,12,0,2*PI,0,PI/2),
    new MeshPhongMaterial({color:0xfbe7f5,transparent:true,opacity:.27,specular:0xffffff,
      shininess:74,depthWrite:false}))
  pane.position.y=182
  glass.add(pane)
  const burst=group()
  for(let i=0;i<8;i++){
    const a=i*PI/4
    const gem=block(burst,[0xe33d75,0xff7c79,gold][i%3],204*cos(a),54*cos(3*a),191*sin(a),30,34,31)
    gem.rotation.set(a,.4,a*3)
  }
  const beads=add(burst,'Jelly Milk • sugar jewels',0,381,0)
  return t=>{
    glass.rotation.z=sin(t*PI*6)*sin(t*PI)*.184
    glass.rotation.y=sin(t*PI*2)*.44
    glass.position.y=49+Math.abs(glass.rotation.z)*124
    beads.visible=t>.05&&t<.96
    beads.scale.setScalar(Math.max(.01,sin(t*PI)))
    beads.position.y=196+405*t
    beads.rotation.y=4.5*t
  }
}
export function season(add,base){
  rod(base,ink,0,14,0,187,28)
  rod(base,brass,0,31,0,183,7)
  const tin=group(base,0,35,0)
  turn(tin,0x5d181a,[[0,0],[134,0],[148,11],[148,248],[138,255],[0,255]],30)
  for(const h of [25,87,207])rod(tin,light,0,h,0,151,8)
  rod(tin,0x282019,0,143,0,151,106)
  label(tin,8,0,142,153,225,113)
  for(let j=-6;j<=6;j++){
    const a=j*.16
    const u=149*sin(a),v=149*cos(a)
    block(tin,j%2?0x848530:0xcc4428,u,224,v,21,28,5).rotation.y=a
  }
  const cap=group()
  turn(cap,0x61571c,[[0,0],[151,0],[156,8],[156,40],[144,48],[0,48]])
  rod(cap,light,0,7,0,158,8)
  for(let j=0;j<28;j++){
    const a=j*2*PI/28
    block(cap,brass,156*sin(a),28,156*cos(a),11,27,7).rotation.y=a
  }
  line(cap,light,9,[[-47,0,153],[-23,32,158],[0,37,158],[23,32,158],[47,0,153]])
  const topper=add(cap,'Cinderpip • arch',0,283,0)
  return t=>{
    topper.rotation.y=-1.6+t*1.6
    topper.position.y=283+35*sin(t*PI)
  }
}
