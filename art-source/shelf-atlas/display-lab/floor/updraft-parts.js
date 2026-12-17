// Workshop parts in millimetres. Front is +Z, the demonstration deck is Y=0.
import {
  BoxGeometry,CatmullRomCurve3,CylinderGeometry,ExtrudeGeometry,Group,
  Mesh,Shape,SphereGeometry,TubeGeometry,Vector3
} from 'three'
import {bake} from './wonder.js'

export const box=new BoxGeometry()
export const cyl=new CylinderGeometry(1,1,1,18)
export const pin=cyl.clone().rotateX(Math.PI/2)
export const ball=new SphereGeometry(1,10,6)
export const pip=new SphereGeometry(1,6,4)
export const ink=0x10142a,coal=0x262537,steel=0x707288,chrome=0xdde7f2,cream=0xffedc5
export const blue=0x063fbb,orange=0xff6909,red=0xe41929,gold=0xffb72a,lime=0xcbf421
export const tau=2*Math.PI
export const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

export function group(parent,x=0,y=0,z=0){
  const g=new Group()
  g.position.set(x,y,z)
  parent.add(g)
  return g
}
export function put(parent,geometry,mat,name,x=0,y=0,z=0){
  const m=new Mesh(geometry,mat)
  m.name=name
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
export function mold(parent,parts,mat,name,x=0,y=0,z=0){
  const m=bake(parts,mat)
  m.name=name
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
export function pipe(points,r,steps=16,closed=false){
  const path=new CatmullRomCurve3(points.map(a=>new Vector3(...a)),closed)
  return new TubeGeometry(path,steps,r,5,closed)
}
export function relief(shape,d,r=1){
  return new ExtrudeGeometry(shape,{depth:d,bevelSegments:1,bevelSize:r,bevelThickness:r,
    curveSegments:4,bevelEnabled:r>0}).translate(0,0,-d/2)
}
export function star(r){
  const s=new Shape()
  for(let i=0;i<10;i++){
    const a=tau*i/10,k=i%2?.54*r:r
    const x=-Math.sin(a)*k,y=Math.cos(a)*k
    if(i===0)s.moveTo(x,y)
    else s.lineTo(x,y)
  }
  s.closePath()
  return s
}
