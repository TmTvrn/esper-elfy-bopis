// A graphite test deck with no wheel wells. Local +Z faces up until
// the board is set on the curved test lane and banked toward the shopper.
import {Group,Shape} from 'three'
import {beam,box,disc,ink,merge,panel,rounded,steel,step} from './gearbench-parts.js'

const body=0x171930,trim=0x717997,silver=0xdce2ee,lime=0xc4ff09,orange=0xff5b0c,grip=0xab3012
const {PI,sin}=Math
function outline(inset){
  const s=new Shape(),d=inset
  s.moveTo(-364+d,0)
  s.bezierCurveTo(-350+d,99-d,-218,97-d,-57,59-d)
  s.bezierCurveTo(75,24-d,285,130-d,356-d,46-d)
  s.quadraticCurveTo(373-d,0,356-d,-46+d)
  s.bezierCurveTo(285,-130+d,75,-24+d,-57,-59+d)
  s.bezierCurveTo(-218,-97+d,-350+d,-99+d,-364+d,0)
  s.closePath()
  return s
}
function star(g,x,y,z,w,h,c){
  panel(g,c,[[x-w,y],[x-w*.17,y+h*.18],[x,y+h],[x+w*.148,y+h*.173],
    [x+w,y],[x+w*.167,y-h*.189],[x,y-h],[x-w*.17,y-h*.174]],z,2.8,.75)
}
export function forge(lamp){
  const g=new Group()
  panel(g,body,outline(1),-5,19,4)
  panel(g,steel,outline(0),5,6,2)
  panel(g,ink,outline(6),8,7,2)
  panel(g,trim,outline(12),11,3,1)
  panel(g,body,outline(14),13,3,1)
  for(const side of [-1,1]){
    for(let j=0;j<10;j++){
      const x=-25+13*j
      beam(g,trim,x-13*side,-33,x+13*side,33,15,2,2)
    }
    for(const [x,y] of [[-284,58],[-109,57],[293,52],[24,39]]){
      disc(g,trim,x,side*y,14,6,3)
      disc(g,ink,x,side*y,16,3,3)
      box(g,steel,x,side*y,18,4,1,1)
    }
    const x=side<0?-127:230
    const pad=new Group()
    rounded(pad,grip,0,0,16,176,91,8,4)
    rounded(pad,orange,0,0,21,168,84,6,3)
    for(let i=-6;i<=6;i++)box(pad,0xfc7212,i*12,0,24,2,72,1)
    star(pad,0,0,25,66,36,grip)
    star(pad,0,0,26,48,29,orange)
    pad.position.x=x
    g.add(pad)
  }
  star(g,-267,0,19,90,61,silver)
  star(g,-267,0,21,75,50,trim)
  star(g,-267,0,23,61,38,ink)
  panel(lamp??g,lamp?0x425411:lime,[[-353,0],[-271,11],[-260,0],[-271,-11]],25,4,1.2)
  for(let i=-2;i<=2;i++)box(g,orange,337,i*12,16,11,4,4)
  return g
}

export function carve(badge){
  const root=new Group(),sled=new Group(),spark=new Group(),ground=new Group()
  const deck=merge('Arc Forge deck',forge(spark),65),tip=merge('Lime tip',spark,77)
  sled.name='Carving board'
  sled.add(deck,tip)
  // Slim rails follow the same arc as the detached oval shadow.
  rounded(ground,ink,0,7,-6,1091,14,254,6)
  for(let i=-7;i<=7;i++){
    const x=i*68,z=93-.000287*x*x
    const mark=box(ground,lime,x,15,z,46,3,8)
    mark.rotation.y=.000574*x
  }
  disc(ground,0x090b16,0,15,0,1,2).scale.set(348,61,2)
  ground.children.at(-1).rotation.x=-PI/2
  for(const s of [-1,1]){
    const x=s*483
    rounded(ground,trim,x,73,-92,111,137,20,7)
    rounded(ground,body,x,73,-80,104,130,14,5)
    for(const k of [-1,1])for(let j=0;j<3;j++)
      beam(ground,lime,x+18*s-k*12,52+j*22-k*6,x+3*s,52+j*22,-71,7,4)
  }
  const mark=badge('forge',201,63)
  mark.position.set(0,211,-139)
  rounded(ground,ink,0,211,-146,215,76,12,5)
  root.add(merge('Graphite lane',ground,25),mark,sled)
  function pose(t){
    const f=step(.025,.914,t),turn=sin(PI*f),bright=step(.173,.65,t)
    sled.position.set(26-57*f,91+21*f+11*turn,-2+8*turn)
    sled.rotation.set(-1.249+.408*f,.064*turn,-.013+.053*f,'YXZ')
    tip.material.emissive.setHex(lime).multiplyScalar(.045+.954*bright)
  }
  pose(0)
  return {root,pose}
}
