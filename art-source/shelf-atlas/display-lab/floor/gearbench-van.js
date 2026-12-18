// Bolt Crew's fold-out bay. In transit the grabber sits in the tool
// cupboard. The front panel folds down first, then the carriage rolls
// across the hinge, opens its claws and presents the hex-headed bolt.
import {CylinderGeometry,Group,Path,Shape} from 'three'
import {part} from './wonder.js'
import {badges} from './gearbench-feature.js'
import {
  beam,box,disc,hoop,merge,panel,post,rivet,rounded,step,
  ink,rubber,white,steel,iron,honey,head
} from './gearbench-parts.js'

const {PI,sin,cos}=Math
const amber=0xf18608,yellow=0xffcd08,red=0xe92214,wine=0x811705
const black=0x10131b,coal=0x252b38,lead=0x434e60,chrome=0xd8edec
const hex=new CylinderGeometry(1,1,1,6).rotateX(PI/2)
const hinge=104
function tyre(g,x,z,packed){
  disc(g,rubber,x,54,z,51,54)
  disc(g,black,x,54,z+27,43,6)
  disc(g,amber,x,54,z+30,29,7)
  disc(g,yellow,x,54,z+35,23,8)
  disc(g,honey,x,54,z+40,12,6)
  if(packed)return
  hoop(g,coal,x,54,z+28,38,3)
  for(let j=0;j<18;j++){
    const a=j*PI/9
    box(g,black,x+51*sin(a),54+51*cos(a),z,12,6,56).rotation.z=-a
    if(j%3===0)disc(g,steel,x+19*sin(a),54+19*cos(a),z+40,3.5,4)
  }
}
function body(g){
  // A recess spans the entire centre section between the wheel arches.
  rounded(g,black,-3,66,-17,606,53,132,7)
  rounded(g,coal,-49,180,-93,272,171,26,5)
  rounded(g,lead,-49,90,-14,257,30,199,7)
  panel(g,coal,[[-315,57],[-315,121],[-279,247],[-254,269],[-181,269],[-181,57]],-13,194,6)
  panel(g,coal,[[83,55],[292,55],[310,74],[304,144],[237,164],[170,239],[133,262],[83,263]],-13,194,6)
  panel(g,lead,[[85,143],[85,249],[138,246],[218,157]],85,8,2)
  panel(g,ink,[[94,162],[94,237],[135,234],[199,160]],89,8)
  panel(g,0x1e6577,[[97,164],[97,232],[132,230],[188,164]],93,4)
  beam(g,0x8bcfd2,103,211,135,180,96,7,2)
  box(g,lead,148,193,96,5,59,3)
  rounded(g,iron,178,177,105,23,36,25,5)
  for(const [x,y,w,h] of [[-237,205,94,37],[-234,139,91,16],[148,133,121,27],[140,105,116,9]]){
    beam(g,yellow,x-w/2,y+w*.168,x+w/2,y-w*.168,89,h,7)
  }
  rounded(g,lead,-311,73,-9,34,38,182,6)
  rounded(g,lead,303,70,-9,38,38,182,6)
  rounded(g,wine,-296,163,86,16,57,9).rotation.z=-.232
  box(g,red,-296,163,92,9,46,4).rotation.z=-.232
  rounded(g,black,278,116,87,59,47,15,4)
  for(const [y,c] of [[105,honey],[128,head]])rounded(g,c,278,y,96,45,12,6)
  for(const x of [-229,202]){
    const arch=new Shape()
    arch.absarc(x,54,62,0,PI)
    arch.absarc(x,54,56,PI,0,true)
    panel(g,black,arch,86,20)
    tyre(g,x,91,false)
    tyre(g,x,-87,true)
  }
  rounded(g,lead,-37,269,-10,409,24,205,6)
  for(const x of [-143,78])box(g,black,x,284,-12,39,11,160)
  rounded(g,coal,-34,300,-9,286,31,137,8)
  rounded(g,iron,-35,315,-9,256,9,113,4)
  for(const x of [-136,63])rounded(g,yellow,x,301,63,34,23,9,3)
  rounded(g,black,142,285,-1,64,21,97,5)
  rounded(g,honey,142,291,27,42,19,44,4)
  box(g,head,140,293,50,29,12,3)
}
function cupboard(g){
  for(let i=0;i<8;i++)box(g,lead,-48,114+18*i,-78,245,5,7)
  rounded(g,black,-1,195,-50,146,13,56,3)
  for(let i=0;i<8;i++){
    const x=-64+i*17.5,h=14+3*i,r=4.4+i*.46
    post(g,steel,x,201+h/2,-34,r*.59,h)
    post(g,chrome,x,203+h,-34,r,9)
    post(g,iron,x,208+h,-34,r*.6,1.6)
    post(g,steel,x,204,-34,r,6)
  }
  rounded(g,wine,42,148,-55,67,78,47,4)
  for(let j=0;j<4;j++){
    rounded(g,red,42,120+18*j,-28,64,16,12)
    box(g,steel,42,124+18*j,-19,52,4,6)
  }
  for(const x of [-114,11]){
    rounded(g,amber,x,250,23,39,14,34,3)
    rounded(g,head,x,248,38,32,8,12)
    box(g,white,x,248,44,21,5,2)
  }
  for(const s of [-1,1]){
    const x=-49+s*118
    box(g,iron,x,182,65,8,143,34)
    box(g,amber,x,181,83,4,126,4)
    box(g,lead,x,106,86,15,12,21)
  }
}
function tool(g){
  // The ring at the heel and the open end of the wrench both fit the
  // bolt across its flats. The clips hold it to the outside of the door.
  const spanner=new Shape()
  spanner.absarc(-114,76,21,.39,2*PI-.39)
  for(const [x,y] of [[-5,68],[9,54],[27,54],[39,63],[16,63],[9,76],
    [16,89],[39,89],[27,98],[9,98],[-5,84]])spanner.lineTo(x,y)
  spanner.closePath()
  const hole=new Path()
  hole.absarc(-114,76,13.5,0,2*PI,true)
  spanner.holes.push(hole)
  panel(g,steel,spanner,17,10)
  box(g,chrome,-51,80,22,79,3,2)
  for(const x of [-86,-17])rounded(g,black,x,76,23,11,30,10,2)
}
function door(g,packed){
  rounded(g,coal,-49,75,0,255,152,19,4)
  box(g,iron,-49,75,-9,244,143,3)
  for(const x of [-145,44]){
    box(g,steel,x,77,-11,5,138,2)
    box(g,black,x,77,-13,2,138,2)
    post(g,steel,x,0,0,8,24).rotation.z=PI/2
  }
  box(g,black,-49,149,0,255,9,24)
  for(let j=0;j<6;j++){
    const x=-154+42*j
    const stripe=panel(g,yellow,[[x-16,-10],[x+4,-10],[x+16,10],[x-4,10]],0,2,0)
    stripe.rotation.x=-PI/2
    stripe.position.set(0,152.4,0)
  }
  if(packed)return
  for(const y of [30,119]){
    beam(g,yellow,-158,y+18,56,y-18,11,15,4)
    beam(g,amber,-158,y+10,56,y-26,11,4,4)
  }
  tool(g)
}
function claw(s){
  const g=new Group()
  for(const [x,y,u,v] of [[0,0,19,27],[19,27,0,48],[0,48,-14,59]]){
    beam(g,yellow,x*s,y,u*s,v,0,20,18)
    beam(g,amber,x*s,y,u*s,v,10,7,4)
    disc(g,honey,s*x,y,0,13,24)
    rivet(g,s*x,y,13,7,iron)
  }
  panel(g,iron,[[-7,53],[-16,68],[-26,65],[-35,53],[-37,38],[-25,49],[-16,51]]
    .map(([x,y])=>[x*s,y]),0,15)
  disc(g,black,-14*s,59,0,10,18)
  disc(g,steel,-14*s,59,11,5,6)
  return merge(s<0?'Port claw':'Starboard claw',g)
}

