import {BoxGeometry,CylinderGeometry,Vector3} from 'three'
import {part} from './wonder.js'
import {bead,box,disc,post,rounded} from './gearbench-parts.js'
import {cos,sin,PI,group,label,line} from './treats-parts.js'
import {cedar,oak,bark,brass,linen,olive,pine,clay} from './readingroom-art.js'

function roll(g){
  const rod=new CylinderGeometry(1,1,1,24).rotateZ(PI/2)
  part(g,rod,clay,0,0,0,1096,65,65)
  for(const s of [-1,1]){
    for(const [x,color,w] of [[524,linen,26],[501,olive,11],[259,linen,191],[168,brass,11],[348,brass,11]])
      part(g,rod,color,s*x,0,0,w,color===brass?68:67,color===brass?68:67)
    const stitch=[]
    for(let i=0;i<=40;i++){
      const r=9+i*1.25
      stitch.push([550*s,r*sin(i*.48),r*cos(i*.48)])
    }
    line(g,linen,4,stitch,45)
    disc(g,linen,s*259,0,65,47,7)
    label(g,8,s*259,0,70,52,73)
  }
}

export function goodsBox(i){
  const g=group()
  if(i===0){
    rounded(g,oak,0,146,0,458,292,235,7)
    box(g,0xd29963,0,146,0,447,284,238)
    disc(g,pine,0,187,119,96,6)
    label(g,1,0,187,124,180,180)
    label(g,2,0,48,121,374,85)
    label(g,3,0,293,0,415,169).rotation.x=-PI/2
  }else if(i===1){
    rounded(g,bark,0,163,0,339,326,233,8)
    for(const s of [-1,1]){
      box(g,brass,s*153,163,0,6,316,237)
      label(g,6,s*171,190,0,105,161).rotation.y=s*PI/2
    }
    label(g,4,0,163,118,285,304)
  }else roll(g)
  return g
}

function sign(g){
  const u=-321
  rounded(g,brass,u,2287,65,604,901,31,14)
  rounded(g,bark,u,2287,82,585,882,17,7)
  label(g,5,u,2593,94,550,204)
  box(g,clay,u,2162,92,542,585,11)
  for(const s of [-1,1]){
    box(g,brass,u+s*199,2162,100,13,584,7)
    box(g,brass,u,2162+s*221,100,542,13,7)
  }
  disc(g,brass,u,2162,100,176,12)
  disc(g,0x672517,u,2162,109,166,12)
  label(g,6,u,2162,117,168,257)
  // At the book end the same flame reads down the return aisle.
  const blade=group(g,650,2236,394)
  blade.rotation.y=PI/2
  rounded(blade,brass,0,0,0,459,559,54,23)
  for(const s of [-1,1]){
    const face=group(blade)
    if(s<0)face.rotation.y=PI
    rounded(face,bark,0,0,28,436,536,16,7)
    label(face,6,0,83,38,206,315)
    label(face,5,0,-165,38,399,148)
  }
  for(const s of [-1,1])box(blade,cedar,254,s*173,0,135,31,41)
}

export function cabinet(g){
  box(g,pine,0,1385,26,1330,2770,48)
  for(const s of [-1,1]){
    box(g,cedar,661*s,381,347,54,751,634)
    box(g,oak,661*s,1700,51,54,2133,97)
    box(g,brass,661*s,1700,100,14,2133,6)
  }
  box(g,bark,0,51,361,1376,102,674)
  box(g,brass,0,104,361,1374,4,677)
  box(g,oak,0,259,362,1372,30,676)
  box(g,cedar,0,727,364,1372,194,674)
  box(g,pine,0,675,667,1372,90,69)
  box(g,brass,0,830,364,1378,12,681)
  box(g,cedar,0,2783,70,1374,43,136)
  box(g,brass,0,2759,72,1374,7,139)
  box(g,bark,0,457,354,26,362,654)
  for(const s of [-1,1]){
    const x=s*320
    for(const d of [-1,1])box(g,oak,x+(s>0?195:251)*d,283,368,13,21,624)
    label(g,9+(s>0),x,775,703,440,83)
    label(g,12+(s>0),x,675,703,390,74)
  }
  label(g,14,0,52,700,393,75)
  for(const s of [-1,1]){
    box(g,0x355249,s*320,1432,52,612,1178,4)
    for(const d of [-1,1])box(g,olive,s*320+296*d,1432,55,9,1178,4)
  }
  sign(g)
  // Wool sample hangs from both ends under tension.
  for(const s of [-1,1]){
    const y=2305+s*307
    box(g,cedar,320,y,98,56,37,112)
    const bar=post(g,oak,320,y,154,18,576)
    bar.rotation.z=PI/2
    for(const d of [-1,1])bead(g,brass,320+287*d,y,154,21,21,21)
  }
  box(g,linen,320,2305,154,536,605,11)
  label(g,7,320,2305,161,530,600)
  box(g,cedar,320,1918,111,490,112,135)
  label(g,11,320,1918,180,455,86)
}

// Roll the edges of the upholstery, keeping a flat seat and a broad
// landing for the print on the front of the scatter cushion.
function pad(g,tint,x,y,z,w,h,d,r){
  const shape=new BoxGeometry(1,1,1,5,5,5)
  const {position,normal}=shape.attributes
  const v=new Vector3(),corner=new Vector3()
  for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i)
    corner.set(Math.sign(v.x),Math.sign(v.y),Math.sign(v.z))
    v.addScaledVector(corner,-.1).normalize()
    normal.setXYZ(i,v.x,v.y,v.z)
    position.setXYZ(i,corner.x*(w/2-r)+r*v.x,corner.y*(h/2-r)+r*v.y,corner.z*(d/2-r)+r*v.z)
  }
  part(g,shape,tint,x,y,z)
}

export function armchair(g){
  const a=group(g,1117,0,850)
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      const leg=group(a,298*s,170,242*d)
      post(leg,cedar,0,0,0,32,317)
      post(leg,brass,0,-147,0,33,26)
      leg.rotation.z=s*.087
      leg.rotation.x=-d*.107
      post(a,cedar,302*s,495,221*d,28,318)
      post(a,brass,302*s,638,221*d,31,28)
    }
    pad(a,oak,305*s,683,0,106,74,631,32)
    pad(a,olive,304*s,723,8,109,55,584,25)
  }
  pad(a,cedar,0,330,0,719,94,655,43)
  pad(a,0xf3d699,0,442,42,637,150,579,66)
  const welt=[]
  for(const [x,z] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
    const angle=Math.atan2(z,x)
    for(const offset of [-.79,0,.79])welt.push([252*x+66*cos(angle+offset),444,42+224*z+66*sin(angle+offset)])
  }
  line(a,clay,7,welt,58,true)
  const back=group(a,0,837,-201)
  back.rotation.x=-.145
  pad(back,oak,0,0,0,730,842,146,72)
  pad(back,olive,0,9,67,703,817,144,71)
  for(let i=-2;i<=2;i++)for(const h of [0,141,282])disc(back,pine,i*123,h,141,12,9)
  const cushion=group(a,-56,682,-9)
  cushion.rotation.x=-.264
  cushion.rotation.z=.11
  pad(cushion,linen,0,0,0,340,359,127,61)
  label(cushion,8,0,0,65,180,251)
}
