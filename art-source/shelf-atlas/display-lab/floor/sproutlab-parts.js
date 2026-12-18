// Curved fittings in millimetres. Both growing toys use pierced mouldings,
// so the background is visible between the two lips of a folded leaf.
import {CatmullRomCurve3,Group,Path,Shape,TubeGeometry,Vector3} from 'three'
import {part} from './wonder.js'
import {bead,hoop,panel,post} from './gearbench-parts.js'

export const pine=0x074b3b,jade=0x238657,lime=0xa2cd3c,spring=0xe3f563
export const cocoa=0x361b29,copper=0xaf5026,amber=0xffb52c,pale=0xffe7a0
export function wire(g,c,r,path,n=path.length*2){
  const curve=new CatmullRomCurve3(path.map(([x,y,z=0])=>new Vector3(x,y,z)))
  return part(g,new TubeGeometry(curve,n,r,6,false),c,0,0,0)
}
export function ribbon(g,c,edge,x,y,z,w,h,a){
  const m=new Group(),s=new Shape(),p=new Path()
  s.moveTo(0,-3)
  s.bezierCurveTo(-.86*w,h*.43,-.48*w,h*.87,.19*w,h)
  s.bezierCurveTo(.69*w,h*.88,.56*w,h*.34,0,-3)
  p.moveTo(0,h*.16)
  p.bezierCurveTo(.29*w,.46*h,.35*w,.65*h,.16*w,.8*h)
  p.bezierCurveTo(-.15*w,.68*h,-.27*w,.59*h,0,h*.16)
  s.holes.push(p)
  panel(m,c,s,0,w*.21,w*.033)
  wire(m,edge,w*.031,[[0,6,w*.11],[-.29*w,.42*h,w*.11],[-.25*w,.68*h,w*.11],[.12*w,.939*h,w*.11]])
  bead(m,edge,-w*.169,h*.766,w*.116,w*.064)
  m.position.set(x,y,z)
  m.rotation.z=a
  g.add(m)
  return m
}
export function cup(g,x,y,z,r,h,c,rim){
  post(g,c,x,y+h*.39,z,r*.875,h*.78)
  post(g,rim,x,y+h*.81,z,r,h*.22)
  post(g,cocoa,x,y+h*.93,z,r*.784,h*.06)
  hoop(g,pale,x,y+h*.935,z,r*.89,r*.074).rotation.x=Math.PI/2
}
