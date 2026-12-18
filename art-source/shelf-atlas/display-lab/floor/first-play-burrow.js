// Three sliding seed faces live inside the rocker foot. Each opening
// corresponds to one illustrated nest and one existing letter control.
import {Group,Path,ShapeGeometry} from 'three'
import {part} from './wonder.js'
import {ball,box,mold,rounded,tau} from './toy-workshop.js'
import {blue,chalk,coral,cream,ink,navy,peach,sun,tile} from './firstcrack-parts.js'
import {plate} from './first-play-art.js'

const scale=204/1344
const nests=[[334,511,sun],[451,181,coral],[1036,374,blue]]
export function burrow(room,ramp,mat){
  // Keep the whole shutter in front of the pendulum and below the dot.
  part(ramp,box,navy,0,31,46,134,24,192)
  tile(ramp,peach,0,59,143,220,116,7,11)
  for(const s of [-1,1]){
    part(ramp,box,cream,s*105,59,153,7,103,17)
    part(ramp,box,cream,0,59+s*54,153,208,7,17)
  }
  const face=rounded(0,0,204,102,5)
  const actors=nests.map(([u,v,c],i)=>{
    const x=(u-672)*scale,y=(378-v)*scale
    const ring=new Path()
    ring.absarc(x,y,i===1?5.5:6,0,tau)
    face.holes.push(ring)
    const g=new Group()
    part(g,ball,c,0,0,0,5.38,5.98,3)
    for(const side of [-1,1]){
      part(g,ball,ink,side*2.13,1,2.67,1.14)
      part(g,ball,chalk,side*2.13-.36,1.45,3.62,.41)
    }
    part(g,ball,cream,0,-1.44,2.74,1.71,.86,.5)
    const peg=mold(room,g,mat,'Nibbin • nest '+(i+1),x,59+y,154)
    return f=>{peg.position.y=59+y-13*(1-f)}
  })
  const cover=new ShapeGeometry(face,7),p=cover.attributes.position
  for(let i=0;i<p.count;i++)cover.attributes.uv.setXY(i,.5+p.getX(i)/204,.5+p.getY(i)/102)
  const tunnel=plate('nibbin-burrow','Nibbin • burrow',cover)
  tunnel.position.set(0,59,161)
  room.add(tunnel)
  return actors
}