export function mechanic(badge){
  const packed=!badge
  const root=new Group(),chassis=new Group(),lid=new Group(),cart=new Group(),slide=new Group()
  root.name='Bolt Crew'
  cupboard(chassis)
  if(packed){
    // The carton illustrates the wheels and cab. The detachable bay is
    // packed face forward so the claw assembly fills the actual cut.
    rounded(chassis,coal,-49,181,-90,294,184,26,5)
    for(const x of [-187,89])rounded(chassis,lead,x,181,0,19,177,179,4)
    for(const y of [95,266])rounded(chassis,lead,-49,y,0,293,19,179,4)
  }else{
    body(chassis)
    // Signboard on a pair of brackets, clear of the roof rack.
    for(const x of [-88,59])rounded(chassis,lead,x,319,72,13,35,57)
    rounded(chassis,black,-15,346,99,225,87,16,6)
    const logo=badge('bolt',badges.bolt,216,83.95)
    logo.position.set(-15,346,107.5)
    root.add(logo)
  }
  door(lid,packed)
  const bench=merge('Fold-out bench',lid)
  bench.position.set(0,hinge,96)
  rounded(slide,black,0,5,0,202,9,50,3)
  rounded(slide,amber,0,16,0,141,18,37,4)
  rounded(slide,yellow,0,25,0,135,9,32)
  for(const s of [-1,1]){
    rounded(slide,coal,s*55,12,4,34,19,46,4)
    rounded(slide,honey,s*51,23,0,29,32,41,5)
    const jaw=claw(s)
    jaw.position.set(s*51,34,0)
    cart.add(jaw)
  }
  disc(slide,amber,0,24,0,20,43)
  part(slide,hex,steel,0,24,24,14,12,14)
  part(slide,hex,chrome,0,24,30,10,2,10)
  const [left,right]=cart.children
  cart.name='Twin Claws'
  cart.add(merge('Carriage and bolt',slide))
  root.add(merge('Service van',chassis),bench,cart)
  function pose(n,t){
    const time=n%2?t:1.725-t
    const open=step(.066,.773,time)
    const roll=step(.796,1.287,time)
    const grab=step(1.16,1.448,time)-step(1.446,1.685,time)
    bench.rotation.x=open*PI/2
    cart.position.set(-65,hinge+11,32+157*roll)
    left.rotation.z=-.312*grab
    right.rotation.z=.312*grab
  }
  pose(packed?1:0,2)
  return {root,pose}
}
