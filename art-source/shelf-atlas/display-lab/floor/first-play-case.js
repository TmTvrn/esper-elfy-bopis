// Open just the front of the Rootlight package. The back and the four
// folds keep their original ink coordinates. All pieces use carton mm.
import {
  ExtrudeGeometry,Float32BufferAttribute,Group,InstancedMesh,LatheGeometry,Path,
  Shape,ShapeGeometry,Vector2
} from 'three'
import {part} from './wonder.js'
import {bead,beam,merge} from './gearbench-parts.js'
import {sheet} from './first-play-art.js'

const cy=163,rim=92
function cut(p,x,y,r){
  p.moveTo(-x+r,-y)
  p.absarc(x-r,-y+r,r,-Math.PI/2,0)
  p.absarc(x-r,y-r,r,0,Math.PI/2)
  p.absarc(-x+r,y-r,r,Math.PI/2,Math.PI)
  p.absarc(-x+r,-y+r,r,Math.PI,1.5*Math.PI)
  p.closePath()
  return p
}

function openFront(box){
  const {width:w,height:h,depth:d}=box.parameters
  const front=new Shape()
  front.moveTo(-w/2,-cy)
  front.lineTo(w/2,-cy)
  front.lineTo(w/2,h-cy)
  front.lineTo(-w/2,h-cy)
  front.closePath()
  front.holes.push(cut(new Path(),rim,rim/2,10))
  const panel=new ShapeGeometry(front,4).translate(0,cy,d/2)
  const p=panel.attributes.position,uv=box.attributes.uv
  // BoxGeometry's +Z quad starts at vertex 16. Copy its affine UVs.
  const u=uv.getX(16),v=uv.getY(18),du=uv.getX(17)-u,dv=uv.getY(16)-v
  for(let i=0;i<p.count;i++)panel.attributes.uv.setXY(i,u+du*(p.getX(i)/w+.5),v+dv*p.getY(i)/h)
  const offset=box.attributes.position.count,idx=box.index.array
  for(const [key,a] of Object.entries(panel.attributes)){
    const data=[...box.attributes[key].array,...a.array]
    box.setAttribute(key,new Float32BufferAttribute(data,a.itemSize))
  }
  box.setIndex([...idx.slice(0,24),...idx.slice(30),...Array.from(panel.index.array,i=>i+offset)])
  box.clearGroups()
}

function tray(z){
  const g=new Group()
  function collar(x,y,r,color,depth){
    const border=cut(new Shape(),x+3,y+3,r+3)
    border.holes.push(cut(new Path(),x,y,r))
    const shape=new ExtrudeGeometry(border,{depth,bevelEnabled:false,curveSegments:4})
    part(g,shape,color,0,cy,z)
  }
  collar(89,43,8,0x883046,23.94)
  collar(87,41,7,0xffb841,22)
  // The seed sits in the chamber with a free tip and two folded leaves.
  const seed=new LatheGeometry([[0,0],[7,2],[10,7],[10,13],[7,18],[4,21],[0,29]]
    .map(p=>new Vector2(...p)),14)
  part(g,seed,0xf99608,0,cy-27,z+11,1,1,.85)
  bead(g,0xfff283,-3,cy-13,z+18.2,2.2,4,1.5).rotation.z=-.24
  for(const s of [-1,1])
    bead(g,s>0?0xc7e84a:0x4db756,4*s,cy+2,z+11,3.2,8,2).rotation.z=-s*.74
  for(const [x,y,l,w] of [[-80,22,13,2.3],[-73,28,9,1],[69,-37,17,1.4]])
    beam(g,0xfff8eb,x,cy+y,x+l*.51,cy+y+l,z+23.54,w,.4)
  return merge('Rootlight • seed well',g)
}

export function nurseryWindow(carton){
  const {geometry,instanceMatrix,count}=carton
  openFront(geometry)
  const z=geometry.parameters.depth/2-24
  const mural=sheet('rootlight-underground','Rootlight • underground',184,92)
  mural.geometry.translate(0,cy,z)
  return [mural,tray(z)].map(layer=>{
    const mesh=new InstancedMesh(layer.geometry,layer.material,count)
    mesh.name=layer.name
    mesh.instanceMatrix=instanceMatrix
    return mesh
  })
}
