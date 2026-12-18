// Two more clips on the existing Fuzzy Theory card. Their clasps swing
// on separate rivets, so both piles can touch along a single soft seam.
import {Group,ShapeGeometry,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {ball,box,chrome,group,mold,pin,pipe,star,steel} from './toy-workshop.js'
import {chalk,cream,ink,smoothBall} from './firstcrack-parts.js'
import {ribbon} from './firstcrack-ribbon.js'
import {stitch} from './pogoform-cloth.js'
import {fibers} from './finish-fibers.js'

function hook(g,s){
  part(g,pipe([[0,-36,0],[s*15,-16,0],[s*13,-1,0],[0,6,0],[-s*14,-3,0],[-s*12,-16,0]],4,18),steel,0,0,0)
  part(g,box,chrome,-s*6,-24,2,6,24,7).rotation.z=s*.47
  part(g,pin,steel,0,-35,1,8,8,11)
  part(g,pin,chrome,0,-35,8,5,5,3)
  part(g,box,steel,0,-44,0,19,12,9)
  part(g,new TorusGeometry(10,3.5,5,16),chrome,0,-55,4)
}

function plush(parent,s,mat){
  const toy=group(parent,0,-136),coat=new Group(),face=new Group()
  const strip=pts=>part(coat,ribbon(pts.map(([x,y,z,r])=>[-x*s,y,z,r]),
    0xffffff,'pile',21,21,.83),null,0,0,0)
  part(coat,smoothBall,0xffffff,0,1,-7,44,54,18)
  part(coat,new TorusGeometry(11,5,6,14),0xffffff,0,68,0)
  strip([[-40,-8,0,11],[-35,31,2,11],[-19,47,3,11],[0,51,4,12],
    [21,46,2,12],[37,26,0,11],[41,-12,0,12]])
  strip([[-42,22,-3,8],[-39,12,14,12],[-11,0,18,13],[29,-19,14,12],[40,-14,0,9]])
  strip([[41,20,-1,7],[36,13,18,12],[0,-6,26,12],[-35,-24,17,12],[-40,-15,-4,9]])
  strip([[-40,-16,-9,9],[-36,-40,8,12],[0,-48,19,13],[36,-39,12,12],[39,-13,-11,11]])
  part(coat,ball,0xffffff,0,-33,-5,45,25,21)
  stitch(toy,coat,fibers(s<0?0:1),s<0?'Fuzzy Theory • orange flock':'Fuzzy Theory • cobalt flock',7)
  part(face,smoothBall,cream,0,21,7,30,25,12)
  for(const side of [-1,1]){
    part(face,ball,ink,side*14,25,17,6,6,5)
    part(face,new ShapeGeometry(star(3)),chalk,side*14,26,22)
  }
  mold(toy,face,mat,'Fuzzy Theory • star eyes')
}

export function flockPair(room,mat,display){
  const hooks=[]
  for(const s of [-1,1]){
    const x=232+s*55
    part(display,pin,steel,x,210,-4,5,5,181)
    part(display,pin,chrome,x,210,89,8,8,6)
    const clasp=new Group()
    hook(clasp,s)
    const pivot=mold(room,clasp,mat,'Fuzzy Theory • flock clasp',x,210,77)
    plush(pivot,s,mat)
    hooks.push({s,pivot})
  }
  return (f,swing)=>{
    for(const {s,pivot} of hooks){
      pivot.rotation.z=s*(.112-.132*f+.064*swing)
      pivot.rotation.x=.23*swing
    }
  }
}
