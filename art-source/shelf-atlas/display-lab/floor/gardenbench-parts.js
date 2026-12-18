import {Group} from 'three'
import {bead,hoop,post,rounded} from './gearbench-parts.js'
import {amber,cocoa,copper,jade,lime,pale,pine,ribbon,spring,wire} from './sproutlab-parts.js'

export const terracotta=0xbd4726,clay=0xe97947,sand=0xffce78,soil=0x5d2d27,bronze=0xb77239
export function oval(g,c,x,y,z,w,h,d){
  const o=post(g,c,x,y,z,1,h)
  o.scale.set(w/2,h,d/2)
  return o
}
export function platter(g,w,d,h){
  oval(g,cocoa,0,h*.17,0,w*.88,h*.34,d*.88)
  oval(g,pine,0,h*.61,0,w,h*.78,d)
  oval(g,amber,0,h*.84,0,w+2,h*.093,d+2)
  oval(g,jade,0,h*.984,0,w-21,h*.052,d-20)
}
export function planter(g,x,y,z,r){
  const p=new Group()
  p.position.set(x,y,z)
  p.scale.setScalar(r/80)
  g.add(p)
  oval(p,terracotta,0,25,0,134,50,102)
  oval(p,clay,0,51,0,154,20,124)
  oval(p,soil,0,63,0,138,5,110)
  const lip=hoop(p,sand,0,62,0,75,5)
  lip.rotation.x=Math.PI/2
  lip.scale.y=.81
  rounded(p,clay,-69,48,0,44,13,25,5).rotation.y=.26
  return p
}
export function loopTree(g,x,y,z,size){
  const p=new Group()
  p.position.set(x,y,z)
  p.scale.setScalar(size/174)
  g.add(p)
  wire(p,copper,11,[[0,0],[-8,38],[3,72],[0,97]])
  for(const [i,a] of [1.08,-1.03,.034].entries()){
    const leaf=ribbon(p,[jade,lime,spring][i],pale,0,52+i*11,i*4,62,99,a)
    bead(leaf,amber,3,62,5,8,12,8)
  }
  return p
}
// Tilt the play surface toward children in the aisle. Its front foot
// stays on the cabinet ledge and the rear foot carries the push handle.
export function easel(g,w,d,h){
  rounded(g,pine,0,h*.5,0,w,h,d,13)
  rounded(g,amber,0,h-14,0,w+2,8,d+2,3)
  rounded(g,soil,0,h+2,0,w-31,9,d-31,4)
}
export function chime(values,spacing=.134,timbre=1510){
  return values.map((note,i)=>[note,i*spacing,.149,.144,timbre])
}
