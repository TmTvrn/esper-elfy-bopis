import {Color,InstancedMesh,MeshBasicMaterial,Object3D,SphereGeometry,TorusGeometry} from 'three'
import {part} from './wonder.js'
import {bead,box,disc,panel,rounded} from './gearbench-parts.js'
import {PI,cos,sin,group,label,finish} from './treats-parts.js'
import {aqua,chalk,gold,ink,jade,night,ochre,teal,velvet} from './windveil-art.js'

const x=667,tilt=-.537
const rim=(g,c,r,t,z)=>part(g,new TorusGeometry(r,t,5,48),c,0,0,z)
function sign(g){
  const hanging=group(g,x,1953,167)
  for(const s of [-1,1]){
    box(hanging,ochre,253*s,394,0,16,226,16)
    box(hanging,ochre,253*s,487,-68,18,18,143)
  }
  disc(hanging,ink,0,0,0,397,43)
  rim(hanging,gold,387,10,22)
  label(hanging,5,19,0,25,742,726)
  rounded(hanging,ochre,0,-430,0,743,157,54,21)
  label(hanging,10,0,-430,29,715,124)
}

function jewel(g){
  rounded(g,velvet,x,854,330,842,84,501,31)
  rounded(g,gold,x,823,330,826,15,496,6)
  for(const s of [-1,1]){
    const boxlet=group(g,x+315*s,917,422)
    boxlet.rotation.x=-.941
    rounded(boxlet,ink,0,0,0,151,194,42,17)
    disc(boxlet,gold,0,0,27,61,17)
    disc(boxlet,jade,0,0,38,54,7)
    label(boxlet,5,0,0,43,106,104)
  }
  box(g,night,x,986,202,209,193,123)
  const face=group(g,x,1126,324)
  face.rotation.x=tilt
  disc(face,ochre,0,0,-18,218,57)
  disc(face,teal,0,0,12,204,19)
  rim(face,gold,192,3,23)
  // Printed-circuit enamel. Stagger adjacent branches at the elbow.
  for(let i=0;i<20;i++){
    const arm=group(face)
    arm.rotation.z=i*PI/10
    const d=i%2?9:-9
    box(arm,gold,0,85,24,4,62,4)
    box(arm,gold,d*.5,119,24,4,14,4).rotation.z=-d*.077
    box(arm,gold,d,152,24,4,58,4)
    for(const [u,v] of [[0,61],[0,112],[d,178]])disc(arm,ochre,u,v,26,7,4)
  }
  disc(face,gold,0,0,22,45,11)
  bead(face,aqua,0,0,30,38,38,27).glass=true
  bead(face,chalk,-12,17,52,9,7,3)
  return face
}
function dial(press){
  const g=group()
  rim(g,ochre,212,16,18)
  rim(g,gold,211,8,29)
  for(let i=0;i<56;i++){
    const cut=group(g)
    cut.rotation.z=PI*i/28
    box(cut,i%4?gold:chalk,0,224,18,10,13,32)
  }
  panel(g,gold,[[-22,-218],[22,-218],[0,-179]],44,8,1)
  return finish(press,g,'Brooch bezel')
}

export function brooch(root,press,g){
  sign(g)
  const face=jewel(g),wheel=dial(press),pivot=new Object3D()
  wheel.position.copy(face.position)
  const lamps=new InstancedMesh(new SphereGeometry(1,6,4),new MeshBasicMaterial(),120)
  lamps.name='Paired traces'
  face.updateMatrix()
  for(let k=0;k<3;k++)for(let j=0;j<20;j++){
    const a=j*PI/10,r=[61,112,178][k],s=k===2?(j%2?9:-9):0
    const i=40*k+2*j,c=new Color([0x72fff9,0xc5fff5,0x65e5fc][k])
    pivot.position.set(s*cos(a)-r*sin(a),s*sin(a)+r*cos(a),30)
    pivot.scale.set(8,8,5)
    pivot.updateMatrix()
    lamps.setMatrixAt(i,pivot.matrix.premultiply(face.matrix))
    const radius=[150,226,314][k]
    pivot.position.set(x-radius*sin(a),1953+radius*cos(a),197)
    pivot.scale.set(10,10,6)
    pivot.updateMatrix()
    lamps.setMatrixAt(i+1,pivot.matrix)
    lamps.setColorAt(i,c)
    lamps.setColorAt(i+1,c)
  }
  lamps.computeBoundingSphere()
  root.add(lamps,wheel)
  return progress=>{
    wheel.rotation.set(tilt,0,-progress*PI/2)
    const position=progress<3.5?Math.min(progress,3):3*(4-progress)*2
    lamps.count=2*Math.round(position*20)
  }
}
