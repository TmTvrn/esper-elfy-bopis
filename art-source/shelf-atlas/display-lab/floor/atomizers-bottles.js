// One full-size mould per fragrance. The paired gifts use scaled casts
// without the counter hardware.
import {Path,Shape} from 'three'
import {box,disc,hoop,panel,post,rounded} from './gearbench-parts.js'
import {group,label,line,wrap} from './treats-parts.js'
import {bottle,brass,gold,ink,silver,steel} from './scentbar-glass.js'

const {PI,cos,sin}=Math
export const black=0x171124,fuchsia=0xff0071,cobalt=0x1947ff
export const acid=0xc4f232,copper=0xd99153,aubergine=0x2e1b2e

export function apple(g){
  // Pinch the crown at the stem. The five shallow flutes fade into a
  // circular waist so the laboratory label wraps without a crease.
  const red=0xc10a2f,light=0xff5243,side=0x900e2f
  const shell=bottle(g,[[0,0,side],[34,0,side],[57,6,light],[83,34,red],
    [99,76,red],[101,114,0xef1023],[95,145,light],[80,164,red],[58,174,light],
    [43,173,light],[31,165,red],[0,160,side]],24)
  shell.scale.z=.815
  const points=shell.geometry.attributes.position
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),y=points.getY(i),z=points.getZ(i)
    const f=Math.abs(y-86)/89,wave=f*f*Math.cos(5*Math.atan2(z,x))
    points.setXYZ(i,x*(1+.066*wave),y+Math.max(0,y-135)*.127*wave,z*(1+.066*wave))
  }
  shell.geometry.computeVertexNormals()
  wrap(g,1,104,94,82,1.411).scale.z=.817
  post(g,black,0,173,0,31,23)
  post(g,gold,0,186,0,34,10)
  post(g,steel,0,195,0,14,18)
}

export function leaf(g){
  post(g,brass,0,-13,0,13,29)
  post(g,silver,0,8,0,23,27)
  disc(g,black,0,8,23,6,4)
  const shape=new Shape()
  shape.moveTo(12,9)
  shape.bezierCurveTo(36,53,69,41,110,53)
  shape.bezierCurveTo(93,8,66,-4,12,9)
  panel(g,0x4bb337,shape,-1,11,2).glass=true
  line(g,acid,2.7,[[14,8,6],[46,16,6],[78,31,6],[104,48,6]],8)
  for(let i=0;i<3;i++)box(g,acid,43+i*17,26+i*5,6,2,18,2).rotation.z=-.243
}

export function society(g){
  // A broad faceted heel and a narrower shoulder under the X stopper.
  const shape=[[-61,6],[61,6],[86,29],[95,155],[72,185],[35,198],
    [-35,198],[-72,185],[-95,155],[-86,29]]
  panel(g,0x842055,shape,0,115,6).glass=true
  panel(g,0xcc2b79,shape.map(([x,y])=>[x*.89,9+y*.895]),55,28,11).glass=true
  for(const s of [-1,1]){
    panel(g,0xff77ac,[[s*67,18],[s*79,39],[s*85,146],[s*70,157]],58,9,2).glass=true
    panel(g,0x6c164c,[[s*79,161],[s*67,179],[s*26,192],[s*61,162]],59,8,2)
  }
  label(g,3,0,106,70,145,95)
  post(g,ink,0,199,0,36,17)
  post(g,0xc070bb,0,208,0,41,8)
  rounded(g,black,0,240,0,80,64,74,8).glass=true
  for(const sign of [-1,1])box(g,fuchsia,0,240,38,12,63,4).rotation.z=sign*.772
}

export function chrome(g){
  const shell=bottle(g,[[0,0,silver],[43,0,silver],[62,12,silver],[84,32,silver],
    [103,66,silver],[109,91,silver],[107,121,silver],[93,151,silver],[72,175,silver],
    [48,189,silver],[0,190,silver]],28)
  shell.scale.z=.78
  shell.chrome=true
  wrap(g,5,112,101,103,1.49).scale.z=.792
  post(g,silver,0,189,0,64,11).chrome=true
  // A stationary enamel stripe under each opening in the moving sleeve.
  post(g,steel,0,219,0,56,49)
  for(let i=-1;i<=1;i++){
    const a=i*PI/4
    box(g,cobalt,56*sin(a),218,56*cos(a),31,43,2).rotation.y=a
  }
  post(g,black,0,239,0,43,16)
}

export function collar(g){
  // Eight flat facets bent around the neck. Three real triangular
  // cutouts reveal the cobalt enamel only when the collar is aligned.
  for(let i=-1;i<7;i++){
    const a=i*PI/4
    const face=group(g,62*sin(a),0,62*cos(a))
    face.rotation.y=a
    const s=new Shape()
    s.moveTo(-25.7,-22)
    s.lineTo(25.7,-22)
    s.lineTo(25.7,22)
    s.lineTo(-25.7,22)
    s.closePath()
    if(i<2){
      const hole=new Path()
      hole.moveTo(-16,-13)
      hole.lineTo(0,13)
      hole.lineTo(16,-13)
      hole.closePath()
      s.holes.push(hole)
    }
    panel(face,silver,s,0,3,0).chrome=true
  }
  for(const side of [-1,1])hoop(g,silver,0,22*side,0,62,3.5).rotation.x=PI/2
  line(g,silver,2.5,[[-43,16,48],[-24,16,64],[0,16,66],[37,16,55]],9)
  panel(g,silver,[[31,11],[45,16],[31,21]],62,3,0)
}
export function button(g){
  post(g,silver,0,0,0,33,50).chrome=true
  disc(g,black,0,13,32,8,5)
  disc(g,silver,0,13,35,3,2)
}

export function amber(g){
  const dark=0x5a2415,light=0xffab30,tea=0xc65b0c
  bottle(g,[[0,0,dark],[48,0,dark],[64,5,copper],[68,17,light],[68,29,tea],
    [68,162,tea],[64,176,light],[39,187,dark],[0,187,dark]],20).scale.z=.715
  post(g,copper,0,187,0,35,12)
  post(g,0x48302e,0,216,0,42,54)
  post(g,0x91553a,0,242,0,40,4)
  post(g,0x573532,0,244,0,34,2)
  wrap(g,7,69,104,100,1.61).scale.z=.728
  line(g,0xffd087,2,[[-47,32,36],[-47,144,36],[-45,168,36],[-39,177,34]],7)
}

export function pack(i){
  const g=group()
  const v=group(g)
  if(i===0){
    apple(v)
    leaf(group(v,0,215,0))
    v.scale.setScalar(.565)
  }else if(i===1){
    society(v)
    v.scale.setScalar(.656)
  }else if(i===2){
    chrome(v)
    collar(group(v,0,218,0))
    button(group(v,0,253,0))
    v.scale.setScalar(.571)
  }else{
    amber(v)
    v.scale.setScalar(.493)
    v.position.set(39,0,11)
    const carton=group(g,-35,0,-10)
    carton.rotation.y=.135
    box(carton,0x76734c,0,68,0,68,136,65)
    label(carton,6,0,68,33,67,127)
    box(carton,copper,-31,68,33,2,132,1)
  }
  return g
}
