// Three small material samples from the finishing pass. Use only the
// yarn between the folds, away from the face and cut edges of the toy.
// Mirror each square at the boundaries to keep the pile continuous.
import {CanvasTexture,MeshPhongMaterial,RepeatWrapping,SRGBColorSpace} from 'three'

const flock='studies__finish-orange-blue-flock'
export const swatches=[
  [flock,'face',[94,44,98,98],0xff6809],
  [flock,'face-2',[25,39,105,105],0x164dcc],
  ['studies__finish-iridescent-serif','face',[81,31,141,141],0x61113b]
].map(([key,kind,square,tint])=>({key,kind,square,tint,
  path:'../studies/claude/vendor-production/derivatives/game/faces/'+key+'/'+kind+'-512.webp'}))

export function fibers(i){
  const {path,square,tint}=swatches[i]
  const paint=new MeshPhongMaterial({color:tint,vertexColors:true,shininess:5,specular:0x24131d})
  if(typeof document==='undefined')return paint
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=256
  const c=sheet.getContext('2d')
  c.fillStyle='#'+tint.toString(16).padStart(6,'0')
  c.fillRect(0,0,256,256)
  const map=new CanvasTexture(sheet)
  map.wrapS=map.wrapT=RepeatWrapping
  map.anisotropy=4
  map.colorSpace=SRGBColorSpace
  paint.color.set(0xffffff)
  paint.map=paint.bumpMap=map
  paint.bumpScale=i===2?.19:.14
  const img=new Image()
  img.src=new URL(path,import.meta.url).href
  img.decode().then(()=>{
    for(const x of [-1,1])for(const y of [-1,1]){
      c.setTransform(x,0,0,y,128,128)
      c.drawImage(img,...square,0,0,128,128)
    }
    map.needsUpdate=true
  }).catch(()=>{})
  return paint
}
