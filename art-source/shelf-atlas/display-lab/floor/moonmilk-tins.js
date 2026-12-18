// The orders below the counter use the same molds as the samples upstairs.
// All dimensions in mm until the whole tray is placed in its lane.
import {Shape,ExtrudeGeometry,PlaneGeometry} from 'three'
import {part} from './wonder.js'
import {bean,block,group,label,loop,rod,turn,wrap,scale,PI,sin,cos} from './treats-parts.js'
import {crescent,star} from './dipper.js'
export const ink=0x19133e,rose=0xc93665,coral=0xff8f87,cream=0xffefd4,pearl=0xffc6b2
export const sky=0x5aeefa,ice=0x368dfe,brass=0xd78b36,gold=0xffca68,plum=0x5d163e
const wine=0x6d1426,seed=0xd5263c,umber=0x57182b,amber=0xc94d13,coffee=0x2f0f1c
const top=(g,c,y,r,h)=>rod(g,c,0,y,0,r,h)
export function cocoa(g,tall=false){
  const r=tall?77:104,h=tall?236:169
  turn(g,umber,[[0,0],[r-4,0],[r,6],[r,h-9],[r-4,h-6],[r-4,h],[0,h]],24)
  top(g,brass,7,r+2,11)
  top(g,brass,h-9,r+2,9)
  top(g,coffee,h+.3,r-5,3)
  for(const k of [-1,1])for(let i=0;i<8;i++){
    const a=k*(1.145+.246*i)
    rod(g,i%3?wine:brass,(r-1)*sin(a),h*.5,(r-1)*cos(a),3,h-23)
  }
  const band=tall?155:139
  wrap(g,0,r+1,h*.5,band,band*(480/438)/(r+1))
  if(tall)for(const k of [32,h-34])top(g,gold,k,r+1,3)
  return h
}
// Apply a cut, including its clear outside corners, to the actual lid.
function foil(g,panel,y,d,z=0){
  const print=part(g,new PlaneGeometry(d,d).rotateX(y<0?PI/2:-PI/2),0xffffff,0,y,z)
  print.panel=panel
}
export function seal(g,r){
  top(g,brass,8,r,16)
  top(g,gold,16,r-3,4)
  top(g,brass,18,r-10,3)
  foil(g,7,20,2*(r-12))
}
export function vial(g,stopper=true){
  turn(g,amber,[[0,0],[52,0],[60,9],[61,26],[61,158],[58,170],[49,181],
    [25,191],[24,217],[29,219],[27,228],[0,228]],20)
  top(g,wine,11,59,5)
  top(g,0xffab42,157,60,8)
  wrap(g,1,62,92,113,113*(449/482)/62)
  rod(g,brass,0,177,58,22,16).rotation.x=PI/2
  label(g,8,0,177,66.5,41,41)
  if(stopper){
    top(g,coffee,228,33,48)
    top(g,brass,210,34,6)
    top(g,brass,249,29,4)
    bean(g,coffee,0,274,0,19,35,19)
    for(let j=0;j<16;j++)rod(g,ink,33*sin(j*.393),229,33*cos(j*.393),2,28)
  }
}
export function jewel(g,x,h,z,r){
  bean(g,seed,x,h,z,r*.89,r*1.13,r*.88)
  bean(g,0xffb28e,x-r*.2,h+r*.455,z+r*.68,r*.219,r*.29,r*.156)
}
export function takeMoon(g){
  const c=0xce3f65
  turn(g,c,[[0,0],[73,0],[77,16],[105,219],[100,233],[0,234]])
  top(g,cream,221,109,12)
  top(g,ink,114,96,81)
  for(const h of [74,154])top(g,gold,h,98,6)
  wrap(g,2,97,114,75,150/97)
  const face=group(g,0,188,101)
  face.rotation.x=.13
  crescent(face,cream,0,0,0,24,-.5)
  star(face,gold,12,5,0,9)
  bean(g,cream,0,229,0,99,42,99)
  rod(g,coral,26,277,-39,12,111).rotation.z=-.266
  top(g,pearl,236,109,8)
}

// Two-times demo of the 100 × 120 mm insert, cut to the Béziers in
// Icespore’s plate.svg. The bevel and the glass travel on the same pin.
export function prism(lever){
  const drop=new Shape()
  drop.moveTo(0,120)
  drop.bezierCurveTo(55,52.8,100,35,100,-20)
  drop.absarc(0,-20,100,0,-PI,true)
  drop.bezierCurveTo(-100,35,-55,52.8,0,120)
  const edge=new ExtrudeGeometry(drop,{depth:21,bevelSize:6,bevelThickness:6,bevelSegments:2,curveSegments:9})
  part(lever,edge,sky,0,192,220)
  label(lever,6,0,192,248,204,244)
}

