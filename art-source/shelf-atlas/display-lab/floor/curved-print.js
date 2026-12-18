// Bend a complete print along a cross section. UVs measure the cut
// before bending, with a separate material from the physical trim.
import {Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace,TextureLoader} from 'three'

export function curvedPrint(name,url,w,h,section,steps=48){
  const geometry=new PlaneGeometry(w,h,steps,1),{position}=geometry.attributes
  for(let i=0;i<position.count;i++){
    const [x,z]=section(position.getX(i))
    position.setXYZ(i,x,position.getY(i),z)
  }
  const ink=new MeshBasicMaterial({alphaTest:.38})
  if(typeof document!=='undefined'){
    ink.visible=false
    new TextureLoader().load(url.href,map=>{
      map.colorSpace=SRGBColorSpace
      map.anisotropy=8
      ink.map=map
      ink.visible=ink.needsUpdate=true
    })
  }
  const field=new Mesh(geometry,ink)
  field.name=name
  return field
}
