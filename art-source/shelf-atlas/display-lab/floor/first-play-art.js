import {Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace,TextureLoader} from 'three'
import {W,H,cut} from './first-play-layout.js'

let ink
function sharedInk(){
  if(ink)return ink
  ink=new MeshBasicMaterial()
  if(typeof document!=='undefined'){
    const url=new URL('../prints/vendors/first-play.webp',import.meta.url)
    ink.visible=false
    new TextureLoader().load(url.href,t=>{
      t.colorSpace=SRGBColorSpace
      t.anisotropy=8
      ink.map=t
      ink.visible=ink.needsUpdate=true
    })
  }
  return ink
}

// Input geometry has local UVs from the lower left. A field selects an
// optional fraction of the plate from the upper left, in print order.
export function plate(slug,name,geometry,[u=0,v=0,a=1,b=1]=[]){
  const [x,y,w,h]=cut(slug),uv=geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+w*(u+a*uv.getX(i)))/W,1-(y+h*(v+b*(1-uv.getY(i))))/H)
  const mesh=new Mesh(geometry,sharedInk())
  mesh.name=name
  return mesh
}
export function sheet(slug,name,w,h,field){
  return plate(slug,name,new PlaneGeometry(w,h),field)
}
