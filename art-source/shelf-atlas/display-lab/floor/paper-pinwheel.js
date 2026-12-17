import {BufferGeometry,CylinderGeometry,Float32BufferAttribute} from 'three'
import {part} from './wonder.js'

// Four squares of two-tone paper. Each folded corner returns to the pin
// in front of the flat leaf, leaving an open pocket that catches the air.
export function pinwheel(group){
  function panel(...points){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(points.flat(),3))
    g.computeVertexNormals()
    return g
  }
  const base=[0,0,0],tip=[-.69,.69,0],edge=[.174,.69,0]
  const turn=[.371,.443,.115],curl=[.273,.207,.232],pin=[0,0,.236]
  const leaf=panel(base,edge,tip)
  const fold=panel(base,turn,edge, base,curl,turn)
  const hem=panel(base,pin,curl)
  const stripe=panel([-.565,.645,.008],[.194,.645,.008],[.156,.686,.008])
  const paper=[
    [0xf63452,0xff9a53],[0xffc329,0xfff38b],
    [0x06c1a6,0x98ffca],[0x285fee,0x57d5ff]
  ]
  for(const [i,[outside,inside]] of paper.entries()){
    for(const [shape,c] of [[leaf,outside],[fold,inside],[hem,outside],[stripe,0xfff5d9]])
      part(group,shape,c,0,0,0).rotation.z=i*Math.PI/2+.18
  }
  const disc=new CylinderGeometry(1,1,1,16).rotateX(Math.PI/2)
  for(const [z,r,d,c] of [[.126,.121,.292,0x18204c],[.28,.112,.035,0xffcb38],[.309,.052,.028,0xfffcdd]])
    part(group,disc,c,0,0,z,r,r,d)
}
