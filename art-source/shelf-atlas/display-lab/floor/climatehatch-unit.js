import {Shape,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {beam,box,disc,hoop,panel,rounded} from './gearbench-parts.js'
import {PI,cos,sin,group,label,line} from './treats-parts.js'

export const steel=0xa5b0b4,lip=0xd8d6c9,iron=0x666f73,dark=0x293441,recess=0x111c23
export const frost=0x528bb4,sun=0xe48a37
const galvanized=0x929da0
function fastener(g,x,y,z){
  disc(g,iron,x,y,z,8,3)
  disc(g,lip,x,y,z+2,6,3)
  box(g,dark,x,y,z+4,8,2,1).rotation.z=.274
}

function duct(g){
  // Fold the riser's top into the shallow return that enters the wall.
  const path=new Shape()
  path.moveTo(-811,1115)
  path.lineTo(-326,1115)
  path.quadraticCurveTo(-26,1115,-26,815)
  path.lineTo(-26,422)
  path.lineTo(-366,422)
  path.lineTo(-366,676)
  path.quadraticCurveTo(-366,775,-465,775)
  path.lineTo(-811,775)
  path.closePath()
  panel(g,galvanized,path,161,202,7)
  box(g,iron,-735,945,111,188,398,216)
  box(g,steel,-714,945,63,239,434,57)
  box(g,steel,-814,945,168,26,383,222)
  // Narrow standing seams and shallow cross breaks stiffen each flat.
  for(const x of [-621,-793]){
    box(g,iron,x,945,160,25,383,236)
    box(g,lip,x-6,945,164,7,380,239)
    for(const s of [-1,1])fastener(g,x,945+145*s,279)
  }
  for(const y of [514,727]){
    box(g,iron,-196,y,161,369,27,235)
    box(g,lip,-196,y+7,165,371,6,236)
    for(const s of [-1,1])fastener(g,-196+s*136,y,279)
  }
  for(const s of [-1,1]){
    beam(g,steel,-608,945+s*141,-401,945-s*141,264,5,4)
    beam(g,steel,-338,621+s*83,-54,621-s*83,264,5,4)
  }
  for(let j=0;j<5;j++){
    const a=(j+.5)*PI/10
    beam(g,iron,-412+94*cos(a),713+94*sin(a),-331+294*cos(a),806+294*sin(a),264,5,6)
  }
}

function plenum(g){
  box(g,recess,-303,0,145,346,770,72)
  for(let j=-14;j<=14;j++)box(g,iron,-302+j*11,0,194,3,739,7)
  for(let j=-18;j<=18;j++)box(g,dark,-303,j*19,198,318,4,6)
  for(const s of [-1,1]){
    box(g,steel,-303+s*175,0,270,29,791,152)
    box(g,lip,-303+s*175,0,348,32,792,7)
    box(g,steel,-303,380*s,268,342,31,152)
    box(g,lip,-303,384*s,346,351,21,12)
    fastener(g,-303+176*s,0,352)
  }
}

function filter(g){
  box(g,iron,178,0,116,512,740,125)
  for(let j=-12;j<=12;j++){
    const x=178+j*18
    box(g,lip,x,31,219,25,558,3).rotation.y=j%2?.719:-.719
  }
  for(const s of [-1,1]){
    beam(g,galvanized,-48,31+s*278,405,31-s*278,256,13,15)
    box(g,steel,178+s*234,0,228,21,720,121)
    box(g,steel,178,345*s,228,460,34,121)
  }
  box(g,dark,178,-283,230,452,161,128)
  // A mechanical pointer under the removable cover selects the damper.
  const hot=group(g,63,-283,300),cold=group(g,293,-283,300)
  disc(hot,sun,0,0,0,21,13)
  for(let j=0;j<8;j++){
    const a=j*PI/4
    box(hot,sun,33*cos(a),33*sin(a),0,14,6,11).rotation.z=a
  }
  for(let j=0;j<6;j++){
    const arm=group(cold)
    arm.rotation.z=j*PI/3
    box(arm,frost,0,19,0,7,39,11)
    for(const s of [-1,1])box(arm,frost,7*s,24,0,6,21,11).rotation.z=-s*.82
  }
  disc(g,recess,178,-283,297,56,11)
  hoop(g,iron,178,-283,300,50,5)
  for(const s of [-1,1])fastener(g,178+197*s,-283,295)
}

export function equipment(g){
  // Stand the muted wall liner inside the dark spandrel. The cabinet's
  // underside is 2.058 m up, above both player and cart.
  box(g,0x646d70,0,310,21,1670,1752,41)
  box(g,0x7f8988,0,312,42,1649,1732,9)
  for(const x of [-668,0,668])box(g,0x626d6e,x,317,48,5,1718,4)
  duct(g)
  box(g,iron,0,0,92,1126,945,87)
  box(g,dark,0,0,122,1109,922,51)
  for(const s of [-1,1]){
    box(g,steel,s*514,0,220,88,943,250)
    box(g,steel,0,s*429,221,1098,93,250)
    box(g,iron,0,s*466,346,1103,9,7)
    box(g,lip,0,s*474,348,1117,7,15)
    for(let j=-2;j<=2;j++)fastener(g,248*j,s*436,348)
  }
  box(g,steel,-102,0,227,35,777,239)
  box(g,steel,451,0,227,44,777,239)
  box(g,recess,178,0,129,520,762,164)
  for(const s of [-1,1])box(g,iron,178,376*s,280,517,17,122)
  // The grille and filter have independent cavities behind one face.
  plenum(g)
  filter(g)
}

export function lid(){
  const g=group()
  rounded(g,iron,0,0,0,505,738,25,11)
  rounded(g,0xb0bbbd,0,0,10,499,732,9,4)
  for(const s of [-1,1]){
    rounded(g,iron,-245,s*227,15,21,69,18,8)
    disc(g,dark,204,s*189,14,24,6)
    disc(g,iron,204,s*189,18,20,5)
  }
  // Worn paint only on the side swept by the lower quarter turn.
  part(g,new TorusGeometry(34,2.4,4,17,1.71),0x82786d,204,-189,16).rotation.z=2.165
  line(g,0x928779,2,[[-220,-358,16],[-108,-357,16],[85,-359,16],[206,-358,16]],9)
  label(g,0,-186,-298,18,56,71)
  return g
}
