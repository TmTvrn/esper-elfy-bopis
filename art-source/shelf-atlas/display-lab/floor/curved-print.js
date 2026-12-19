// Bend a complete print along a cross section. UVs measure the cut
// before bending, with a separate material from the physical trim.
import {Mesh,MeshBasicMaterial,PlaneGeometry} from 'three'
import {loadInk} from './print-ink.js'

export function curvedPrint(name,url,w,h,section,steps=48){
  const geometry=new PlaneGeometry(w,h,steps,1),{position}=geometry.attributes
  for(let i=0;i<position.count;i++){
    const [x,z]=section(position.getX(i))
    position.setXYZ(i,x,position.getY(i),z)
  }
  const ink=new MeshBasicMaterial({alphaTest:.38})
  loadInk(ink,url.href)
  const field=new Mesh(geometry,ink)
  field.name=name
  return field
}
