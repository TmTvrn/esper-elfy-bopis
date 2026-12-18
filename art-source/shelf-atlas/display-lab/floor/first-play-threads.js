// Each stitched patch follows the pile on its own toy. Keep the companion
// in the clip's local frame so the fabric travels with the swinging clasp.
import {ExtrudeGeometry,Shape,ShapeGeometry} from 'three'
import {part} from './wonder.js'
import {patches} from './first-play-layout.js'
import {plate} from './first-play-art.js'

// Coordinates within the art-only 1344 × 672 cut, including loose threads.
const dies=[
  [[383,36],[459,47],[509,65],[528,45],[549,47],[548,78],[584,83],
    [585,103],[549,112],[594,159],[632,199],[650,279],[645,330],
    [675,391],[680,452],[665,512],[638,555],[600,584],[531,617],
    [412,640],[309,634],[195,610],[173,643],[148,642],[149,606],
    [120,616],[113,591],[149,576],[111,528],[89,457],[95,397],
    [122,334],[115,280],[135,210],[163,174],[202,147],[239,97],[286,61]],
  [[1041,296],[1101,305],[1152,339],[1194,399],[1200,447],[1195,482],
    [1209,540],[1205,554],[1237,563],[1230,619],[1202,619],[1175,584],
    [1139,613],[1086,626],[1029,630],[972,621],[915,591],[890,559],
    [884,508],[901,444],[900,408],[921,376],[896,362],[905,344],[918,311],[945,307],[962,337]]
]

function curve(geom,small){
  const p=geom.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)
    const z=small?.23*y-.005*x*x-.001*y*y:.27*x+.22*y-.002*x*x-.0025*y*y
    p.setZ(i,p.getZ(i)+z)
  }
  geom.computeVertexNormals()
}

export function pocketPatch(parts,small=false){
  const i=small?1:0,[left,top,w,h]=patches[i],scale=(small?54:111)/w
  const shape=new Shape()
  for(const [j,[x,y]] of dies[i].entries()){
    const u=(x-left-w/2)*scale,v=(top+h/2-y)*scale
    j?shape.lineTo(u,v):shape.moveTo(u,v)
  }
  shape.closePath()
  const face=new ShapeGeometry(shape),uv=face.attributes.uv,p=face.attributes.position
  for(let j=0;j<p.count;j++)uv.setXY(j,.5+p.getX(j)/(w*scale),.5+p.getY(j)/(h*scale))
  const depth=small?10:23
  const lining=new ExtrudeGeometry(shape,{depth,bevelThickness:.7,bevelSize:small?1:2,bevelSegments:1})
  curve(lining,small)
  curve(face,small)
  const [x,y,z]=small?[-2,-250,61]:[-84,130,173]
  part(parts,lining,small?0xb8c635:0x591d51,x,y,z-depth-1)
  const name='Fuzzy Theory • '+(small?'pocket patch':'plush patch')
  const patch=plate('pocket-twins',name,face,[left/1344,top/672,w/1344,h/672])
  patch.position.set(x,y,z)
  return patch
}
