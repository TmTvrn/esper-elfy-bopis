import {CylinderGeometry,Group,MeshPhongMaterial,SphereGeometry} from 'three'
import {bake,part} from './wonder.js'
export {wire} from './sproutlab-parts.js'
export {beam,box,panel,rounded,step} from './gearbench-parts.js'

// Millimetres. Bake the fixed enamel, brushed steel and rubber fittings
// together, leaving one mesh per moving joint.
export const soot=0x171923,graphite=0x353844,slate=0x52545d,gun=0x697077
export const steel=0xadb6b8,chrome=0xd6dbce,cream=0xffefbd
export const amber=0xff940c,yellow=0xffc219,ochre=0xaf650e,brass=0xc08839
export const seal=0x29222c,teal=0x456560,enamel=0x94b7a2,blue=0x77cecd
const {PI}=Math,button=new CylinderGeometry(1,1,1,16).rotateX(PI/2)
const bar=new CylinderGeometry(1,1,1,14),drum=new CylinderGeometry(1,1,1,36)
const ball=new SphereGeometry(1,8,5)
export const post=(g,c,x,y,z,r,h)=>part(g,r>=150?drum:bar,c,x,y,z,r,h,r)
export const disc=(g,c,x,y,z,r,d)=>part(g,button,c,x,y,z,r,r,d)
export const dot=(g,c,...p)=>part(g,ball,c,...p)
export function casting(parent,name,draw,shine=23){
  const g=new Group()
  draw(g)
  const m=bake(g,new MeshPhongMaterial({vertexColors:true,shininess:shine,specular:0x4b4541}))
  m.name='SweepVolt • '+name
  parent.add(m)
  return m
}
