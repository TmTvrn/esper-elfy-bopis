// Four pins hold each print at its true aspect on a separate upholstered
// part. The whole piece sits on the near face of the revolving floor.
import {Group} from 'three'
import {strut} from './wonder.js'
import {box,post,bead,disc,hoop,rounded} from './gearbench-parts.js'
import {group,line,PI,sin,cos} from './treats-parts.js'
import {cards} from './reelroom-cards.js'
import {mount,lozenge,ink,wood,green,copper,gold,silk,oil} from './reelroom-joinery.js'

function textile(root,parts,art,i,w,y,z,a=0){
  const cushion=group(parts,0,y,z)
  cushion.rotation.x=a
  rounded(cushion,cards[i].body,0,0,-17,w+22,w+22,32,13)
  const face=art.panel(root,i,false,w,w,0,y,z)
  face.rotation.x=a
  for(const k of [-1,1]){
    box(cushion,gold,k*(w*.5+2),0,1,4,w+1,4)
    box(cushion,gold,0,k*(w*.5+2),1,w+1,4,4)
    for(const u of [-1,1])bead(cushion,silk,k*(w*.5+1),u*(w*.5+1),3,5)
  }
}

function legs(g,x,z,y,c){
  for(const k of [-1,1])for(const j of [-1,1]){
    const dx=k*(x+11),v=z+50*j
    strut(g,[dx,5,v],[k*x,y,v-6*j],8,c)
    bead(g,gold,dx,7,v,11,7,12)
  }
}
function canopy(g){
  legs(g,115,116,53,wood)
  rounded(g,copper,0,43,110,312,33,151,12)
  rounded(g,0xffba49,0,66,109,310,35,147,16)
  for(const k of [-1,1]){
    rounded(g,wood,k*148,100,117,37,62,140,16)
    post(g,copper,153*k,169,44,8,285)
    bead(g,gold,k*153,308,44,15,19,15)
    line(g,gold,4,[[153*k,297,44],[134*k,309,55],[86*k,301,59]],12)
    for(let j=0;j<3;j++){
      const x=k*(119+j*9)
      post(g,gold,x,198+j*14,79,1.7,94)
      bead(g,j===1?0x25dbab:gold,x,145+j*14,79,5,12,5)
    }
    for(let j=0;j<5;j++)lozenge(g,wood,k*(14+24*j),43,188,9,17)
  }
}
function recital(g){
  const blue=0x284f95
  legs(g,105,115,60,oil)
  rounded(g,gold,0,45,111,284,37,154,13)
  rounded(g,blue,0,67,117,280,39,158,17)
  for(const k of [-1,1]){
    for(let j=0;j<3;j++){
      const x=(146+j*13)*k,z=51+48*j,t=237-49*j
      post(g,copper,x,82,z,7,137)
      line(g,gold,6,[[x-13,t,z],[x-13,t-64,z],[x,t-73,z],[x+13,t-64,z],[x+13,t,z]],14)
      for(const s of [-1,1])bead(g,0xceedff,x+13*s,t,z,8)
    }
    bead(g,copper,143*k,90,158,26,25,47)
  }
  for(let i=-6;i<=6;i++)
    box(g,i%2?gold:silk,i*18,46,189,10,7+18*Math.abs(sin(.78*i)),4)
}
function flower(g){
  post(g,gold,0,8,106,95,14)
  post(g,wood,0,30,106,38,42)
  post(g,copper,0,55,106,91,14)
  const bloom=group(g,0,182,48)
  hoop(bloom,copper,0,0,0,131,5)
  for(let i=0;i<6;i++){
    const petal=group(bloom)
    petal.rotation.z=PI*(i+.5)/3
    bead(petal,silk,0,117,0,42,54,15)
    bead(petal,0xfa9f91,0,131,14,7,31,5)
    bead(petal,0x62dfcf,0,128,18,7)
  }
  for(let i=-2;i<=2;i++)bead(g,i%2?0xfd9c87:silk,i*54,76,135,55,28,67).rotation.z=i*.11
}
function hammock(g){
  for(const k of [-1,1]){
    const x=k*166
    post(g,copper,x,136,101,7,248)
    post(g,gold,x,9,101,40,16)
    hoop(g,0xff85a2,x,264,101,21,6)
    for(const y of [80,231])strut(g,[k*102,y,130],[x,266,101],3,gold)
  }
  line(g,0x20ccb1,16,[[-167,238,98],[-128,97,143],[0,57,155],[126,97,143],[167,238,98]],31)
}
function hearth(g,i){
  const c=cards[i]
  for(const k of [-1,1]){
    for(const x of [126,149,172]){
      const y=36+((x*3)%85)
      post(g,c.body,k*x,y,89,11,y*2)
      bead(g,c.light,k*x,2*y,89,12)
    }
  }
  if(i===4){
    for(const k of [-1,1])post(g,copper,k*79,67,52,7,126)
    hoop(g,gold,0,209,59,76,7)
    bead(g,c.light,0,211,59,42,64,42)
    bead(g,silk,0,221,96,12,37,6)
  }else{
    for(let j=0;j<4;j++){
      box(g,j%2?0xe1f7fb:0x75dfde,64-j*41,117+j*27,48,88,24,65)
      bead(g,c.accent,64-j*41,133+j*27,48,11,5,14)
    }
  }
}
function pocket(g){
  legs(g,96,100,47,copper)
  for(let j=0;j<3;j++){
    const y=36+j*11
    bead(g,j===1?0x905184:oil,0,y,101,152-j*6,37,87)
  }
  for(const k of [-1,1]){
    line(g,copper,6,[[126*k,56,101],[153*k,219,68],[95*k,282,54]],18)
    for(let j=0;j<3;j++)bead(g,silk,k*(140+j*8),232+j*8,70,5)
  }
}
function river(g){
  for(const k of [-1,1]){
    post(g,copper,148*k,159,55,9,303)
    post(g,gold,148*k,9,55,34,12)
    for(let j=0;j<4;j++){
      const y=62+j*63
      strut(g,[103*k,y+14,87],[148*k,y,55],3,j%2?0xdf5084:green)
      bead(g,silk,132*k,y+6,76,10)
    }
  }
  strut(g,[-166,305,55],[166,305,55],9,gold)
}
function fern(g){
  legs(g,113,110,57,green)
  rounded(g,0x238a71,0,61,105,303,38,148,17)
  for(const k of [-1,1])for(let i=0;i<3;i++){
    const x=k*(135+i*13),y=254-i*56
    strut(g,[119*k,62,98],[x,y,91],5,copper)
    bead(g,i%2?0x79d5b3:0xa5f963,x,y,91,20,39,15).rotation.z=-k*.38
    bead(g,0xe93e72,x,y+13,106,5)
  }
}
// Print centre, edge length and pitch keep each fabric flat on its mount.
const fit=[
  [209,190,85,-.1],[205,186,86,-.16],[188,192,95,-.095],
  [196,176,99,-.355],[196,88,168,-1.03],[202,179,92,-.22],
  [188,86,162,-1.03],[218,170,94,0],[207,186,93,-.146]
]
const joinery=[canopy,recital,flower,hammock,hearth,pocket,hearth,river,fern]
export function furniture(i,art,surface){
  const set=new Group(),g=new Group()
  set.name=cards[i].name
  joinery[i](g,i)
  textile(set,g,art,i,...fit[i])
  mount(set,g,surface,set.name+' • frame')
  return set
}
