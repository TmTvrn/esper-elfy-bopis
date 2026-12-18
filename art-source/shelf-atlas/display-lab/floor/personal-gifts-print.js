import {CircleGeometry,MeshBasicMaterial,SRGBColorSpace,Texture} from 'three'
import {put} from './toy-workshop.js'
import {gifts,W,H} from './personal-gifts-layout.js'

let sheet,loading
function image(){
  if(!loading){
    const source=new Image()
    source.src=new URL('../prints/vendors/personal-gifts.webp',import.meta.url).href
    loading=source.decode().then(()=>source)
  }
  return loading
}

// The two perfume counters and lamp bench already bake their labels
// into a single material. Use the same source pixels and keep that batch.
export function paintGift(c,slug,cell){
  const [,x,y,w,h]=gifts[slug]
  return image().then(source=>c.drawImage(source,x,y,w,h,...cell),()=>{})
}

function paper(){
  if(!sheet){
    sheet=new MeshBasicMaterial({alphaTest:.43})
    if(typeof document!=='undefined'){
      const map=new Texture()
      map.colorSpace=SRGBColorSpace
      map.anisotropy=4
      sheet.map=map
      image().then(source=>{map.image=source;map.needsUpdate=true},()=>{})
    }
  }
  return sheet
}

// Sewn and stamped rounds keep their shape even at the coarsest mip.
export function medallion(root,slug,width,x,y,z){
  const [,a,b,w,h]=gifts[slug]
  const geo=new CircleGeometry(width/2,48)
  const uv=geo.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,(a+w*uv.getX(j))/W,1-(b+h*(1-uv.getY(j)))/H)
  return put(root,geo,paper(),slug,x,y,z)
}
