import {Mesh,MeshBasicMaterial,SRGBColorSpace,TextureLoader} from 'three'
import {folds,currents} from './insert-sheets.js'

// Cut the paper in model space. Both leaves of the map meet at u=.5
// and the metalwork carries circular blanks, independent of texture size.
function press({name,cuts,width,height}){
  let ink
  return function print(key,geometry,u=0,span=1){
    if(!ink){
      ink=new MeshBasicMaterial({alphaTest:.4})
      if(typeof document!=='undefined'){
        ink.visible=false
        const url=new URL('../prints/vendors/'+name+'.webp',import.meta.url)
        new TextureLoader().load(url.href,map=>{
          map.colorSpace=SRGBColorSpace
          map.anisotropy=8
          ink.map=map
          ink.visible=ink.needsUpdate=true
        })
      }
    }
    const [,x,y,w,h]=cuts[key],uv=geometry.attributes.uv
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,(x+w*(u+span*uv.getX(i)))/width,1-(y+h*(1-uv.getY(i)))/height)
    }
    const print=new Mesh(geometry,ink)
    print.name=key
    return print
  }
}
export const foldPrint=press(folds)
export const currentPrint=press(currents)
