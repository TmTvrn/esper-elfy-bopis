import {Group} from 'three'
import {bead,box,disc,hoop,merge,panel,post,rounded,step,white} from './gearbench-parts.js'
import {amber,cocoa,copper,cup,jade,lime,pale,pine,ribbon,wire} from './sproutlab-parts.js'

const {cos,sin,PI}=Math
const bronze=0xcf7734,shadow=0x753720,red=0xee2628,wine=0x982335,ink=0x201528
function guard(){
  const g=new Group()
  rounded(g,pine,0,22,0,562,44,279,10)
  rounded(g,amber,0,42,0,558,12,277,5)
  rounded(g,shadow,0,49,0,542,10,265,3)
  // A standing arch behind the play field. The red fan pivots over it.
  const arc=[]
  for(let i=0;i<=12;i++){
    const a=i*PI/12
    arc.push([-244*cos(a),232+244*sin(a),-89])
  }
  for(const x of [-244,244])post(g,pine,x,139,-89,24,182)
  wire(g,pine,24,arc,24)
  wire(g,amber,6,arc.map(([x,y])=>[x,y,-66]),24)
  for(const x of [49,143,237])cup(g,x,54,-22,42,58,copper,bronze)
  // Three independently splayed suction feet carry the single brass eye.
  for(const [x,z] of [[-176,-1],[-93,74],[-46,-20]]){
    post(g,shadow,x,62,z,28,15)
    post(g,bronze,x,76,z,18,15)
    wire(g,bronze,13,[[x,74,z],[x-5,110,z],[-128+(x+105)*.47,188,8]])
    bead(g,amber,x-5,110,z,18)
  }
  bead(g,shadow,-126,208,5,89,92,74)
  bead(g,bronze,-126,223,4,91,86,77)
  bead(g,bronze,-103,298,15,106,92,86)
  wire(g,amber,11,[[-199,271,20],[-187,335,39],[-149,379,36],[-93,383,29],[-42,361,19]])
  const head=new Group()
  head.position.set(-81,293,64)
  head.rotation.y=.386
  g.add(head)
  disc(head,shadow,0,0,0,76,53)
  disc(head,pale,0,0,30,67,11)
  bead(head,white,0,0,37,65,61,35)
  bead(head,amber,17,-1,65,37,38,15)
  bead(head,ink,19,-1,74,23,26,12)
  bead(head,white,26,10,85,7)
  hoop(head,bronze,0,0,50,63,9)
  // An angular brow keeps its expression deadpan through the bounce.
  wire(head,shadow,10,[[-68,35,65],[-27,49,72],[29,37,75],[64,20,62]])
  wire(head,amber,6,[[-66,44,64],[-28,58,72],[29,46,75],[63,29,62]])
  disc(g,shadow,-182,198,62,66,41)
  return merge('Pod Guard • watchman',g)
}
function shield(){
  const g=new Group()
  disc(g,bronze,0,0,0,61,31)
  disc(g,shadow,0,0,18,54,7)
  hoop(g,amber,0,0,26,55,5)
  for(let i=0;i<9;i++)bead(g,pale,43*sin(i*2*PI/9),43*cos(i*2*PI/9),23,4.6)
  bead(g,amber,0,0,23,31,31,19)
  bead(g,bronze,0,0,31,23,23,15)
  return merge('Pod Guard • push shield',g)
}
function fan(i){
  const g=new Group()
  panel(g,i%2?red:wine,[[-53,224],[-76,348],[-38,370],[0,358],[45,376],[75,346],[51,223]],0,15,3)
  for(const x of [-40,0,40])
    wire(g,i%2?0xff6750:red,7,[[x*.68,231,11],[x*.76,303,16],[x,355,11]])
  wire(g,amber,6,[[-52,220,19],[1,228,24],[49,220,19]])
  wire(g,bronze,7,[[41,216,19],[50,297,17],[66,354,18]])
  bead(g,pale,42,219,27,10)
  const mesh=merge('Pod Guard • crest '+(i+1),g)
  mesh.position.set(0,222,-57+i*3)
  // The crest is elliptical to leave both side walls clear at full spread.
  return mesh
}
function pod(){
  const g=new Group()
  for(const s of [-1,1]){
    wire(g,bronze,4,[[s*17,-19],[s*27,-38],[s*34,-35]],5)
    wire(g,pale,4,[[s*27,0],[s*45,10],[s*48,27]],5)
    for(let i=-1;i<=1;i++)wire(g,pale,2.8,[[s*48,27],[s*48+i*8,39-Math.abs(i)*3]],3)
    ribbon(g,s<0?lime:jade,pale,0,41,2,31,56,s*.89)
  }
  bead(g,bronze,0,4,1,36,51,32)
  bead(g,pale,0,0,9,34,43,26)
  for(const s of [-1,1]){
    bead(g,white,15*s,13,30,17,21,13)
    bead(g,ink,15*s-4,13,40,7,10,5)
    bead(g,white,15*s-6,18,45,3)
  }
  bead(g,cocoa,0,-20,31,16,12,8)
  bead(g,red,1,-25,39,9,4,3)
  return merge('Pod Guard • startled seed',g)
}
function leg(){
  const g=new Group(),coil=[]
  for(let i=0;i<=25;i++){
    const a=i*PI*.4
    coil.push([i*4,11*cos(a),11*sin(a)])
  }
  wire(g,amber,4,coil,42)
  box(g,shadow,50,0,0,100,8,8)
  rounded(g,bronze,104,4,0,14,53,41,5)
  rounded(g,amber,112,4,0,7,55,44,3)
  return merge('Pod Guard • spring paddle',g)
}
export function podGuard(){
  const root=new Group(),crest=new Group(),seed=pod(),button=shield(),spring=leg()
  crest.scale.x=.74
  for(let i=0;i<8;i++)crest.add(fan(i))
  root.add(guard(),crest,seed,button,spring)
  function pose(stage,t){
    const a=stage?t:1.24*(1-step(0,.74,t))
    const push=step(0,.114,a)-step(.17,.42,a)
    const kick=step(.103,.245,a)-step(.25,.52,a)
    const spread=step(.063,.49,a)
    const flight=step(.216,.958,a)
    const bounce=step(.949,1.238,a)
    button.position.set(-182,198,98-26*push)
    spring.position.set(-101,111+18*kick,91)
    spring.scale.x=.38+.42*kick
    spring.rotation.z=.24*kick
    for(const [i,f] of crest.children.entries())
      f.rotation.z=1.267-i*(.162+.204*spread)
    seed.position.set(2+141*flight,106+39*flight+853*flight*(1-flight)+105*bounce*(1-bounce),
      88-110*flight)
    seed.rotation.z=-.19-2*PI*flight+.33*bounce
  }
  return {root,pose,steps:1,duration:stage=>stage?1.25:.75}
}
