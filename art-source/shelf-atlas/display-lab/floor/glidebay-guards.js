// One asymmetric pair. Keep a chrome face and a lined face visible on
// the card. The sample turns its second shell over before clipping it on.
import {CatmullRomCurve3,Group,Shape,TubeGeometry,Vector3} from 'three'
import {part} from './wonder.js'
import {beam,box,disc,ink,merge,panel,rounded,steel,step} from './gearbench-parts.js'
import {forge} from './glidebay-board.js'
import {rim} from './peg-display.js'

const cobalt=0x1256de,blue=0x0b259d,black=0x0b0f21,orange=0xff6a14,chrome=0xe1ebfc
const {PI,sin}=Math
function shell(nose){
  const g=new Group(),k=nose?1:-1
  const strip=new Shape()
  strip.moveTo(-62,-6)
  strip.quadraticCurveTo(-48,17,-12,12)
  strip.bezierCurveTo(12,10,26,3,56,9)
  strip.lineTo(61,6);strip.lineTo(55,1)
  strip.lineTo(nose?61:54,-7);strip.lineTo(nose?51:43,-8)
  strip.quadraticCurveTo(-3,-5,-46,-12)
  strip.closePath()
  panel(g,blue,strip,0,10,1.75)
  const cover=panel(g,cobalt,strip,4,5,2)
  cover.scale.set(.974,.885,1)
  const liner=panel(g,black,strip,-5,5,1.3)
  liner.scale.set(.93,.774,1)
  for(const i of [-1,0,1]){
    const spline=new CatmullRomCurve3([[-47+10*i,-6],[-30+5*i,3+i*4],
      [-9,3+i*5],[20,1+i*4],[46,2+i*3]].map(([x,y])=>new Vector3(x,y,6.8)))
    part(g,new TubeGeometry(spline,11,1.14,5,false),chrome,0,0,0)
  }
  for(const s of [-1,1]){
    const x=k*27*s
    box(g,orange,x,6,-7,9,8,7)
    box(g,orange,x,3,-10,9,3,3)
    box(g,orange,x,-7,-7,8,6,7)
    box(g,orange,x,-5,-10,8,3,3)
    for(let j=-1;j<=1;j++)box(g,0x353951,x+j*4,0,-8,2,9,1)
  }
  for(const x of [-55,44])disc(g,steel,x,-4,6,2,2)
  if(!nose)g.rotation.z=PI
  return g
}
export function insert(pack){
  const g=rim(pack,black)
  box(g,black,0,149,-16,174,84,4)
  for(const nose of [true,false]){
    const guard=shell(nose)
    if(nose)guard.rotation.y=PI
    guard.position.set(2,nose?165:134,2)
    g.add(guard)
  }
  return merge('Glide Shells insert',g,66)
}
function letter(){
  const g=new Shape()
  g.moveTo(154,83)
  g.lineTo(49,83)
  g.bezierCurveTo(-59,83,-96,6,-125,-57)
  g.lineTo(26,-57);g.lineTo(45,-17);g.lineTo(-17,-17)
  g.lineTo(9,23);g.lineTo(123,23)
  g.lineTo(58,-100);g.lineTo(-170,-100)
  g.quadraticCurveTo(-198,-100,-181,-61)
  g.bezierCurveTo(-122,72,-39,125,71,125)
  g.lineTo(179,125);g.closePath()
  return g
}
export function clip(badge){
  const root=new Group(),stand=new Group()
  rounded(stand,ink,0,-11,-62,414,506,25,11)
  rounded(stand,black,0,-7,-44,407,495,18,8)
  const glyph=letter()
  panel(stand,steel,glyph,-29,9,3).position.y=-38
  panel(stand,0x374966,glyph,-23,6,2).position.y=-43
  for(let i=-1;i<=1;i++)beam(stand,orange,113+22*i,105,132+22*i,132,-24,11,4)
  rounded(stand,black,0,181,-29,319,111,13,6)
  const mark=badge('gloss',284,103)
  mark.position.set(0,182,-20)
  const deck=forge()
  deck.scale.set(.357,.516,.62)
  deck.position.set(0,-19,4)
  stand.add(deck)
  for(const k of [-1,1]){
    disc(stand,0x233556,k*91,-20,-18,25,45)
    rounded(stand,blue,k*148,-195,-19,69,36,18,7)
    disc(stand,ink,k*148,-195,-6,12,9)
    disc(stand,orange,k*148,-195,0,8,5)
    for(let i=0;i<3;i++){
      const x=k*(32+i*22)
      beam(stand,steel,x,-195,x+10*k,-184,-11,6,5)
      beam(stand,steel,x,-195,x+10*k,-206,-11,6,5)
    }
  }
  const nose=merge('Nose shell',shell(true),77)
  const tail=merge('Tail shell',shell(false),77)
  root.add(merge('Gloss Garage deck',stand,48),mark,nose,tail)
  function pose(t){
    const flip=step(.02,.393,t)
    for(const [m,k] of [[nose,-1],[tail,1]]){
      const f=step(k<0?.375:.522,k<0?.78:.934,t)
      const arc=sin(PI*f)
      m.rotation.set(0,k<0?0:PI*(1-flip),PI/2,'ZXY')
      m.position.set(k*(174-53*f),-19,22+12*arc-9*f+(k>0?8*sin(PI*flip):0))
    }
  }
  pose(0)
  return {root,pose}
}