export function iceCup(g){
  turn(g,ice,[[0,0],[59,0],[65,7],[76,88],[92,196],[88,212],[0,212]],20)
  top(g,ink,100,85,90)
  wrap(g,3,86,85,39,39*(776/157)/86)
  top(g,0xdbfdff,201,98,12)
  top(g,sky,211,95,10)
}
export function slush(g){
  bean(g,0x2382e8,0,4,0,91,19,91)
  for(let j=0;j<13;j++){
    const r=j<9?58:24,a=j*2*PI/(j<9?9:4)
    const b=bean(g,j%2?sky:0xa3ddff,r*cos(a),j<9?15:39,r*sin(a),30,33,30)
    b.rotation.set(a,.53*a,.316*j)
  }
  bean(g,cream,3,59,0,20,23,19)
}

export function mousse(g){
  turn(g,rose,[[0,0],[94,0],[109,16],[118,37],[118,98],[112,120],[96,134],[95,146],[0,146]],24)
  top(g,pearl,17,110,7)
  top(g,0xff819b,145,99,8)
  wrap(g,4,119,72,86,86*(644/402)/119)
  for(let j=0;j<18;j++){
    const a=j*.349
    bean(g,j%2?0xff9ea0:0x7b1839,115*cos(a),114+sin(j*2.65)*5,115*sin(a),4)
  }
}
export function blossom(g){
  top(g,0xff8cae,0,92,11)
  for(let j=0;j<7;j++){
    const a=j*2*PI/7
    const petal=group(g,48*sin(a),7,48*cos(a))
    petal.rotation.y=a
    bean(petal,j%2?coral:0xf25886,0,11,0,21,36,45).rotation.x=-.631
    bean(petal,0x941236,6,33,-3,4)
    bean(petal,cream,-4,22,35,3)
  }
  bean(g,0xffd5c3,0,53,0,27,23,27)
  for(const i of [-1,1])bean(g,plum,10*i,72,5*i,3.8)
}
export function cover(g,hinged=false){
  top(g,cream,13,104,26)
  top(g,pearl,4,106,7)
  loop(g,pearl,0,26,0,100,4).rotation.x=PI/2
  foil(g,9,26.6,190)
  // When the lid clicks open, its top faces away. Place the matching
  // foil seal inside the cap, above the hinge of the folding spoon.
  if(hinged)foil(g,9,-.6,116,30)
}
export function cap(g,c,x,y,z,r){
  const panel=new Shape()
  panel.moveTo(-1,0)
  panel.bezierCurveTo(-.88,.93,-.47,.98,-.16,.89)
  panel.quadraticCurveTo(.48,1.09,1,0)
  panel.lineTo(.163,0)
  panel.lineTo(.24,-.925)
  panel.lineTo(-.19,-.925)
  panel.lineTo(-.121,0)
  panel.closePath()
  const relief=new ExtrudeGeometry(panel,{depth:.11,bevelSize:.04,bevelThickness:.04,bevelSegments:1,curveSegments:6})
  part(g,relief,c,x,y,z,r)
  for(const i of [-1,0,1])bean(g,0x1472ac,x+i*.38*r,y+r*(i?.368:.6),z+.145*r,.088*r)
}

export function order(p,i){
  const g=scale(group())
  if(!i){
    const tin=group(g,-34,0,0)
    const h=cocoa(tin,true)
    seal(group(tin,0,h,0),81)
    const scoop=group(g,74,37,44)
    scoop.rotation.z=-.32
    rod(scoop,brass,0,67,0,8,126)
    bean(scoop,gold,0,0,0,28,36,12)
  }else if(i===1){
    vial(g)
    for(const x of [-91,94])jewel(g,x,22,34,18)
  }else if(i===2)takeMoon(g)
  else if(i===3){
    iceCup(g)
    slush(group(g,0,215,0))
    cap(g,sky,0,166,88,18)
    rod(g,plum,-26,267,-28,9,130).rotation.z=.254
  }else{
    mousse(g)
    cover(group(g,0,151,0))
    block(g,rose,-61,179,0,22,6,150)
    star(g,gold,-61,181,77,18)
  }
  return {body:g,positions:p.positions}
}
