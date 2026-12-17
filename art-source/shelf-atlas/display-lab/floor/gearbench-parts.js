// Millimetre-scale toy parts. Bake the rigid fittings on each side of a
// joint together so the only moving meshes are the working pieces.
import {
  BoxGeometry,CylinderGeometry,ExtrudeGeometry,MeshPhongMaterial,Shape,SphereGeometry,TorusGeometry
} from 'three'
import {bake,part} from './wonder.js'

const {PI,min,max}=Math
const cube=new BoxGeometry(),rod=new CylinderGeometry(1,1,1,12)
const puck=new CylinderGeometry(1,1,1,16).rotateX(PI/2)
const dot=new SphereGeometry(1,9,6)
export const ink=0x10172b,rubber=0x241e2d,white=0xfbfffc,brass=0xe49139,head=0xffea88
export const steel=0x9eb3c7,iron=0x465271,honey=0xffb41e,ember=0xff6a08
export const box=(g,c,...p)=>part(g,cube,c,...p)
export const bead=(g,c,...p)=>part(g,dot,c,...p)
export const post=(g,c,x,y,z,r,h)=>part(g,rod,c,x,y,z,r,h,r)
export const disc=(g,c,x,y,z,r,h)=>part(g,puck,c,x,y,z,r,r,h)
export const hoop=(g,c,x,y,z,r,t)=>part(g,new TorusGeometry(r,t,6,19),c,x,y,z)
export function panel(g,c,shape,z,depth,r=1.5){
  if(Array.isArray(shape)){
    const path=new Shape()
    for(const [i,[x,y]] of shape.entries())i?path.lineTo(x,y):path.moveTo(x,y)
    path.closePath()
    shape=path
  }
  const geometry=new ExtrudeGeometry(shape,{depth:depth-2*r,bevelEnabled:r>0,
    bevelSize:r,bevelThickness:r,bevelSegments:1,curveSegments:4})
  return part(g,geometry,c,0,0,z-depth*.5+r)
}
export function rounded(g,c,x,y,z,w,h,d,r=2){
  const a=(w-2*r)/2,b=(h-2*r)/2
  const s=new Shape()
  s.moveTo(-a,-b)
  s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath()
  const part=panel(g,c,s,z,d,r)
  part.position.x=x
  part.position.y=y
  return part
}
export function beam(g,c,x,y,u,v,z,h,d){
  const p=box(g,c,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),h,d)
  p.rotation.z=Math.atan2(v-y,u-x)
  return p
}
export function rivet(g,x,y,z,r,c=brass){
  disc(g,ink,x,y,z,r,3)
  disc(g,c,x,y,z+2,.8*r,3)
  disc(g,steel,x,y,z+4,.452*r,2)
  box(g,iron,x,y,z+5.3,r*.632,r*.17,1).rotation.z=-.569
}
export function merge(name,g,shine=43){
  const finish=new MeshPhongMaterial({vertexColors:true,shininess:shine,specular:0x464254})
  const mesh=bake(g,finish)
  mesh.name=name
  return mesh
}
export function step(from,to,time){
  const f=min(1,max(0,(time-from)/(to-from)))
  return f*f*(3-2*f)
}
