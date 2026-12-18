// Panorama glass. Measure horizontally around the bend so a ring in
// the printed water keeps its width. Local +Z faces the viewing aisle.
import {BoxGeometry,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace,TextureLoader} from 'three'
import {part} from './wonder.js'
import {pipe,put} from './toy-workshop.js'
import {panels,W,H} from './sky-nectar-layout.js'

let sheet
function artwork(){
  if(!sheet){
    sheet=new MeshBasicMaterial()
    if(typeof document!=='undefined'){
      const url=new URL('../prints/vendors/sky-nectar.webp',import.meta.url)
      sheet.map=new TextureLoader().load(url.href)
      sheet.map.colorSpace=SRGBColorSpace
      sheet.map.anisotropy=4
    }
  }
  return sheet
}

export function panorama(root,cast,slug,width,angle,caseColor,edge){
  const radius=width/angle,h=width/2,n=24
  function at(s,y,z=0){
    const a=s/radius
    return [(radius+z)*Math.sin(a),y,(radius+z)*Math.cos(a)-radius]
  }
  function warp(g){
    const {position:p,normal}=g.attributes
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),a=x/radius
      p.setXYZ(i,...at(x,p.getY(i),p.getZ(i)))
      const nx=normal.getX(i),nz=normal.getZ(i)
      normal.setXYZ(i,nx*Math.cos(a)+nz*Math.sin(a),normal.getY(i),nz*Math.cos(a)-nx*Math.sin(a))
    }
    return g
  }
  const glass=warp(new PlaneGeometry(width,h,n))
  const [,x,y,w,k]=panels[slug],{uv}=glass.attributes
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+w*uv.getX(i))/W,1-(y+k*(1-uv.getY(i)))/H)
  put(root,glass,artwork(),slug)
  part(cast,warp(new BoxGeometry(width+52,h+54,77,n).translate(0,0,-43)),caseColor,0,0,0)
  for(const sign of [-1,1]){
    const points=Array.from({length:n+1},(_,i)=>at((i/n-.5)*width,sign*(h/2+9),-4))
    part(cast,pipe(points,12,n),edge,0,0,0)
  }
  return at
}
