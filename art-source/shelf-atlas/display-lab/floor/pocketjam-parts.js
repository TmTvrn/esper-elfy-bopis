import {
  CatmullRomCurve3,CylinderGeometry,Matrix4,OctahedronGeometry,TorusGeometry,TubeGeometry,Vector3
} from 'three'
import {part} from './wonder.js'

const coin=new CylinderGeometry(1,1,1,32).rotateX(Math.PI/2)
const gem=new OctahedronGeometry()
export const face=(g,c,x,y,z,r,d)=>part(g,coin,c,x,y,z,r,r,d)
export const jewel=(g,c,x,y,z,r)=>part(g,gem,c,x,y,z,r,r*1.24,r*.56)
export const ring=(g,c,x,y,z,r,t)=>part(g,new TorusGeometry(r,t,6,32),c,x,y,z)
export function tube(g,c,points,r,segments=20){
  const spline=new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
  return part(g,new TubeGeometry(spline,segments,r,7,false),c,0,0,0)
}
export function instance(mesh,i,x,y,z,s=1){
  mesh.setMatrixAt(i,new Matrix4().makeScale(s,s,s).setPosition(x,y,z))
  mesh.instanceMatrix.needsUpdate=true
}
