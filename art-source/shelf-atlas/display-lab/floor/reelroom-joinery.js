// Cabinet and handwheels in millimetres. The stage revolves about Y and
// the triangular roller above it advances about X. Both stay inside the case.
import {Group,MeshPhongMaterial} from 'three'
import {bake} from './wonder.js'
import {box,post,disc,hoop,bead,beam,rounded,panel} from './gearbench-parts.js'
import {line,group,cos,sin,PI} from './treats-parts.js'

export const oil=0x142038,wood=0x551c30,rose=0xa23846,ink=0x150f25
export const green=0x0a5355,jade=0x149487,copper=0xc15a32,gold=0xf8b253
export const silk=0xffebc1,light=0x92ffe0
export const paint=()=>new MeshPhongMaterial({vertexColors:true,shininess:54,specular:0x634735})
export function mount(parent,parts,surface,name){
  const mesh=bake(parts,surface)
  mesh.name=name
  parent.add(mesh)
  return mesh
}
export function lozenge(g,c,x,y,z,w,h,d=6){
  panel(g,c,[[x,y+h/2],[x+w/2,y],[x,y-h/2],[x-w/2,y]],z,d)
}

function casework(g){
  rounded(g,wood,0,497,37,1436,980,55,18)
  box(g,oil,0,497,69,1380,918,12)
  for(const k of [-1,1]){
    const x=k*691
    rounded(g,wood,x,493,338,66,909,553,14)
    rounded(g,copper,x,494,608,46,931,35,7)
    rounded(g,gold,x,495,627,17,911,8,3)
    for(const h of [97,888]){
      box(g,oil,x,h,602,85,83,70)
      disc(g,copper,x,h,640,33,13)
      lozenge(g,gold,x,h,650,29,54)
    }
  }
  for(const [y,h,w,z,d,c] of [
    [28,55,1465,331,608,wood],[53,24,1486,329,622,copper],
    [68,9,1460,335,625,gold],[937,58,1446,290,548,green],
    [972,19,1472,304,561,copper],[991,21,1488,310,575,gold]
  ])rounded(g,c,0,y,z,w,h,d,Math.min(8,h/3))
  for(const k of [-1,1]){
    const wing=k*550
    rounded(g,oil,wing,489,273,250,840,401,17)
    rounded(g,copper,wing,660,475,196,382,24,11)
    rounded(g,green,wing,660,493,178,360,20,9)
    for(const dx of [-1,1]){
      const u=wing+dx*86
      post(g,gold,u,665,517,6,349)
      for(const h of [496,836])bead(g,silk,u,h,523,10)
    }
    // Twin deep ports for a spool and the small mechanical resident.
    for(const h of [523,813]){
      box(g,copper,wing,h,547,168,21,97)
      box(g,gold,wing,h,596,175,6,6)
      for(const d of [-1,1])lozenge(g,silk,wing+56*d,h,603,10,18)
    }
    disc(g,copper,wing,263,489,162,129)
    disc(g,wood,wing,263,552,152,16)
    hoop(g,gold,wing,263,562,148,6)
    for(let j=0;j<18;j++){
      const a=2*PI*j/18
      bead(g,j%2?gold:silk,wing+134*sin(a),263+134*cos(a),565,j%2?3:5)
    }
    // A pinion guard separates the two dials from the revolving room.
    const side=k*369
    box(g,green,side,263,352,98,376,426)
    rounded(g,wood,side,272,572,98,360,42,12)
    for(const y of [122,403]){
      box(g,copper,side,y,591,102,21,12)
      box(g,gold,side,y,599,106,6,6)
    }
    for(const d of [-1,0,1]){
      const X=side+d*23
      post(g,d?copper:gold,X,265,598,7,d?192:230)
      for(const sign of [-1,1])bead(g,silk,X,265+sign*(d?97:115),598,8)
    }
  }
  // Deep brass floor, with a thin curb in front of the rotating plinth.
  post(g,ink,0,76,333,302,10)
  post(g,copper,0,85,333,299,15)
  post(g,gold,0,95,333,296,7)
  post(g,oil,0,101,333,294,7)
  for(let j=-9;j<=9;j++)bead(g,silk,286*sin(j*.133),106,333+286*cos(j*.133),3)
}
function frame(g){
  // The face of the panoramic roller rests at z=390. The narrow copper
  // lip masks just the outermost edge, keeping the whole view legible.
  for(const k of [-1,1]){
    const x=k*427
    for(const [dx,w,d,z,c] of [[5,42,57,393,wood],[0,30,30,426,copper],[-13,9,10,445,gold]])
      box(g,c,x+k*dx,675,z,w,475,d)
    for(const y of [471,880]){
      disc(g,wood,x,y,446,25,12)
      disc(g,gold,x,y,455,18,7)
      disc(g,green,x,y,462,11,8)
    }
    const y=675+220*k
    box(g,wood,0,y,393,884,32,64)
    box(g,copper,0,y,431,846,27,16)
    box(g,gold,0,y-12*k,445,812,7,7)
    box(g,silk,0,y+8*k,440,784,3,3)
    // An angled support connects the projecting sill to each riser.
    beam(g,green,k*389,429,k*424,457,483,27,30)
    line(g,gold,4,[[k*375,414,503],[k*380,453,503],[k*422,456,503]],10)
  }
  for(const k of [-1,1]){
    box(g,copper,0,448+k*9,471,863,11,105)
    box(g,gold,0,447+k*9,526,875,4,6)
  }
  box(g,oil,0,448,476,846,13,92)
  for(let j=-11;j<=11;j++)lozenge(g,j%2?gold:silk,j*34,448,530,9,j%2?12:19,4)
  for(const s of [-1,1])for(const k of [0,1,2]){
    const a=s*(377+k*86)
    lozenge(g,k===1?silk:gold,a,937,570,k===1?34:17,34)
    for(const sign of [-1,1])box(g,copper,a+sign*29,937,568,16,3,4)
  }
}
export function cabinet(root,surface){
  const g=new Group()
  casework(g)
  frame(g)
  mount(root,g,surface,'Reelroom • copper window and walnut case')
}

export function handwheel(root,axis,surface){
  const g=new Group()
  const c=axis?rose:jade
  disc(g,copper,0,0,0,113,29)
  disc(g,ink,0,0,16,104,6)
  hoop(g,gold,0,0,21,101,7)
  for(let j=0;j<12;j++){
    const tooth=group(g)
    tooth.rotation.z=j*PI/6
    rounded(tooth,j%3?copper:gold,0,113,1,28,24,24,6)
    if(j%3===0)lozenge(tooth,silk,0,78,21,17,24)
    else bead(tooth,c,0,79,23,6)
  }
  disc(g,c,0,0,22,57,15)
  disc(g,wood,0,0,33,46,10)
  hoop(g,gold,0,0,38,44,3)
  if(axis){
    box(g,silk,0,0,41,57,32,5)
    for(const k of [-1,1])box(g,green,k*14,0,44,22,24,4)
  }else{
    lozenge(g,gold,0,0,42,58,62)
    lozenge(g,rose,0,0,46,34,36)
  }
  disc(g,copper,0,-79,35,15,29)
  bead(g,c,0,-79,55,20,20,18)
  bead(g,silk,-6,-73,71,4)
  const dial=mount(root,g,surface,axis?'Window ratchet':'Furniture ratchet')
  dial.position.set(axis?550:-550,263,583)
  return dial
}
