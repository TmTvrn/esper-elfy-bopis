// One shared texture for the illustrated parts of the ride and music
// displays. Keep model-space UVs so the real surfaces carry their print.
import {Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace,TextureLoader} from 'three'
import {rectangles,sheet} from './rideprints-layout.js'

let ink
export function ridePrint(key,geometry){
  const rect=rectangles[key]
  if(!ink){
    ink=new MeshBasicMaterial({alphaTest:.32})
    if(typeof document!=='undefined'){
      const url=new URL('../prints/vendors/rideprints.webp',import.meta.url)
      ink.map=new TextureLoader().load(url.href)
      ink.map.colorSpace=SRGBColorSpace
      ink.map.anisotropy=8
    }
  }
  const [x,y,w,h]=rect,[width,height]=sheet
  const t=geometry.attributes.uv
  for(let i=0;i<t.count;i++)t.setXY(i,(x+w*t.getX(i))/width,1-(y+h*(1-t.getY(i)))/height)
  return ink
}
export function inset(group,key,width,height,x,y,z,ry=0){
  const rect=rectangles[key]
  const surface=new PlaneGeometry(width,height??width*rect[3]/rect[2])
  const panel=new Mesh(surface,ridePrint(key,surface))
  panel.name=key
  panel.position.set(x,y,z)
  panel.rotation.y=ry
  group.add(panel)
  return panel
}
