import {Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace,TextureLoader} from 'three'
import {postcardRect,rowHeight,sheetWidth} from './luna-postcard-layout.js'

// Share a single illuminated ink per sheet. Each little object gets
// its own geometry so the maker can curve, fold or split the picture.
export function postcards(atlas,slugs){
  let ink
  const height=slugs.length*rowHeight
  return (key,span,columns=1)=>{
    const [x,y,w,h]=postcardRect(slugs,key)
    if(!ink){
      ink=new MeshBasicMaterial()
      if(typeof document!=='undefined'){
        ink.visible=false
        const src=new URL('../prints/vendors/'+atlas+'.webp',import.meta.url)
        new TextureLoader().load(src.href,map=>{
          map.colorSpace=SRGBColorSpace
          map.anisotropy=8
          ink.map=map
          ink.needsUpdate=true
          ink.visible=true
        })
      }
    }
    const geometry=new PlaneGeometry(span,span/2,columns)
    const {uv}=geometry.attributes
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,(x+w*uv.getX(i))/sheetWidth,1-(y+h*(1-uv.getY(i)))/height)
    }
    const face=new Mesh(geometry,ink)
    face.name=key
    return face
  }
}
