import {BufferGeometry,Float32BufferAttribute,MeshBasicMaterial,SRGBColorSpace,TextureLoader} from 'three'
import {put} from './toy-workshop.js'
import {panels,W,H} from './enamel-tide-layout.js'

let print
function press(){
  if(!print){
    print=new MeshBasicMaterial()
    if(typeof document!=='undefined'){
      const path=new URL('../prints/vendors/enamel-tide.webp',import.meta.url)
      print.map=new TextureLoader().load(path.href)
      print.map.colorSpace=SRGBColorSpace
      print.map.anisotropy=4
    }
  }
  return print
}

// A single strip in full-width order. Store the distance along the
// unfolded sheet as u so both parallel folds and curves keep register.
export function band(parent,slug,height,columns){
  const [,x,y,w,h]=panels[slug],pos=[],uv=[],index=[]
  for(const [i,[u,X,Z]] of columns.entries()){
    pos.push(X,-height/2,Z,X,height/2,Z)
    const U=(x+u*w)/W
    uv.push(U,1-(y+h)/H,U,1-y/H)
    const j=i*2
    if(i)index.push(j-2,j,j+1,j-2,j+1,j-1)
  }
  const geo=new BufferGeometry().setIndex(index)
  geo.setAttribute('position',new Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  return put(parent,geo,press(),slug)
}
