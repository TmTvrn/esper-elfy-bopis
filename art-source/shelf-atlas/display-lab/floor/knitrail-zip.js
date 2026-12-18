import {Group,Shape,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {box,group,mold,pin,relief,rounded,smooth} from './toy-workshop.js'
import {control,tile} from './firstcrack-parts.js'
import {heart,brass,chrome,coal,cyan,ivory,lead,lime,steel,teal,thread} from './knitrail-fabric.js'

const pink=0xf20b76,grape=0x932ae1,berry=0x760536
function vee(){
  const s=new Shape()
  s.moveTo(0,11)
  s.lineTo(22,66)
  s.bezierCurveTo(35,94,94,82,78,42)
  s.lineTo(31,-62)
  s.quadraticCurveTo(24,-78,0,-78)
  s.quadraticCurveTo(-24,-78,-31,-62)
  s.lineTo(-78,42)
  s.bezierCurveTo(-94,82,-35,94,-22,66)
  s.lineTo(0,11)
  return s
}
function padded(g,shape,fill,lining){
  for(const [j,c] of [coal,lining,fill].entries()){
    part(g,relief(shape,15,6),c,0,0,j*12,1-.09*j)
  }
}
function letters(g){
  const e=new Shape()
  e.moveTo(-17,-8)
  e.lineTo(62,18)
  e.bezierCurveTo(62,112,-80,91,-66,-16)
  e.bezierCurveTo(-51,-111,61,-77,68,-37)
  e.quadraticCurveTo(78,-3,43,-14)
  e.quadraticCurveTo(2,-39,-17,-8)
  const counter=rounded(-4,30,46,25,11)
  // An oblique counter echoes the lettering on the stamped tag.
  const hole=new Shape()
  for(const [j,p] of counter.getPoints().entries())hole[j?'lineTo':'moveTo'](p.x,p.y+p.x*.27)
  e.holes.push(hole)
  padded(g,e,chrome,cyan)
  const cross=group(g,165,0)
  for(let n=0;n<3;n++){
    for(const s of [-1,1]){
      const r=group(cross,0,0,n*12)
      r.rotation.z=s*.76
      tile(r,[coal,lead,grape][n],0,0,0,73-n*7,182-n*9,21,27)
      if(n===2)for(const j of [-1,1])tile(r,lime,0,51*j,12,5,18,5,2)
    }
  }
}
function clip(g){
  tile(g,teal,0,93,0,31,40,15,7)
  part(g,box,cyan,0,98,9,23,8,4)
  thread(g,teal,[[0,101,0],[-28,139,0],[-13,162,0],[9,163,0],[26,153,0]],8)
  thread(g,cyan,[[0,102,7],[-22,139,9],[-13,157,7]],3)
  part(g,pin,steel,0,103,3,8,8,16)
}
function token(g){
  part(g,pin,brass,0,0,0,30,30,7)
  part(g,new TorusGeometry(25,3,5,18),ivory,0,0,4)
  const sparkle=new Shape()
  sparkle.moveTo(0,22)
  for(const [x,y] of [[5,6],[21,0],[5,-5],[0,-21],[-5,-6],[-21,0],[-6,5],[0,22]])sparkle.lineTo(x,y)
  part(g,relief(sparkle,3,1),ivory,0,0,5)
}
function zip(g){
  const opening=new Shape()
  opening.moveTo(-59,64)
  opening.quadraticCurveTo(-13,56,-7,-35)
  opening.quadraticCurveTo(-58,19,-59,64)
  part(g,relief(opening,5,1),berry,0,0,39)
  for(let j=0;j<=11;j++){
    const t=j/11
    for(const s of [-1,1]){
      const offset=(s*10-1)*Math.sin(t*Math.PI)
      part(g,box,chrome,-55+t*46+offset,65-t*100,45,8,4,5).rotation.z=.43
    }
  }
  part(g,new TorusGeometry(9,3,5,12),steel,-9,-35,50)
  part(g,relief(heart(),5,3),chrome,-9,-60,52,.168)
  part(g,relief(heart(),5,2),pink,-9,-60,54,.134)
}

export function pockets(ctx){
  const {root,mat}=ctx,g=new Group(),spare=new Group(),catcher=new Group()
  for(const s of [-1,1])part(g,pin,lead,192*s,211,-181,13,13,351)
  tile(g,0x561338,0,6,3,617,921,41,33)
  tile(g,0x2f0e2b,-31,6,28,525,865,11,26)
  const rail=group(g,-24,84,64)
  part(rail,box,coal,0,178,-14,513,47,22)
  for(const s of [-1,1])part(rail,pin,chrome,s*256,177,1,21,21,11)
  for(const x of [-165,0,165]){
    const ring=group(rail,x,0)
    tile(ring,teal,0,178,1,29,47,16,10)
    clip(ring)
    part(ring,box,cyan,11,128,1,9,49,8).rotation.z=-.46
  }
  letters(rail)
  const liveV=group(rail,-165)
  padded(liveV,vee(),pink,chrome)
  zip(liveV)
  // Oversize zipper on the edge, finished with a matching enamel pull.
  part(g,box,pink,283,6,37,67,922,30)
  part(g,box,coal,283,6,54,42,922,7)
  for(let j=0;j<65;j++)part(g,box,chrome,283+(j%2?7:-7),-435+14*j,60,25,11,13)
  tile(g,chrome,283,-247,67,47,60,20,12)
  part(g,new TorusGeometry(21,6,7,15),steel,283,-287,82)
  part(g,relief(heart(),20,4),chrome,283,-341,90,.393)
  part(g,relief(heart(),17,4),pink,283,-341,95,.331)
  // Snap the lower V onto a free loop without disturbing the three
  // letters on the black strap or losing the original silver peg.
  for(const x of [-121,93])part(g,pin,chrome,x,-127,48,18,18,54)
  tile(g,coal,93,-172,56,31,105,16,8)
  part(g,new TorusGeometry(20,6,5,18),chrome,93,-213,66)
  mold(root,g,mat,'Velvet Zip • VEX pockets')
  padded(spare,vee(),pink,chrome)
  clip(spare)
  const v=mold(root,spare,mat,'Velvet Zip • spare V')
  tile(catcher,cyan,0,23,0,9,48,11,4)
  const clasp=mold(v,catcher,mat,'Velvet Zip • spring clip',0,104,3)
  const brassToken=new Group()
  token(brassToken)
  const coin=mold(root,brassToken,mat,'Velvet Zip • star token')
  return control(ctx,['Clip the spare V','Unclip the letter pocket'],[[19,0,.13,.11,2010],[14,.61,.16,.14,2270]],.94,f=>{
    const at=smooth((f-.105)/.775),lift=Math.sin(at*Math.PI)
    v.position.set(-121+214*at,-270-96*at+104*lift,75+60*lift)
    v.rotation.z=.14*lift
    clasp.rotation.z=-.47+.91*(1-smooth((f-.73)/.26))
    coin.position.set(-217-9*at,119+33*at,113+9*at)
    coin.rotation.y=.2+.42*at
  },.23)
}
