import {Euler,InstancedMesh,Matrix4,Quaternion,Vector3} from 'three'
import {box} from './gearbench-parts.js'
import {PI,group,label,line} from './treats-parts.js'
import {cedar,clay,olive,linen} from './readingroom-art.js'

// One stitch in two sizes, using the mark's source pixels. The hung
// swatch includes its own title above, so the two centres differ.
const threads=[
  [[104,393],[149,365],[181,365],[230,348],[257,329],[260,294],[239,269],[182,245],[131,237]],
  [[265,496],[265,439],[265,412],[259,375],[260,294],[261,221],[261,161],[261,49]],
  [[409,398],[370,368],[327,358],[284,343],[261,313],[260,294],[282,271],[332,245],[394,234]]
]

function weave(g){
  const rug=group(g,836,6,1290)
  rug.rotation.x=-PI/2
  // A continuous border crosses the corner under the back feet.
  box(rug,linen,0,0,0,1382,1140,11)
  box(rug,linen,282,658,0,818,176,11)
  for(const s of [-1,1]){
    for(const [y,r,h,tint] of [[552,4,12,cedar],[531,5,12,clay],[518,4,12,olive]]){
      box(rug,tint,0,y*s,5,1354,r,3)
      box(rug,tint,(y+121)*s,0,5,r,2*h+1074,3)
    }
    for(let j=-16;j<=16;j++){
      box(rug,j%3?clay:olive,702*s,j*32,0,34,13,8)
      box(rug,j%3?olive:clay,618*s,j*30,5,10,10,4).rotation.z=PI/4
    }
  }
  for(let j=-9;j<=9;j++){
    box(rug,clay,176,54*j,5,8,36,4)
    box(rug,olive,202,54*j,5,12,12,4).rotation.z=PI/4
    box(rug,clay,227,54*j,5,8,36,4)
  }
  label(rug,8,-277,0,8,728,1014)
}

export function paths(root,press,g){
  weave(g)
  const hanging=new Matrix4().makeScale(.831,-.846,1)
  hanging.setPosition(90,2495,168)
  const carpet=new Matrix4().compose(
    new Vector3(52,17,783),new Quaternion().setFromEuler(new Euler(-PI/2,0,0)),new Vector3(1.984,-1.98,.36))
  // Both scales include the pixel-space Y flip. Reverse X in both
  // the path and instance to keep the normal matrix right-handed.
  const flip=new Matrix4().makeScale(-1,1,1)
  hanging.multiply(flip)
  carpet.multiply(flip)
  const traces=threads.map((points,i)=>{
    const stroke=group()
    line(stroke,0xffc21f,7,points.map(([x,y])=>[-x,y,0]),42)
    const mesh=new InstancedMesh(press.mold(stroke),press.surface,2)
    mesh.name='Root path '+(i+1)
    mesh.setMatrixAt(0,hanging)
    mesh.setMatrixAt(1,carpet)
    root.add(mesh)
    return mesh
  })
  return (stage,t)=>{
    for(const [i,o] of traces.entries()){
      o.visible=i===stage
      if(o.visible)o.geometry.setDrawRange(0,o.geometry.index.count/42*Math.floor(t*42))
    }
  }
}
