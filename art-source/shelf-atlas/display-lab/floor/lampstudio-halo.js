import {
  Color,CylinderGeometry,InstancedMesh,MeshBasicMaterial,MeshPhongMaterial,
  Object3D,RingGeometry,TorusGeometry,Vector3
} from 'three'
import {box,disc,hoop,post} from './gearbench-parts.js'
import {PI,sin,cos,group,label,finish} from './treats-parts.js'
import {ash,shell,brass,gold,ink} from './lampstudio-art.js'

const x=-448
const dye=['#1398b3','#9a63c8','#fe884f']
const mounts=[
  {y:2095,z:291,scale:.932,bar:2426},
  {y:1336,z:464,scale:.685,bar:1553}
]
function frame(g){
  const rack=group(g,x)
  // A 2:1 shadow panel in the upper mobile, between the ivory back
  // and the first moving projection at z=69.
  box(rack,brass,0,2053,63,424,217,4)
  label(rack,16,0,2053,66,414,207)
  for(const s of [-1,1])box(rack,gold,0,2053+s*106,66,424,3,2)
  for(const {bar,z,scale} of mounts){
    box(rack,brass,0,bar,z,319*scale,12,143*scale)
    box(rack,gold,0,bar,z+72*scale,319*scale,5,4)
    box(rack,brass,0,bar,z/2,23,20,z)
  }
  post(rack,brass,0,1267,240,13,586)
  box(rack,ash,0,915,394,396,158,404)
  box(rack,shell,0,989,394,388,16,409)
  label(rack,0,0,909,598,386,51)
  disc(rack,brass,0,1028,516,28,202)
  box(rack,ash,0,1071,391,97,167,104)
}

function wheel(root,press){
  const g=group()
  hoop(g,brass,0,0,0,97,14)
  hoop(g,gold,0,0,6,97,9)
  for(let j=0;j<3;j++){
    const spoke=group(g)
    spoke.rotation.z=PI*j/3
    box(spoke,brass,0,0,0,181,9,9)
    for(const s of [-1,1])disc(spoke,dye[j],0,93*s,10,11,9)
  }
  disc(g,brass,0,0,0,29,37)
  disc(g,ink,0,0,19,22,8)
  disc(g,shell,0,0,24,14,7)
  disc(g,ash,97,0,29,17,37)
  const o=finish(press,g,'Halo wheel')
  o.position.set(x,1036,622)
  root.add(o)
  return o
}

export function halo(root,press,g){
  frame(g)
  const handle=wheel(root,press)
  const ring=new RingGeometry(74,151,48)
  const glass=new MeshPhongMaterial({transparent:true,opacity:.37,depthWrite:false,shininess:42})
  const wall=new MeshBasicMaterial({transparent:true,opacity:.24,depthWrite:false})
  const brassWire=new MeshPhongMaterial({color:brass})
  const layers=new InstancedMesh(ring,glass,6)
  const shadows=new InstancedMesh(ring,wall,6)
  const wire=new InstancedMesh(new CylinderGeometry(1,1,1,6),brassWire,6)
  const edge=new InstancedMesh(new TorusGeometry(151,2.4,4,37),brassWire,6)
  wire.name='Halo cords'
  edge.name='Halo rims'
  layers.name='Halo discs'
  shadows.name='Halo wall colors'
  layers.renderOrder=2
  for(const o of [layers,shadows,wire,edge]){
    o.frustumCulled=false
    root.add(o)
  }
  for(let i=0;i<6;i++)for(const o of [layers,shadows])o.setColorAt(i,new Color(dye[i%3]))
  const pivot=new Object3D(),axis=new Vector3(0,1,0),v=new Vector3()
  return angle=>{
    handle.rotation.z=-angle
    for(const [k,{y,z,scale,bar}] of mounts.entries())for(let j=0;j<3;j++){
      const i=k*3+j,a=angle*.6+j*PI*2/3
      const radius=scale*(37+17*sin(angle+PI*.5))
      // The large set winds up its three cords as the rings converge.
      // Keep the small, hand-height set in reach beside the wheel.
      const lift=k===0?66*(1-cos(angle)):0
      const u=x+radius*sin(a),h=y+radius*cos(a)+lift,depth=z+(j-1)*49*scale
      pivot.rotation.set(0,0,0)
      pivot.position.set(u,h,depth)
      pivot.scale.setScalar(scale)
      pivot.updateMatrix()
      layers.setMatrixAt(i,pivot.matrix)
      edge.setMatrixAt(i,pivot.matrix)
      // Each disc and its colored projection follow the same cam.
      pivot.position.set(u+11*scale,h-68*scale-.76*lift,69+j*3)
      pivot.scale.setScalar(scale*.946)
      pivot.updateMatrix()
      shadows.setMatrixAt(i,pivot.matrix)
      const top=h+151*scale
      v.set(x+(j-1)*119*scale-u,bar-top,0)
      pivot.position.set(u,top,depth).addScaledVector(v,.5)
      pivot.scale.set(2.4,v.length(),2.4)
      pivot.quaternion.setFromUnitVectors(axis,v.normalize())
      pivot.updateMatrix()
      wire.setMatrixAt(i,pivot.matrix)
    }
    for(const o of [layers,shadows,wire,edge])o.instanceMatrix.needsUpdate=true
  }
}
