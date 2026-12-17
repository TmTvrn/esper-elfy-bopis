// Use millimetres at the confectioner's bench. Convert only the finished
// pieces, keeping the 384 × 300 labels on the same texture as the molds.
import {
  BoxGeometry,CatmullRomCurve3,CylinderGeometry,Group,LatheGeometry,Mesh,
  PlaneGeometry,SphereGeometry,TorusGeometry,TubeGeometry,Vector2,Vector3
} from 'three'
import {part} from './wonder.js'

export const {PI,cos,sin}=Math
export const brass=0xec9b36,light=0xffda6f,custard=0xfff0cd,ink=0x211438,berry=0xae2859
export const green=0x11413b,gold=0xffb338,mango=0xf98926,aqua=0x1ccdb3
const cube=new BoxGeometry(),post=new CylinderGeometry(1,1,1,20)
const pip=new SphereGeometry(1,6,4),thin=new CylinderGeometry(1,1,1,8)
const pebble=new SphereGeometry(1,9,6),card=new PlaneGeometry()
export const group=(parent,x=0,y=0,z=0)=>{
  const g=new Group()
  g.position.set(x,y,z)
  parent?.add(g)
  return g
}
export const block=(g,c,x,y,z,w,h,d)=>part(g,cube,c,x,y,z,w,h,d)
export const rod=(g,c,x,y,z,r,h)=>part(g,r<16?thin:post,c,x,y,z,r,h,r)
export const bean=(g,c,x,y,z,a,b=a,d=a)=>part(g,a<26?pip:pebble,c,x,y,z,a,b,d)
export const loop=(g,c,x,y,z,r,t)=>part(g,new TorusGeometry(r,t,4,20),c,x,y,z)
export function turn(g,c,points,edges=22){
  return part(g,new LatheGeometry(points.map(([r,h])=>new Vector2(r,h)),edges),c,0,0,0)
}
export function line(g,c,r,points,steps=points.length*2,closed=false){
  const path=new CatmullRomCurve3(points.map(v=>new Vector3(...v)),closed)
  return part(g,new TubeGeometry(path,steps,r,r>5?5:4,closed),c,0,0,0)
}
export function label(g,panel,x,y,z,w,h){
  const paper=part(g,card,0xffffff,x,y,z,w,h,1)
  paper.panel=panel
  return paper
}
// Curve the face of a paper sleeve over a jar. A full cylinder would
// squash the lettering into the edges when seen from the aisle.
export function wrap(g,panel,r,y,h,arc=1.89,a=0){
  const piece=new CylinderGeometry(r,r,h,22,1,true,a-arc/2,arc)
  const paper=part(g,piece,0xffffff,0,y,0)
  paper.panel=panel
  return paper
}
export function finish(press,parts,name){
  const item=new Mesh(press.mold(parts),press.surface)
  item.name=name
  return item
}
export const scale=g=>{g.scale.setScalar(.001);return g}
