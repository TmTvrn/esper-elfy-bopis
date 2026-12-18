// Handhelds at the scale of the in-store tester. One input, one detent.
// There is no timeout or audio cue required to finish either puzzle.
import {
  BoxGeometry,CylinderGeometry,ExtrudeGeometry,Group,Mesh,MeshBasicMaterial,
  MeshPhongMaterial,Shape,SphereGeometry,TorusGeometry
} from 'three'
import {bake,part} from './wonder.js'
import {heart,sweep} from './pocket-feature.js'
import {eyeX,eyeY,nightMap,stops} from './pocket-map.js'
import {medallion} from './personal-gifts-print.js'

const {PI,sin,cos}=Math
const ink=0x100923,violet=0x5d1595,berry=0xb20d54,chrome=0xffbdef
const pop=0xff1765,juice=0xff55a7,pearl=0xffeef6,lemon=0xe6ff78
const alloy=0x8888b4,black=0x090315
const box=new BoxGeometry(),disc=new CylinderGeometry(1,1,1,28).rotateX(PI/2)
const ring=new TorusGeometry(1,.062,6,32),gum=new SphereGeometry(1,18,10)
const lit=new MeshBasicMaterial({vertexColors:true})
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function die(shape,depth,bevel=1,segments=6){
  return new ExtrudeGeometry(shape,{depth,bevelSize:bevel,bevelThickness:bevel,
    bevelSegments:2,curveSegments:segments}).translate(0,0,-depth/2)
}
function round(w,h,r,depth,bevel){
  const s=new Shape(),x=w/2,y=h/2
  s.moveTo(-x+r,-y)
  s.lineTo(x-r,-y)
  s.quadraticCurveTo(x,-y,x,-y+r)
  s.lineTo(x,y-r)
  s.quadraticCurveTo(x,y,x-r,y)
  s.lineTo(-x+r,y)
  s.quadraticCurveTo(-x,y,-x,y-r)
  s.lineTo(-x,-y+r)
  s.quadraticCurveTo(-x,-y,-x+r,-y)
  return die(s,depth,bevel,4)
}
function punch(points,depth){
  const path=new Shape()
  path.moveTo(...points[0])
  for(const pt of points.slice(1))path.lineTo(...pt)
  path.closePath()
  return die(path,depth,.38)
}
function mount(parent,source,mat,name,x=0,y=0,z=0){
  const m=bake(source,mat)
  m.name=name
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
function heartTool(){
  const dieLine=new Shape()
  dieLine.moveTo(0,77)
  dieLine.bezierCurveTo(-107,196,-259,104,-221,-26)
  dieLine.bezierCurveTo(-205,-79,-91,-116,0,-180)
  dieLine.bezierCurveTo(91,-116,205,-79,221,-26)
  dieLine.bezierCurveTo(259,104,107,196,0,77)
  return die(dieLine,9,6,9)
}
const blank=heartTool()

function rhythmPad(parent,side){
  const g=new Group()
  part(g,disc,berry,0,0,-14,61,61,37)
  part(g,disc,pop,0,0,4,58,58,9)
  part(g,gum,juice,0,0,8,56,56,12)
  for(let j=0;j<4;j++){
    const r=51-6*j
    part(g,ring,j===0?chrome:pop,0,0,14+1.53*j,r,r,23)
  }
  const pad=mount(parent,g,new MeshPhongMaterial({vertexColors:true,shininess:71,specular:0x9d5d7a}),
    'Crush • '+(side===1?'right':'left'),side*137,232,1567)
  const mark=new Mesh(blank,new MeshBasicMaterial({color:pearl}))
  mark.scale.set(.079,.086,.125)
  mark.position.set(0,2,20)
  pad.add(mark)
  return pad
}
function pendant(root,mat){
  const chain=new Group(),weight=new Group()
  const link=new TorusGeometry(7,2.7,6,12)
  for(let i=0;i<6;i++){
    const o=part(chain,link,i%2?alloy:chrome,0,-i*12,0,1,1.51,1)
    o.rotation.y=i%2?.96:-.37
  }
  const tether=mount(root,chain,mat,'Crush • chain',83,135,1565)
  part(weight,link,alloy,0,23,0,1,1.38,1)
  part(weight,blank,chrome,0,0,0,.145,.16,1)
  part(weight,blank,berry,0,0,7,.132,.147,.62)
  part(weight,blank,pop,0,0,10,.119,.138,.57)
  const flash=punch([[4,14],[-9,-5],[-2,-5],[-6,-18],[11,1],[4,1],[10,14]],1.3)
  part(weight,flash,pearl,0,0,17)
  const charm=mount(tether,weight,mat,'Crush • lightning heart',0,-91,0)
  return angle=>{
    tether.rotation.z=angle
    charm.rotation.z=-angle
  }
}
export function heartLock({root,mat,bus,reduced,posed}){
  const unit=new Group(),g=new Group()
  unit.position.x=heart
  root.add(unit)
  for(const [k,z,c] of [[1.1,1468,ink],[1.077,1481,alloy],[1.047,1494,berry],[1,1506,pop]])
    part(g,blank,c,0,232,z,k,k,1)
  part(g,round(330,127,34,9,3),berry,0,232,1518)
  part(g,round(320,118,28,5,2),ink,0,232,1526)
  for(let i=-5;i<=5;i++)part(g,box,0x502050,i*12,232,1530,.92,113,1)
  for(let j=-4;j<=4;j++)part(g,box,0x502050,0,232+j*12,1530,137,.92,1)
  part(g,round(191,67,31,21,3),ink,0,389,1489)
  for(const side of [-1,1]){
    part(g,box,alloy,side*62,350,1479,9,78,9)
    part(g,box,chrome,side*62,350,1485,3,78,3)
  }
  const pads=[-1,1].map(side=>{
    part(g,disc,ink,side*137,232,1525,73,73,35)
    part(g,ring,chrome,side*137,232,1541,68,68,80)
    part(g,ring,berry,side*137,232,1545,62,62,65)
    part(g,disc,alloy,side*177,311,1519,7,7,5)
    part(g,box,black,side*177,311,1522,9,2,1).rotation.z=.665
    return rhythmPad(unit,side)
  })
  const lights=[]
  for(let j=0;j<3;j++){
    const x=(j-1)*36
    part(g,blank,0x721837,x,270,1533,.052,.06,.16)
    const m=new Mesh(blank,new MeshBasicMaterial({color:0xff668b}))
    m.position.set(x,270,1538)
    m.scale.set(.048,.054,.22)
    unit.add(m)
    lights.push(m)
  }
  // A single reversible arrow and three heart lamps carry the whole
  // rhythm score. These are legible even when a sound device is muted.
  const trace=new Group()
  for(let i=-5;i<=3;i++){
    const y=226+Math.round(1.44*sin(i*.9))*8
    part(trace,box,i>0?pearl:juice,i*10,y,1538,7,6,2)
  }
  part(trace,punch([[42,-17],[61,0],[42,17]],2),pearl,0,229,1538)
  const arrow=mount(unit,trace,lit,'Crush • cue')
  const pixels=new Group()
  for(const [i,h] of [0,1,2,2,1,0,-1,-1,0,1,2,2,1,0].entries()){
    part(pixels,box,i%3===2?pearl:juice,(i-6.5)*9,222+h*7,1538,7,6,2)
  }
  const joined=mount(unit,pixels,lit,'Crush • pulse')
  // At the first detent the bolt covers the dark heart on the board.
  // Three correct taps open the shackle and uncover the copper pads.
  part(g,disc,berry,-3,106,1523,81,81,21)
  part(g,ring,chrome,-3,106,1533,78,78,48)
  medallion(unit,'heart-circuit',154,-3,106,1535)
  const arch=new Group()
  part(arch,new TorusGeometry(12,3,6,16,PI),chrome,0,-15,0)
  // The long leg stays inside the lock body at full lift.
  part(arch,box,chrome,-12,-22,0,6,16,6)
  part(arch,box,chrome,12,-32,0,6,36,6)
  const latch=mount(unit,arch,mat,'Crush • latch',0,143,1540)
  part(g,round(36,28,5,11,2),alloy,-2,108,1543)
  part(g,round(31,23,4,2,1),chrome,-2,108,1551)
  part(g,disc,black,-2,111,1554,4,4,2)
  part(g,box,black,-2,105,1554,4,9,2)
  part(g,disc,alloy,83,135,1533,13,13,44)
  mount(unit,g,mat,'Crush • shell')
  const lower=pendant(unit,mat)
  let beats=posed?3:0,first=0,last=-1,clock=0,pressed=-10
  const next=()=>first^(beats%2)
  function hint(i){
    if(beats===3)return 'Charm unlocked  ·  Play again'
    const side=next()?'right':'left'
    return (i===next()?'Tap ':'Aim ')+side+' pad  ·  '+(beats+1)+' of 3'
  }
  function tick(t){
    clock=t
    const elapsed=reduced||posed?10:t-pressed
    const opened=beats===3?ease((elapsed-.095)/.34):0
    const drop=beats===3?ease((elapsed-.24)/.39):0
    const oscillation=drop*.43*Math.exp(-4*Math.max(0,elapsed-.59))*sin((elapsed-.46)*11)
    lower(-1.25+1.25*drop+oscillation)
    latch.position.y=143+22*opened
    arrow.visible=beats<3
    joined.visible=!arrow.visible
    arrow.scale.x=next()?1:-1
    for(const [i,m] of lights.entries())m.visible=i<beats
    for(const [i,m] of pads.entries()){
      const push=i===last&&elapsed>=0&&elapsed<.23?sin(elapsed*PI/.23):0
      m.position.z=1567-14*push
      const bright=beats===3||i===next()
      m.material.color.set(bright?0xffffff:0xcc94bd)
      m.children[0].visible=bright
    }
  }
  function tap(i){
    last=i
    pressed=clock
    if(beats===3){
      first=1-first
      beats=0
    }else if(i===next()){
      beats++
      const notes=[[beats*4,0,.23,.28,2200]]
      if(beats===3)notes.push([19,.1,.29,.18,2600],[24,.27,.68,.19,3100],[31,.47,.77,.12,3400])
      bus.emit('sound',notes)
    }else bus.emit('sound',[[-7,0,.14,.14,880]])
    tick(clock)
  }
  tick(0)
  return {tap,hint,tick}
}

// The eye replaces the printed O. Its triangular pointer shares its angle
// with the actual beam, with one spring detent at each transit platform.
export function nightSweep({root,mat,bus,reduced,posed}){
  const unit=new Group(),g=new Group()
  unit.position.x=sweep
  root.add(unit)
  for(const [w,h,r,d,z,c] of [[522,423,99,28,1478,ink],[511,418,88,11,1505,violet],
    [492,402,78,9,1519,0x9b39ce],[475,387,69,9,1530,black]]){
    part(g,round(w,h,r,d,5),c,0,222,z)
  }
  const frame=round(450,189,24,4,2)
  part(g,frame,violet,0,125,1539)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      part(g,disc,j===1?lemon:violet,s*(189+7*j),304+26*j,1542,6,6,6)
    }
    part(g,disc,alloy,s*216,253,1542,7,7,5)
    part(g,box,ink,s*216,253,1545,10,1.8,1).rotation.z=.49*s
  }
  part(g,disc,berry,eyeX,eyeY,1544,40,40,11)
  mount(unit,g,mat,'Ghoul • shell')
  const display=nightMap(unit)
  const iris=new Group(),tangerine=0xff701e
  part(iris,disc,tangerine,0,0,-6,34,34,29)
  part(iris,ring,0xffb331,0,0,8,30,30,55)
  for(let j=0;j<24;j++){
    const a=j*PI/12
    part(iris,box,j%2?tangerine:0xffbd6e,34*cos(a),34*sin(a),0,6,4,23).rotation.z=a
  }
  part(iris,disc,ink,0,0,8,27,27,5)
  part(iris,gum,pearl,0,0,10,25,25,11)
  part(iris,gum,0x67bb23,0,-3,15,17,17,9)
  part(iris,gum,black,0,-6,21,11,11,6)
  part(iris,gum,pearl,-5,2,26,4,4,2)
  part(iris,punch([[-7,-27],[7,-27],[0,-41]],3),pearl,0,0,13)
  const dial=mount(unit,iris,mat,'Ghoul • eye',eyeX,eyeY,1574)
  const order=[2,0,3,1]
  let index=0,roundIndex=posed?1:0,clock=0,start=-10,from=stops[index]
  const caught=()=>index===order[roundIndex]
  function hint(){
    return caught()?'Wisp caught  ·  Play again':'Turn the eye  ·  Find the wisp'
  }
  function tick(t){
    clock=t
    const f=reduced||posed?1:ease((t-start)/.39)
    const r=f===1?stops[index]:from+(stops[index]-from)*f
    dial.rotation.z=r
    dial.position.z=1574-8*sin(f*PI)
    display(r,order[roundIndex])
  }
  function tap(){
    if(caught())roundIndex=(roundIndex+1)%order.length
    from=dial.rotation.z
    index=(index+1)%stops.length
    start=clock
    bus.emit('sound',caught()?[[8,0,.13,.22,1600],[15,.31,.42,.16,2300],[20,.4,.68,.17,2350]]
      :[[index*2-4,0,.13,.20,950]])
    tick(clock)
  }
  tick(0)
  return {tap,hint,tick}
}
