import {
  BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,SRGBColorSpace,TextureLoader
} from 'three'
import {width,height,cut} from './three-trails-layout.js'

let ink
function lanternPaper(){
  if(ink)return ink
  ink=new MeshBasicMaterial()
  if(typeof document!=='undefined'){
    ink.visible=false
    const url=new URL('../prints/vendors/three-trails.webp',import.meta.url)
    new TextureLoader().load(url.href,map=>{
      map.colorSpace=SRGBColorSpace
      map.anisotropy=8
      ink.map=map
      ink.visible=ink.needsUpdate=true
    })
  }
  return ink
}

// Author in millimetres on the flat die. Fold only after the front and
// optional reverse have their own registered, left-to-right coordinates.
export function panorama(slug,span,fold=(x,y)=>[x,y,0],columns=1,back=false){
  const [u,v,w,h]=cut(slug),positions=[],uv=[],indices=[]
  for(const s of back?[1,-1]:[1]){
    const offset=positions.length/3
    for(let j=0;j<=columns;j++){
      const along=j/columns
      for(const t of [0,1]){
        positions.push(...fold((along-.5)*span,(t-.5)*span/2,s))
        uv.push((u+w*(s>0?along:1-along))/width,1-(v+(1-t)*h)/height)
      }
      const k=offset+2*j
      if(!j)continue
      if(s>0)indices.push(k-2,k,k+1,k+1,k-1,k-2)
      else indices.push(k-2,k+1,k,k+1,k-2,k-1)
    }
  }
  const geometry=new BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  const mesh=new Mesh(geometry,lanternPaper())
  mesh.name=slug
  return mesh
}
